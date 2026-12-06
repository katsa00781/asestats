'use client';

import type { TeamGame } from '@/lib/dashboard-types';
import type { PostGameShotMapContext } from '@/lib/postgame-report';
import type { ShotEventRow } from '@/lib/shot-profile';
import { fetchAllRows } from '@/lib/fetch-all-rows';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

/*
 * A SeasonComparison dobássor-betöltői (H34/F3c – változatlanul áthelyezve). Négy külön hook, mert az
 * eredeti effektek a komponens négy pontján futottak: mindegyik a régi effekt helyén hívódik, így az
 * effektek sorrendje és függőséglistája az eredeti (a post-game dobáskontextusé annyiban tér el, hogy a
 * hívás a kontextust olvasó első useMemo elé került).
 */

type ShotRawRow = {
  id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  home_score: number | null;
  away_score: number | null;
};

export type UseTeamOpponentSeasonShotsParams = {
  resolvedSeasonId: string;
  resolvedTeamId: string;
  selectedOpponentTeamId: string;
};

/** A csapat és az ellenfél szezonos dobásai, illetve a mindkettejük ellen engedett dobások. */
export function useTeamOpponentSeasonShots({
  resolvedSeasonId,
  resolvedTeamId,
  selectedOpponentTeamId,
}: UseTeamOpponentSeasonShotsParams) {
  const [teamSeasonShotRows, setTeamSeasonShotRows] = useState<ShotEventRow[]>([]);
  const [opponentSeasonShotRows, setOpponentSeasonShotRows] = useState<ShotEventRow[]>([]);
  const [teamAllowedSeasonShotRows, setTeamAllowedSeasonShotRows] = useState<ShotEventRow[]>([]);
  const [opponentAllowedSeasonShotRows, setOpponentAllowedSeasonShotRows] = useState<ShotEventRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadTeamSeasonShots = async () => {
      if (!resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') {
        if (!cancelled) setTeamSeasonShotRows([]);
        return;
      }

      try {
        // Lapozva, mert egy csapat szezonja 1000 dobás fölé nő (PostgREST limit).
        const data = await fetchAllRows<ShotEventRow>((from, to) =>
          supabase
            .from('hunbasket_shot_events' as never)
            .select('raw_game_id, player_id, x, y, is_successful, shot_side')
            .eq('season_id', resolvedSeasonId)
            .eq('team_id', resolvedTeamId)
            .order('id')
            .range(from, to)
        );

        if (!cancelled) {
          setTeamSeasonShotRows(data);
        }
      } catch {
        if (!cancelled) setTeamSeasonShotRows([]);
      }
    };

    loadTeamSeasonShots();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, resolvedTeamId]);

  useEffect(() => {
    let cancelled = false;

    const loadOpponentSeasonShots = async () => {
      if (!resolvedSeasonId || !selectedOpponentTeamId) {
        if (!cancelled) setOpponentSeasonShotRows([]);
        return;
      }

      try {
        const data = await fetchAllRows<ShotEventRow>((from, to) =>
          supabase
            .from('hunbasket_shot_events' as never)
            .select('raw_game_id, player_id, x, y, is_successful, shot_side')
            .eq('season_id', resolvedSeasonId)
            .eq('team_id', selectedOpponentTeamId)
            .order('id')
            .range(from, to)
        );

        if (!cancelled) {
          setOpponentSeasonShotRows(data);
        }
      } catch {
        if (!cancelled) setOpponentSeasonShotRows([]);
      }
    };

    loadOpponentSeasonShots();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, selectedOpponentTeamId]);

  useEffect(() => {
    let cancelled = false;

    const loadAllowedSeasonShots = async (
      teamId: string | null,
      setter: (value: ShotEventRow[]) => void
    ) => {
      if (!resolvedSeasonId || !teamId) {
        if (!cancelled) setter([]);
        return;
      }

      try {
        const { data: rawData, error: rawError } = await supabase
          .from('hunbasket_shotchart_raw' as never)
          .select('id, home_team_id, away_team_id')
          .eq('season_id', resolvedSeasonId)
          .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`);

        if (rawError || !Array.isArray(rawData)) {
          if (!cancelled) setter([]);
          return;
        }

        const rawIds = (rawData as ShotRawRow[])
          .map(row => String(row.id || ''))
          .filter(Boolean);

        if (rawIds.length === 0) {
          if (!cancelled) setter([]);
          return;
        }

        const shotData = await fetchAllRows<ShotEventRow>((from, to) =>
          supabase
            .from('hunbasket_shot_events' as never)
            .select('raw_game_id, team_id, player_id, x, y, is_successful, shot_side')
            .in('raw_game_id', rawIds)
            .neq('team_id', teamId)
            .order('id')
            .range(from, to)
        );

        if (!cancelled) {
          setter(shotData);
        }
      } catch {
        if (!cancelled) setter([]);
      }
    };

    loadAllowedSeasonShots(resolvedTeamId && resolvedTeamId !== 'all' ? resolvedTeamId : null, setTeamAllowedSeasonShotRows);
    loadAllowedSeasonShots(selectedOpponentTeamId || null, setOpponentAllowedSeasonShotRows);

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, resolvedTeamId, selectedOpponentTeamId]);

  return {
    teamSeasonShotRows,
    opponentSeasonShotRows,
    teamAllowedSeasonShotRows,
    opponentAllowedSeasonShotRows,
  };
}

export type UseLeagueSeasonShotsParams = {
  resolvedSeasonId: string;
};

/** A liga összes szezonos dobása (a zóna-referenciához). */
export function useLeagueSeasonShots({ resolvedSeasonId }: UseLeagueSeasonShotsParams) {
  const [leagueSeasonShotRows, setLeagueSeasonShotRows] = useState<ShotEventRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadLeagueSeasonShots = async () => {
      if (!resolvedSeasonId) {
        if (!cancelled) setLeagueSeasonShotRows([]);
        return;
      }

      try {
        // Liga-szintű szezon: több tízezer dobás – lapozás nélkül a PostgREST 1000-nél csonkolna.
        const data = await fetchAllRows<ShotEventRow>((from, to) =>
          supabase
            .from('hunbasket_shot_events' as never)
            .select('player_id, x, y, is_successful, shot_side')
            .eq('season_id', resolvedSeasonId)
            .order('id')
            .range(from, to)
        );

        if (!cancelled) {
          setLeagueSeasonShotRows(data);
        }
      } catch {
        if (!cancelled) setLeagueSeasonShotRows([]);
      }
    };

    loadLeagueSeasonShots();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId]);

  return leagueSeasonShotRows;
}

export type UsePlayerSeasonShotsParams = {
  resolvedSeasonId: string;
  selectedPlayerId: string;
};

/** A kiválasztott játékos szezonos dobásai. */
export function usePlayerSeasonShots({ resolvedSeasonId, selectedPlayerId }: UsePlayerSeasonShotsParams) {
  const [playerSeasonShotRows, setPlayerSeasonShotRows] = useState<ShotEventRow[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadPlayerSeasonShots = async () => {
      if (!resolvedSeasonId || !selectedPlayerId) {
        if (!cancelled) setPlayerSeasonShotRows([]);
        return;
      }

      try {
        const data = await fetchAllRows<ShotEventRow>((from, to) =>
          supabase
            .from('hunbasket_shot_events' as never)
            .select('player_id, x, y, is_successful, shot_side')
            .eq('season_id', resolvedSeasonId)
            .eq('player_id', selectedPlayerId)
            .order('id')
            .range(from, to)
        );

        if (!cancelled) {
          setPlayerSeasonShotRows(data);
        }
      } catch {
        if (!cancelled) setPlayerSeasonShotRows([]);
      }
    };

    loadPlayerSeasonShots();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, selectedPlayerId]);

  return playerSeasonShotRows;
}

export type UsePostgameShotContextParams = {
  resolvedSeasonId: string;
  resolvedTeamId: string;
  selectedGame: TeamGame | null;
  selectedOpponentTeamId: string;
};

/** A post-game dobáskontextus: a kiválasztott meccs és a csapat szezonjának dobásai. */
export function usePostgameShotContext({
  resolvedSeasonId,
  resolvedTeamId,
  selectedGame,
  selectedOpponentTeamId,
}: UsePostgameShotContextParams) {
  const [postgameShotContext, setPostgameShotContext] = useState<PostGameShotMapContext | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadPostgameShotContext = async () => {
      if (!selectedGame || !resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') {
        if (!cancelled) setPostgameShotContext(null);
        return;
      }

      try {
        const { data: rawData, error: rawError } = await supabase
          .from('hunbasket_shotchart_raw' as never)
          .select('id, home_team_id, away_team_id, home_score, away_score')
          .eq('season_id', resolvedSeasonId)
          .eq('game_date', selectedGame.date)
          .or(`home_team_id.eq.${resolvedTeamId},away_team_id.eq.${resolvedTeamId}`);

        if (rawError || !Array.isArray(rawData) || rawData.length === 0) {
          if (!cancelled) setPostgameShotContext(null);
          return;
        }

        const candidates = (rawData as ShotRawRow[]).filter(row => {
          const scoreMatch = (
            (row.home_score === selectedGame.ourScore && row.away_score === selectedGame.oppScore)
            || (row.home_score === selectedGame.oppScore && row.away_score === selectedGame.ourScore)
          );
          if (!scoreMatch) return false;

          if (!selectedOpponentTeamId) return true;

          const teams = [row.home_team_id, row.away_team_id];
          return teams.includes(resolvedTeamId) && teams.includes(selectedOpponentTeamId);
        });

        const selectedRaw = candidates[0] || (rawData as ShotRawRow[])[0];
        if (!selectedRaw?.id) {
          if (!cancelled) setPostgameShotContext(null);
          return;
        }

        const [{ data: gameEventsData }, seasonEventsData] = await Promise.all([
          supabase
            .from('hunbasket_shot_events' as never)
            .select('player_id, x, y, is_successful, shot_side')
            .eq('raw_game_id', selectedRaw.id)
            .eq('team_id', resolvedTeamId),
          fetchAllRows<ShotEventRow>((from, to) =>
            supabase
              .from('hunbasket_shot_events' as never)
              .select('player_id, x, y, is_successful, shot_side')
              .eq('season_id', resolvedSeasonId)
              .eq('team_id', resolvedTeamId)
              .order('id')
              .range(from, to)
          ),
        ]);

        if (cancelled) return;

        const mapEvent = (row: ShotEventRow) => {
          if (!Number.isFinite(row.x) || !Number.isFinite(row.y)) return null;
          if (row.shot_side !== 'home' && row.shot_side !== 'away') return null;
          return {
            playerId: row.player_id,
            x: Number(row.x),
            y: Number(row.y),
            isSuccessful: Boolean(row.is_successful),
            shotSide: row.shot_side,
          };
        };

        const gameShots = ((gameEventsData || []) as ShotEventRow[])
          .map(mapEvent)
          .filter((item): item is NonNullable<ReturnType<typeof mapEvent>> => Boolean(item));

        const seasonShots = ((seasonEventsData || []) as ShotEventRow[])
          .map(mapEvent)
          .filter((item): item is NonNullable<ReturnType<typeof mapEvent>> => Boolean(item));

        setPostgameShotContext({
          gameShots,
          seasonShots,
        });
      } catch {
        if (!cancelled) setPostgameShotContext(null);
      }
    };

    loadPostgameShotContext();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, resolvedTeamId, selectedGame, selectedOpponentTeamId]);

  return postgameShotContext;
}

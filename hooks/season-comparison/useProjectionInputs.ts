'use client';

import type { StandingsSnapshotRow } from '@/lib/playoff-projection';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export type SeasonFixture = {
  id: string;
  home_team_id: string;
  away_team_id: string;
  game_date: string;
  status: string;
};

export type UseProjectionInputsParams = {
  resolvedSeasonId: string;
};

/**
 * A bajnoki előrejelzés bemenetei (H34/F3d – a SeasonComparison-ből változatlanul áthelyezve):
 * a szezon legfrissebb tabellája (szezon nélküli régi tabella tartalékként), a hátralévő és a lejátszott
 * menetrend. 2 percenként frissül; az effekt függőséglistája az eredeti.
 */
export function useProjectionInputs({ resolvedSeasonId }: UseProjectionInputsParams) {
  const [standingsSnapshot, setStandingsSnapshot] = useState<StandingsSnapshotRow[]>([]);
  const [seasonFixtures, setSeasonFixtures] = useState<SeasonFixture[]>([]);
  const [seasonPlayedFixtures, setSeasonPlayedFixtures] = useState<
    Array<{
      home_team_id: string;
      away_team_id: string;
      game_date: string;
      home_score: number | null;
      away_score: number | null;
      status: string;
    }>
  >([]);
  const [usedLegacyStandingsFallback, setUsedLegacyStandingsFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadProjectionInputs = async () => {
      if (!resolvedSeasonId) {
        if (!cancelled) {
          setStandingsSnapshot([]);
          setSeasonFixtures([]);
          setSeasonPlayedFixtures([]);
        }
        return;
      }

      try {
        const [{ data: standingsData }, { data: fixturesData }, { data: playedFixturesData }] = await Promise.all([
          supabase
            .from('standings')
            .select('data')
            .eq('season_id', resolvedSeasonId)
            .order('matchday', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('league_fixtures')
            .select('id, home_team_id, away_team_id, game_date, status')
            .eq('season_id', resolvedSeasonId)
            .in('status', ['scheduled', 'postponed']),
          supabase
            .from('league_fixtures')
            .select('home_team_id, away_team_id, game_date, home_score, away_score, status')
            .eq('season_id', resolvedSeasonId)
            .eq('status', 'played')
            .order('game_date', { ascending: false }),
        ]);

        if (cancelled) return;

        let rows = Array.isArray(standingsData?.data)
          ? (standingsData?.data as StandingsSnapshotRow[])
          : [];
        let usedLegacyFallback = false;

        if (rows.length === 0) {
          const { data: legacyStandingsData } = await supabase
            .from('standings')
            .select('data')
            .is('season_id', null)
            .order('matchday', { ascending: false })
            .limit(1)
            .maybeSingle();

          const legacyRows = Array.isArray(legacyStandingsData?.data)
            ? (legacyStandingsData?.data as StandingsSnapshotRow[])
            : [];

          if (legacyRows.length > 0) {
            rows = legacyRows;
            usedLegacyFallback = true;
          }
        }

        setStandingsSnapshot(rows);
        setSeasonFixtures((fixturesData || []) as SeasonFixture[]);
        setSeasonPlayedFixtures((playedFixturesData || []) as Array<{
          home_team_id: string;
          away_team_id: string;
          game_date: string;
          home_score: number | null;
          away_score: number | null;
          status: string;
        }>);
        setUsedLegacyStandingsFallback(usedLegacyFallback);
      } catch {
        if (!cancelled) {
          setStandingsSnapshot([]);
          setSeasonFixtures([]);
          setSeasonPlayedFixtures([]);
          setUsedLegacyStandingsFallback(false);
        }
      }
    };

    loadProjectionInputs();
    const refreshHandle = window.setInterval(loadProjectionInputs, 120000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshHandle);
    };
  }, [resolvedSeasonId]);

  return {
    standingsSnapshot,
    seasonFixtures,
    seasonPlayedFixtures,
    usedLegacyStandingsFallback,
  };
}

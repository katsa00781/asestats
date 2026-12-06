'use client';

import type { PlayerStats } from '@/lib/dashboard-types';
import type { KosarstatParsedClutchGame, PostgamePbpContext } from '@/lib/kosarstat-clutch-context';
import type { KosarstatLineupTableRow, KosarstatTeamLineupAnalysis } from '@/lib/kosarstat-lineup-analysis';
import { buildAggregatedKosarstatClutchContext, parseKosarstatClutchGame } from '@/lib/kosarstat-clutch-context';
import {
  buildAggregatedKosarstatLineupTeamAnalysis,
  parseKosarstatLineupAnalysis,
} from '@/lib/kosarstat-lineup-analysis';
import {
  buildNormalizedNameProfile,
  matchesNormalizedNameProfile,
  normalizeTeamKey,
} from '@/lib/season-comparison-helpers';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export type UseSeasonKosarstatContextParams = {
  allPlayers: PlayerStats[];
  resolvedSeasonId: string;
  resolvedTeamId: string;
  /** Csapat nélküli nézetben a kiválasztott játékos csapata adja a szezonos kontextust. */
  selectedPlayerId: string;
  selectedTeamNameForPostgame: string | null;
};

/**
 * A szezonos Kosarstat-kontextus betöltése (H34/F3b – a SeasonComparison-ből változatlanul
 * áthelyezve): a csapat clutch-meccsei szezonos összesítéssel, illetve a lineup-oldalak
 * szezonos ötös- / páros- / hármas-összesítése. A két effekt sorrendje és függőséglistája az eredeti.
 */
export function useSeasonKosarstatContext({
  allPlayers,
  resolvedSeasonId,
  resolvedTeamId,
  selectedPlayerId,
  selectedTeamNameForPostgame,
}: UseSeasonKosarstatContextParams) {
  const [seasonKosarstatClutch, setSeasonKosarstatClutch] = useState<PostgamePbpContext['clutch'] | null>(null);
  const [seasonKosarstatClutchGames, setSeasonKosarstatClutchGames] = useState(0);
  const [seasonKosarstatParsedClutchGames, setSeasonKosarstatParsedClutchGames] = useState<KosarstatParsedClutchGame[]>([]);
  const [seasonKosarstatLineupTeam, setSeasonKosarstatLineupTeam] = useState<KosarstatTeamLineupAnalysis | null>(null);
  const [seasonKosarstatLineupGames, setSeasonKosarstatLineupGames] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadSeasonKosarstatClutch = async () => {
      const fallbackPlayerTeam = allPlayers.find(player => (
        String(player.seasonId ?? '') === String(resolvedSeasonId)
        &&
        String(player.id ?? '') === String(selectedPlayerId)
        && player.isActive !== false
      )) || null;
      const effectiveTeamId = resolvedTeamId && resolvedTeamId !== 'all'
        ? String(resolvedTeamId)
        : String(fallbackPlayerTeam?.teamId ?? '');
      const effectiveTeamName = (resolvedTeamId && resolvedTeamId !== 'all'
        ? selectedTeamNameForPostgame
        : fallbackPlayerTeam?.teamName) || '';

      if (!resolvedSeasonId || !effectiveTeamId || !effectiveTeamName) {
        if (!cancelled) {
          setSeasonKosarstatClutch(null);
          setSeasonKosarstatClutchGames(0);
          setSeasonKosarstatParsedClutchGames([]);
        }
        return;
      }

      try {
        const activeSelectedTeamPlayerProfiles = allPlayers
          .filter(player => String(player.seasonId ?? '') === String(resolvedSeasonId))
          .filter(player => player.isActive !== false)
          .filter(player => String(player.teamId ?? '') === effectiveTeamId)
          .map(player => buildNormalizedNameProfile(player.name || ''))
          .filter(profile => Boolean(profile.key));

        const { data: rawData, error: rawError } = await supabase
          .from('kosarstat_game_pages_raw' as never)
          .select('id, kosarstat_game_id, imported_at, home_team_name, away_team_name')
          .eq('season_id', resolvedSeasonId)
          .eq('page_type', 'game_clutch')
          .order('imported_at', { ascending: false })
          .limit(400);

        if (rawError || !Array.isArray(rawData)) {
          if (!cancelled) {
            setSeasonKosarstatClutch(null);
            setSeasonKosarstatClutchGames(0);
            setSeasonKosarstatParsedClutchGames([]);
          }
          return;
        }

        const teamNeedle = normalizeTeamKey(effectiveTeamName);
        const candidateRows = (rawData as Array<{
          id?: string | null;
          kosarstat_game_id?: string | null;
          imported_at?: string | null;
          home_team_name?: string | null;
          away_team_name?: string | null;
        }>).filter(row => {
          const homeKey = normalizeTeamKey(String(row.home_team_name || ''));
          const awayKey = normalizeTeamKey(String(row.away_team_name || ''));
          return Boolean(teamNeedle) && (
            homeKey.includes(teamNeedle)
            || teamNeedle.includes(homeKey)
            || awayKey.includes(teamNeedle)
            || teamNeedle.includes(awayKey)
          );
        });

        const bestRowsByGame = new Map<string, typeof candidateRows[number]>();
        candidateRows.forEach(row => {
          const gameId = String(row.kosarstat_game_id || '');
          const rawId = String(row.id || '');
          if (!gameId || !rawId || bestRowsByGame.has(gameId)) return;
          bestRowsByGame.set(gameId, row);
        });

        const selectedRows = Array.from(bestRowsByGame.values());
        const rawIds = selectedRows.map(row => String(row.id || '')).filter(Boolean);
        if (rawIds.length === 0) {
          if (!cancelled) {
            setSeasonKosarstatClutch(null);
            setSeasonKosarstatClutchGames(0);
            setSeasonKosarstatParsedClutchGames([]);
          }
          return;
        }

        const { data: tableData, error: tableError } = await supabase
          .from('kosarstat_game_page_tables' as never)
          .select('page_raw_id, table_index, rows, headers, source_table_dom_id')
          .in('page_raw_id', rawIds)
          .order('table_index', { ascending: true });

        if (tableError || !Array.isArray(tableData)) {
          if (!cancelled) {
            setSeasonKosarstatClutch(null);
            setSeasonKosarstatClutchGames(0);
            setSeasonKosarstatParsedClutchGames([]);
          }
          return;
        }

        const tablesByRawId = new Map<string, Array<{ headers: string[]; rows: unknown[][]; sourceTableDomId: string | null }>>();
        (tableData as Array<KosarstatLineupTableRow & { page_raw_id?: string | null }>).forEach(row => {
          const rawId = String(row.page_raw_id || '');
          if (!rawId) return;
          if (!tablesByRawId.has(rawId)) tablesByRawId.set(rawId, []);
          tablesByRawId.get(rawId)!.push({
            headers: Array.isArray(row.headers) ? row.headers.map(item => String(item ?? '').trim()) : [],
            rows: Array.isArray(row.rows)
              ? row.rows.filter(Array.isArray).map(item => item as unknown[])
              : [],
            sourceTableDomId: typeof row.source_table_dom_id === 'string' ? row.source_table_dom_id : null,
          });
        });

        const parsedGames = selectedRows
          .map(row => {
            const rawId = String(row.id || '');
            const tables = tablesByRawId.get(rawId) || [];
            if (tables.length === 0) return null;
            const ownSide: 'home' | 'away' = normalizeTeamKey(String(row.away_team_name || '')).includes(teamNeedle)
              || teamNeedle.includes(normalizeTeamKey(String(row.away_team_name || '')))
              ? 'away'
              : 'home';
            return parseKosarstatClutchGame(
              tables,
              {
                homeTeamName: row.home_team_name,
                awayTeamName: row.away_team_name,
              },
              ownSide,
              effectiveTeamName
            );
          })
          .filter((item): item is KosarstatParsedClutchGame => Boolean(item));

        if (!cancelled) {
          setSeasonKosarstatClutch(buildAggregatedKosarstatClutchContext(parsedGames, activeSelectedTeamPlayerProfiles));
          setSeasonKosarstatClutchGames(parsedGames.length);
          setSeasonKosarstatParsedClutchGames(parsedGames);
        }
      } catch {
        if (!cancelled) {
          setSeasonKosarstatClutch(null);
          setSeasonKosarstatClutchGames(0);
          setSeasonKosarstatParsedClutchGames([]);
        }
      }
    };

    loadSeasonKosarstatClutch();

    return () => {
      cancelled = true;
    };
  }, [allPlayers, resolvedSeasonId, resolvedTeamId, selectedPlayerId, selectedTeamNameForPostgame]);

  useEffect(() => {
    let cancelled = false;

    const loadSeasonKosarstatLineups = async () => {
      const fallbackPlayerTeam = allPlayers.find(player => (
        String(player.seasonId ?? '') === String(resolvedSeasonId)
        &&
        String(player.id ?? '') === String(selectedPlayerId)
        && player.isActive !== false
      )) || null;
      const effectiveTeamId = resolvedTeamId && resolvedTeamId !== 'all'
        ? String(resolvedTeamId)
        : String(fallbackPlayerTeam?.teamId ?? '');
      const effectiveTeamName = (resolvedTeamId && resolvedTeamId !== 'all'
        ? selectedTeamNameForPostgame
        : fallbackPlayerTeam?.teamName) || '';

      if (!resolvedSeasonId || !effectiveTeamId || !effectiveTeamName) {
        if (!cancelled) {
          setSeasonKosarstatLineupTeam(null);
          setSeasonKosarstatLineupGames(0);
        }
        return;
      }

      try {
        const activeSelectedTeamPlayerProfiles = allPlayers
          .filter(player => String(player.seasonId ?? '') === String(resolvedSeasonId))
          .filter(player => player.isActive !== false)
          .filter(player => String(player.teamId ?? '') === effectiveTeamId)
          .map(player => buildNormalizedNameProfile(player.name || ''))
          .filter(profile => Boolean(profile.key));

        const { data: rawData, error: rawError } = await supabase
          .from('kosarstat_game_pages_raw' as never)
          .select('id, kosarstat_game_id, imported_at, home_team_name, away_team_name')
          .eq('season_id', resolvedSeasonId)
          .eq('page_type', 'game_lineups')
          .order('imported_at', { ascending: false })
          .limit(500);

        if (rawError || !Array.isArray(rawData)) {
          if (!cancelled) {
            setSeasonKosarstatLineupTeam(null);
            setSeasonKosarstatLineupGames(0);
          }
          return;
        }

        const normalizeHeader = (value: unknown) =>
          String(value ?? '')
            .replace(/\u00A0/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
        const hasHeader = (headers: string[], matcher: (header: string) => boolean) =>
          headers.some(header => matcher(normalizeHeader(header)));
        const computeLineupRawQuality = (tables: KosarstatLineupTableRow[]) => {
          let hasFiveMan = false;
          let hasPlayerSummary = false;
          let hasMinuteGrid = false;

          tables.forEach(table => {
            const headers = Array.isArray(table.headers)
              ? (table.headers as unknown[]).map(item => String(item ?? '').trim()).filter(Boolean)
              : [];
            if (headers.length === 0) return;

            const hasPg = hasHeader(headers, h => h === 'pg');
            const hasSg = hasHeader(headers, h => h === 'sg');
            const hasSf = hasHeader(headers, h => h === 'sf');
            const hasPf = hasHeader(headers, h => h === 'pf');
            const hasC = hasHeader(headers, h => h === 'c');
            const hasMin = hasHeader(headers, h => h === 'min');
            const hasOnPlusMinus = hasHeader(headers, h => h.includes('on +/-') || h.includes('on + -') || h.includes('on±'));
            const hasOn40 = hasHeader(headers, h => h === 'on40' || h === 'on 40');
            const hasJatekos = hasHeader(headers, h => h === 'játékos' || h === 'jatekos');
            const hasPerc = hasHeader(headers, h => h === 'perc');
            const hasMinute1 = hasHeader(headers, h => h === '1');
            const hasMinute40 = hasHeader(headers, h => h === '40');

            if (hasPg && hasSg && hasSf && hasPf && hasC && hasMin && hasOnPlusMinus) {
              hasFiveMan = true;
            }
            if (hasJatekos && hasMin && hasOn40) {
              hasPlayerSummary = true;
            }
            if (hasJatekos && hasPerc && hasMinute1 && hasMinute40) {
              hasMinuteGrid = true;
            }
          });

          let score = 0;
          if (hasFiveMan) score += 100;
          if (hasPlayerSummary) score += 40;
          if (hasMinuteGrid) score += 25;
          score += Math.min(20, tables.length);

          return { score };
        };

        const teamNeedle = normalizeTeamKey(effectiveTeamName);
        const candidateRows = (rawData as Array<{
          id?: string | null;
          kosarstat_game_id?: string | null;
          imported_at?: string | null;
          home_team_name?: string | null;
          away_team_name?: string | null;
        }>).filter(row => {
          const homeKey = normalizeTeamKey(String(row.home_team_name || ''));
          const awayKey = normalizeTeamKey(String(row.away_team_name || ''));
          return Boolean(teamNeedle) && (
            homeKey.includes(teamNeedle)
            || teamNeedle.includes(homeKey)
            || awayKey.includes(teamNeedle)
            || teamNeedle.includes(awayKey)
          );
        });

        const rowsByGameId = new Map<string, typeof candidateRows>();
        candidateRows.forEach(row => {
          const gameId = String(row.kosarstat_game_id || '');
          if (!gameId) return;
          if (!rowsByGameId.has(gameId)) rowsByGameId.set(gameId, []);
          rowsByGameId.get(gameId)!.push(row);
        });

        const rawIds = Array.from(new Set(candidateRows.map(row => String(row.id || '')).filter(Boolean)));
        if (rawIds.length === 0) {
          if (!cancelled) {
            setSeasonKosarstatLineupTeam(null);
            setSeasonKosarstatLineupGames(0);
          }
          return;
        }

        const { data: tableData, error: tableError } = await supabase
          .from('kosarstat_game_page_tables' as never)
          .select('page_raw_id, table_index, rows, headers, source_table_dom_id')
          .in('page_raw_id', rawIds)
          .order('table_index', { ascending: true });

        if (tableError || !Array.isArray(tableData)) {
          if (!cancelled) {
            setSeasonKosarstatLineupTeam(null);
            setSeasonKosarstatLineupGames(0);
          }
          return;
        }

        const tablesByRawId = new Map<string, KosarstatLineupTableRow[]>();
        (tableData as Array<KosarstatLineupTableRow & { page_raw_id?: string | null }>).forEach(row => {
          const rawId = String(row.page_raw_id || '');
          if (!rawId) return;
          if (!tablesByRawId.has(rawId)) tablesByRawId.set(rawId, []);
          tablesByRawId.get(rawId)!.push(row);
        });

        tablesByRawId.forEach((items, rawId) => {
          items.sort((a, b) => {
            const aIdx = Number.parseInt(String((a as { table_index?: unknown }).table_index ?? ''), 10);
            const bIdx = Number.parseInt(String((b as { table_index?: unknown }).table_index ?? ''), 10);
            if (Number.isFinite(aIdx) && Number.isFinite(bIdx)) return aIdx - bIdx;
            return 0;
          });
          tablesByRawId.set(rawId, items);
        });

        const parsedTeamsWithOverlap: Array<{
          team: KosarstatTeamLineupAnalysis;
          overlapCount: number;
          overlapRate: number;
        }> = [];

        rowsByGameId.forEach((rows, gameId) => {
          const ranked = rows
            .map(row => {
              const rawId = String(row.id || '');
              const tables = tablesByRawId.get(rawId) || [];
              return {
                row,
                rawId,
                tables,
                quality: computeLineupRawQuality(tables),
              };
            })
            .filter(item => item.rawId && item.tables.length > 0)
            .sort((a, b) => b.quality.score - a.quality.score || b.tables.length - a.tables.length);

          const best = ranked[0];
          if (!best) return;

          const awayKey = normalizeTeamKey(String(best.row.away_team_name || ''));
          const ownSide: 'home' | 'away' = awayKey.includes(teamNeedle) || teamNeedle.includes(awayKey) ? 'away' : 'home';
          const parsed = parseKosarstatLineupAnalysis(best.tables, gameId, effectiveTeamName, ownSide);
          const team = parsed?.selectedTeam || parsed?.homeTeam || parsed?.awayTeam;
          if (!team) return;

          const teamPlayerKeys = new Set<string>();
          team.playerMinutes.forEach(item => {
            const key = normalizeTeamKey(item.player);
            if (key) teamPlayerKeys.add(key);
          });
          team.stints.forEach(stint => {
            stint.players.forEach(player => {
              const key = normalizeTeamKey(player);
              if (key) teamPlayerKeys.add(key);
            });
          });

          const totalKeys = teamPlayerKeys.size;
          let overlapCount = 0;
          teamPlayerKeys.forEach(key => {
            if (matchesNormalizedNameProfile(key, activeSelectedTeamPlayerProfiles)) overlapCount += 1;
          });

          parsedTeamsWithOverlap.push({
            team,
            overlapCount,
            overlapRate: totalKeys > 0 ? overlapCount / totalKeys : 0,
          });
        });

        const rankedParsedTeams = [...parsedTeamsWithOverlap].sort((a, b) => {
          if (b.overlapCount !== a.overlapCount) return b.overlapCount - a.overlapCount;
          if (b.overlapRate !== a.overlapRate) return b.overlapRate - a.overlapRate;

          const aSeconds = a.team.stints.reduce((sum, stint) => sum + (stint.seconds || 0), 0);
          const bSeconds = b.team.stints.reduce((sum, stint) => sum + (stint.seconds || 0), 0);
          return bSeconds - aSeconds;
        });

        const bestOverlapCount = rankedParsedTeams.reduce((max, entry) => Math.max(max, entry.overlapCount), 0);
        const overlapCandidates = rankedParsedTeams.filter(entry => entry.overlapCount > 0);
        const filteredParsedTeams = (() => {
          if (activeSelectedTeamPlayerProfiles.length === 0) {
            return rankedParsedTeams.map(entry => entry.team);
          }

          if (overlapCandidates.length === 0 || bestOverlapCount <= 0) {
            return [] as KosarstatTeamLineupAnalysis[];
          }

          const minOverlapCount = Math.max(2, bestOverlapCount - 1);
          const minOverlapRate = bestOverlapCount >= 5 ? 0.6 : 0.35;
          const primaryMatches = overlapCandidates
            .filter(entry => entry.overlapCount >= minOverlapCount && entry.overlapRate >= minOverlapRate)
            .map(entry => entry.team);

          if (primaryMatches.length > 0) {
            return primaryMatches;
          }

          return overlapCandidates
            .slice(0, Math.min(6, overlapCandidates.length))
            .map(entry => entry.team);
        })();

        if (!cancelled) {
          setSeasonKosarstatLineupTeam(
            buildAggregatedKosarstatLineupTeamAnalysis(filteredParsedTeams, effectiveTeamName)
          );
          setSeasonKosarstatLineupGames(filteredParsedTeams.length);
        }
      } catch {
        if (!cancelled) {
          setSeasonKosarstatLineupTeam(null);
          setSeasonKosarstatLineupGames(0);
        }
      }
    };

    loadSeasonKosarstatLineups();

    return () => {
      cancelled = true;
    };
  }, [allPlayers, resolvedSeasonId, resolvedTeamId, selectedPlayerId, selectedTeamNameForPostgame]);

  return {
    seasonKosarstatClutch,
    seasonKosarstatClutchGames,
    seasonKosarstatParsedClutchGames,
    seasonKosarstatLineupTeam,
    seasonKosarstatLineupGames,
  };
}

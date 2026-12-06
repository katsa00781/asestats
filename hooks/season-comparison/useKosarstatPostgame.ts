'use client';

import type { TeamGame } from '@/lib/dashboard-types';
import type { PostgamePbpContext } from '@/lib/kosarstat-clutch-context';
import type {
  KosarstatLineupAnalysis,
  KosarstatLineupTableRow,
  KosarstatTeamLineupAnalysis,
} from '@/lib/kosarstat-lineup-analysis';
import type { KosarstatQuarterBox } from '@/lib/kosarstat-quarter-box';
import type { KosarstatRotationEvent, KosarstatSide } from '@/lib/kosarstat-substitutions';
import type {
  KosarstatPointSourceTotals,
  KosarstatQuarterStatRow,
  KosarstatTeamMetricRow,
} from '@/lib/postgame-report';
import { buildPostgamePbpContextFromKosarstatClutch } from '@/lib/kosarstat-clutch-context';
import { parseKosarstatLineupAnalysis } from '@/lib/kosarstat-lineup-analysis';
import { parseKosarstatPointSources } from '@/lib/kosarstat-pbp-parse';
import { parseKosarstatQuarterBox } from '@/lib/kosarstat-quarter-box';
import { parseKosarstatSubstitutions } from '@/lib/kosarstat-substitutions';
import {
  normalizeSearchText,
  normalizeTeamKey,
  toDateSearchVariants,
  toIsoDateString,
} from '@/lib/season-comparison-helpers';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export type UseKosarstatPostgameParams = {
  resolvedSeasonId: string;
  resolvedTeamId: string;
  selectedGameId: string;
  selectedGameForPostgame: TeamGame | null;
  selectedTeamNameForPostgame: string | null;
  /** A meccs box score-játékosainak normalizált nevei vesszővel – csak függőség-aláírás. */
  selectedGamePlayerNamesCsvSignatureForPostgame: string;
  /** Ugyanezek `|`-lel elválasztva; a lineup-oldal játékosszűrője ebből olvas. */
  selectedGamePlayerNamesSignatureForPostgame: string;
};

/**
 * A post-game Kosarstat-kontextus betöltése egy meccsre (H34/F3a – a SeasonComparison-ből
 * változatlanul áthelyezve): meccsoldal-keresés, negyedek, csapat-mutatók, pontforrások,
 * negyedenkénti box, cserék, clutch-kontextus és lineup-elemzés.
 */
export function useKosarstatPostgame({
  resolvedSeasonId,
  resolvedTeamId,
  selectedGameId,
  selectedGameForPostgame,
  selectedTeamNameForPostgame,
  selectedGamePlayerNamesCsvSignatureForPostgame,
  selectedGamePlayerNamesSignatureForPostgame,
}: UseKosarstatPostgameParams) {
  const [kosarstatPostgameNotes, setKosarstatPostgameNotes] = useState<string[]>([]);
  const [kosarstatLineupAnalysis, setKosarstatLineupAnalysis] = useState<KosarstatLineupAnalysis | null>(null);
  const [kosarstatQuarterStats, setKosarstatQuarterStats] = useState<KosarstatQuarterStatRow[]>([]);
  const [kosarstatTeamMetrics, setKosarstatTeamMetrics] = useState<KosarstatTeamMetricRow[]>([]);
  const [kosarstatPointSources, setKosarstatPointSources] = useState<KosarstatPointSourceTotals | null>(null);
  // Negyedenkénti csapat- és játékos-box score az eseménylistából.
  const [kosarstatQuarterBox, setKosarstatQuarterBox] = useState<KosarstatQuarterBox | null>(null);
  const [kosarstatSubstitutions, setKosarstatSubstitutions] = useState<Record<KosarstatSide, KosarstatRotationEvent[]> | null>(null);
  const [postgamePbpContext, setPostgamePbpContext] = useState<PostgamePbpContext | null>(null);
  const [kosarstatClutchImportNote, setKosarstatClutchImportNote] = useState<string | null>(null);
  const [isLoadingKosarstatPostgame, setIsLoadingKosarstatPostgame] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadKosarstatPostgameNotes = async () => {
      const targetGame = selectedGameForPostgame;
      const selectedTeamName = selectedTeamNameForPostgame;

      if (!targetGame || !resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') {
        if (!cancelled) {
          setKosarstatPostgameNotes([]);
          setKosarstatLineupAnalysis(null);
          setKosarstatQuarterStats([]);
          setKosarstatTeamMetrics([]);
          setKosarstatPointSources(null);
          setKosarstatQuarterBox(null);
          setKosarstatSubstitutions(null);
          setIsLoadingKosarstatPostgame(false);
        }
        return;
      }

      setIsLoadingKosarstatPostgame(true);

      try {
        let loadedQuarterStats: KosarstatQuarterStatRow[] = [];
        let loadedTeamMetrics: KosarstatTeamMetricRow[] = [];

        const ownTeamNeedle = normalizeSearchText(selectedTeamName || '');
        const opponentNeedle = normalizeSearchText(targetGame.opponent || '');
        const dateVariants = Array.from(toDateSearchVariants(targetGame.date)).map(normalizeSearchText);
        const targetDateIso = toIsoDateString(targetGame.date);
        const ownScoreNeedle = Number.isFinite(targetGame.ourScore) ? String(targetGame.ourScore) : '';
        const oppScoreNeedle = Number.isFinite(targetGame.oppScore) ? String(targetGame.oppScore) : '';
        const hasScoreContext = Number.isFinite(targetGame.ourScore) && Number.isFinite(targetGame.oppScore);
        const hasDateContext = dateVariants.length > 0;
        const expectedHomeScore = targetGame.homeAway === 'home' ? targetGame.ourScore : targetGame.oppScore;
        const expectedAwayScore = targetGame.homeAway === 'home' ? targetGame.oppScore : targetGame.ourScore;
        const scoreSeparators = '[:\\-–]';

        const containsScorePair = (text: string, left: number, right: number) => {
          const matcher = new RegExp(`(^|\\D)${left}\\s*${scoreSeparators}\\s*${right}(\\D|$)`);
          return matcher.test(text);
        };

        const scoreGamePageCandidate = (row: {
          raw_text?: string;
          source_url?: string;
          match_date?: string | null;
          home_team_name?: string | null;
          away_team_name?: string | null;
          home_score?: number | null;
          away_score?: number | null;
          competition_phase?: string | null;
        }) => {
          const raw = typeof row.raw_text === 'string' ? row.raw_text : '';
          const normalizedRaw = normalizeSearchText(raw);
          const normalizedUrl = normalizeSearchText(typeof row.source_url === 'string' ? row.source_url : '');
          const normalizedHomeTeam = normalizeSearchText(typeof row.home_team_name === 'string' ? row.home_team_name : '');
          const normalizedAwayTeam = normalizeSearchText(typeof row.away_team_name === 'string' ? row.away_team_name : '');
          const metadataDate = typeof row.match_date === 'string' ? row.match_date : '';
          const metadataDateMatched = !!targetDateIso && !!metadataDate && metadataDate === targetDateIso;
          const metadataHomeScore = typeof row.home_score === 'number' && Number.isFinite(row.home_score) ? row.home_score : null;
          const metadataAwayScore = typeof row.away_score === 'number' && Number.isFinite(row.away_score) ? row.away_score : null;
          const metadataScoreOrderMatched =
            hasScoreContext &&
            metadataHomeScore !== null &&
            metadataAwayScore !== null &&
            metadataHomeScore === expectedHomeScore &&
            metadataAwayScore === expectedAwayScore;
          const metadataReverseScoreOrderMatched =
            hasScoreContext &&
            metadataHomeScore !== null &&
            metadataAwayScore !== null &&
            metadataHomeScore === expectedAwayScore &&
            metadataAwayScore === expectedHomeScore;
          const ownMatched = ownTeamNeedle
            ? normalizedRaw.includes(ownTeamNeedle) || normalizedUrl.includes(ownTeamNeedle) || normalizedHomeTeam.includes(ownTeamNeedle) || normalizedAwayTeam.includes(ownTeamNeedle)
            : false;
          const opponentMatched = opponentNeedle
            ? normalizedRaw.includes(opponentNeedle) || normalizedUrl.includes(opponentNeedle) || normalizedHomeTeam.includes(opponentNeedle) || normalizedAwayTeam.includes(opponentNeedle)
            : false;
          const rawDateMatched = dateVariants.some(variant => variant && (normalizedRaw.includes(variant) || normalizedUrl.includes(variant)));
          const dateMatched = metadataDateMatched || rawDateMatched;
          const expectedScoreOrderMatched = hasScoreContext
            ? containsScorePair(raw, expectedHomeScore, expectedAwayScore) || metadataScoreOrderMatched
            : false;
          const reverseScoreOrderMatched = hasScoreContext
            ? containsScorePair(raw, expectedAwayScore, expectedHomeScore) || metadataReverseScoreOrderMatched
            : false;
          let score = 0;

          if (ownMatched) score += 5;
          if (opponentMatched) score += 5;
          if (ownMatched && opponentMatched) score += 6;
          if (rawDateMatched) score += 8;
          if (metadataDateMatched) score += 20;
          if (metadataScoreOrderMatched) score += 20;
          if (ownScoreNeedle && raw.includes(ownScoreNeedle)) score += 1;
          if (oppScoreNeedle && raw.includes(oppScoreNeedle)) score += 1;
          if (expectedScoreOrderMatched) score += 8;
          if (reverseScoreOrderMatched) score -= 4;

          return {
            score,
            ownMatched,
            opponentMatched,
            dateMatched,
            expectedScoreOrderMatched,
          };
        };

        // A Kosarstat a szponzoros klubnevet használja („Endo Plus
        // Service-Honvéd”), ami eltérhet a `games.opponent` névtől. Ha a dátum és
        // a pontos eredménypár (hazai–vendég sorrendben) egyezik, egy csapatnév
        // egyezése is elég – ez a ligában egyértelműen azonosítja a meccset.
        const teamsMatch = (candidate: {
          ownMatched: boolean;
          opponentMatched: boolean;
          dateMatched: boolean;
          expectedScoreOrderMatched: boolean;
        }) => {
          const ownOk = ownTeamNeedle ? candidate.ownMatched : true;
          const opponentOk = opponentNeedle ? candidate.opponentMatched : true;
          if (ownOk && opponentOk) return true;
          const identifiedByResult = hasDateContext && hasScoreContext && candidate.dateMatched && candidate.expectedScoreOrderMatched;
          return identifiedByResult && (candidate.ownMatched || candidate.opponentMatched);
        };

        const selectedGamePlayerNames = new Set(
          selectedGamePlayerNamesSignatureForPostgame
            ? selectedGamePlayerNamesSignatureForPostgame.split('|').filter(Boolean)
            : []
        );

        const normalizedHeader = (value: unknown) =>
          String(value ?? '')
            .replace(/\u00A0/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();

        const hasHeader = (headers: string[], matcher: (header: string) => boolean) =>
          headers.some(header => matcher(normalizedHeader(header)));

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

          return {
            score,
            hasFiveMan,
            hasPlayerSummary,
            hasMinuteGrid,
          };
        };

        const directGameId = typeof targetGame.kosarstatGameId === 'string' ? targetGame.kosarstatGameId.trim() : '';
        let gameId = directGameId;

        if (gameId) {
          const { data: directGamePage } = await supabase
            .from('kosarstat_game_pages_raw' as never)
            .select('raw_text, source_url, match_date, home_team_name, away_team_name, home_score, away_score, competition_phase')
            .eq('season_id', resolvedSeasonId)
            .eq('page_type', 'game')
            .eq('kosarstat_game_id', gameId)
            .order('imported_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          const check = scoreGamePageCandidate((directGamePage || {}) as {
            raw_text?: string;
            source_url?: string;
            match_date?: string | null;
            home_team_name?: string | null;
            away_team_name?: string | null;
            home_score?: number | null;
            away_score?: number | null;
            competition_phase?: string | null;
          });
          const directLooksValid =
            teamsMatch(check) &&
            (!hasDateContext || check.dateMatched) &&
            (!hasScoreContext || check.expectedScoreOrderMatched);
          // Érvénytelennek látszó linknél csak a tartalék keresés fut: a nézet
          // nem írja felül a scrape által beállított linket (a csapatnév-eltérés
          // – pl. „Endo Plus Service-Honvéd” – korábban nullázta).
          if (!directLooksValid) gameId = '';
        }

        if (!gameId) {
          const { data: gamePages, error: gameError } = await supabase
            .from('kosarstat_game_pages_raw' as never)
            .select('kosarstat_game_id, imported_at, raw_text, source_url, match_date, home_team_name, away_team_name, home_score, away_score, competition_phase')
            .eq('season_id', resolvedSeasonId)
            .eq('page_type', 'game')
            .order('imported_at', { ascending: false })
            .limit(2000);

          if (gameError || !Array.isArray(gamePages) || gamePages.length === 0) {
            if (!cancelled) {
              setKosarstatPostgameNotes([]);
              setIsLoadingKosarstatPostgame(false);
            }
            return;
          }

          const scoredCandidates = (gamePages as Array<{
            kosarstat_game_id?: string;
            raw_text?: string;
            imported_at?: string;
            source_url?: string;
            match_date?: string | null;
            home_team_name?: string | null;
            away_team_name?: string | null;
            home_score?: number | null;
            away_score?: number | null;
            competition_phase?: string | null;
          }>).
            map(row => {
              const scored = scoreGamePageCandidate(row);

              return {
                row,
                ...scored,
              };
            })
            .filter(candidate => candidate.score > 0)
            .sort((a, b) => b.score - a.score);

          const strictWithDateCandidates = scoredCandidates.filter(candidate => {
            const dateOk = hasDateContext ? candidate.dateMatched : true;
            const scoreOk = hasScoreContext ? candidate.expectedScoreOrderMatched : true;
            return teamsMatch(candidate) && dateOk && scoreOk;
          });

          const strictCandidates = strictWithDateCandidates.length > 0
            ? strictWithDateCandidates
            : scoredCandidates.filter(candidate => {
                const ownOk = ownTeamNeedle ? candidate.ownMatched : true;
                const opponentOk = opponentNeedle ? candidate.opponentMatched : true;
                const scoreOk = hasScoreContext ? candidate.expectedScoreOrderMatched : true;
                return ownOk && opponentOk && scoreOk;
              });

          const baseCandidates = strictCandidates
            .map(candidate => String(candidate.row?.kosarstat_game_id || ''))
            .filter(Boolean);

          gameId = baseCandidates[0] || '';

          if (selectedGamePlayerNames.size > 0 && baseCandidates.length > 1) {
            const candidateGameIds = Array.from(new Set(baseCandidates)).slice(0, 6);

            const { data: lineupRawCandidates } = await supabase
              .from('kosarstat_game_pages_raw' as never)
              .select('id, kosarstat_game_id, imported_at')
              .eq('season_id', resolvedSeasonId)
              .eq('page_type', 'game_lineups')
              .in('kosarstat_game_id', candidateGameIds)
              .order('imported_at', { ascending: false });

            const rawIdsByGameId = new Map<string, string[]>();
            (lineupRawCandidates as Array<{ id?: string; kosarstat_game_id?: string }> | null)?.forEach(row => {
              const gid = String(row.kosarstat_game_id || '');
              const rid = String(row.id || '');
              if (!gid || !rid) return;
              if (!rawIdsByGameId.has(gid)) rawIdsByGameId.set(gid, []);
              rawIdsByGameId.get(gid)!.push(rid);
            });

            const rawIds = Array.from(new Set(Array.from(rawIdsByGameId.values()).flat()));
            if (rawIds.length > 0) {
              const { data: candidateTables } = await supabase
                .from('kosarstat_game_page_tables' as never)
                .select('page_raw_id, table_index, rows, headers, source_table_dom_id')
                .in('page_raw_id', rawIds)
                .order('table_index', { ascending: true });

              const tablesByRawId = new Map<string, KosarstatLineupTableRow[]>();
              (candidateTables as Array<KosarstatLineupTableRow & { page_raw_id?: string }> | null)?.forEach(row => {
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

              const usableRawByGameId = new Map<string, string>();
              rawIdsByGameId.forEach((ids, gid) => {
                const ranked = ids
                  .map(id => {
                    const tables = tablesByRawId.get(id) || [];
                    return {
                      id,
                      quality: computeLineupRawQuality(tables),
                      tableCount: tables.length,
                    };
                  })
                  .sort((a, b) => b.quality.score - a.quality.score || b.tableCount - a.tableCount);

                const usableId = ranked[0]?.id || ids[0];
                if (usableId) usableRawByGameId.set(gid, usableId);
              });

              let bestOverlapGameId = gameId;
              let bestOverlapCount = -1;

              candidateGameIds.forEach(candidateId => {
                const rawId = usableRawByGameId.get(candidateId);
                if (!rawId) return;
                const tables = tablesByRawId.get(rawId) || [];
                if (tables.length === 0) return;

                const parsed = parseKosarstatLineupAnalysis(tables, candidateId, selectedTeamName, targetGame.homeAway);
                const team = parsed?.selectedTeam || parsed?.homeTeam || parsed?.awayTeam;
                if (!team) return;

                const lineupPlayers = new Set(team.playerMinutes.map(item => normalizeTeamKey(item.player)).filter(Boolean));
                let overlap = 0;
                selectedGamePlayerNames.forEach(name => {
                  if (lineupPlayers.has(name)) overlap += 1;
                });

                if (overlap > bestOverlapCount) {
                  bestOverlapCount = overlap;
                  bestOverlapGameId = candidateId;
                }
              });

              if (bestOverlapCount >= 2) {
                gameId = bestOverlapGameId;
              }
            }
          }

          if (gameId && selectedGameId && gameId !== directGameId) {
            await supabase
              .from('games' as never)
              .update({ kosarstat_game_id: gameId } as never)
              .eq('id', selectedGameId);
          }
        }

        if (!gameId) {
          if (!cancelled) {
            setKosarstatPostgameNotes([
              `Kosarstat meccs-egyeztetes sikertelen ehhez a postgame meccshez (datum=${targetGame.date}, ellenfel=${targetGame.opponent || 'ismeretlen'}).`,
            ]);
            setPostgamePbpContext(null);
            setKosarstatClutchImportNote(null);
            setKosarstatQuarterStats([]);
            setKosarstatTeamMetrics([]);
            setKosarstatPointSources(null);
            setKosarstatQuarterBox(null);
            setKosarstatSubstitutions(null);
          setKosarstatSubstitutions(null);
            setIsLoadingKosarstatPostgame(false);
          }
          return;
        }

        const [quarterStatsResult, teamMetricsResult, clutchRawResult, eventsRawResult] = await Promise.all([
          supabase
            .from('kosarstat_game_quarter_stats' as never)
            .select('team_name, team_side, quarter, points, cumulative_points')
            .eq('season_id', resolvedSeasonId)
            .eq('kosarstat_game_id', gameId)
            .order('quarter', { ascending: true }),
          supabase
            .from('kosarstat_game_team_metrics' as never)
            .select('team_name, team_side, poss, ortg, efg, tov_pct, orb_pct, ftm_rate')
            .eq('season_id', resolvedSeasonId)
            .eq('kosarstat_game_id', gameId),
          supabase
            .from('kosarstat_game_pages_raw' as never)
            .select('id, imported_at, home_team_name, away_team_name')
            .eq('season_id', resolvedSeasonId)
            .eq('kosarstat_game_id', gameId)
            .eq('page_type', 'game_clutch')
            .order('imported_at', { ascending: false })
            .limit(5),
          supabase
            .from('kosarstat_game_pages_raw' as never)
            .select('id')
            .eq('season_id', resolvedSeasonId)
            .eq('kosarstat_game_id', gameId)
            .eq('page_type', 'game_events')
            .order('imported_at', { ascending: false })
            .limit(1)
        ]);

        loadedQuarterStats = Array.isArray(quarterStatsResult.data)
          ? (quarterStatsResult.data as KosarstatQuarterStatRow[])
          : [];
        loadedTeamMetrics = Array.isArray(teamMetricsResult.data)
          ? (teamMetricsResult.data as KosarstatTeamMetricRow[])
          : [];
        const clutchRawRows = Array.isArray(clutchRawResult.data)
          ? (clutchRawResult.data as Array<{ id?: string; imported_at?: string | null; home_team_name?: string | null; away_team_name?: string | null }>)
          : [];
        let loadedClutchContext: PostgamePbpContext | null = null;
        let loadedClutchImportNote = clutchRawRows.length > 0
          ? 'Kosarstat clutch oldal importálva van ehhez a meccshez, de nem sikerült még értelmezhető clutch blokkot építeni belőle.'
          : 'Kosarstat clutch oldal még nem érhető el ehhez a meccshez.';

        if (clutchRawRows.length > 0) {
          const clutchRawIds = clutchRawRows
            .map(row => String(row.id || ''))
            .filter(Boolean);

          if (clutchRawIds.length > 0) {
            const { data: clutchTablesData } = await supabase
              .from('kosarstat_game_page_tables' as never)
              .select('page_raw_id, table_index, rows, headers, source_table_dom_id')
              .in('page_raw_id', clutchRawIds)
              .order('table_index', { ascending: true });

            const clutchTablesByRawId = new Map<string, Array<{ headers: string[]; rows: unknown[][]; sourceTableDomId: string | null }>>();

            (clutchTablesData as Array<KosarstatLineupTableRow & { page_raw_id?: string }> | null)?.forEach(row => {
              const rawId = String(row.page_raw_id || '');
              if (!rawId) return;
              if (!clutchTablesByRawId.has(rawId)) clutchTablesByRawId.set(rawId, []);
              clutchTablesByRawId.get(rawId)!.push({
                headers: Array.isArray(row.headers) ? row.headers.map(item => String(item ?? '').trim()) : [],
                rows: Array.isArray(row.rows)
                  ? row.rows.filter(Array.isArray).map(item => item as unknown[])
                  : [],
                sourceTableDomId: typeof row.source_table_dom_id === 'string' ? row.source_table_dom_id : null,
              });
            });

            for (const clutchRawRow of clutchRawRows) {
              const rawId = String(clutchRawRow.id || '');
              if (!rawId) continue;
              const clutchTables = clutchTablesByRawId.get(rawId) || [];
              if (clutchTables.length === 0) continue;

              const parsedClutchContext = buildPostgamePbpContextFromKosarstatClutch(
                clutchTables,
                {
                  homeTeamName: clutchRawRow.home_team_name,
                  awayTeamName: clutchRawRow.away_team_name,
                },
                targetGame.homeAway === 'away' ? 'away' : 'home',
                selectedTeamName ?? undefined
              );

              if (!parsedClutchContext?.clutch) continue;

              loadedClutchContext = parsedClutchContext;
              loadedClutchImportNote = parsedClutchContext.clutch.available
                ? `Kosarstat clutch stat integrálva (${parsedClutchContext.clutch.sampleLabel} minta).`
                : parsedClutchContext.clutch.sampleSize > 0
                  ? `Kosarstat clutch minta túl rövid az értékeléshez (${parsedClutchContext.clutch.sampleLabel}).`
                  : 'Nem volt clutch szakasz (az utolsó 5 percben a különbség végig 5 pont felett volt).';
              break;
            }
          }
        }

        // Pontforrások (második esély, labdaeladásból, gyors befejezés) az eseménylistából.
        let loadedPointSources: KosarstatPointSourceTotals | null = null;
        let loadedQuarterBox: KosarstatQuarterBox | null = null;
        let loadedSubstitutions: Record<KosarstatSide, KosarstatRotationEvent[]> | null = null;
        const eventsRawId = Array.isArray(eventsRawResult.data)
          ? String((eventsRawResult.data as Array<{ id?: string }>)[0]?.id || '')
          : '';
        if (eventsRawId) {
          const { data: eventTablesData } = await supabase
            .from('kosarstat_game_page_tables' as never)
            .select('rows, headers')
            .eq('page_raw_id', eventsRawId)
            .order('table_index', { ascending: true });

          for (const table of (eventTablesData as KosarstatLineupTableRow[] | null) ?? []) {
            const headers = Array.isArray(table.headers) ? table.headers.map(item => String(item ?? '').trim()) : [];
            if (!headers.includes('home_event')) continue;
            const rows = Array.isArray(table.rows) ? table.rows.filter(Array.isArray).map(item => item as unknown[]) : [];
            loadedPointSources = parseKosarstatPointSources(headers, rows);
            loadedQuarterBox = parseKosarstatQuarterBox(headers, rows);
            loadedSubstitutions = parseKosarstatSubstitutions(headers, rows);
            break;
          }
        }

        if (!cancelled) {
          setKosarstatQuarterStats(loadedQuarterStats);
          setKosarstatTeamMetrics(loadedTeamMetrics);
          setKosarstatPointSources(loadedPointSources);
          setKosarstatQuarterBox(loadedQuarterBox);
          setKosarstatSubstitutions(loadedSubstitutions);
          setPostgamePbpContext(loadedClutchContext);
          setKosarstatClutchImportNote(loadedClutchImportNote);
        }

        const { data: lineupRawData, error: lineupRawError } = await supabase
          .from('kosarstat_game_pages_raw' as never)
          .select('id, imported_at')
          .eq('season_id', resolvedSeasonId)
          .eq('page_type', 'game_lineups')
          .eq('kosarstat_game_id', gameId)
          .order('imported_at', { ascending: false })
          .limit(12);

        const lineupRawRows = Array.isArray(lineupRawData)
          ? (lineupRawData as Array<{ id?: string; imported_at?: string | null }>)
          : [];
        const lineupRawIds = lineupRawRows
          .map(row => String(row.id || ''))
          .filter(Boolean);

        if (lineupRawError || lineupRawIds.length === 0) {
          if (!cancelled) {
            const notes = [
              `Kosarstat game adat azonosítva (game=${gameId}), de lineup tábla még nem érhető el ehhez a meccshez.`,
            ];
            if (loadedQuarterStats.length > 0) {
              notes.push(`Negyedenkénti pontprofil csatolva (${loadedQuarterStats.length} sor).`);
            } else {
              notes.push('Kosarstat negyedenkénti pontprofil még nem érhető el ehhez a meccshez.');
            }
            if (loadedTeamMetrics.length > 0) {
              notes.push(`Team advanced mutatók csatolva (${loadedTeamMetrics.length} sor).`);
            } else {
              notes.push('Kosarstat team advanced mutatók még nem érhetők el ehhez a meccshez.');
            }
            notes.push(loadedClutchImportNote);
            setKosarstatPostgameNotes(notes);
            setPostgamePbpContext(loadedClutchContext);
            setKosarstatLineupAnalysis(null);
            setIsLoadingKosarstatPostgame(false);
          }
          return;
        }

        const { data: tablesData, error: tablesError } = await supabase
          .from('kosarstat_game_page_tables' as never)
          .select('page_raw_id, table_index, rows, headers, source_table_dom_id')
          .in('page_raw_id', lineupRawIds)
          .order('table_index', { ascending: true });

        if (tablesError || !Array.isArray(tablesData)) {
          if (!cancelled) {
            const notes = [
              `Kosarstat lineup betöltés sikertelen (game=${gameId}).`,
            ];
            if (loadedQuarterStats.length > 0) {
              notes.push(`Negyedenkénti pontprofil csatolva (${loadedQuarterStats.length} sor).`);
            }
            if (loadedTeamMetrics.length > 0) {
              notes.push(`Team advanced mutatók csatolva (${loadedTeamMetrics.length} sor).`);
            }
            notes.push(loadedClutchImportNote);
            setKosarstatPostgameNotes(notes);
            setPostgamePbpContext(loadedClutchContext);
            setKosarstatLineupAnalysis(null);
            setIsLoadingKosarstatPostgame(false);
          }
          return;
        }

        const tablesByRawId = new Map<string, KosarstatLineupTableRow[]>();
        (tablesData as Array<KosarstatLineupTableRow & { page_raw_id?: string }>).forEach(row => {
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

        const selectedLineupRawId = (() => {
          const ranked = lineupRawIds
            .map(id => {
              const tables = tablesByRawId.get(id) || [];
              return {
                id,
                quality: computeLineupRawQuality(tables),
                tableCount: tables.length,
              };
            })
            .sort((a, b) => b.quality.score - a.quality.score || b.tableCount - a.tableCount);

          return ranked[0]?.id || lineupRawIds[0] || '';
        })();
        const selectedTablesData = selectedLineupRawId
          ? (tablesByRawId.get(selectedLineupRawId) || [])
          : [];

        if (selectedTablesData.length === 0) {
          if (!cancelled) {
            const notes = [
              `Kosarstat game adat azonosítva (game=${gameId}), de a mentett lineup raw rekord(ok)hoz nincs feldolgozott táblázat.`,
            ];
            if (loadedQuarterStats.length > 0) {
              notes.push(`Negyedenkénti pontprofil csatolva (${loadedQuarterStats.length} sor).`);
            } else {
              notes.push('Kosarstat negyedenkénti pontprofil még nem érhető el ehhez a meccshez.');
            }
            if (loadedTeamMetrics.length > 0) {
              notes.push(`Team advanced mutatók csatolva (${loadedTeamMetrics.length} sor).`);
            } else {
              notes.push('Kosarstat team advanced mutatók még nem érhetők el ehhez a meccshez.');
            }
            notes.push(loadedClutchImportNote);
            setKosarstatPostgameNotes(notes);
            setPostgamePbpContext(loadedClutchContext);
            setKosarstatLineupAnalysis(null);
            setIsLoadingKosarstatPostgame(false);
          }
          return;
        }

        const parsedLineupRaw = parseKosarstatLineupAnalysis(
          selectedTablesData,
          gameId,
          selectedTeamName,
          targetGame.homeAway
        );

        const teamOverlapScore = (team: KosarstatTeamLineupAnalysis | null) => {
          if (!team || selectedGamePlayerNames.size === 0) return 0;
          const names = new Set<string>();
          team.playerMinutes.forEach(item => names.add(normalizeTeamKey(item.player)));
          team.playerTimelines.forEach(item => names.add(normalizeTeamKey(item.player)));
          team.stints.forEach(stint => stint.players.forEach(player => names.add(normalizeTeamKey(player))));
          let overlap = 0;
          selectedGamePlayerNames.forEach(name => {
            if (names.has(name)) overlap += 1;
          });
          return overlap;
        };

        let parsedLineup = parsedLineupRaw;
        if (parsedLineupRaw) {
          const homeScore = teamOverlapScore(parsedLineupRaw.homeTeam);
          const awayScore = teamOverlapScore(parsedLineupRaw.awayTeam);

          let byOverlap = homeScore >= awayScore ? parsedLineupRaw.homeTeam : parsedLineupRaw.awayTeam;

          // Tie-breaker: prefer the requested side if overlap is equal.
          if (homeScore === awayScore) {
            if (targetGame.homeAway === 'home' && parsedLineupRaw.homeTeam) {
              byOverlap = parsedLineupRaw.homeTeam;
            } else if (targetGame.homeAway === 'away' && parsedLineupRaw.awayTeam) {
              byOverlap = parsedLineupRaw.awayTeam;
            }
          }

          if (selectedGamePlayerNames.size > 0 && Math.max(homeScore, awayScore) >= 1 && byOverlap) {
            parsedLineup = {
              ...parsedLineupRaw,
              selectedTeam: {
                ...byOverlap,
                // Ensure the header reflects the selected team context when Kosarstat labels are swapped.
                teamName: selectedTeamName || byOverlap.teamName,
              },
              // A selectedTeam másolat, objektum-azonossággal nem kereshető vissza.
              selectedSide: byOverlap === parsedLineupRaw.awayTeam ? 'away' : 'home',
            };
          }
        }

        const totalRows = selectedTablesData.reduce(
          (sum, table) => sum + (Array.isArray(table.rows) ? (table.rows as unknown[]).length : 0),
          0
        );

        // Csak a saját csapat játékostáblájából: a lineup oldal az ellenfél
        // sorait is tartalmazza, azok +/- értéke nem a mi tartományunk.
        const ownLineupTeam = parsedLineup?.selectedTeam ?? null;
        const plusMinusValues = (ownLineupTeam?.playerMinutes ?? [])
          .map(item => item.plusMinus)
          .filter((value): value is number => value !== null && Number.isFinite(value));

        const notes: string[] = [
          `Kosarstat lineup adat csatolva (game=${gameId}, raw=${selectedLineupRawId}, tablazatok=${selectedTablesData.length}, sorok=${totalRows}).`,
        ];

        if (plusMinusValues.length > 0) {
          const minPm = Math.min(...plusMinusValues);
          const maxPm = Math.max(...plusMinusValues);
          notes.push(`Játékos +/- tartomány (${ownLineupTeam?.teamName || 'saját csapat'}, Kosarstat játékostábla): ${minPm > 0 ? '+' : ''}${minPm} ... ${maxPm > 0 ? '+' : ''}${maxPm}.`);
        }

        if (loadedQuarterStats.length > 0) {
          notes.push(`Negyedenkénti pontprofil csatolva (${loadedQuarterStats.length} sor).`);
        } else {
          notes.push('Kosarstat negyedenkénti pontprofil még nem érhető el ehhez a meccshez.');
        }
        if (loadedTeamMetrics.length > 0) {
          notes.push(`Team advanced mutatók csatolva (${loadedTeamMetrics.length} sor).`);
        } else {
          notes.push('Kosarstat team advanced mutatók még nem érhetők el ehhez a meccshez.');
        }
        notes.push(loadedClutchImportNote);

        if (!cancelled) {
          setKosarstatPostgameNotes(notes);
          setPostgamePbpContext(loadedClutchContext);
          setKosarstatLineupAnalysis(parsedLineup);
          setIsLoadingKosarstatPostgame(false);
        }
      } catch {
        if (!cancelled) {
          setKosarstatPostgameNotes([]);
          setPostgamePbpContext(null);
          setKosarstatClutchImportNote(null);
          setKosarstatLineupAnalysis(null);
          setKosarstatQuarterStats([]);
          setKosarstatTeamMetrics([]);
          setKosarstatPointSources(null);
          setKosarstatQuarterBox(null);
          setKosarstatSubstitutions(null);
          setIsLoadingKosarstatPostgame(false);
        }
      }
    };

    loadKosarstatPostgameNotes();

    return () => {
      cancelled = true;
    };
  }, [
    resolvedSeasonId,
    resolvedTeamId,
    selectedGameId,
    selectedGameForPostgame,
    selectedTeamNameForPostgame,
    selectedGamePlayerNamesCsvSignatureForPostgame,
    selectedGamePlayerNamesSignatureForPostgame,
  ]);

  return {
    kosarstatPostgameNotes,
    kosarstatLineupAnalysis,
    kosarstatQuarterStats,
    kosarstatTeamMetrics,
    kosarstatPointSources,
    kosarstatQuarterBox,
    kosarstatSubstitutions,
    postgamePbpContext,
    kosarstatClutchImportNote,
    isLoadingKosarstatPostgame,
  };
}

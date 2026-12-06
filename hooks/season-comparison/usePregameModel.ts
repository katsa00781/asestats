'use client';

import type { SeasonFixture, useProjectionInputs } from '@/hooks/season-comparison/useProjectionInputs';
import type { PlayerStats, TeamGame } from '@/lib/dashboard-types';
import type { KosarstatTeamLineupAnalysis } from '@/lib/kosarstat-lineup-analysis';
import type { Position } from '@/lib/player-analysis';
import type { HeadToHeadRecord } from '@/lib/playoff-projection';
import {
  blendPregamePlayers,
  blendPregameTeamStats,
  computeRecentBlendWeight,
  hasSampleForPregame,
  subtractGameFromPlayerAggregates,
  subtractGameFromTeamAggregate,
  sumOpponentBoxes,
  sumPointsAgainst,
} from '@/lib/pregame-blend';
import type { PregameEfficiencyInputs } from '@/lib/pregame-efficiency';
import { buildPregameEfficiencyBaseline, projectPregameEfficiency } from '@/lib/pregame-efficiency';
import type { PregameOptimalLineupResult } from '@/lib/pregame-optimal-lineup';
import { buildPregameOptimalLineup } from '@/lib/pregame-optimal-lineup';
import {
  BASELINE_RISK_SCENARIO_TITLE,
  FOUL_PRONE_DEFENSE_VULNERABILITY,
  analyzePreGameScouting,
  buildPregameMatchContext,
  computeLeagueProxyPerAverage,
  buildTeamBenchmarks as buildPregameBenchmarks,
  normalizeTeamStats as normalizePregameTeamStats,
  type PlayerSeasonStat,
  type TeamSeasonStat as PregameTeamSeasonStat,
} from '@/lib/pregame-scouting';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import {
  buildNormalizedNameProfile,
  matchesNormalizedNameProfile,
  normalizeTeamKey,
  roundValue,
} from '@/lib/season-comparison-helpers';
import { computeTotalValuation, mapPosition, mapPositionInfo } from '@/lib/season-raw-stats';
import type { ShotEventRow, ShotProfileSummary, ShotZoneKey } from '@/lib/shot-profile';
import { buildShotProfileSummary, toShotPoints } from '@/lib/shot-profile';
import type { OpponentBoxTotals, TeamScoreTotals, TeamSeasonStat } from '@/lib/team-analysis';
import { useCallback, useEffect, useMemo, useState } from 'react';

const HEAD_TO_HEAD_MATCH_WINDOW_MS = 36 * 60 * 60 * 1000; // 36 hours tolerance when pairing mirrored game IDs

export type UsePregameModelParams = {
  MIN_PREGAME_GAMES: number;
  MIN_PREGAME_GAMES_FLOOR: number;
  MIN_RECENT_GAMES_TEAM: number;
  activeSeasonPlayers: PlayerStats[];
  gameTeamPoints: Map<string, Map<string, number>>;
  headToHeadByPair: Map<string, HeadToHeadRecord>;
  leagueGameScores: TeamScoreTotals;
  leagueOpponentBoxes: OpponentBoxTotals;
  leagueSeasonShotSummary: ShotProfileSummary | null;
  opponentAllowedSeasonShotSummary: ShotProfileSummary | null;
  opponentSeasonShotRows: ShotEventRow[];
  opponentSeasonShotSummary: ShotProfileSummary | null;
  playerGameStats: GamePlayerStatRow[];
  playerTeamMap: Map<string, string>;
  recentGameIdsByTeam: Map<string, string[]>;
  resolvedTeamId: string;
  rolesByPlayerId: Map<string, string[]>;
  seasonFixtures: SeasonFixture[];
  seasonKosarstatLineupGames: number;
  seasonKosarstatLineupTeam: KosarstatTeamLineupAnalysis | null;
  seasonPlayedFixtures: ReturnType<typeof useProjectionInputs>['seasonPlayedFixtures'];
  seasonPlayerMap: Map<string, PlayerStats>;
  seasonPlayers: PlayerStats[];
  selectedGame: TeamGame | null;
  selectedOpponentTeamId: string;
  selectedTeamStats: TeamSeasonStat | null;
  teamAllowedSeasonShotSummary: ShotProfileSummary | null;
  teamGamePlayerRows: Map<string, Map<string, GamePlayerStatRow[]>>;
  teamSeasonShotRows: ShotEventRow[];
  teamSeasonShotSummary: ShotProfileSummary | null;
  teamSeasonStats: TeamSeasonStat[];
};

/**
 * A Pre-game modell (H34/F4b – a SeasonComparison-ből változatlanul áthelyezve): a fül state-jei
 * (forma-súlyozás, hiányzók és „keret ellenőrizve”, stílus-súlyok, hatékonysági what-if, hiányzó-választók)
 * és a csapat- / ellenfélváltáskori reset-effektek; a keret-opciók, a legutóbbi egymás elleni meccs és a
 * történeti (meccs előtti) nézet kizárt meccsei; a csapat- és keret-aggregátumok, a mérkőzés-kontextus,
 * a pregame riport, a hatékonysági baseline és projekció, a kulcsjátékos-ujjlenyomatok, a H2H, a pozíciós
 * matchupok, az ajánlott kezdőötös és a játékterv-blokkok. A memók és a függőséglisták az eredetiek.
 * A `postgamePregameXFactorContext` a post-game Reflexió bemenete (a Pre-game fül állapotától független).
 */
export function usePregameModel({
  MIN_PREGAME_GAMES,
  MIN_PREGAME_GAMES_FLOOR,
  MIN_RECENT_GAMES_TEAM,
  activeSeasonPlayers,
  gameTeamPoints,
  headToHeadByPair,
  leagueGameScores,
  leagueOpponentBoxes,
  leagueSeasonShotSummary,
  opponentAllowedSeasonShotSummary,
  opponentSeasonShotRows,
  opponentSeasonShotSummary,
  playerGameStats,
  playerTeamMap,
  recentGameIdsByTeam,
  resolvedTeamId,
  rolesByPlayerId,
  seasonFixtures,
  seasonKosarstatLineupGames,
  seasonKosarstatLineupTeam,
  seasonPlayedFixtures,
  seasonPlayerMap,
  seasonPlayers,
  selectedGame,
  selectedOpponentTeamId,
  selectedTeamStats,
  teamAllowedSeasonShotSummary,
  teamGamePlayerRows,
  teamSeasonShotRows,
  teamSeasonShotSummary,
  teamSeasonStats,
}: UsePregameModelParams) {
  const [useRecentFormPregame, setUseRecentFormPregame] = useState(false);
  const [pregameOwnInjuries, setPregameOwnInjuries] = useState<string[]>([]);
  const [pregameOpponentInjuries, setPregameOpponentInjuries] = useState<string[]>([]);
  // „Keret ellenőrizve”: üres hiányzólistánál ez különbözteti meg a „nincs ismert
  // hiányzót” a „nincs adattól”.
  const [pregameOwnRosterChecked, setPregameOwnRosterChecked] = useState(false);
  const [pregameOpponentRosterChecked, setPregameOpponentRosterChecked] = useState(false);
  const [pregamePressureWeight, setPregamePressureWeight] = useState(34);
  const [pregamePerimeterWeight, setPregamePerimeterWeight] = useState(33);
  const [pregameEfficiencyInputs, setPregameEfficiencyInputs] = useState<PregameEfficiencyInputs>({
    ownPossessions: 70,
    ownThreeSharePct: 35,
    ownFtRatePct: 25,
    ownTovRatePct: 14,
    ownOrebBonusPct: 5,
    ownTwoPct: 50,
    ownThreePct: 33,
    ownFtPct: 75,
    opponentPossessions: 70,
    opponentThreeSharePct: 35,
    opponentFtRatePct: 25,
    opponentTovRatePct: 14,
    opponentOrebBonusPct: 5,
    opponentTwoPct: 50,
    opponentThreePct: 33,
    opponentFtPct: 75,
  });
  const [showOwnInjuryPicker, setShowOwnInjuryPicker] = useState(false);
  const [showOpponentInjuryPicker, setShowOpponentInjuryPicker] = useState(false);

  const handleToggleOwnInjury = (playerId: string) => {
    setPregameOwnInjuries(prev => (prev.includes(playerId) ? prev.filter(id => id !== playerId) : [...prev, playerId]));
  };
  const handleToggleOpponentInjury = (playerId: string) => {
    setPregameOpponentInjuries(prev =>
      prev.includes(playerId) ? prev.filter(id => id !== playerId) : [...prev, playerId]
    );
  };

  const pregameOwnRosterOptions = useMemo(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all') return [];
    return activeSeasonPlayers
      .filter(player => String(player.teamId ?? '') === String(resolvedTeamId))
      .map(player => ({
        id: player.id,
        name: player.name,
        position: mapPosition(player.position),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'hu'));
  }, [activeSeasonPlayers, resolvedTeamId]);

  const pregameOpponentRosterOptions = useMemo(() => {
    if (!selectedOpponentTeamId) return [];
    return activeSeasonPlayers
      .filter(player => String(player.teamId ?? '') === String(selectedOpponentTeamId))
      .map(player => ({
        id: player.id,
        name: player.name,
        position: mapPosition(player.position),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'hu'));
  }, [activeSeasonPlayers, selectedOpponentTeamId]);

  useEffect(() => {
    setPregameOwnInjuries([]);
    setPregameOwnRosterChecked(false);
    setShowOwnInjuryPicker(false);
  }, [resolvedTeamId]);

  useEffect(() => {
    setPregameOpponentInjuries([]);
    setPregameOpponentRosterChecked(false);
    setShowOpponentInjuryPicker(false);
  }, [selectedOpponentTeamId]);

  const pregameOwnInjuryNames = useMemo(() => {
    return pregameOwnInjuries
      .map(playerId => seasonPlayerMap.get(playerId)?.name)
      .filter((name): name is string => Boolean(name));
  }, [pregameOwnInjuries, seasonPlayerMap]);

  const pregameOpponentInjuryNames = useMemo(() => {
    return pregameOpponentInjuries
      .map(playerId => seasonPlayerMap.get(playerId)?.name)
      .filter((name): name is string => Boolean(name));
  }, [pregameOpponentInjuries, seasonPlayerMap]);

  const pregameInjuryContext = useMemo(() => {
    const hasOwn = pregameOwnInjuryNames.length > 0;
    const hasOpponent = pregameOpponentInjuryNames.length > 0;
    if (!hasOwn && !hasOpponent) return undefined;
    return {
      own: pregameOwnInjuryNames,
      opponent: pregameOpponentInjuryNames,
    };
  }, [pregameOpponentInjuryNames, pregameOwnInjuryNames]);

  type HeadToHeadGame = { ownGameId: string; opponentGameId: string | null; timestamp: number };

  const latestHeadToHeadGame = useMemo<HeadToHeadGame | null>(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all' || !selectedOpponentTeamId) return null;
    const ownGames = teamGamePlayerRows.get(resolvedTeamId);
    if (!ownGames || ownGames.size === 0) return null;
    const opponentGames = teamGamePlayerRows.get(selectedOpponentTeamId);

    const rowsToTimestamp = (rows: GamePlayerStatRow[]) => {
      return rows.reduce((max, row) => {
        if (!row.games?.date) return max;
        const value = new Date(row.games.date).getTime();
        return Number.isFinite(value) && value > max ? value : max;
      }, 0);
    };

    const findOpponentGameIdByTimestamp = (target: number) => {
      if (!opponentGames || !target) return null;
      let bestGameId: string | null = null;
      let bestDelta = Number.POSITIVE_INFINITY;
      opponentGames.forEach((rows, gameId) => {
        if (!rows || rows.length === 0) return;
        const ts = rowsToTimestamp(rows);
        if (!ts) return;
        const delta = Math.abs(ts - target);
        const withinWindow = delta <= HEAD_TO_HEAD_MATCH_WINDOW_MS;
        if (withinWindow && delta < bestDelta) {
          bestGameId = gameId;
          bestDelta = delta;
        }
      });
      return bestGameId;
    };

    let latest: HeadToHeadGame | null = null;
    ownGames.forEach((rows, gameId) => {
      if (!rows || rows.length === 0) return;
      const pointsMap = gameTeamPoints.get(gameId);
      if (!pointsMap || !pointsMap.has(selectedOpponentTeamId)) return;
      const timestamp = rowsToTimestamp(rows);
      if (!timestamp) return;

      let opponentGameId: string | null = opponentGames?.has(gameId) ? gameId : null;
      if (!opponentGameId) {
        opponentGameId = findOpponentGameIdByTimestamp(timestamp);
      }

      if (!latest || timestamp > latest.timestamp) {
        latest = { ownGameId: gameId, opponentGameId, timestamp };
      }
    });

    return latest;
  }, [gameTeamPoints, resolvedTeamId, selectedOpponentTeamId, teamGamePlayerRows]);

  const selectedGameOpponentTeamId = useMemo(() => {
    if (!selectedGame) return null;
    const resolveFromGame = (gameId?: string | null) => {
      if (!gameId) return null;
      const byTeam = gameTeamPoints.get(gameId);
      if (!byTeam) return null;
      const candidate = Array.from(byTeam.keys()).find(id => id !== resolvedTeamId);
      return candidate ?? null;
    };
    return resolveFromGame(selectedGame.opponentGameId) ?? resolveFromGame(selectedGame.id);
  }, [gameTeamPoints, resolvedTeamId, selectedGame]);

  const shouldUseHistoricalPregameSnapshot = useMemo(() => {
    if (!selectedGame || !selectedOpponentTeamId || !selectedGameOpponentTeamId) return false;
    return selectedOpponentTeamId === selectedGameOpponentTeamId;
  }, [selectedGame, selectedGameOpponentTeamId, selectedOpponentTeamId]);

  const excludeOwnPregameGameId = shouldUseHistoricalPregameSnapshot
    ? selectedGame?.id ?? latestHeadToHeadGame?.ownGameId ?? null
    : latestHeadToHeadGame?.ownGameId ?? null;
  const excludeOpponentPregameGameId = shouldUseHistoricalPregameSnapshot
    ? selectedGame?.opponentGameId
        ?? selectedGame?.id
        ?? latestHeadToHeadGame?.opponentGameId
        ?? latestHeadToHeadGame?.ownGameId
        ?? null
    : latestHeadToHeadGame?.opponentGameId ?? latestHeadToHeadGame?.ownGameId ?? null;

  const pregameBenchmarks = useMemo(() => {
    if (teamSeasonStats.length === 0) return null;
    const pregameTeams: PregameTeamSeasonStat[] = teamSeasonStats.map(team => ({
      teamId: team.teamId,
      teamName: team.teamName,
      league: team.league,
      season: team.season,
      games: team.games,
      pointsFor: team.pointsFor,
      pointsAgainst: team.pointsAgainst,
      fga2: team.fga2,
      fgm2: team.fgm2,
      fga3: team.fga3,
      fgm3: team.fgm3,
      fta: team.fta,
      ftm: team.ftm,
      oreb: team.oreb,
      dreb: team.dreb,
      ast: team.ast,
      tov: team.tov,
      stl: team.stl,
      blk: team.blk,
      fouls: team.fouls,
      val: team.val,
      opponent: team.opponent,
    }));
    return buildPregameBenchmarks(pregameTeams);
  }, [teamSeasonStats]);

  const buildRecentTeamStat = useMemo(() => {
    return (
      teamId: string,
      options?: {
        excludeGameId?: string | null;
      }
    ): PregameTeamSeasonStat | null => {
      if (!teamId || teamId === 'all') return null;
      const meta = teamSeasonStats.find(team => team.teamId === teamId);
      if (!meta) return null;
      const recentGameIds = recentGameIdsByTeam.get(teamId) ?? [];
      const excludeGameId = options?.excludeGameId ?? null;
      const filteredRecentIds = excludeGameId
        ? recentGameIds.filter(id => id !== excludeGameId)
        : recentGameIds;
      if (filteredRecentIds.length < MIN_RECENT_GAMES_TEAM) return null;
      const recentGameSet = new Set(filteredRecentIds);

      const totals = {
        pointsFor: 0,
        fga2: 0,
        fgm2: 0,
        fga3: 0,
        fgm3: 0,
        fta: 0,
        ftm: 0,
        oreb: 0,
        dreb: 0,
        ast: 0,
        tov: 0,
        stl: 0,
        blk: 0,
        fouls: 0,
        val: 0,
      };

      playerGameStats.forEach(row => {
        if (!recentGameSet.has(row.game_id)) return;
        const rowTeamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
        if (rowTeamId !== teamId) return;

        totals.pointsFor += row.points || 0;
        totals.fga2 += (row.close_attempted || 0) + (row.mid_attempted || 0);
        totals.fgm2 += (row.close_made || 0) + (row.mid_made || 0);
        totals.fga3 += row.three_attempted || 0;
        totals.fgm3 += row.three_made || 0;
        totals.fta += row.free_throw_attempted || 0;
        totals.ftm += row.free_throw_made || 0;
        totals.oreb += row.offensive_rebounds || 0;
        totals.dreb += row.defensive_rebounds || 0;
        totals.ast += row.assists || 0;
        totals.tov += row.turnovers || 0;
        totals.stl += row.steals || 0;
        totals.blk += row.blocks || 0;
        totals.fouls += row.fouls_committed || 0;
        totals.val += row.valuation || 0;
      });

      const { pointsAgainst, countedGames } = sumPointsAgainst(teamId, filteredRecentIds, leagueGameScores.byGame);

      const gamesCount = countedGames > 0 ? countedGames : recentGameIds.length;

      return {
        teamId: meta.teamId,
        teamName: meta.teamName,
        league: meta.league,
        season: meta.season,
        games: gamesCount,
        pointsFor: totals.pointsFor,
        pointsAgainst,
        fga2: totals.fga2,
        fgm2: totals.fgm2,
        fga3: totals.fga3,
        fgm3: totals.fgm3,
        fta: totals.fta,
        ftm: totals.ftm,
        oreb: totals.oreb,
        dreb: totals.dreb,
        ast: totals.ast,
        tov: totals.tov,
        stl: totals.stl,
        blk: totals.blk,
        fouls: totals.fouls,
        val: totals.val,
        opponent: sumOpponentBoxes(filteredRecentIds.map(gameId => leagueOpponentBoxes.byGame.get(gameId))),
      };
    };
  }, [MIN_RECENT_GAMES_TEAM, leagueGameScores, leagueOpponentBoxes, playerGameStats, playerTeamMap, recentGameIdsByTeam, teamSeasonStats]);

  const pregameOwnTeam = useMemo<PregameTeamSeasonStat | null>(() => {
    const recentSnapshot = useRecentFormPregame
      ? buildRecentTeamStat(resolvedTeamId, {
        excludeGameId: excludeOwnPregameGameId,
      })
      : null;

    const fallbackSeason: PregameTeamSeasonStat | null = selectedTeamStats
      ? {
          teamId: selectedTeamStats.teamId,
          teamName: selectedTeamStats.teamName,
          league: selectedTeamStats.league,
          season: selectedTeamStats.season,
          games: selectedTeamStats.games,
          pointsFor: selectedTeamStats.pointsFor,
          pointsAgainst: selectedTeamStats.pointsAgainst,
          fga2: selectedTeamStats.fga2,
          fgm2: selectedTeamStats.fgm2,
          fga3: selectedTeamStats.fga3,
          fgm3: selectedTeamStats.fgm3,
          fta: selectedTeamStats.fta,
          ftm: selectedTeamStats.ftm,
          oreb: selectedTeamStats.oreb,
          dreb: selectedTeamStats.dreb,
          ast: selectedTeamStats.ast,
          tov: selectedTeamStats.tov,
          stl: selectedTeamStats.stl,
          blk: selectedTeamStats.blk,
          fouls: selectedTeamStats.fouls,
          val: selectedTeamStats.val,
          opponent: selectedTeamStats.opponent,
        }
      : null;

    let seasonBase = fallbackSeason;
    if (!seasonBase) return null;

    const shouldAdjustSeasonAggregate = Boolean(
      excludeOwnPregameGameId && (!useRecentFormPregame || !recentSnapshot)
    );

    if (shouldAdjustSeasonAggregate) {
      seasonBase = subtractGameFromTeamAggregate(
        seasonBase,
        resolvedTeamId,
        excludeOwnPregameGameId,
        teamGamePlayerRows,
        leagueGameScores.byGame,
        leagueOpponentBoxes.byGame
      );
    }

    if (!useRecentFormPregame || !recentSnapshot) return seasonBase;

    const recentWeight = computeRecentBlendWeight(recentSnapshot.games || 0, seasonBase.games || 0);
    if (recentWeight <= 0) return seasonBase;

    return blendPregameTeamStats(seasonBase, recentSnapshot, recentWeight);
  }, [
    buildRecentTeamStat,
    excludeOwnPregameGameId,
    leagueGameScores,
    leagueOpponentBoxes,
    resolvedTeamId,
    selectedTeamStats,
    teamGamePlayerRows,
    useRecentFormPregame,
  ]);

  const pregameOpponentTeam = useMemo<PregameTeamSeasonStat | null>(() => {
    if (!selectedOpponentTeamId || selectedOpponentTeamId === resolvedTeamId) return null;

    const recentSnapshot = useRecentFormPregame
      ? buildRecentTeamStat(selectedOpponentTeamId, {
        excludeGameId: excludeOpponentPregameGameId,
      }) ?? null
      : null;

    const seasonAggregate = teamSeasonStats.find(team => team.teamId === selectedOpponentTeamId);
    const fallbackSeason: PregameTeamSeasonStat | null = seasonAggregate
      ? {
          teamId: seasonAggregate.teamId,
          teamName: seasonAggregate.teamName,
          league: seasonAggregate.league,
          season: seasonAggregate.season,
          games: seasonAggregate.games,
          pointsFor: seasonAggregate.pointsFor,
          pointsAgainst: seasonAggregate.pointsAgainst,
          fga2: seasonAggregate.fga2,
          fgm2: seasonAggregate.fgm2,
          fga3: seasonAggregate.fga3,
          fgm3: seasonAggregate.fgm3,
          fta: seasonAggregate.fta,
          ftm: seasonAggregate.ftm,
          oreb: seasonAggregate.oreb,
          dreb: seasonAggregate.dreb,
          ast: seasonAggregate.ast,
          tov: seasonAggregate.tov,
          stl: seasonAggregate.stl,
          blk: seasonAggregate.blk,
          fouls: seasonAggregate.fouls,
          val: seasonAggregate.val,
          opponent: seasonAggregate.opponent,
        }
      : null;

    let seasonBase = fallbackSeason;
    if (!seasonBase) return null;

    const shouldAdjustSeasonAggregate = Boolean(
      excludeOpponentPregameGameId && (!useRecentFormPregame || !recentSnapshot)
    );

    if (shouldAdjustSeasonAggregate) {
      seasonBase = subtractGameFromTeamAggregate(
        seasonBase,
        selectedOpponentTeamId,
        excludeOpponentPregameGameId,
        teamGamePlayerRows,
        leagueGameScores.byGame,
        leagueOpponentBoxes.byGame
      );
    }

    if (!useRecentFormPregame || !recentSnapshot) return seasonBase;

    const recentWeight = computeRecentBlendWeight(recentSnapshot.games || 0, seasonBase.games || 0);
    if (recentWeight <= 0) return seasonBase;

    return blendPregameTeamStats(seasonBase, recentSnapshot, recentWeight);
  }, [
    buildRecentTeamStat,
    excludeOpponentPregameGameId,
    leagueGameScores,
    leagueOpponentBoxes,
    resolvedTeamId,
    selectedOpponentTeamId,
    teamGamePlayerRows,
    teamSeasonStats,
    useRecentFormPregame,
  ]);

  // Szezonalapú pregame keret: a csapat szezon-sorai, a megadott meccs
  // kivonásával (meccs előtti állapot) és a minimális mintaszűréssel. A Pre-game
  // fül és a post-game reflexió (a fültől független pre-game kontextus) közös alapja.
  const buildSeasonPregameRoster = useCallback(
    (teamId: string, excludeGameId: string | null | undefined): PlayerSeasonStat[] =>
      subtractGameFromPlayerAggregates(
        activeSeasonPlayers
        .filter(player => player.teamId === teamId)
        .filter(player => hasSampleForPregame(player.gamesPlayed || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR))
        .map(player => {
          const positionInfo = mapPositionInfo(player.position);
          return {
            playerId: player.id,
            name: player.name,
            ...positionInfo,
            heightCm: player.height || undefined,
            games: player.gamesPlayed || 0,
            minutes: player.minutes || 0,
            points: player.points || 0,
            fga2: (player.shooting?.close?.attempted || 0) + (player.shooting?.mid?.attempted || 0),
            fgm2: (player.shooting?.close?.made || 0) + (player.shooting?.mid?.made || 0),
            fga3: player.shooting?.three?.attempted || 0,
            fgm3: player.shooting?.three?.made || 0,
            fta: player.shooting?.freeThrow?.attempted || 0,
            ftm: player.shooting?.freeThrow?.made || 0,
            oreb: player.rebounds?.offensive || 0,
            dreb: player.rebounds?.defensive || 0,
            ast: player.assists || 0,
            tov: player.turnovers || 0,
            stl: player.steals || 0,
            blk: player.blocks || 0,
            val: (() => {
              const totalValuation = (player.valuation || 0) * (player.gamesPlayed || 0);
              return totalValuation > 0 ? totalValuation : computeTotalValuation(player);
            })(),
            roles: rolesByPlayerId.get(player.id) ?? [],
          };
        }),
        teamId,
        excludeGameId,
        teamGamePlayerRows
      )
        .filter(player => hasSampleForPregame(player.games || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR)),
    [MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR, activeSeasonPlayers, rolesByPlayerId, teamGamePlayerRows]
  );

  // A teljes pregame keret (a hiányzókkal együtt): a pozíciós matchup és a
  // hiányzó-hatás ebből számol; a többi nézet az elérhető listát kapja.
  const pregameOpponentFullRoster = useMemo<PlayerSeasonStat[]>(() => {
    if (!selectedOpponentTeamId) return [];

    const excludeGameId = shouldUseHistoricalPregameSnapshot ? excludeOpponentPregameGameId : null;

    const buildFromSeason = () => buildSeasonPregameRoster(selectedOpponentTeamId, excludeGameId);

    const seasonPlayers = buildFromSeason();
    if (!useRecentFormPregame) return seasonPlayers;

    const recentGameIds = recentGameIdsByTeam.get(selectedOpponentTeamId) ?? [];
    const filteredRecentIds = excludeGameId
      ? recentGameIds.filter(id => id !== excludeGameId)
      : recentGameIds;
    if (filteredRecentIds.length < MIN_RECENT_GAMES_TEAM) return seasonPlayers;
    const recentGameSet = new Set(filteredRecentIds);
    const statsMap = new Map<string, PlayerSeasonStat>();
    const gamesMap = new Map<string, Set<string>>();

    playerGameStats.forEach(row => {
      if (!recentGameSet.has(row.game_id)) return;
      const teamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
      if (teamId !== selectedOpponentTeamId) return;
      if (seasonPlayerMap.get(row.player_id)?.isActive === false) return;

      const positionInfo = mapPositionInfo(seasonPlayerMap.get(row.player_id)?.position ?? undefined);
      const base = statsMap.get(row.player_id) ?? {
        playerId: row.player_id,
        name: seasonPlayerMap.get(row.player_id)?.name ?? row.player_id,
        ...positionInfo,
        heightCm: seasonPlayerMap.get(row.player_id)?.height || undefined,
        games: 0,
        minutes: 0,
        points: 0,
        fga2: 0,
        fgm2: 0,
        fga3: 0,
        fgm3: 0,
        fta: 0,
        ftm: 0,
        oreb: 0,
        dreb: 0,
        ast: 0,
        tov: 0,
        stl: 0,
        blk: 0,
        val: 0,
        roles: rolesByPlayerId.get(row.player_id) ?? [],
      };

      base.minutes += row.minutes || 0;
      base.points += row.points || 0;
      base.fga2 += (row.close_attempted || 0) + (row.mid_attempted || 0);
      base.fgm2 += (row.close_made || 0) + (row.mid_made || 0);
      base.fga3 += row.three_attempted || 0;
      base.fgm3 += row.three_made || 0;
      base.fta += row.free_throw_attempted || 0;
      base.ftm += row.free_throw_made || 0;
      base.oreb += row.offensive_rebounds || 0;
      base.dreb += row.defensive_rebounds || 0;
      base.ast += row.assists || 0;
      base.tov += row.turnovers || 0;
      base.stl += row.steals || 0;
      base.blk += row.blocks || 0;
      base.val += row.valuation || 0;
      statsMap.set(row.player_id, base);

      if (!gamesMap.has(row.player_id)) gamesMap.set(row.player_id, new Set());
      gamesMap.get(row.player_id)!.add(row.game_id);
    });

    const recentPlayers = Array.from(statsMap.values())
      .map(player => ({
        ...player,
        games: gamesMap.get(player.playerId)?.size ?? 0,
      }))
      .filter(player => hasSampleForPregame(player.games || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR))
      .filter(player => seasonPlayerMap.get(player.playerId)?.isActive !== false);

    const seasonGames = Math.max(...seasonPlayers.map(player => player.games || 0), 0);
    const recentWeight = computeRecentBlendWeight(filteredRecentIds.length, seasonGames);
    if (recentWeight <= 0 || recentPlayers.length === 0) return seasonPlayers;
    return blendPregamePlayers(seasonPlayers, recentPlayers, recentWeight)
      .filter(player => hasSampleForPregame(player.games || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR));
  }, [
    MIN_PREGAME_GAMES,
    MIN_PREGAME_GAMES_FLOOR,
    MIN_RECENT_GAMES_TEAM,
    buildSeasonPregameRoster,
    excludeOpponentPregameGameId,
    playerGameStats,
    playerTeamMap,
    recentGameIdsByTeam,
    rolesByPlayerId,
    seasonPlayerMap,
    selectedOpponentTeamId,
    shouldUseHistoricalPregameSnapshot,
    useRecentFormPregame,
  ]);

  const pregameOpponentPlayers = useMemo<PlayerSeasonStat[]>(() => {
    const injurySet = new Set(pregameOpponentInjuries);
    return pregameOpponentFullRoster.filter(player => !injurySet.has(player.playerId));
  }, [pregameOpponentInjuries, pregameOpponentFullRoster]);

  const pregameOpponentInjuredPlayers = useMemo<PlayerSeasonStat[]>(() => {
    const injurySet = new Set(pregameOpponentInjuries);
    return pregameOpponentFullRoster.filter(player => injurySet.has(player.playerId));
  }, [pregameOpponentInjuries, pregameOpponentFullRoster]);

  // A teljes pregame keret (a hiányzókkal együtt): a pozíciós matchup és a
  // hiányzó-hatás ebből számol; a többi nézet az elérhető listát kapja.
  const pregameOwnFullRoster = useMemo<PlayerSeasonStat[]>(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all') return [];

    const excludeGameId = shouldUseHistoricalPregameSnapshot ? excludeOwnPregameGameId : null;

    const buildFromSeason = () => buildSeasonPregameRoster(resolvedTeamId, excludeGameId);

    const seasonPlayers = buildFromSeason();
    if (!useRecentFormPregame) return seasonPlayers;

    const recentGameIds = recentGameIdsByTeam.get(resolvedTeamId) ?? [];
    const filteredRecentIds = excludeGameId
      ? recentGameIds.filter(id => id !== excludeGameId)
      : recentGameIds;
    if (filteredRecentIds.length < MIN_RECENT_GAMES_TEAM) return seasonPlayers;
    const recentGameSet = new Set(filteredRecentIds);
    const statsMap = new Map<string, PlayerSeasonStat>();
    const gamesMap = new Map<string, Set<string>>();

    playerGameStats.forEach(row => {
      if (!recentGameSet.has(row.game_id)) return;
      const teamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
      if (teamId !== resolvedTeamId) return;
      if (seasonPlayerMap.get(row.player_id)?.isActive === false) return;

      const positionInfo = mapPositionInfo(seasonPlayerMap.get(row.player_id)?.position ?? undefined);
      const base = statsMap.get(row.player_id) ?? {
        playerId: row.player_id,
        name: seasonPlayerMap.get(row.player_id)?.name ?? row.player_id,
        ...positionInfo,
        heightCm: seasonPlayerMap.get(row.player_id)?.height || undefined,
        games: 0,
        minutes: 0,
        points: 0,
        fga2: 0,
        fgm2: 0,
        fga3: 0,
        fgm3: 0,
        fta: 0,
        ftm: 0,
        oreb: 0,
        dreb: 0,
        ast: 0,
        tov: 0,
        stl: 0,
        blk: 0,
        val: 0,
        roles: rolesByPlayerId.get(row.player_id) ?? [],
      };

      base.minutes += row.minutes || 0;
      base.points += row.points || 0;
      base.fga2 += (row.close_attempted || 0) + (row.mid_attempted || 0);
      base.fgm2 += (row.close_made || 0) + (row.mid_made || 0);
      base.fga3 += row.three_attempted || 0;
      base.fgm3 += row.three_made || 0;
      base.fta += row.free_throw_attempted || 0;
      base.ftm += row.free_throw_made || 0;
      base.oreb += row.offensive_rebounds || 0;
      base.dreb += row.defensive_rebounds || 0;
      base.ast += row.assists || 0;
      base.tov += row.turnovers || 0;
      base.stl += row.steals || 0;
      base.blk += row.blocks || 0;
      base.val += row.valuation || 0;
      statsMap.set(row.player_id, base);

      if (!gamesMap.has(row.player_id)) gamesMap.set(row.player_id, new Set());
      gamesMap.get(row.player_id)!.add(row.game_id);
    });

    const recentPlayers = Array.from(statsMap.values())
      .map(player => ({
        ...player,
        games: gamesMap.get(player.playerId)?.size ?? 0,
      }))
      .filter(player => hasSampleForPregame(player.games || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR))
      .filter(player => seasonPlayerMap.get(player.playerId)?.isActive !== false);

    const seasonGames = Math.max(...seasonPlayers.map(player => player.games || 0), 0);
    const recentWeight = computeRecentBlendWeight(filteredRecentIds.length, seasonGames);
    if (recentWeight <= 0 || recentPlayers.length === 0) return seasonPlayers;
    return blendPregamePlayers(seasonPlayers, recentPlayers, recentWeight)
      .filter(player => hasSampleForPregame(player.games || 0, MIN_PREGAME_GAMES, MIN_PREGAME_GAMES_FLOOR));
  }, [
    MIN_PREGAME_GAMES,
    MIN_PREGAME_GAMES_FLOOR,
    MIN_RECENT_GAMES_TEAM,
    buildSeasonPregameRoster,
    excludeOwnPregameGameId,
    playerGameStats,
    playerTeamMap,
    recentGameIdsByTeam,
    resolvedTeamId,
    rolesByPlayerId,
    seasonPlayerMap,
    shouldUseHistoricalPregameSnapshot,
    useRecentFormPregame,
  ]);

  const pregameOwnPlayers = useMemo<PlayerSeasonStat[]>(() => {
    const injurySet = new Set(pregameOwnInjuries);
    return pregameOwnFullRoster.filter(player => !injurySet.has(player.playerId));
  }, [pregameOwnInjuries, pregameOwnFullRoster]);

  const pregameOwnInjuredPlayers = useMemo<PlayerSeasonStat[]>(() => {
    const injurySet = new Set(pregameOwnInjuries);
    return pregameOwnFullRoster.filter(player => injurySet.has(player.playerId));
  }, [pregameOwnInjuries, pregameOwnFullRoster]);

  // A hiányzó-hatást a `@core` modell számolja (nettó, pótlással és
  // meccsaránnyal); ide csak a megjelölt játékosok szezon-sorai kerülnek.
  const pregameInjuries = useMemo(() => ({
    own: { checked: pregameOwnRosterChecked, markedCount: pregameOwnInjuries.length, players: pregameOwnInjuredPlayers },
    opponent: { checked: pregameOpponentRosterChecked, markedCount: pregameOpponentInjuries.length, players: pregameOpponentInjuredPlayers },
  }), [
    pregameOpponentInjuredPlayers,
    pregameOpponentInjuries,
    pregameOpponentRosterChecked,
    pregameOwnInjuredPlayers,
    pregameOwnInjuries,
    pregameOwnRosterChecked,
  ]);

  // Mérkőzés-kontextus (pályaválasztó, mérleg, forma, H2H, hazai módosító) a
  // bajnoki fixture-ökből; történeti nézetben csak a kiválasztott meccs előtti
  // eredmények, a pályaválasztó a kiválasztott meccsé.
  const pregameMatchContext = useMemo(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all' || !selectedOpponentTeamId) return null;
    const historical = shouldUseHistoricalPregameSnapshot && selectedGame ? selectedGame : null;
    return buildPregameMatchContext({
      playedFixtures: seasonPlayedFixtures.map(fixture => ({
        homeTeamId: fixture.home_team_id,
        awayTeamId: fixture.away_team_id,
        date: fixture.game_date,
        homeScore: fixture.home_score,
        awayScore: fixture.away_score,
      })),
      scheduledFixtures: seasonFixtures.map(fixture => ({
        homeTeamId: fixture.home_team_id,
        awayTeamId: fixture.away_team_id,
        date: fixture.game_date,
      })),
      ownTeamId: resolvedTeamId,
      opponentTeamId: selectedOpponentTeamId,
      beforeDate: historical?.date ?? null,
      asOfDate: new Date().toISOString().split('T')[0],
      venueOverride: historical ? { venue: historical.homeAway, date: historical.date } : null,
    });
  }, [resolvedTeamId, seasonFixtures, seasonPlayedFixtures, selectedGame, selectedOpponentTeamId, shouldUseHistoricalPregameSnapshot]);

  // A PER* skála viszonyítási pontja: a liga (minden csapat) PER*-átlaga.
  const leagueProxyPerAverage = useMemo(() => {
    if (seasonPlayers.length === 0) return null;
    const teamGames = Math.max(...seasonPlayers.map(player => player.gamesPlayed || 0), 0);
    return computeLeagueProxyPerAverage(
      seasonPlayers.map(player => ({
        games: player.gamesPlayed || 0,
        minutes: player.minutes || 0,
        points: player.points || 0,
        ast: player.assists || 0,
        stl: player.steals || 0,
        blk: player.blocks || 0,
        tov: player.turnovers || 0,
        oreb: player.rebounds?.offensive || 0,
        dreb: player.rebounds?.defensive || 0,
      })),
      teamGames
    );
  }, [seasonPlayers]);

  // A post-game Reflexió és a pre-game fókusz realizációja a Pre-game fül
  // állapotától függetlenül: a post-game meccs ellenfelének pre-game riportja a
  // meccs előtti állapotból (mindkét csapat szezon-aggregátumából és keretéből
  // kivonva ez a meccs), szezonalapon – a fül forma-súlyozása, hiányzói és
  // választása nem hat rá. A post-game csak az X-faktor kulcsait, címkéit és a
  // kockázati jelzőket használja, ezek csapatszintű adatból jönnek.
  const postgamePregameXFactorContext = useMemo(() => {
    if (!selectedGame || !selectedGameOpponentTeamId || !pregameBenchmarks) return undefined;
    if (!resolvedTeamId || resolvedTeamId === 'all' || selectedGameOpponentTeamId === resolvedTeamId) return undefined;
    const ownAggregate = teamSeasonStats.find(team => team.teamId === resolvedTeamId);
    const opponentAggregate = teamSeasonStats.find(team => team.teamId === selectedGameOpponentTeamId);
    if (!ownAggregate || !opponentAggregate) return undefined;

    const toPregameTeam = (team: typeof ownAggregate): PregameTeamSeasonStat => ({
      teamId: team.teamId,
      teamName: team.teamName,
      league: team.league,
      season: team.season,
      games: team.games,
      pointsFor: team.pointsFor,
      pointsAgainst: team.pointsAgainst,
      fga2: team.fga2,
      fgm2: team.fgm2,
      fga3: team.fga3,
      fgm3: team.fgm3,
      fta: team.fta,
      ftm: team.ftm,
      oreb: team.oreb,
      dreb: team.dreb,
      ast: team.ast,
      tov: team.tov,
      stl: team.stl,
      blk: team.blk,
      fouls: team.fouls,
      val: team.val,
      opponent: team.opponent,
    });
    // Ugyanazok a meccs-azonosítók, mint a Pre-game fül történeti nézetében.
    const ownGameId = selectedGame.id;
    const opponentGameId = selectedGame.opponentGameId ?? selectedGame.id;
    const beforeGame = (team: PregameTeamSeasonStat, teamId: string, gameId: string) =>
      subtractGameFromTeamAggregate(team, teamId, gameId, teamGamePlayerRows, leagueGameScores.byGame, leagueOpponentBoxes.byGame);

    const opponentPlayers = buildSeasonPregameRoster(selectedGameOpponentTeamId, opponentGameId);
    if (opponentPlayers.length === 0) return undefined;
    return analyzePreGameScouting(
      beforeGame(toPregameTeam(opponentAggregate), selectedGameOpponentTeamId, opponentGameId),
      opponentPlayers,
      beforeGame(toPregameTeam(ownAggregate), resolvedTeamId, ownGameId),
      pregameBenchmarks,
      buildSeasonPregameRoster(resolvedTeamId, ownGameId)
    ).xFactorContext;
  }, [
    buildSeasonPregameRoster,
    leagueGameScores,
    leagueOpponentBoxes,
    pregameBenchmarks,
    resolvedTeamId,
    selectedGame,
    selectedGameOpponentTeamId,
    teamGamePlayerRows,
    teamSeasonStats,
  ]);

  const pregameReport = useMemo(() => {
    if (!pregameBenchmarks || !pregameOwnTeam || !pregameOpponentTeam) return null;
    if (pregameOpponentPlayers.length === 0) return null;
    return analyzePreGameScouting(
      pregameOpponentTeam,
      pregameOpponentPlayers,
      pregameOwnTeam,
      pregameBenchmarks,
      pregameOwnPlayers,
      pregameInjuryContext,
      {
        own: teamSeasonShotSummary,
        opponent: opponentSeasonShotSummary,
        league: leagueSeasonShotSummary,
        ownAllowed: teamAllowedSeasonShotSummary,
        opponentAllowed: opponentAllowedSeasonShotSummary,
      },
      {
        matchContext: pregameMatchContext,
        injuries: pregameInjuries,
        leagueProxyPerAverage,
      }
    );
  }, [
    leagueProxyPerAverage,
    pregameBenchmarks,
    pregameInjuryContext,
    pregameInjuries,
    pregameMatchContext,
    pregameOpponentPlayers,
    pregameOpponentTeam,
    pregameOwnPlayers,
    pregameOwnTeam,
    teamSeasonShotSummary,
    opponentSeasonShotSummary,
    teamAllowedSeasonShotSummary,
    opponentAllowedSeasonShotSummary,
    leagueSeasonShotSummary,
  ]);

  // Fejlesztői debug-log: a forgatókönyvek nyers inputjai (a riport exportja a
  // „Forgatókönyv nyers inputok” táblában ugyanezt mutatja).
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || !pregameReport?.scenarioDiagnostics) return;
    console.debug('[pregame] forgatókönyv-inputok', pregameReport.scenarioDiagnostics);
  }, [pregameReport]);

  const pregameEfficiencyBaseline = useMemo(() => {
    if (!pregameOwnTeam || !pregameOpponentTeam) return null;
    return {
      own: buildPregameEfficiencyBaseline(pregameOwnTeam),
      opponent: buildPregameEfficiencyBaseline(pregameOpponentTeam),
    };
  }, [pregameOpponentTeam, pregameOwnTeam]);

  useEffect(() => {
    if (!pregameEfficiencyBaseline) return;
    setPregameEfficiencyInputs({
      ownPossessions: pregameEfficiencyBaseline.own.possessions,
      ownThreeSharePct: pregameEfficiencyBaseline.own.threeSharePct,
      ownFtRatePct: pregameEfficiencyBaseline.own.ftRatePct,
      ownTovRatePct: pregameEfficiencyBaseline.own.tovRatePct,
      ownOrebBonusPct: pregameEfficiencyBaseline.own.orebBonusPct,
      ownTwoPct: pregameEfficiencyBaseline.own.twoPct,
      ownThreePct: pregameEfficiencyBaseline.own.threePct,
      ownFtPct: pregameEfficiencyBaseline.own.ftPct,
      opponentPossessions: pregameEfficiencyBaseline.opponent.possessions,
      opponentThreeSharePct: pregameEfficiencyBaseline.opponent.threeSharePct,
      opponentFtRatePct: pregameEfficiencyBaseline.opponent.ftRatePct,
      opponentTovRatePct: pregameEfficiencyBaseline.opponent.tovRatePct,
      opponentOrebBonusPct: pregameEfficiencyBaseline.opponent.orebBonusPct,
      opponentTwoPct: pregameEfficiencyBaseline.opponent.twoPct,
      opponentThreePct: pregameEfficiencyBaseline.opponent.threePct,
      opponentFtPct: pregameEfficiencyBaseline.opponent.ftPct,
    });
  }, [pregameEfficiencyBaseline]);

  const pregameEfficiencyModel = useMemo(() => {
    if (!pregameEfficiencyBaseline) return null;
    const own = projectPregameEfficiency(pregameEfficiencyBaseline.own, {
      possessions: pregameEfficiencyInputs.ownPossessions,
      threeSharePct: pregameEfficiencyInputs.ownThreeSharePct,
      ftRatePct: pregameEfficiencyInputs.ownFtRatePct,
      tovRatePct: pregameEfficiencyInputs.ownTovRatePct,
      orebBonusPct: pregameEfficiencyInputs.ownOrebBonusPct,
      twoPct: pregameEfficiencyInputs.ownTwoPct,
      threePct: pregameEfficiencyInputs.ownThreePct,
      ftPct: pregameEfficiencyInputs.ownFtPct,
    });
    const opponent = projectPregameEfficiency(pregameEfficiencyBaseline.opponent, {
      possessions: pregameEfficiencyInputs.opponentPossessions,
      threeSharePct: pregameEfficiencyInputs.opponentThreeSharePct,
      ftRatePct: pregameEfficiencyInputs.opponentFtRatePct,
      tovRatePct: pregameEfficiencyInputs.opponentTovRatePct,
      orebBonusPct: pregameEfficiencyInputs.opponentOrebBonusPct,
      twoPct: pregameEfficiencyInputs.opponentTwoPct,
      threePct: pregameEfficiencyInputs.opponentThreePct,
      ftPct: pregameEfficiencyInputs.opponentFtPct,
    });

    return {
      own,
      opponent,
      netExpectedPoints: roundValue(own.expectedPoints - opponent.expectedPoints, 1),
      netDeltaVsBaseline: roundValue(
        (own.expectedPoints - opponent.expectedPoints)
          - (pregameEfficiencyBaseline.own.expectedPoints - pregameEfficiencyBaseline.opponent.expectedPoints),
        1
      ),
      opponentSuppression: roundValue(pregameEfficiencyBaseline.opponent.expectedPoints - opponent.expectedPoints, 1),
    };
  }, [pregameEfficiencyBaseline, pregameEfficiencyInputs]);

  type PregameKeyPlayerFingerprint = {
    playerId: string;
    name: string;
    positionLabel: string;
    attempts: number;
    fgPct: number;
    profileNote: string;
    sampleNote: string;
    topZones: Array<{ label: string; rate: number }>;
    zones: Array<{
      key: ShotZoneKey;
      label: string;
      attempts: number;
      rate: number;
      pct: number;
      rateDeltaVsLeague: number;
      fillClass: string;
    }>;
  };

  const buildPregameKeyPlayerFingerprints = (
    keyPlayers: {
      primaryScorers: string[];
      primaryPlaymakers: string[];
      stretchThreats: string[];
      mismatchCandidates: string[];
    } | null | undefined,
    players: PlayerSeasonStat[],
    shotRows: ShotEventRow[]
  ) => {
    if (!keyPlayers || !leagueSeasonShotSummary || shotRows.length === 0) {
      return [] as PregameKeyPlayerFingerprint[];
    }

    const zoneDefinitions: Array<{ key: ShotZoneKey; label: string; fillClass: string }> = [
      { key: 'rim', label: 'Gyűrű', fillClass: 'bg-positive' },
      { key: 'paint', label: 'Festék', fillClass: 'bg-cyan' },
      { key: 'mid', label: 'Középtáv', fillClass: 'bg-warning' },
      { key: 'corner3', label: 'Sarok tripla', fillClass: 'bg-orange' },
      { key: 'aboveBreak3', label: 'Egyéb tripla', fillClass: 'bg-ai' },
    ];
    const leagueTotal = Math.max(leagueSeasonShotSummary.attempts, 1);
    const stripAnnotation = (value: string) => value.replace(/\s*\([^)]*\)\s*$/u, '').trim();
    const keyPlayerLabels = [
      ...keyPlayers.primaryScorers,
      ...keyPlayers.primaryPlaymakers,
      ...keyPlayers.stretchThreats,
      ...keyPlayers.mismatchCandidates,
    ]
      .map(stripAnnotation)
      .filter(Boolean);

    const matchedPlayers = new Map<string, PlayerSeasonStat>();
    keyPlayerLabels.forEach(label => {
      const profiles = [buildNormalizedNameProfile(label)];
      const player = players.find(candidate => matchesNormalizedNameProfile(candidate.name, profiles));
      if (player && !matchedPlayers.has(player.playerId)) {
        matchedPlayers.set(player.playerId, player);
      }
    });

    return Array.from(matchedPlayers.values())
      .map(player => {
        const summary = buildShotProfileSummary(
          toShotPoints(shotRows.filter(row => row.player_id === player.playerId))
        );
        if (summary.attempts <= 0) return null;

        const totalAttempts = Math.max(summary.attempts, 1);
        const zones = zoneDefinitions.map(zone => {
          const stats = summary.zoneStats[zone.key];
          const leagueRate = (leagueSeasonShotSummary.zoneStats[zone.key].attempts / leagueTotal) * 100;
          const rate = (stats.attempts / totalAttempts) * 100;
          return {
            key: zone.key,
            label: zone.label,
            attempts: stats.attempts,
            rate: roundValue(rate, 1),
            pct: stats.pct,
            rateDeltaVsLeague: roundValue(rate - leagueRate, 1),
            fillClass: zone.fillClass,
          };
        });

        const topZones = [...zones]
          .filter(zone => zone.attempts > 0)
          .sort((a, b) => b.rate - a.rate)
          .slice(0, 2)
          .map(zone => ({ label: zone.label, rate: zone.rate }));

        const sampleNote = summary.attempts >= 25
          ? 'stabil shotchart minta'
          : summary.attempts >= 12
            ? 'közepes shotchart minta'
            : 'limitált shotchart minta';
        const profileNote = topZones.length >= 2
          ? `${topZones[0].label} + ${topZones[1].label} súlypont`
          : topZones[0]
            ? `${topZones[0].label} súlypont`
            : 'vegyes dobásprofil';

        return {
          playerId: player.playerId,
          name: player.name,
          positionLabel: player.positionLabel || player.position,
          attempts: summary.attempts,
          fgPct: summary.fgPct,
          profileNote,
          sampleNote,
          topZones,
          zones,
        };
      })
      .filter((player): player is PregameKeyPlayerFingerprint => Boolean(player))
      .sort((a, b) => b.attempts - a.attempts)
      .slice(0, 3);
  };

  const pregameOwnKeyPlayerFingerprints = useMemo(
    () => buildPregameKeyPlayerFingerprints(pregameReport?.ownKeyPlayers, pregameOwnPlayers, teamSeasonShotRows),
    [leagueSeasonShotSummary, pregameOwnPlayers, pregameReport, teamSeasonShotRows]
  );

  const pregameOpponentKeyPlayerFingerprints = useMemo(
    () => buildPregameKeyPlayerFingerprints(pregameReport?.keyPlayers, pregameOpponentPlayers, opponentSeasonShotRows),
    [leagueSeasonShotSummary, opponentSeasonShotRows, pregameOpponentPlayers, pregameReport]
  );

  const pregameHeadToHeadSummary = useMemo(() => {
    const ownName = pregameOwnTeam?.teamName;
    const opponentName = pregameOpponentTeam?.teamName;
    if (!ownName || !opponentName) {
      return {
        games: 0,
        ownWins: 0,
        opponentWins: 0,
        ownAvgPoints: 0,
        opponentAvgPoints: 0,
        note: 'Első találkozó a szezonban.',
      };
    }

    const ownKey = normalizeTeamKey(ownName);
    const opponentKey = normalizeTeamKey(opponentName);
    if (!ownKey || !opponentKey || ownKey === opponentKey) {
      return {
        games: 0,
        ownWins: 0,
        opponentWins: 0,
        ownAvgPoints: 0,
        opponentAvgPoints: 0,
        note: 'Nincs értelmezhető head-to-head minta.',
      };
    }

    const [teamAKey, teamBKey] = [ownKey, opponentKey].sort((a, b) => a.localeCompare(b));
    const h2h = headToHeadByPair.get(`${teamAKey}__${teamBKey}`);
    if (!h2h || h2h.games === 0) {
      return {
        games: 0,
        ownWins: 0,
        opponentWins: 0,
        ownAvgPoints: 0,
        opponentAvgPoints: 0,
        note: 'Első találkozó a szezonban.',
      };
    }

    const ownIsTeamA = h2h.teamAKey === ownKey;
    const ownWins = ownIsTeamA ? h2h.teamAWins : h2h.teamBWins;
    const opponentWins = ownIsTeamA ? h2h.teamBWins : h2h.teamAWins;
    const ownPoints = ownIsTeamA ? h2h.teamAPoints : h2h.teamBPoints;
    const opponentPoints = ownIsTeamA ? h2h.teamBPoints : h2h.teamAPoints;
    const ownAvgPoints = ownPoints / Math.max(1, h2h.games);
    const opponentAvgPoints = opponentPoints / Math.max(1, h2h.games);

    return {
      games: h2h.games,
      ownWins,
      opponentWins,
      ownAvgPoints: roundValue(ownAvgPoints, 1),
      opponentAvgPoints: roundValue(opponentAvgPoints, 1),
      note: `${ownName} ${ownWins}-${opponentWins} a szezonos H2H-ban, átlagpontok: ${ownAvgPoints.toFixed(1)}-${opponentAvgPoints.toFixed(1)}.`,
    };
  }, [headToHeadByPair, pregameOpponentTeam, pregameOwnTeam]);

  const pregameHeadToHeadInsight = useMemo(() => {
    if (!latestHeadToHeadGame || !resolvedTeamId || resolvedTeamId === 'all' || !selectedOpponentTeamId) return null;

    const ownRows = teamGamePlayerRows.get(resolvedTeamId)?.get(latestHeadToHeadGame.ownGameId) ?? null;
    const opponentGameId = latestHeadToHeadGame.opponentGameId ?? latestHeadToHeadGame.ownGameId;
    const opponentRows = teamGamePlayerRows.get(selectedOpponentTeamId)?.get(opponentGameId) ?? null;
    if (!ownRows?.length || !opponentRows?.length) return null;

    const summarizeGameRows = (rows: GamePlayerStatRow[]) => {
      const points = rows.reduce((sum, row) => sum + Number(row.points || 0), 0);
      const threeMade = rows.reduce((sum, row) => sum + Number(row.three_made || 0), 0);
      const threeAttempted = rows.reduce((sum, row) => sum + Number(row.three_attempted || 0), 0);
      const fta = rows.reduce((sum, row) => sum + Number(row.free_throw_attempted || 0), 0);
      const turnovers = rows.reduce((sum, row) => sum + Number(row.turnovers || 0), 0);
      const rebounds = rows.reduce((sum, row) => {
        const totalRebounds = Number(row.total_rebounds || 0);
        if (totalRebounds > 0) return sum + totalRebounds;
        return sum + Number(row.offensive_rebounds || 0) + Number(row.defensive_rebounds || 0);
      }, 0);
      const leaders = [...rows]
        .map(row => ({
          name: String(row.players?.name || '').trim(),
          points: Number(row.points || 0),
          valuation: Number(row.valuation || 0),
        }))
        .filter(row => row.name)
        .sort((a, b) => b.points - a.points || b.valuation - a.valuation)
        .slice(0, 2)
        .map(row => `${row.name} ${row.points} pont`);

      return {
        points,
        threePct: threeAttempted > 0 ? (threeMade / threeAttempted) * 100 : 0,
        fta,
        turnovers,
        rebounds,
        leaders,
      };
    };

    const ownGame = summarizeGameRows(ownRows);
    const opponentGame = summarizeGameRows(opponentRows);
    const margin = ownGame.points - opponentGame.points;

    const takeaway = (() => {
      if (ownGame.threePct >= opponentGame.threePct + 5) {
        return `A korábbi meccsen a tripla-hatékonyság döntő előnyt adott (${ownGame.threePct.toFixed(1)}% vs ${opponentGame.threePct.toFixed(1)}%).`;
      }
      if (ownGame.fta >= opponentGame.fta + 4) {
        return `A festéktámadás több büntetőt hozott (${ownGame.fta}-${opponentGame.fta} FTA), ez most is működő támadási út lehet.`;
      }
      if (ownGame.turnovers <= opponentGame.turnovers - 2) {
        return `A labdabiztonság a saját oldalra billentette a szoros meccset (${ownGame.turnovers}-${opponentGame.turnovers} TO).`;
      }
      return `A ${Math.abs(margin)} pontos különbséget a végrehajtás apró részletei döntötték el, ezért most is szoros végjáték várható.`;
    })();

    const warning = (() => {
      if (opponentGame.threePct >= ownGame.threePct + 5) {
        return `Az ellenfél kinti játéka akkor is élt (${opponentGame.threePct.toFixed(1)}% tripla), ezt most korábban kell lezárni.`;
      }
      if (opponentGame.fta >= ownGame.fta + 4) {
        return `Az ellenfél akkor is sok vonalat generált (${opponentGame.fta} FTA), a faultterhelés most sem engedhető el.`;
      }
      if (opponentGame.rebounds >= ownGame.rebounds + 4) {
        return 'A lepattanóharcban az ellenfél tudott plusz labdákat nyerni, a második esélyeket most vissza kell fogni.';
      }
      return 'A minimális H2H-különbség nem jelent automatikus ismétlést, a mostani matchup is könnyen átbillenhet.';
    })();

    return {
      ownScore: ownGame.points,
      opponentScore: opponentGame.points,
      margin,
      ownThreePct: roundValue(ownGame.threePct, 1),
      opponentThreePct: roundValue(opponentGame.threePct, 1),
      ownStandouts: ownGame.leaders,
      opponentStandouts: opponentGame.leaders,
      takeaway,
      warning,
    };
  }, [latestHeadToHeadGame, resolvedTeamId, selectedOpponentTeamId, teamGamePlayerRows]);

  const pregameBaseKeyMatchups = useMemo(() => {
    if (!pregameReport) {
      return [] as Array<{
        title: string;
        edge: 'own' | 'opponent' | 'even';
        ownPlayer: string;
        opponentPlayer: string;
        summary: string;
        tacticalNote: string;
      }>;
    }

    const ownFingerprints = new Map(pregameOwnKeyPlayerFingerprints.map(player => [player.playerId, player]));
    const opponentFingerprints = new Map(pregameOpponentKeyPlayerFingerprints.map(player => [player.playerId, player]));
    const playerBuckets = (player: PlayerSeasonStat) => {
      if (player.positionBuckets?.length) return player.positionBuckets as Position[];
      return [player.position as Position];
    };
    const playerMatches = (player: PlayerSeasonStat, positions: Position[]) =>
      playerBuckets(player).some(position => positions.includes(position));

    const pickLeader = (
      players: PlayerSeasonStat[],
      positions: Position[],
      mode: 'balanced' | 'wing' | 'playmaker' = 'balanced'
    ) => {
      const filtered = players
        .filter(player => playerMatches(player, positions))
        .map(player => {
          const minutes = Math.max(player.minutes || 0, 1);
          const games = Math.max(player.games || 0, 1);
          const valPer36 = (player.val / minutes) * 36;
          const pointsPer36 = (player.points / minutes) * 36;
          const fgAttempts = player.fga2 + player.fga3;
          const fgPct = fgAttempts > 0 ? ((player.fgm2 + player.fgm3) / fgAttempts) * 100 : 0;
          const threePct = player.fga3 > 0 ? (player.fgm3 / player.fga3) * 100 : 0;
          const threeVolume = player.fga3 / games;
          const astTo = player.tov > 0 ? player.ast / player.tov : player.ast;

          let score = valPer36 * 0.55 + pointsPer36 * 0.2 + threePct * 0.08;
          if (mode === 'wing') score += threeVolume * 3.4 + threePct * 0.3;
          if (mode === 'playmaker') score += (player.ast / games) * 2.4 + astTo * 2.1;

          return {
            player,
            valPer36: roundValue(valPer36, 1),
            pointsPer36: roundValue(pointsPer36, 1),
            fgPct: roundValue(fgPct, 1),
            threePct: roundValue(threePct, 1),
            threeVolume: roundValue(threeVolume, 1),
            astTo: roundValue(astTo, 2),
            score,
          };
        })
        .sort((a, b) => b.score - a.score || b.valPer36 - a.valPer36);

      return filtered[0] ?? null;
    };

    const buildZoneSnippet = (
      playerId: string,
      fingerprints: Map<string, (typeof pregameOwnKeyPlayerFingerprints)[number]>
    ) => {
      const fingerprint = fingerprints.get(playerId);
      if (!fingerprint || fingerprint.topZones.length === 0) return '';
      const zone = fingerprint.topZones[0];
      return `${zone.label} ${zone.rate.toFixed(0)}%-os súlyponttal`;
    };

    const buildMatchup = (
      title: string,
      ownLeader: ReturnType<typeof pickLeader>,
      opponentLeader: ReturnType<typeof pickLeader>,
      tacticalNoteBuilder: (own: NonNullable<typeof ownLeader>, opponent: NonNullable<typeof opponentLeader>, edge: 'own' | 'opponent' | 'even') => string,
      summaryBuilder: (own: NonNullable<typeof ownLeader>, opponent: NonNullable<typeof opponentLeader>) => string
    ) => {
      if (!ownLeader || !opponentLeader) return null;
      const delta = roundValue(ownLeader.valPer36 - opponentLeader.valPer36, 1);
      const edge: 'own' | 'opponent' | 'even' = delta >= 2 ? 'own' : delta <= -2 ? 'opponent' : 'even';
      return {
        title,
        edge,
        ownPlayer: ownLeader.player.name,
        opponentPlayer: opponentLeader.player.name,
        summary: summaryBuilder(ownLeader, opponentLeader),
        tacticalNote: tacticalNoteBuilder(ownLeader, opponentLeader, edge),
      };
    };

    const ownPg = pickLeader(pregameOwnPlayers, ['PG'], 'playmaker');
    const opponentPg = pickLeader(pregameOpponentPlayers, ['PG'], 'playmaker');
    const ownWing = pickLeader(pregameOwnPlayers, ['SG', 'SF'], 'wing');
    const opponentWing = pickLeader(pregameOpponentPlayers, ['SG', 'SF'], 'wing');
    const ownCenter = pickLeader(pregameOwnPlayers, ['C', 'PF'], 'balanced');
    const opponentCenter = pickLeader(pregameOpponentPlayers, ['C', 'PF'], 'balanced');

    return [
      buildMatchup(
        'Irányító csata',
        ownPg,
        opponentPg,
        (own, opponent, edge) => edge === 'opponent'
          ? `${opponent.player.name} szervezését első passzon kell lassítani; ${own.player.name} labdabiztonsága és AST/TO mutatója tarthatja kontroll alatt a matchupot.`
          : `${own.player.name} döntéshozatala és tempókontrollja csökkentheti az ellenfél futásainak számát.`,
        (own, opponent) => {
          const ownZone = buildZoneSnippet(own.player.playerId, ownFingerprints);
          const opponentZone = buildZoneSnippet(opponent.player.playerId, opponentFingerprints);
          return `${own.player.name} ${own.valPer36.toFixed(1)} VAL/36 és ${own.astTo.toFixed(2)} AST/TO, míg ${opponent.player.name} ${opponent.valPer36.toFixed(1)} VAL/36-t hoz. ${ownZone ? `${own.player.name} profilja: ${ownZone}. ` : ''}${opponentZone ? `${opponent.player.name} profilja: ${opponentZone}.` : ''}`.trim();
        }
      ),
      buildMatchup(
        'Wing csata',
        ownWing,
        opponentWing,
        (_own, opponent, edge) => edge === 'opponent'
          ? `${opponent.player.name} tiszta külső helyzeteit kell elvenni; a rotáló closeout és a második kilépés fontosabb, mint az egyéni izoláció.`
          : 'A wing-előny csak akkor vált pontelőnnyé, ha a spacingből jövő triplahelyzetek valóban megérkeznek.',
        (own, opponent) => `${own.player.name} ${own.threePct.toFixed(1)}% 3P és ${own.threeVolume.toFixed(1)} tripla/meccs, szemben ${opponent.player.name} ${opponent.threePct.toFixed(1)}%-os triplájával. ${buildZoneSnippet(own.player.playerId, ownFingerprints) ? `${own.player.name}: ${buildZoneSnippet(own.player.playerId, ownFingerprints)}. ` : ''}${buildZoneSnippet(opponent.player.playerId, opponentFingerprints) ? `${opponent.player.name}: ${buildZoneSnippet(opponent.player.playerId, opponentFingerprints)}.` : ''}`.trim(),
      ),
      buildMatchup(
        'Center csata',
        ownCenter,
        opponentCenter,
        (_own, opponent, edge) => edge === 'opponent'
          ? `${opponent.player.name} ellen korai segítség és gyengeoldali visszazárás kell; az izolált posztvédekezés önmagában kevés lehet.`
          : 'A belső matchup akkor tartható kézben, ha a festékérintésekből nem lesz gyors foulterhelés.',
        (own, opponent) => `${own.player.name} ${own.valPer36.toFixed(1)} VAL/36 és ${own.fgPct.toFixed(1)}% FG, míg ${opponent.player.name} ${opponent.valPer36.toFixed(1)} VAL/36-t és ${opponent.fgPct.toFixed(1)}% FG-t hoz.`,
      ),
    ].filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [pregameOpponentKeyPlayerFingerprints, pregameOpponentPlayers, pregameOwnKeyPlayerFingerprints, pregameOwnPlayers, pregameReport]);

  const pregameOptimalLineup = useMemo<PregameOptimalLineupResult | null>(() => buildPregameOptimalLineup({
    pregameReport,
    pregameOwnPlayers,
    seasonKosarstatLineupTeam,
    seasonKosarstatLineupGames,
  }), [pregameOwnPlayers, pregameReport, seasonKosarstatLineupGames, seasonKosarstatLineupTeam]);

  const pregameKeyMatchups = useMemo(() => {
    if (!pregameBaseKeyMatchups.length || !pregameReport) return pregameBaseKeyMatchups;
    if (!pregameOptimalLineup) return pregameBaseKeyMatchups;

    const ownFingerprints = new Map(pregameOwnKeyPlayerFingerprints.map(player => [player.playerId, player] as const));
    const opponentFingerprints = new Map(pregameOpponentKeyPlayerFingerprints.map(player => [player.playerId, player] as const));
    const roleMap = new Map(pregameOptimalLineup.best.roleAssignments.map(item => [item.role, item.playerId] as const));

    const findPlayerById = (players: PlayerSeasonStat[], playerId?: string | null) =>
      playerId ? players.find(player => player.playerId === playerId) ?? null : null;

    const findPlayerByName = (players: PlayerSeasonStat[], name?: string | null) => {
      if (!name) return null;
      const profile = buildNormalizedNameProfile(name);
      return players.find(player => matchesNormalizedNameProfile(player.name, [profile])) ?? null;
    };

    const buildZoneSnippet = (
      playerId: string,
      fingerprints: Map<string, PregameKeyPlayerFingerprint>
    ) => {
      const fingerprint = fingerprints.get(playerId);
      if (!fingerprint || fingerprint.topZones.length === 0) return '';
      const zone = fingerprint.topZones[0];
      return `${zone.label} ${zone.rate.toFixed(0)}%-os súlyponttal`;
    };

    const playerMetrics = (player: PlayerSeasonStat) => {
      const minutes = Math.max(player.minutes || 0, 1);
      const games = Math.max(player.games || 0, 1);
      const fieldGoalsAttempted = player.fga2 + player.fga3;
      return {
        valPer36: roundValue((player.val / minutes) * 36, 1),
        astTo: roundValue(player.tov > 0 ? player.ast / player.tov : player.ast, 2),
        threePct: roundValue(player.fga3 > 0 ? (player.fgm3 / player.fga3) * 100 : 0, 1),
        threeVolume: roundValue(player.fga3 / games, 1),
        fgPct: roundValue(fieldGoalsAttempted > 0 ? ((player.fgm2 + player.fgm3) / fieldGoalsAttempted) * 100 : 0, 1),
      };
    };

    const buildMatchup = (
      title: string,
      ownPlayer: PlayerSeasonStat | null,
      opponentPlayer: PlayerSeasonStat | null,
      summary: (own: PlayerSeasonStat, opponent: PlayerSeasonStat) => string,
      tacticalNote: (own: PlayerSeasonStat, opponent: PlayerSeasonStat, edge: 'own' | 'opponent' | 'even') => string
    ) => {
      if (!ownPlayer || !opponentPlayer) return null;
      const ownMetrics = playerMetrics(ownPlayer);
      const opponentMetrics = playerMetrics(opponentPlayer);
      const delta = ownMetrics.valPer36 - opponentMetrics.valPer36;
      const edge: 'own' | 'opponent' | 'even' = delta >= 2 ? 'own' : delta <= -2 ? 'opponent' : 'even';
      return {
        title,
        edge,
        ownPlayer: ownPlayer.name,
        opponentPlayer: opponentPlayer.name,
        summary: summary(ownPlayer, opponentPlayer),
        tacticalNote: tacticalNote(ownPlayer, opponentPlayer, edge),
      };
    };

    const assignedPg = findPlayerById(pregameOwnPlayers, roleMap.get('PG'));
    const assignedSg = findPlayerById(pregameOwnPlayers, roleMap.get('SG'));
    const assignedSf = findPlayerById(pregameOwnPlayers, roleMap.get('SF'));
    const assignedWing = assignedSg ?? assignedSf;
    const assignedCenter = findPlayerById(pregameOwnPlayers, roleMap.get('C'));

    const opponentPg = findPlayerByName(
      pregameOpponentPlayers,
      pregameBaseKeyMatchups.find(item => item.title === 'Irányító csata')?.opponentPlayer
    );
    const opponentWing = findPlayerByName(
      pregameOpponentPlayers,
      pregameBaseKeyMatchups.find(item => item.title === 'Wing csata')?.opponentPlayer
    );
    const opponentCenter = findPlayerByName(
      pregameOpponentPlayers,
      pregameBaseKeyMatchups.find(item => item.title === 'Center csata')?.opponentPlayer
    );

    const keyMatchups = [
      buildMatchup(
        'Irányító csata',
        assignedPg,
        opponentPg,
        (own, opponent) => {
          const ownMetrics = playerMetrics(own);
          const opponentMetrics = playerMetrics(opponent);
          const ownZone = buildZoneSnippet(own.playerId, ownFingerprints);
          const opponentZone = buildZoneSnippet(opponent.playerId, opponentFingerprints);
          return `${own.name} az ajánlott kezdőben elsődleges irányító; ${ownMetrics.valPer36.toFixed(1)} VAL/36 és ${ownMetrics.astTo.toFixed(2)} AST/TO, szemben ${opponent.name} ${opponentMetrics.valPer36.toFixed(1)} VAL/36-jával. ${ownZone ? `${own.name} profilja: ${ownZone}. ` : ''}${opponentZone ? `${opponent.name} profilja: ${opponentZone}.` : ''}`.trim();
        },
        (own, opponent, edge) => {
          const secondaryHandler = assignedSg && assignedSg.playerId !== own.playerId ? assignedSg.name : null;
          if (edge === 'opponent') {
            return `${opponent.name} szervezését első passzon kell lassítani; ${own.name} viszi az elsődleges labdás matchupot,${secondaryHandler ? ` ${secondaryHandler} pedig secondary ball-handlerként tehermentesítheti.` : ' a második labdás segítséget gyorsan mellé kell tenni.'}`;
          }
          return `${own.name} viszi az elsődleges irányítói ritmuskontrollt;${secondaryHandler ? ` ${secondaryHandler} secondary ball-handlerként támadhatja a switch-eket és leveheti róla a nyomást.` : ' a labdabiztonság és a tempókontroll tarthatja kézben a matchupot.'}`;
        }
      ),
      buildMatchup(
        'Wing csata',
        assignedWing,
        opponentWing,
        (own, opponent) => {
          const ownMetrics = playerMetrics(own);
          const opponentMetrics = playerMetrics(opponent);
          return `${own.name} ${ownMetrics.threePct.toFixed(1)}% 3P és ${ownMetrics.threeVolume.toFixed(1)} tripla/meccs mutatóval érkezik, szemben ${opponent.name} ${opponentMetrics.threePct.toFixed(1)}%-os triplájával. ${buildZoneSnippet(own.playerId, ownFingerprints) ? `${own.name}: ${buildZoneSnippet(own.playerId, ownFingerprints)}. ` : ''}${buildZoneSnippet(opponent.playerId, opponentFingerprints) ? `${opponent.name}: ${buildZoneSnippet(opponent.playerId, opponentFingerprints)}.` : ''}`.trim();
        },
        (own, opponent, edge) => edge === 'opponent'
          ? `${opponent.name} tiszta külső helyzeteit kell elvenni; a rotáló closeout és a második kilépés fontosabb, mint az izolált egyéni védekezés.`
          : `${own.name} előnye csak akkor vált pontelőnnyé, ha off-ball screen actionből és spacingből valóban megérkeznek a triplahelyzetek.`
      ),
      buildMatchup(
        'Center csata',
        assignedCenter,
        opponentCenter,
        (own, opponent) => {
          const ownMetrics = playerMetrics(own);
          const opponentMetrics = playerMetrics(opponent);
          return `${own.name} ${ownMetrics.valPer36.toFixed(1)} VAL/36 és ${ownMetrics.fgPct.toFixed(1)}% FG mutatóval áll szemben ${opponent.name} ${opponentMetrics.valPer36.toFixed(1)} VAL/36-os és ${opponentMetrics.fgPct.toFixed(1)}%-os profiljával.`;
        },
        (_own, opponent, edge) => edge === 'opponent'
          ? `${opponent.name} ellen korai segítség és gyengeoldali visszazárás kell; az izolált posztvédekezés önmagában kevés lehet.`
          : 'A korai belső érintések és a festékfizikalitás segíthetnek faultot generálni, de a visszarendeződésről nem lehet lemondani.'
      ),
    ].filter((item): item is NonNullable<typeof item> => Boolean(item));

    return keyMatchups.length > 0 ? keyMatchups : pregameBaseKeyMatchups;
  }, [pregameBaseKeyMatchups, pregameOpponentKeyPlayerFingerprints, pregameOpponentPlayers, pregameOptimalLineup, pregameOwnKeyPlayerFingerprints, pregameOwnPlayers, pregameReport]);

  const pregameVulnerabilityPlaybook = useMemo(() => {
    if (!pregameReport?.vulnerabilities.includes(FOUL_PRONE_DEFENSE_VULNERABILITY) || !pregameEfficiencyBaseline) return null;
    if (!pregameOpponentTeam) return null;

    // Az ellenfél védekezése által engedett FTA/FGA a gyengeség – ezt vetjük össze
    // a saját kiharcolt büntetőarányunkkal.
    const ownFtRate = pregameEfficiencyBaseline.own.ftRatePct;
    const opponentFtRate = normalizePregameTeamStats(pregameOpponentTeam).oppFtRateAllowed * 100;
    const targetFta = Math.max(20, Math.round(pregameEfficiencyBaseline.own.fta));
    const pgName = pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'PG')?.name ?? null;
    const centerName = pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'C')?.name ?? null;
    const wingNames = pregameOptimalLineup?.best.roleAssignments
      .filter(item => item.role === 'SG' || item.role === 'SF')
      .map(item => item.name)
      .slice(0, 2) ?? [];

    return {
      title: FOUL_PRONE_DEFENSE_VULNERABILITY,
      ownFtRatePct: roundValue(ownFtRate, 1),
      opponentFtRatePct: roundValue(opponentFtRate, 1),
      targetFta,
      actions: [
        pgName ? `Agresszív festéktámadás ${pgName} drive-jaiból.` : 'Agresszív festéktámadás elsődleges labdás penetrációkból.',
        centerName ? `${centerName} korai belső érintései és duck-in post szituációi.` : 'Korai belső érintések és mély posztfoglalás.',
        wingNames.length > 0 ? `Drive-and-kick játék a festéksegítésből ${wingNames.join('/')} külső helyzeteihez.` : 'Drive-and-kick offense a help-védekezés büntetésére.',
      ],
      expectedImpact: `Ha a csapat eléri a ${targetFta}+ FTA-sávot, az várhatóan 4-6 pont extra stabilitást adhat a támadásoknak.`,
    };
  }, [pregameEfficiencyBaseline, pregameOpponentTeam, pregameOptimalLineup, pregameReport]);

  const controlledScenarioGuidance = useMemo(() => {
    const controlledScenario = (pregameReport?.riskScenarios ?? []).find(item => item.title === BASELINE_RISK_SCENARIO_TITLE) ?? null;
    if (!controlledScenario) return null;

    const ownTeamLabel = pregameOwnTeam?.teamName ?? pregameReport?.ownTeamName ?? 'Saját csapat';
    const opponentTeamLabel = pregameOpponentTeam?.teamName ?? pregameReport?.opponentTeamName ?? 'Ellenfél';
    const centerName = pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'C')?.name ?? null;
    return {
      title: controlledScenario.title,
      triggers: [
        `${opponentTeamLabel} tripla-hatékonysága 35% alatt marad.`,
        `${ownTeamLabel} TO%-a 14% alatt marad.`,
        centerName ? `${centerName} legfeljebb 3 faulttal érkezik a negyedik negyedhez.` : 'A saját center nem kerül korai faultgondba.',
      ],
      response: [
        'Félpályás setup minden támadásban, a korai, előkészítetlen dobások visszafogásával.',
        'A kezdő ötös percterhelésének védelme, hogy a fő playmaking és spacing együtt maradjon.',
        'Timeout a spacing resethez és a labdás nyomás ritmusának megtörésére, nem az első apró futásnál.',
      ],
      expectedOutcome: 'Várható kimenet: szoros meccs a negyedik negyedig, nagyjából plusz-mínusz 5 ponton belül.',
    };
  }, [pregameOpponentTeam, pregameOptimalLineup, pregameOwnTeam, pregameReport]);

  const pregameSummaryTargets = useMemo(() => {
    const pgName = pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'PG')?.name ?? null;
    const wingName = pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'SG')?.name
      ?? pregameOptimalLineup?.best.roleAssignments.find(item => item.role === 'SF')?.name
      ?? null;

    return {
      closingLevers: [
        pgName ? `${pgName} labdabiztonsága és első passzos döntéshozatala` : null,
        wingName ? `${wingName} triplahelyzeteinek maximalizálása` : null,
        controlledScenarioGuidance?.expectedOutcome ?? null,
      ].filter((item): item is string => Boolean(item)),
    };
  }, [controlledScenarioGuidance, pregameOptimalLineup]);

  const pregameStyleMetricChartData = useMemo(() => {
    if (!pregameOwnTeam || !pregameOpponentTeam) return [] as Array<{
      label: string;
      own: number;
      opponent: number;
    }>;

    const own = normalizePregameTeamStats(pregameOwnTeam);
    const opponent = normalizePregameTeamStats(pregameOpponentTeam);
    return [
      { label: 'Tempó', own: own.pace, opponent: opponent.pace },
      { label: '3P%', own: own.threePct, opponent: opponent.threePct },
      { label: '3PA ráta', own: own.threeRate * 100, opponent: opponent.threeRate * 100 },
      { label: 'TO ráta', own: own.turnoverRate * 100, opponent: opponent.turnoverRate * 100 },
      { label: 'FT ráta', own: own.ftRate * 100, opponent: opponent.ftRate * 100 },
    ].map(item => ({ ...item, own: roundValue(item.own, 1), opponent: roundValue(item.opponent, 1) }));
  }, [pregameOpponentTeam, pregameOwnTeam]);

  return {
    useRecentFormPregame,
    setUseRecentFormPregame,
    pregameOwnInjuries,
    pregameOpponentInjuries,
    pregameOwnRosterChecked,
    setPregameOwnRosterChecked,
    pregameOpponentRosterChecked,
    setPregameOpponentRosterChecked,
    pregamePressureWeight,
    setPregamePressureWeight,
    pregamePerimeterWeight,
    setPregamePerimeterWeight,
    pregameEfficiencyInputs,
    setPregameEfficiencyInputs,
    showOwnInjuryPicker,
    setShowOwnInjuryPicker,
    showOpponentInjuryPicker,
    setShowOpponentInjuryPicker,
    handleToggleOwnInjury,
    handleToggleOpponentInjury,
    pregameOwnRosterOptions,
    pregameOpponentRosterOptions,
    pregameOwnInjuryNames,
    pregameOpponentInjuryNames,
    pregameOwnTeam,
    pregameOpponentTeam,
    postgamePregameXFactorContext,
    pregameReport,
    pregameEfficiencyBaseline,
    pregameEfficiencyModel,
    pregameOwnKeyPlayerFingerprints,
    pregameOpponentKeyPlayerFingerprints,
    pregameHeadToHeadSummary,
    pregameHeadToHeadInsight,
    pregameOptimalLineup,
    pregameKeyMatchups,
    pregameVulnerabilityPlaybook,
    controlledScenarioGuidance,
    pregameSummaryTargets,
    pregameStyleMetricChartData,
  };
}

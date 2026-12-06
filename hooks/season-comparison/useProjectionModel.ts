'use client';

import type { SeasonFixture, useProjectionInputs } from '@/hooks/season-comparison/useProjectionInputs';
import type {
  HeadToHeadRecord,
  PlayoffProjectionResult,
  ProjectionRow,
  ProjectionStrengthInputs,
  ProjectionUpcomingGame,
  StandingsSnapshotRow,
} from '@/lib/playoff-projection';
import { buildPlayoffProjection, buildProjectionStrengthByTeamKey } from '@/lib/playoff-projection';
import { average, normalizeTeamKey, stdDev } from '@/lib/season-comparison-helpers';
import { useEffect, useMemo, useState } from 'react';

export type UseProjectionModelParams = {
  allTeams: Array<{ id: string; name: string }>;
  resolvedSeasonId: string;
  resolvedTeamId: string;
  seasonFixtures: SeasonFixture[];
  seasonPlayedFixtures: ReturnType<typeof useProjectionInputs>['seasonPlayedFixtures'];
  standingsSnapshot: StandingsSnapshotRow[];
  teamSeasonStats: ProjectionStrengthInputs['teamSeasonStats'];
  playerGameStats: ProjectionStrengthInputs['playerGameStats'];
  playerTeamMap: ProjectionStrengthInputs['playerTeamMap'];
  recentGameIdsByTeam: ProjectionStrengthInputs['recentGameIdsByTeam'];
  leagueGameScores: ProjectionStrengthInputs['leagueGameScores'];
  MIN_RECENT_GAMES_TEAM: number;
};

/**
 * A bajnoki előrejelzés modellje (H34/F4a – a SeasonComparison-ből változatlanul áthelyezve):
 * forgatókönyv, what-if és kézi győztes-felülírás state, a két reset-effekt (szezon- és csapatváltás),
 * csapatforma, ellenfél-erősség, menetrend-erősség, egymás elleni mérleg, csapat-erősség, hátralévő
 * meccsek valószínűsége, várható tabella, rájátszás-szimuláció és a kiválasztott csapat kivonatai.
 * A memók és a függőséglisták az eredetiek; a `headToHeadByPair`, `scheduleStrengthByTeamKey` és
 * `opponentQualityByTeamKey` a Pre-game, a csapatelemzés és a játékos blokkok bemenete is.
 */
export function useProjectionModel({
  allTeams,
  resolvedSeasonId,
  resolvedTeamId,
  seasonFixtures,
  seasonPlayedFixtures,
  standingsSnapshot,
  teamSeasonStats,
  playerGameStats,
  playerTeamMap,
  recentGameIdsByTeam,
  leagueGameScores,
  MIN_RECENT_GAMES_TEAM,
}: UseProjectionModelParams) {
  const [projectionScenario, setProjectionScenario] = useState<'baseline' | 'form' | 'upset'>('baseline');
  const [whatIfHomeAdvantageDelta, setWhatIfHomeAdvantageDelta] = useState(0);
  const [whatIfLogisticDelta, setWhatIfLogisticDelta] = useState(0);
  const [whatIfTeamAdjustments, setWhatIfTeamAdjustments] = useState<Record<string, number>>({});
  const [whatIfTeamKey, setWhatIfTeamKey] = useState<string>('');
  const [whatIfTeamDeltaInput, setWhatIfTeamDeltaInput] = useState<string>('0');
  const [selectedProjectionTeamKey, setSelectedProjectionTeamKey] = useState<string>('');
  const [fixtureWinnerOverrides, setFixtureWinnerOverrides] = useState<Partial<Record<string, 'home' | 'away'>>>({});
  const [playoffSeriesWinnerOverrides, setPlayoffSeriesWinnerOverrides] = useState<Partial<Record<string, 'home' | 'away'>>>({});

  useEffect(() => {
    setSelectedProjectionTeamKey('');
    setFixtureWinnerOverrides({});
    setPlayoffSeriesWinnerOverrides({});
  }, [resolvedSeasonId]);

  useEffect(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all') return;
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    if (!selectedTeamName) return;
    setSelectedProjectionTeamKey(normalizeTeamKey(selectedTeamName));
  }, [allTeams, resolvedTeamId]);

  const projectionScenarioSettings = useMemo(() => {
    if (projectionScenario === 'form') {
      return {
        label: 'Forma-követő',
        recentWeightMultiplier: 1.2,
        homeAdvantage: 0.22,
        logisticDivisor: 0.9,
      };
    }

    if (projectionScenario === 'upset') {
      return {
        label: 'Upset-figyelő',
        recentWeightMultiplier: 1.35,
        homeAdvantage: 0.18,
        logisticDivisor: 1.02,
      };
    }

    return {
      label: 'Alap',
      recentWeightMultiplier: 1,
      homeAdvantage: 0.22,
      logisticDivisor: 0.85,
    };
  }, [projectionScenario]);

  const projectionHomeAdvantage = useMemo(
    () => projectionScenarioSettings.homeAdvantage + whatIfHomeAdvantageDelta,
    [projectionScenarioSettings.homeAdvantage, whatIfHomeAdvantageDelta]
  );

  const projectionLogisticDivisor = useMemo(
    () => Math.max(0.55, projectionScenarioSettings.logisticDivisor + whatIfLogisticDelta),
    [projectionScenarioSettings.logisticDivisor, whatIfLogisticDelta]
  );

  const recentFormByTeamKey = useMemo(() => {
    const teamNameById = new Map(allTeams.map(team => [team.id, team.name]));
    const result = new Map<string, { team: string; games: number; wins: number; losses: number; winRate: number; netPerGame: number }>();

    const fixturesByTeamId = new Map<string, typeof seasonPlayedFixtures>();
    seasonPlayedFixtures.forEach(fixture => {
      if (!fixturesByTeamId.has(fixture.home_team_id)) fixturesByTeamId.set(fixture.home_team_id, []);
      if (!fixturesByTeamId.has(fixture.away_team_id)) fixturesByTeamId.set(fixture.away_team_id, []);
      fixturesByTeamId.get(fixture.home_team_id)!.push(fixture);
      fixturesByTeamId.get(fixture.away_team_id)!.push(fixture);
    });

    fixturesByTeamId.forEach((fixtures, teamId) => {
      const relevant = [...fixtures]
        .sort((a, b) => new Date(b.game_date).getTime() - new Date(a.game_date).getTime())
        .slice(0, 5);
      let games = 0;
      let wins = 0;
      let losses = 0;
      let totalNet = 0;

      relevant.forEach(fixture => {
        if (fixture.home_score == null || fixture.away_score == null) return;
        const isHome = fixture.home_team_id === teamId;
        const ownPoints = isHome ? fixture.home_score : fixture.away_score;
        const oppPoints = isHome ? fixture.away_score : fixture.home_score;
        games += 1;
        totalNet += ownPoints - oppPoints;
        if (ownPoints > oppPoints) wins += 1;
        else losses += 1;
      });

      if (games === 0) return;
      const teamName = teamNameById.get(teamId) ?? 'Ismeretlen csapat';
      result.set(normalizeTeamKey(teamName), {
        team: teamName,
        games,
        wins,
        losses,
        winRate: wins / games,
        netPerGame: totalNet / games,
      });
    });

    return result;
  }, [allTeams, seasonPlayedFixtures]);

  const opponentQualityByTeamKey = useMemo(() => {
    const rows = standingsSnapshot
      .map(row => {
        const matches = Math.max(1, row.matches || 0);
        const key = normalizeTeamKey(row.team);
        const winRate = (row.wins || 0) / Math.max(1, (row.wins || 0) + (row.losses || 0));
        const netPerGame = ((row.scored || 0) - (row.conceded || 0)) / matches;
        const recent = recentFormByTeamKey.get(key);
        const recentAdj = recent
          ? ((recent.winRate - 0.5) * 0.8) + Math.max(-1, Math.min(1, recent.netPerGame / 12)) * 0.2
          : 0;

        return {
          key,
          winRate,
          netPerGame,
          recentAdj,
        };
      })
      .filter(item => item.key.length > 0);

    const zScore = (value: number, values: number[]) => {
      if (values.length === 0) return 0;
      const mean = average(values);
      const sd = stdDev(values);
      if (!Number.isFinite(sd) || sd === 0) return 0;
      return (value - mean) / sd;
    };

    const winValues = rows.map(item => item.winRate);
    const netValues = rows.map(item => item.netPerGame);
    const recentValues = rows.map(item => item.recentAdj);

    return new Map(
      rows.map(item => {
        const score =
          0.55 * zScore(item.winRate, winValues)
          + 0.3 * zScore(item.netPerGame, netValues)
          + 0.15 * zScore(item.recentAdj, recentValues);
        return [item.key, score] as const;
      })
    );
  }, [recentFormByTeamKey, standingsSnapshot]);

  const scheduleStrengthByTeamKey = useMemo(() => {
    const teamKeyById = new Map(allTeams.map(team => [team.id, normalizeTeamKey(team.name)]));
    const gamesByTeamKey = new Map<string, Array<{ opponentKey: string; dateValue: number }>>();

    seasonPlayedFixtures.forEach(fixture => {
      const homeKey = teamKeyById.get(fixture.home_team_id);
      const awayKey = teamKeyById.get(fixture.away_team_id);
      if (!homeKey || !awayKey || homeKey === awayKey) return;

      const dateValue = fixture.game_date ? new Date(fixture.game_date).getTime() : 0;
      if (!gamesByTeamKey.has(homeKey)) gamesByTeamKey.set(homeKey, []);
      if (!gamesByTeamKey.has(awayKey)) gamesByTeamKey.set(awayKey, []);
      gamesByTeamKey.get(homeKey)!.push({ opponentKey: awayKey, dateValue });
      gamesByTeamKey.get(awayKey)!.push({ opponentKey: homeKey, dateValue });
    });

    const seasonRaw = new Map<string, number>();
    const recentRaw = new Map<string, number>();

    gamesByTeamKey.forEach((games, teamKey) => {
      const validSeasonValues = games
        .map(game => opponentQualityByTeamKey.get(game.opponentKey))
        .filter((value): value is number => Number.isFinite(value));
      if (validSeasonValues.length === 0) return;

      const seasonAvg = average(validSeasonValues);
      seasonRaw.set(teamKey, seasonAvg);

      const validRecentValues = [...games]
        .sort((a, b) => b.dateValue - a.dateValue)
        .slice(0, 5)
        .map(game => opponentQualityByTeamKey.get(game.opponentKey))
        .filter((value): value is number => Number.isFinite(value));

      if (validRecentValues.length > 0) {
        recentRaw.set(teamKey, average(validRecentValues));
      }
    });

    const zMap = (source: Map<string, number>) => {
      const values = Array.from(source.values());
      const mean = average(values);
      const sd = stdDev(values);
      const map = new Map<string, number>();
      source.forEach((value, key) => {
        if (!Number.isFinite(sd) || sd === 0) {
          map.set(key, 0);
          return;
        }
        map.set(key, (value - mean) / sd);
      });
      return map;
    };

    const seasonZ = zMap(seasonRaw);
    const recentZ = zMap(recentRaw);
    const keys = new Set<string>([...seasonZ.keys(), ...recentZ.keys()]);
    const result = new Map<string, { season: number; recent: number; combined: number }>();

    keys.forEach(key => {
      const season = seasonZ.get(key) ?? 0;
      const recent = recentZ.get(key) ?? 0;
      result.set(key, {
        season,
        recent,
        combined: season * 0.55 + recent * 0.45,
      });
    });

    return result;
  }, [allTeams, seasonPlayedFixtures, opponentQualityByTeamKey]);

  const headToHeadByPair = useMemo(() => {
    const teamNameById = new Map(allTeams.map(team => [team.id, team.name]));
    const map = new Map<string, HeadToHeadRecord>();

    seasonPlayedFixtures.forEach(fixture => {
      if (fixture.home_score == null || fixture.away_score == null) return;
      const homeName = teamNameById.get(fixture.home_team_id);
      const awayName = teamNameById.get(fixture.away_team_id);
      if (!homeName || !awayName) return;

      const homeKey = normalizeTeamKey(homeName);
      const awayKey = normalizeTeamKey(awayName);
      if (homeKey === awayKey) return;

      const [teamAKey, teamBKey] = [homeKey, awayKey].sort((a, b) => a.localeCompare(b));
      const teamAIsHome = teamAKey === homeKey;
      const teamAName = teamAIsHome ? homeName : awayName;
      const teamBName = teamAIsHome ? awayName : homeName;
      const teamAScore = teamAIsHome ? fixture.home_score : fixture.away_score;
      const teamBScore = teamAIsHome ? fixture.away_score : fixture.home_score;
      const pairKey = `${teamAKey}__${teamBKey}`;

      const base = map.get(pairKey) ?? {
        teamAKey,
        teamBKey,
        teamAName,
        teamBName,
        games: 0,
        teamAWins: 0,
        teamBWins: 0,
        teamAPoints: 0,
        teamBPoints: 0,
      };

      base.games += 1;
      base.teamAPoints += teamAScore;
      base.teamBPoints += teamBScore;
      if (teamAScore > teamBScore) base.teamAWins += 1;
      else if (teamBScore > teamAScore) base.teamBWins += 1;

      map.set(pairKey, base);
    });

    return map;
  }, [allTeams, seasonPlayedFixtures]);

  const projectionStrengthByTeamKey = useMemo(() => buildProjectionStrengthByTeamKey({
    teamSeasonStats,
    playerGameStats,
    playerTeamMap,
    recentGameIdsByTeam,
    leagueGameScores,
    minRecentGames: MIN_RECENT_GAMES_TEAM,
    recentWeightMultiplier: projectionScenarioSettings.recentWeightMultiplier,
    standingsSnapshot,
    recentFormByTeamKey,
    scheduleStrengthByTeamKey,
    whatIfTeamAdjustments,
  }), [
    MIN_RECENT_GAMES_TEAM,
    leagueGameScores,
    playerGameStats,
    playerTeamMap,
    projectionScenarioSettings.recentWeightMultiplier,
    recentGameIdsByTeam,
    recentFormByTeamKey,
    scheduleStrengthByTeamKey,
    standingsSnapshot,
    teamSeasonStats,
    whatIfTeamAdjustments,
  ]);

  const projectionUpcomingGames = useMemo(() => {
    if (standingsSnapshot.length === 0) return [] as ProjectionUpcomingGame[];

    const teamNameById = new Map(allTeams.map(team => [team.id, team.name]));
    const currentStandingByKey = new Map(
      standingsSnapshot.map(row => [
        normalizeTeamKey(row.team),
        {
          wins: row.wins,
          losses: row.losses,
        },
      ])
    );

    const today = new Date().toISOString().split('T')[0];

    return seasonFixtures
      .filter(fixture => fixture.game_date >= today)
      .reduce<ProjectionUpcomingGame[]>((games, fixture) => {
        const homeName = teamNameById.get(fixture.home_team_id);
        const awayName = teamNameById.get(fixture.away_team_id);
        if (!homeName || !awayName) return games;

        const homeKey = normalizeTeamKey(homeName);
        const awayKey = normalizeTeamKey(awayName);
        const homeStandingBase = currentStandingByKey.get(homeKey);
        const awayStandingBase = currentStandingByKey.get(awayKey);
        if (!homeStandingBase || !awayStandingBase) return games;

        const homeStrengthBase = projectionStrengthByTeamKey.get(homeKey) ?? 0;
        const awayStrengthBase = projectionStrengthByTeamKey.get(awayKey) ?? 0;
        const homeStanding = (homeStandingBase.wins + homeStandingBase.losses) > 0
          ? homeStandingBase.wins / (homeStandingBase.wins + homeStandingBase.losses)
          : 0.5;
        const awayStanding = (awayStandingBase.wins + awayStandingBase.losses) > 0
          ? awayStandingBase.wins / (awayStandingBase.wins + awayStandingBase.losses)
          : 0.5;

        const homeStrength = homeStrengthBase + (homeStanding - 0.5) * 0.8;
        const awayStrength = awayStrengthBase + (awayStanding - 0.5) * 0.8;
        const homeRecent = recentFormByTeamKey.get(homeKey);
        const awayRecent = recentFormByTeamKey.get(awayKey);
        const homeRecentAdj = homeRecent
          ? ((homeRecent.winRate - 0.5) * 0.75) + Math.max(-1, Math.min(1, homeRecent.netPerGame / 12)) * 0.25
          : 0;
        const awayRecentAdj = awayRecent
          ? ((awayRecent.winRate - 0.5) * 0.75) + Math.max(-1, Math.min(1, awayRecent.netPerGame / 12)) * 0.25
          : 0;

        const [teamAKey, teamBKey] = [homeKey, awayKey].sort((a, b) => a.localeCompare(b));
        const h2h = headToHeadByPair.get(`${teamAKey}__${teamBKey}`);
        const homeH2hAdj = (() => {
          if (!h2h || h2h.games < 1) return 0;
          const homeIsTeamA = h2h.teamAKey === homeKey;
          const homeWins = homeIsTeamA ? h2h.teamAWins : h2h.teamBWins;
          const awayWins = homeIsTeamA ? h2h.teamBWins : h2h.teamAWins;
          const homePts = homeIsTeamA ? h2h.teamAPoints : h2h.teamBPoints;
          const awayPts = homeIsTeamA ? h2h.teamBPoints : h2h.teamAPoints;
          const winEdge = (homeWins - awayWins) / Math.max(1, h2h.games);
          const netEdge = (homePts - awayPts) / Math.max(1, h2h.games);
          return winEdge * 0.24 + Math.max(-1, Math.min(1, netEdge / 12)) * 0.1;
        })();

        const expectedStrengthDelta = (homeStrength + homeRecentAdj + homeH2hAdj - awayStrength - awayRecentAdj) + projectionHomeAdvantage;
        const homeWinProbabilityModel = 1 / (1 + Math.exp(-expectedStrengthDelta / projectionLogisticDivisor));
        const awayWinProbabilityModel = 1 - homeWinProbabilityModel;
        const overrideWinnerSide = fixtureWinnerOverrides[fixture.id] ?? null;
        const homeWinProbabilityApplied = overrideWinnerSide === 'home' ? 1 : overrideWinnerSide === 'away' ? 0 : homeWinProbabilityModel;
        const awayWinProbabilityApplied = 1 - homeWinProbabilityApplied;
        const certaintyApplied = overrideWinnerSide ? 1 : Math.abs(homeWinProbabilityModel - 0.5) * 2;

        games.push({
          fixtureId: fixture.id,
          gameDate: fixture.game_date,
          homeTeam: homeName,
          awayTeam: awayName,
          homeTeamKey: homeKey,
          awayTeamKey: awayKey,
          homeWinProbabilityModel,
          awayWinProbabilityModel,
          homeWinProbabilityApplied,
          awayWinProbabilityApplied,
          certaintyApplied,
          overrideWinnerSide,
        });

        return games;
      }, [])
      .sort((a, b) => new Date(a.gameDate).getTime() - new Date(b.gameDate).getTime());
  }, [
    allTeams,
    fixtureWinnerOverrides,
    headToHeadByPair,
    projectionHomeAdvantage,
    projectionLogisticDivisor,
    projectionStrengthByTeamKey,
    recentFormByTeamKey,
    seasonFixtures,
    standingsSnapshot,
  ]);

  const projectedStandings = useMemo(() => {
    if (standingsSnapshot.length === 0) return [] as ProjectionRow[];

    const projectionMap = new Map(
      standingsSnapshot.map(row => [
        normalizeTeamKey(row.team),
        {
          team: row.team,
          currentWins: row.wins,
          currentLosses: row.losses,
          projectedWins: row.wins,
          projectedLosses: row.losses,
          expectedExtraWins: 0,
          expectedFinalPoints: row.points,
          winProbabilitySum: 0,
          remainingGames: 0,
          certaintyAccumulator: 0,
          scored: row.scored,
          conceded: row.conceded,
        },
      ])
    );

    projectionUpcomingGames.forEach(game => {
      const homeProjection = projectionMap.get(game.homeTeamKey);
      const awayProjection = projectionMap.get(game.awayTeamKey);
      if (!homeProjection || !awayProjection) return;

      homeProjection.projectedWins += game.homeWinProbabilityApplied;
      homeProjection.projectedLosses += game.awayWinProbabilityApplied;
      homeProjection.expectedExtraWins += game.homeWinProbabilityApplied;
      homeProjection.expectedFinalPoints += game.homeWinProbabilityApplied * 2;
      homeProjection.winProbabilitySum += game.homeWinProbabilityApplied;
      homeProjection.remainingGames += 1;
      homeProjection.certaintyAccumulator += game.certaintyApplied;

      awayProjection.projectedWins += game.awayWinProbabilityApplied;
      awayProjection.projectedLosses += game.homeWinProbabilityApplied;
      awayProjection.expectedExtraWins += game.awayWinProbabilityApplied;
      awayProjection.expectedFinalPoints += game.awayWinProbabilityApplied * 2;
      awayProjection.winProbabilitySum += game.awayWinProbabilityApplied;
      awayProjection.remainingGames += 1;
      awayProjection.certaintyAccumulator += game.certaintyApplied;
    });

    return Array.from(projectionMap.values())
      .sort((a, b) => {
        if (b.projectedWins !== a.projectedWins) return b.projectedWins - a.projectedWins;
        return (b.scored - b.conceded) - (a.scored - a.conceded);
      })
      .map(item => ({
        avgWinProbability: item.remainingGames > 0 ? item.winProbabilitySum / item.remainingGames : 0.5,
        certaintyScore: item.remainingGames > 0 ? item.certaintyAccumulator / item.remainingGames : 0,
        certaintyLabel:
          (item.remainingGames > 0 ? item.certaintyAccumulator / item.remainingGames : 0) >= 0.38
            ? 'Magas'
            : (item.remainingGames > 0 ? item.certaintyAccumulator / item.remainingGames : 0) >= 0.22
              ? 'Közepes'
              : 'Alacsony',
        team: item.team,
        currentWins: item.currentWins,
        currentLosses: item.currentLosses,
        projectedWins: item.projectedWins,
        projectedLosses: item.projectedLosses,
        expectedExtraWins: item.expectedExtraWins,
        expectedFinalPoints: item.expectedFinalPoints,
      }));
  }, [projectionUpcomingGames, standingsSnapshot]);

  const playoffProjection = useMemo<PlayoffProjectionResult | null>(() => buildPlayoffProjection({
    projectedStandings,
    projectionHomeAdvantage,
    projectionLogisticDivisor,
    projectionStrengthByTeamKey,
    recentFormByTeamKey,
    headToHeadByPair,
    playoffSeriesWinnerOverrides,
  }), [
    projectedStandings,
    projectionHomeAdvantage,
    projectionLogisticDivisor,
    projectionStrengthByTeamKey,
    recentFormByTeamKey,
    headToHeadByPair,
    playoffSeriesWinnerOverrides,
  ]);

  const projectionContext = useMemo(() => {
    if (projectedStandings.length === 0 || !resolvedTeamId || resolvedTeamId === 'all') return null;
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    if (!selectedTeamName) return null;
    const selectedTeamKey = normalizeTeamKey(selectedTeamName);
    const selectedTeamProjection = projectedStandings.find(row => normalizeTeamKey(row.team) === selectedTeamKey);
    const seed = projectedStandings.findIndex(row => normalizeTeamKey(row.team) === selectedTeamKey) + 1;
    if (seed <= 0) return null;

    const playoffOpponentSeed = seed >= 1 && seed <= 8 ? 9 - seed : null;
    const playoffOpponent = playoffOpponentSeed
      ? projectedStandings[playoffOpponentSeed - 1]?.team ?? null
      : null;

    return {
      seed,
      playoffOpponentSeed,
      playoffOpponent,
      certaintyLabel: selectedTeamProjection?.certaintyLabel ?? 'Alacsony',
      avgWinProbability: selectedTeamProjection?.avgWinProbability ?? 0.5,
    };
  }, [allTeams, projectedStandings, resolvedTeamId]);

  const projectionFinalPlaceForSelectedTeam = useMemo(() => {
    if (!playoffProjection || !resolvedTeamId || resolvedTeamId === 'all') return null;
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    if (!selectedTeamName) return null;
    const selectedKey = normalizeTeamKey(selectedTeamName);
    const hit = playoffProjection.finalRanking.find(row => normalizeTeamKey(row.team) === selectedKey);
    return hit?.position ?? null;
  }, [allTeams, playoffProjection, resolvedTeamId]);

  const projectionWhyForSelectedTeam = useMemo(() => {
    if (!projectionContext || !resolvedTeamId || resolvedTeamId === 'all') return null;
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    if (!selectedTeamName) return null;
    const selectedKey = normalizeTeamKey(selectedTeamName);
    const selectedForm = recentFormByTeamKey.get(selectedKey);
    const selectedStrength = projectionStrengthByTeamKey.get(selectedKey) ?? 0;
    const selectedScheduleStrength = scheduleStrengthByTeamKey.get(selectedKey) ?? null;

    const qfSeries = playoffProjection?.series.find(
      item => item.round === 'Negyeddöntő' && (normalizeTeamKey(item.homeTeam) === selectedKey || normalizeTeamKey(item.awayTeam) === selectedKey)
    );

    const h2hLine = (() => {
      if (!qfSeries) return null;
      const opponentName = normalizeTeamKey(qfSeries.homeTeam) === selectedKey ? qfSeries.awayTeam : qfSeries.homeTeam;
      const opponentKey = normalizeTeamKey(opponentName);
      const [teamAKey, teamBKey] = [selectedKey, opponentKey].sort((a, b) => a.localeCompare(b));
      const h2h = headToHeadByPair.get(`${teamAKey}__${teamBKey}`);
      if (!h2h || h2h.games === 0) return `Nincs idei H2H minta ${opponentName} ellen.`;

      const selectedIsA = h2h.teamAKey === selectedKey;
      const selectedWins = selectedIsA ? h2h.teamAWins : h2h.teamBWins;
      const oppWins = selectedIsA ? h2h.teamBWins : h2h.teamAWins;
      const selectedPts = selectedIsA ? h2h.teamAPoints : h2h.teamBPoints;
      const oppPts = selectedIsA ? h2h.teamBPoints : h2h.teamAPoints;
      const net = (selectedPts - oppPts) / Math.max(1, h2h.games);
      return `H2H vs ${opponentName}: ${selectedWins}-${oppWins}, nettó ${net >= 0 ? '+' : ''}${net.toFixed(1)} pont/meccs (${h2h.games} meccs).`;
    })();

    return {
      selectedTeamName,
      selectedStrength,
      selectedScheduleStrength,
      selectedForm,
      qfSeries,
      h2hLine,
    };
  }, [allTeams, projectionContext, projectionStrengthByTeamKey, scheduleStrengthByTeamKey, recentFormByTeamKey, resolvedTeamId, playoffProjection, headToHeadByPair]);

  const activeProjectionTeamKey = useMemo(() => {
    if (selectedProjectionTeamKey) return selectedProjectionTeamKey;
    if (!resolvedTeamId || resolvedTeamId === 'all') return '';
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    return selectedTeamName ? normalizeTeamKey(selectedTeamName) : '';
  }, [allTeams, resolvedTeamId, selectedProjectionTeamKey]);

  const remainingProjectionGamesForSelectedTeam = useMemo(() => {
    if (!activeProjectionTeamKey) return [];
    return projectionUpcomingGames
      .filter(item => item.homeTeamKey === activeProjectionTeamKey || item.awayTeamKey === activeProjectionTeamKey)
      .map(item => {
        const isHome = item.homeTeamKey === activeProjectionTeamKey;
        const ownTeam = isHome ? item.homeTeam : item.awayTeam;
        const opponent = isHome ? item.awayTeam : item.homeTeam;
        const ownModelWinProbability = isHome ? item.homeWinProbabilityModel : item.awayWinProbabilityModel;
        const ownAppliedWinProbability = isHome ? item.homeWinProbabilityApplied : item.awayWinProbabilityApplied;
        const selectedWinner = item.overrideWinnerSide
          ? (item.overrideWinnerSide === 'home' ? item.homeTeam : item.awayTeam)
          : null;

        return {
          ...item,
          isHome,
          ownTeam,
          opponent,
          ownModelWinProbability,
          ownAppliedWinProbability,
          selectedWinner,
        };
      });
  }, [activeProjectionTeamKey, projectionUpcomingGames]);

  const activeProjectionTeamName = useMemo(() => {
    if (remainingProjectionGamesForSelectedTeam.length > 0) return remainingProjectionGamesForSelectedTeam[0].ownTeam;
    const hit = projectedStandings.find(row => normalizeTeamKey(row.team) === activeProjectionTeamKey);
    return hit?.team ?? null;
  }, [activeProjectionTeamKey, projectedStandings, remainingProjectionGamesForSelectedTeam]);

  const setFixtureWinnerOverride = (fixtureId: string, winnerMode: 'model' | 'home' | 'away') => {
    setFixtureWinnerOverrides(prev => {
      const next = { ...prev };
      if (winnerMode === 'model') {
        delete next[fixtureId];
      } else {
        next[fixtureId] = winnerMode;
      }
      return next;
    });
  };

  const setPlayoffSeriesWinnerOverride = (seriesKey: string, winnerMode: 'model' | 'home' | 'away') => {
    setPlayoffSeriesWinnerOverrides(prev => {
      const next = { ...prev };
      if (winnerMode === 'model') {
        delete next[seriesKey];
      } else {
        next[seriesKey] = winnerMode;
      }
      return next;
    });
  };

  const resetWinnerOverrides = () => {
    setFixtureWinnerOverrides({});
    setPlayoffSeriesWinnerOverrides({});
  };

  const whatIfTeamOptions = useMemo(() => {
    if (projectedStandings.length > 0) {
      return projectedStandings.map(row => ({
        key: normalizeTeamKey(row.team),
        label: row.team,
      }));
    }

    return standingsSnapshot.map(row => ({
      key: normalizeTeamKey(row.team),
      label: row.team,
    }));
  }, [projectedStandings, standingsSnapshot]);

  const applyWhatIfTeamAdjustment = () => {
    if (!whatIfTeamKey) return;
    const parsed = Number(whatIfTeamDeltaInput.replace(',', '.'));
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(-2, Math.min(2, parsed));
    setWhatIfTeamAdjustments(prev => ({ ...prev, [whatIfTeamKey]: clamped }));
  };

  const removeWhatIfTeamAdjustment = (teamKey: string) => {
    setWhatIfTeamAdjustments(prev => {
      const next = { ...prev };
      delete next[teamKey];
      return next;
    });
  };

  const resetWhatIfSettings = () => {
    setWhatIfHomeAdvantageDelta(0);
    setWhatIfLogisticDelta(0);
    setWhatIfTeamAdjustments({});
    setWhatIfTeamDeltaInput('0');
  };

  return {
    projectionScenario,
    setProjectionScenario,
    whatIfHomeAdvantageDelta,
    setWhatIfHomeAdvantageDelta,
    whatIfLogisticDelta,
    setWhatIfLogisticDelta,
    whatIfTeamAdjustments,
    whatIfTeamKey,
    setWhatIfTeamKey,
    whatIfTeamDeltaInput,
    setWhatIfTeamDeltaInput,
    setSelectedProjectionTeamKey,
    playoffSeriesWinnerOverrides,
    projectionScenarioSettings,
    recentFormByTeamKey,
    opponentQualityByTeamKey,
    scheduleStrengthByTeamKey,
    headToHeadByPair,
    projectedStandings,
    playoffProjection,
    projectionContext,
    projectionFinalPlaceForSelectedTeam,
    projectionWhyForSelectedTeam,
    activeProjectionTeamKey,
    remainingProjectionGamesForSelectedTeam,
    activeProjectionTeamName,
    setFixtureWinnerOverride,
    setPlayoffSeriesWinnerOverride,
    resetWinnerOverrides,
    whatIfTeamOptions,
    applyWhatIfTeamAdjustment,
    removeWhatIfTeamAdjustment,
    resetWhatIfSettings,
  };
}

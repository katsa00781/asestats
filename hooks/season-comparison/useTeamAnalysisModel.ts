'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { useProjectionModel } from '@/hooks/season-comparison/useProjectionModel';
import type { useSeasonKosarstatContext } from '@/hooks/season-comparison/useSeasonKosarstatContext';
import type { PlayerStats, TeamGame } from '@/lib/dashboard-types';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import { average, clamp01, roundValue, stdDev } from '@/lib/season-comparison-helpers';
import type { ShotProfileSummary, ShotZoneKey } from '@/lib/shot-profile';
import {
  analyzeTeamSeason,
  buildTeamBenchmarks,
  normalizeTeamStats,
  type TeamAnalysis,
  type TeamSeasonStat,
} from '@/lib/team-analysis';
import { buildEnrichedTeamAnalysis } from '@/lib/team-analysis-enrichment';
import {
  RECENT_GAMES_WINDOW,
  TEAM_FORM_CHART_POINTS,
  TEAM_FORM_EFG_THRESHOLD,
  TEAM_FORM_MARGIN_THRESHOLD,
  TEAM_FORM_ROLLING_WINDOW,
  TEAM_FORM_WINDOW,
  buildTeamGameMetrics,
} from '@/lib/team-form-metrics';
import { buildTeamSeasonMd } from '@/lib/team-season-export-data';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

export type UseTeamAnalysisModelParams = {
  activeKosarstatTeamAnalysis: ReturnType<typeof usePostgameModel>['activeKosarstatTeamAnalysis'];
  activeSeasonPlayers: PlayerStats[];
  allPlayers: PlayerStats[];
  allTeams: Array<{ id: string; name: string }>;
  currentSeasonId: string | null;
  currentTeamId: string | null;
  gameTeamPoints: Map<string, Map<string, number>>;
  games: TeamGame[];
  kosarstatPostgameContext: ReturnType<typeof usePostgameModel>['kosarstatPostgameContext'];
  leagueSeasonShotSummary: ShotProfileSummary | null;
  playerGameStats: GamePlayerStatRow[];
  resolvedSeasonId: string;
  resolvedSeasonName: string | undefined;
  resolvedTeamId: string;
  rolesByPlayerId: Map<string, string[]>;
  scheduleStrengthByTeamKey: ReturnType<typeof useProjectionModel>['scheduleStrengthByTeamKey'];
  seasonKosarstatClutch: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatClutch'];
  seasonKosarstatClutchGames: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatClutchGames'];
  seasonKosarstatLineupGames: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatLineupGames'];
  seasonKosarstatLineupTeam: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatLineupTeam'];
  seasonPlayers: PlayerStats[];
  selectedTeamStats: TeamSeasonStat | null;
  teamSeasonShotSummary: ShotProfileSummary | null;
  teamSeasonStats: TeamSeasonStat[];
};

/**
 * A Csapat nézet modellje (H34/F4f – a SeasonComparison-ből változatlanul áthelyezve): a csapat szezon-exportja
 * (MD), a dobászóna-sorok, a liga-relatív zónák, a hőtérkép és a taktikai gyengeségek; a csapatelemzés
 * (benchmark, normalizálás, `analyzeTeamSeason`); a csapatforma (meccsmutatók, formasor, összegzés, grafikon,
 * volatilitás, szakaszok, konzisztencia); a szerepkörönkénti játékoslista és a Kosarstat / dobás / lineup adatokkal
 * kiegészített elemzés (`effectiveTeamAnalysis`). Effekt nincs benne. A memók és a függőséglisták az eredetiek.
 * A közös aggregátumok (`teamSeasonStats`, `selectedTeamStats`, meccs-térképek) a szülőben maradtak, mert a
 * projekció, a Pre-game és a Post-game modell is használja őket.
 */
export function useTeamAnalysisModel({
  activeKosarstatTeamAnalysis,
  activeSeasonPlayers,
  allPlayers,
  allTeams,
  currentSeasonId,
  currentTeamId,
  gameTeamPoints,
  games,
  kosarstatPostgameContext,
  leagueSeasonShotSummary,
  playerGameStats,
  resolvedSeasonId,
  resolvedSeasonName,
  resolvedTeamId,
  rolesByPlayerId,
  scheduleStrengthByTeamKey,
  seasonKosarstatClutch,
  seasonKosarstatClutchGames,
  seasonKosarstatLineupGames,
  seasonKosarstatLineupTeam,
  seasonPlayers,
  selectedTeamStats,
  teamSeasonShotSummary,
  teamSeasonStats,
}: UseTeamAnalysisModelParams) {
  const [isExportingTeamSeason, setIsExportingTeamSeason] = useState(false);

  const exportTeamSeasonMd = async () => {
    // A games / playerGameStats prop a fejlécben kiválasztott szezon + csapat
    // adata; ha az Elemzések saját szűrője másra áll, nem keverjük össze őket.
    if (String(resolvedSeasonId) !== String(currentSeasonId ?? '') || String(resolvedTeamId) !== String(currentTeamId ?? '')) {
      toast.error('A csapat export a fejlécben kiválasztott szezonra és csapatra készül – állítsd azonosra a két szűrőt.');
      return;
    }
    if (!resolvedSeasonName || isExportingTeamSeason) return;
    const tName = allTeams.find(t => t.id === resolvedTeamId)?.name;
    setIsExportingTeamSeason(true);
    try {
      const md = await buildTeamSeasonMd({
        seasonId: resolvedSeasonId,
        teamId: resolvedTeamId,
        seasonName: resolvedSeasonName,
        teamName: tName,
        teams: allTeams,
        games,
        statRows: playerGameStats,
        players: seasonPlayers.filter(p => String(p.teamId ?? '') === String(resolvedTeamId)),
        lineups: seasonKosarstatLineupTeam
          ? { games: seasonKosarstatLineupGames, stints: seasonKosarstatLineupTeam.stints }
          : undefined,
      });
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `csapat-${(tName ?? 'statisztika').replace(/\s+/g, '-')}.md`;
      a.click();
      URL.revokeObjectURL(url);
      navigator.clipboard.writeText(md).catch(() => null);
      toast.success('MD exportálva – vágólapra másolva és letöltve');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Az export nem sikerült');
    } finally {
      setIsExportingTeamSeason(false);
    }
  };

  const teamSeasonShotZoneRows = useMemo(() => {
    if (!teamSeasonShotSummary) return [] as Array<{ label: string; rate: number; pct: number; attempts: number }>;
    const total = Math.max(1, teamSeasonShotSummary.attempts);
    return [
      { label: 'Gyűrű', rate: (teamSeasonShotSummary.zoneStats.rim.attempts / total) * 100, pct: teamSeasonShotSummary.zoneStats.rim.pct, attempts: teamSeasonShotSummary.zoneStats.rim.attempts },
      { label: 'Festék', rate: (teamSeasonShotSummary.zoneStats.paint.attempts / total) * 100, pct: teamSeasonShotSummary.zoneStats.paint.pct, attempts: teamSeasonShotSummary.zoneStats.paint.attempts },
      { label: 'Középtáv', rate: (teamSeasonShotSummary.zoneStats.mid.attempts / total) * 100, pct: teamSeasonShotSummary.zoneStats.mid.pct, attempts: teamSeasonShotSummary.zoneStats.mid.attempts },
      { label: 'Sarok tripla', rate: (teamSeasonShotSummary.zoneStats.corner3.attempts / total) * 100, pct: teamSeasonShotSummary.zoneStats.corner3.pct, attempts: teamSeasonShotSummary.zoneStats.corner3.attempts },
      { label: 'Egyéb tripla', rate: (teamSeasonShotSummary.zoneStats.aboveBreak3.attempts / total) * 100, pct: teamSeasonShotSummary.zoneStats.aboveBreak3.pct, attempts: teamSeasonShotSummary.zoneStats.aboveBreak3.attempts },
    ].map(item => ({
      ...item,
      rate: roundValue(item.rate, 1),
      pct: roundValue(item.pct, 1),
    }));
  }, [teamSeasonShotSummary]);

  const teamLeagueRelativeZoneRows = useMemo(() => {
    if (!teamSeasonShotSummary || !leagueSeasonShotSummary) {
      return [] as Array<{ label: string; rateDelta: number; pctDelta: number }>;
    }

    const teamTotal = Math.max(1, teamSeasonShotSummary.attempts);
    const leagueTotal = Math.max(1, leagueSeasonShotSummary.attempts);

    const rows: Array<{ key: ShotZoneKey; label: string }> = [
      { key: 'rim', label: 'Gyűrű' },
      { key: 'paint', label: 'Festék' },
      { key: 'mid', label: 'Középtáv' },
      { key: 'corner3', label: 'Sarok tripla' },
      { key: 'aboveBreak3', label: 'Egyéb tripla' },
    ];

    return rows.map(row => {
      const teamRate = (teamSeasonShotSummary.zoneStats[row.key].attempts / teamTotal) * 100;
      const leagueRate = (leagueSeasonShotSummary.zoneStats[row.key].attempts / leagueTotal) * 100;
      const teamPct = teamSeasonShotSummary.zoneStats[row.key].pct;
      const leaguePct = leagueSeasonShotSummary.zoneStats[row.key].pct;
      return {
        label: row.label,
        rateDelta: roundValue(teamRate - leagueRate, 1),
        pctDelta: roundValue(teamPct - leaguePct, 1),
      };
    });
  }, [leagueSeasonShotSummary, teamSeasonShotSummary]);

  const teamSeasonHeatmapRows = useMemo(() => {
    if (teamSeasonShotZoneRows.length === 0) {
      return [] as Array<{ label: string; attempts: number; rate: number; pct: number; rateNorm: number; pctNorm: number }>;
    }

    const maxAttempts = Math.max(...teamSeasonShotZoneRows.map(row => row.attempts), 1);
    const maxPct = Math.max(...teamSeasonShotZoneRows.map(row => row.pct), 1);

    return teamSeasonShotZoneRows.map(row => ({
      ...row,
      rateNorm: row.attempts / maxAttempts,
      pctNorm: row.pct / maxPct,
    }));
  }, [teamSeasonShotZoneRows]);

  const teamTacticalWeaknesses = useMemo(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all') return [] as string[];

    const teamPlayers = activeSeasonPlayers
      .filter(player => String(player.teamId ?? '') === String(resolvedTeamId))
      .filter(player => (player.minutes || 0) > 80 && (player.gamesPlayed || 0) >= 4);

    if (teamPlayers.length === 0) return [] as string[];

    const withDerived = teamPlayers.map(player => {
      const fga2 = (player.shooting?.close?.attempted || 0) + (player.shooting?.mid?.attempted || 0);
      const fga3 = player.shooting?.three?.attempted || 0;
      const fga = fga2 + fga3;
      const fta = player.shooting?.freeThrow?.attempted || 0;
      const usageProxy = fga + 0.44 * fta + (player.turnovers || 0);
      const games = Math.max(player.gamesPlayed || 1, 1);
      const threePerGame = fga3 / games;
      return {
        name: player.name,
        minutes: player.minutes || 0,
        usageProxy,
        threePerGame,
        rimAttempts: player.shooting?.close?.attempted || 0,
      };
    });

    const rotationMinutes = withDerived.reduce((sum, p) => sum + p.minutes, 0);
    const sortedByUsage = [...withDerived].sort((a, b) => b.usageProxy - a.usageProxy);
    const primary = sortedByUsage[0];
    const rimFinisher = [...withDerived].sort((a, b) => b.rimAttempts - a.rimAttempts)[0];

    const lowGravityHighMinute = withDerived
      .filter(p => p.threePerGame < 1.0 && (rotationMinutes > 0 ? p.minutes / rotationMinutes : 0) >= 0.11)
      .sort((a, b) => b.minutes - a.minutes);

    const lowGravityPrimaryHandler = sortedByUsage
      .slice(0, 3)
      .filter(p => p.threePerGame < 1.0)
      .sort((a, b) => b.usageProxy - a.usageProxy)[0];

    const insights: string[] = [];

    if (lowGravityPrimaryHandler && rimFinisher && lowGravityPrimaryHandler.name !== rimFinisher.name) {
      insights.push(
        `${lowGravityPrimaryHandler.name} alacsony tripla-volumene (${lowGravityPrimaryHandler.threePerGame.toFixed(1)} 3PA/meccs) miatt az ellenfél könnyebben besegíthet ${rimFinisher.name} gyűrű körüli játékára.`
      );
    }

    if (lowGravityHighMinute.length >= 2) {
      const names = lowGravityHighMinute.slice(0, 2).map(p => p.name).join(', ');
      insights.push(
        `A rotációban egyszerre több alacsony periméter-gravitációjú játékos van (${names}), ami leszűkítheti a betörési sávokat félpályán.`
      );
    }

    if (primary && primary.usageProxy > 0) {
      const top2 = sortedByUsage.slice(0, 2).reduce((sum, p) => sum + p.usageProxy, 0);
      const totalUsage = sortedByUsage.reduce((sum, p) => sum + p.usageProxy, 0);
      const top2Share = totalUsage > 0 ? (top2 / totalUsage) * 100 : 0;
      if (top2Share >= 44) {
        insights.push(
          `A támadó döntéshozatal erősen koncentrált (Top2 usage: ${top2Share.toFixed(1)}%), ezért erősebb nyomásnál nőhet a labdavesztés- és rossz dobáskockázat.`
        );
      }
    }

    return insights.slice(0, 4);
  }, [activeSeasonPlayers, resolvedTeamId]);

  const teamBenchmarks = useMemo(() => {
    if (teamSeasonStats.length === 0) return null;
    return buildTeamBenchmarks(teamSeasonStats);
  }, [teamSeasonStats]);

  const normalizedTeamStats = useMemo(() => {
    if (!selectedTeamStats) return null;
    return normalizeTeamStats(selectedTeamStats);
  }, [selectedTeamStats]);

  const teamAnalysis = useMemo<TeamAnalysis | null>(() => {
    if (!selectedTeamStats || !teamBenchmarks) return null;
    return analyzeTeamSeason(selectedTeamStats, teamBenchmarks);
  }, [selectedTeamStats, teamBenchmarks]);

  const ownGameIds = useMemo(() => {
    return new Set(games.map(game => game.id));
  }, [games]);

  const teamPlayerRowsByGame = useMemo(() => {
    const map = new Map<string, GamePlayerStatRow[]>();
    playerGameStats.forEach(row => {
      if (resolvedSeasonId && String(row.games?.season_id ?? '') !== String(resolvedSeasonId)) return;
      if (!ownGameIds.has(row.game_id)) return;
      if (!map.has(row.game_id)) map.set(row.game_id, []);
      map.get(row.game_id)!.push(row);
    });
    return map;
  }, [ownGameIds, playerGameStats, resolvedSeasonId]);

  const recentGameMetrics = useMemo(() => {
    if (!resolvedTeamId) return [];
    const sortedGames = [...games].sort((a, b) => {
      const aDate = a.date ? new Date(a.date).getTime() : 0;
      const bDate = b.date ? new Date(b.date).getTime() : 0;
      return bDate - aDate;
    });
    return sortedGames
      .slice(0, RECENT_GAMES_WINDOW)
      .map(game => {
        const rows = teamPlayerRowsByGame.get(game.id) ?? [];
        if (rows.length === 0) return null;
        return buildTeamGameMetrics(rows);
      })
      .filter((item): item is ReturnType<typeof buildTeamGameMetrics> => Boolean(item));
  }, [games, resolvedTeamId, teamPlayerRowsByGame]);

  const teamFormSeries = useMemo(() => {
    if (!resolvedTeamId) return [];
    const uniqueGamesMap = new Map<string, TeamGame>();
    games.forEach(game => {
      uniqueGamesMap.set(game.id, game);
    });
    const sortedGames = Array.from(uniqueGamesMap.values()).sort((a, b) => {
      const aDate = a.date ? new Date(a.date).getTime() : 0;
      const bDate = b.date ? new Date(b.date).getTime() : 0;
      return bDate - aDate;
    });

    return sortedGames.map(game => {
      const rows = teamPlayerRowsByGame.get(game.id) ?? [];
      const metrics = rows.length > 0 ? buildTeamGameMetrics(rows) : null;
      const pointsByTeam = gameTeamPoints.get(game.id);
      const derivedOurScore = typeof resolvedTeamId === 'string'
        ? pointsByTeam?.get(resolvedTeamId)
        : undefined;
      const ourScore = typeof game.ourScore === 'number' && Number.isFinite(game.ourScore) && game.ourScore > 0
        ? game.ourScore
        : typeof derivedOurScore === 'number'
          ? derivedOurScore
          : metrics?.points ?? null;
      let derivedOppScore: number | null = null;
      if (pointsByTeam && typeof derivedOurScore === 'number') {
        const totalPoints = Array.from(pointsByTeam.values()).reduce((sum, value) => sum + value, 0);
        derivedOppScore = totalPoints - derivedOurScore;
      }
      const oppScore = typeof game.oppScore === 'number' && Number.isFinite(game.oppScore) && game.oppScore > 0
        ? game.oppScore
        : derivedOppScore;
      const hasScores = typeof ourScore === 'number' && typeof oppScore === 'number';
      const margin = hasScores ? ourScore - oppScore : 0;
      const result = game.result
        ?? (hasScores ? (ourScore >= oppScore ? 'win' : 'loss') : 'loss');

      return {
        id: game.id,
        date: game.date,
        opponent: game.opponent,
        result,
        margin,
        ourScore: typeof ourScore === 'number' ? ourScore : 0,
        oppScore: typeof oppScore === 'number' ? oppScore : 0,
        efg: metrics?.efg ?? null,
        tsPct: metrics?.tsPct ?? null,
        turnoverRate: metrics?.turnoverRate ?? null,
        ppp: metrics?.ppp ?? null,
        pace: metrics?.pace ?? null,
      };
    });
  }, [gameTeamPoints, games, resolvedTeamId, teamPlayerRowsByGame]);

  const teamFormSummary = useMemo(() => {
    if (!normalizedTeamStats || teamFormSeries.length === 0) return null;
    const windowGames = teamFormSeries.slice(0, TEAM_FORM_WINDOW);
    if (windowGames.length === 0) return null;
    const marginAvg = average(windowGames.map(item => item.margin));
    const seasonMarginFromGames = teamFormSeries.length > 0
      ? average(teamFormSeries.map(item => item.margin))
      : null;
    const seasonMargin = seasonMarginFromGames ?? (
      normalizedTeamStats.games > 0
        ? (normalizedTeamStats.pointsFor - normalizedTeamStats.pointsAgainst) / normalizedTeamStats.games
        : 0
    );
    const marginDelta = roundValue(marginAvg - seasonMargin, 1);

    const efgValues = windowGames
      .map(item => item.efg)
      .filter((value): value is number => Number.isFinite(value));
    const tsValues = windowGames
      .map(item => item.tsPct)
      .filter((value): value is number => Number.isFinite(value));
    const tovValues = windowGames
      .map(item => item.turnoverRate)
      .filter((value): value is number => Number.isFinite(value));
    const recentEfgAvg = efgValues.length > 0 ? roundValue(average(efgValues), 1) : null;
    const recentTsAvg = tsValues.length > 0 ? roundValue(average(tsValues), 1) : null;
    const recentTovAvg = tovValues.length > 0 ? roundValue(average(tovValues) * 100, 1) : null;
    const efgDelta = recentEfgAvg !== null ? roundValue(recentEfgAvg - normalizedTeamStats.efg, 1) : null;

    const efgStd = efgValues.length > 1 ? roundValue(stdDev(efgValues), 1) : 0;
    const tsStd = tsValues.length > 1 ? roundValue(stdDev(tsValues), 1) : 0;
    const tovStdPct = tovValues.length > 1 ? roundValue(stdDev(tovValues.map(item => item * 100)), 1) : 0;
    const marginStd = windowGames.length > 1 ? roundValue(stdDev(windowGames.map(item => item.margin)), 1) : 0;
    const volatilityIndex = roundValue(
      clamp01((efgStd / 8) * 0.35 + (tsStd / 8) * 0.25 + (tovStdPct / 5) * 0.2 + (marginStd / 12) * 0.2) * 100,
      1
    );

    let status: 'up' | 'down' | 'flat' = 'flat';
    if (marginDelta >= TEAM_FORM_MARGIN_THRESHOLD || (efgDelta !== null && efgDelta >= TEAM_FORM_EFG_THRESHOLD)) {
      status = 'up';
    } else if (marginDelta <= -TEAM_FORM_MARGIN_THRESHOLD || (efgDelta !== null && efgDelta <= -TEAM_FORM_EFG_THRESHOLD)) {
      status = 'down';
    }

    const badgeLabel = status === 'up'
      ? 'Forma javul'
      : status === 'down'
        ? 'Forma romlik'
        : 'Forma stabil';
    const badgeClass = status === 'up'
      ? 'bg-positive/15 text-positive border border-positive/30'
      : status === 'down'
        ? 'bg-negative/15 text-negative border border-negative/30'
        : 'bg-surface-2 text-primary border border-border-subtle';

    const descriptionParts = [
      `Pontkülönbség átlag: ${marginAvg >= 0 ? '+' : ''}${roundValue(marginAvg, 1)} (szezon: ${seasonMargin >= 0 ? '+' : ''}${roundValue(seasonMargin, 1)})`,
    ];
    if (recentEfgAvg !== null && efgDelta !== null) {
      descriptionParts.push(`eFG: ${recentEfgAvg.toFixed(1)}% (${efgDelta >= 0 ? '+' : ''}${efgDelta.toFixed(1)} pp)`);
    }
    if (recentTsAvg !== null) {
      descriptionParts.push(`TS: ${recentTsAvg.toFixed(1)}%`);
    }
    if (recentTovAvg !== null) {
      descriptionParts.push(`TO: ${recentTovAvg.toFixed(1)}%`);
    }

    return {
      badgeLabel,
      badgeClass,
      description: descriptionParts.join(' • '),
      windowSize: windowGames.length,
      seasonMargin: roundValue(seasonMargin, 1),
      marginAvg: roundValue(marginAvg, 1),
      marginDelta,
      seasonEfg: normalizedTeamStats.efg,
      recentEfgAvg,
      efgDelta,
      recentTsAvg,
      recentTovAvg,
      efgStd,
      tsStd,
      tovStdPct,
      marginStd,
      volatilityIndex,
    };
  }, [normalizedTeamStats, teamFormSeries]);

  const teamFormChartData = useMemo(() => {
    return teamFormSeries
      .slice(0, TEAM_FORM_CHART_POINTS)
      .reverse()
      .map(item => {
        const timestamp = item.date ? new Date(item.date).getTime() : 0;
        const label = timestamp
          ? new Date(timestamp).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })
          : 'Ismeretlen';
        return {
          label,
          margin: roundValue(item.margin, 1),
          efg: item.efg !== null ? roundValue(item.efg, 1) : null,
          tsPct: item.tsPct !== null ? roundValue(item.tsPct, 1) : null,
          turnoverPct: item.turnoverRate !== null ? roundValue(item.turnoverRate * 100, 1) : null,
          ppp: item.ppp !== null ? roundValue(item.ppp, 3) : null,
          opponent: item.opponent,
          result: item.result,
        };
      });
  }, [teamFormSeries]);

  const teamFormVolatilityData = useMemo(() => {
    const base = teamFormSeries
      .slice(0, TEAM_FORM_CHART_POINTS)
      .reverse()
      .map(item => {
        const timestamp = item.date ? new Date(item.date).getTime() : 0;
        const label = timestamp
          ? new Date(timestamp).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })
          : 'Ismeretlen';
        return {
          label,
          efg: typeof item.efg === 'number' ? item.efg : null,
          tsPct: typeof item.tsPct === 'number' ? item.tsPct : null,
          turnoverPct: typeof item.turnoverRate === 'number' ? item.turnoverRate * 100 : null,
          ppp: typeof item.ppp === 'number' ? item.ppp : null,
          margin: item.margin,
        };
      });

    if (base.length === 0) return [] as Array<{
      label: string;
      rollEfg: number | null;
      rollTs: number | null;
      rollTo: number | null;
      rollPpp: number | null;
      stdEfg: number | null;
      stdTs: number | null;
      stdPpp: number | null;
      phase: 'Felfelé' | 'Stabil' | 'Hektikus' | 'Lejtmenet';
      phaseScore: number;
    }>;

    const seasonPpp = normalizedTeamStats && normalizedTeamStats.pace > 0
      ? (normalizedTeamStats.pointsFor / Math.max(1, normalizedTeamStats.games)) / normalizedTeamStats.pace
      : null;

    return base.map((item, index) => {
      const start = Math.max(0, index - TEAM_FORM_ROLLING_WINDOW + 1);
      const window = base.slice(start, index + 1);

      const efgValues = window.map(entry => entry.efg).filter((value): value is number => Number.isFinite(value));
      const tsValues = window.map(entry => entry.tsPct).filter((value): value is number => Number.isFinite(value));
      const toValues = window.map(entry => entry.turnoverPct).filter((value): value is number => Number.isFinite(value));
      const pppValues = window.map(entry => entry.ppp).filter((value): value is number => Number.isFinite(value));

      const rollEfg = efgValues.length > 0 ? roundValue(average(efgValues), 1) : null;
      const rollTs = tsValues.length > 0 ? roundValue(average(tsValues), 1) : null;
      const rollTo = toValues.length > 0 ? roundValue(average(toValues), 1) : null;
      const rollPpp = pppValues.length > 0 ? roundValue(average(pppValues), 3) : null;

      const stdEfg = efgValues.length > 1 ? roundValue(stdDev(efgValues), 1) : null;
      const stdTs = tsValues.length > 1 ? roundValue(stdDev(tsValues), 1) : null;
      const stdPpp = pppValues.length > 1 ? roundValue(stdDev(pppValues), 3) : null;

      let phase: 'Felfelé' | 'Stabil' | 'Hektikus' | 'Lejtmenet' = 'Stabil';
      if (
        (stdEfg !== null && stdEfg >= 5.5)
        || (stdTs !== null && stdTs >= 4.8)
        || (stdPpp !== null && stdPpp >= 0.085)
      ) {
        phase = 'Hektikus';
      }

      if (
        rollEfg !== null
        && normalizedTeamStats
        && rollEfg <= normalizedTeamStats.efg - 2.5
      ) {
        phase = 'Lejtmenet';
      }

      if (
        phase !== 'Lejtmenet'
        && rollEfg !== null
        && normalizedTeamStats
        && rollEfg >= normalizedTeamStats.efg + 2
        && (seasonPpp === null || (rollPpp !== null && rollPpp >= seasonPpp + 0.035))
      ) {
        phase = 'Felfelé';
      }

      const phaseScore = roundValue(
        clamp01(
          (rollEfg !== null && normalizedTeamStats ? (rollEfg - normalizedTeamStats.efg + 10) / 20 : 0.5) * 0.55
          + (rollPpp !== null && seasonPpp !== null ? (rollPpp - seasonPpp + 0.18) / 0.36 : 0.5) * 0.45
        ) * 100,
        1
      );

      return {
        label: item.label,
        rollEfg,
        rollTs,
        rollTo,
        rollPpp,
        stdEfg,
        stdTs,
        stdPpp,
        phase,
        phaseScore,
      };
    });
  }, [normalizedTeamStats, teamFormSeries]);

  const teamFormPhaseSummary = useMemo(() => {
    if (teamFormVolatilityData.length === 0) return null;

    const counts = teamFormVolatilityData.reduce(
      (acc, item) => {
        acc[item.phase] += 1;
        return acc;
      },
      { Felfelé: 0, Stabil: 0, Hektikus: 0, Lejtmenet: 0 } as Record<'Felfelé' | 'Stabil' | 'Hektikus' | 'Lejtmenet', number>
    );

    const latest = teamFormVolatilityData[teamFormVolatilityData.length - 1] ?? null;
    if (!latest) return null;

    const latestBadgeClass = latest.phase === 'Felfelé'
      ? 'bg-positive/15 text-positive border border-positive/30'
      : latest.phase === 'Lejtmenet'
        ? 'bg-negative/15 text-negative border border-negative/30'
        : latest.phase === 'Hektikus'
          ? 'bg-warning/15 text-warning border border-warning/30'
          : 'bg-surface-2 text-primary border border-border-subtle';

    return {
      counts,
      latest,
      latestBadgeClass,
    };
  }, [teamFormVolatilityData]);

  const consistencyInsights = useMemo(() => {
    if (recentGameMetrics.length < 3) return [];
    const paceStd = stdDev(recentGameMetrics.map(item => item.pace));
    const threePctStd = stdDev(recentGameMetrics.map(item => item.threePct));
    const turnoverStd = stdDev(recentGameMetrics.map(item => item.turnoverRate));

    const isHigh = paceStd >= 4 || threePctStd >= 6 || turnoverStd >= 0.04;
    if (!isHigh) return [];

    return [
      `Inkonzisztens teljesítmény (utolsó ${recentGameMetrics.length} meccs szórás: Pace ${roundValue(paceStd, 1)}, 3P% ${roundValue(threePctStd, 1)}, TO ${roundValue(turnoverStd * 100, 1)}%).`,
    ];
  }, [recentGameMetrics]);

  const displayTeamAnalysis = useMemo<TeamAnalysis | null>(() => {
    if (!teamAnalysis) return null;
    if (consistencyInsights.length === 0) return teamAnalysis;
    return {
      ...teamAnalysis,
      rosterInsights: [...teamAnalysis.rosterInsights, ...consistencyInsights],
    };
  }, [consistencyInsights, teamAnalysis]);

  const rolePlayersByRole = useMemo(() => {
    const map = new Map<string, string[]>();
    seasonPlayers
      .filter(player => player.teamId === resolvedTeamId)
      .forEach(player => {
        const roles = rolesByPlayerId.get(player.id) ?? [];
        roles.forEach(role => {
          if (!map.has(role)) map.set(role, []);
          map.get(role)!.push(player.name);
        });
      });
    return map;
  }, [resolvedTeamId, rolesByPlayerId, seasonPlayers]);

  const enrichedTeamAnalysis = useMemo<TeamAnalysis | null>(() => buildEnrichedTeamAnalysis({
    displayTeamAnalysis,
    allPlayers,
    resolvedSeasonId,
    resolvedTeamId,
    seasonKosarstatLineupTeam,
    activeKosarstatTeamAnalysis,
    seasonKosarstatLineupGames,
    seasonKosarstatClutch,
    seasonKosarstatClutchGames,
    kosarstatPostgameContext,
    teamFormSummary,
    teamSeasonShotSummary,
    teamLeagueRelativeZoneRows,
    scheduleStrengthByTeamKey,
  }), [
    allPlayers,
    activeKosarstatTeamAnalysis,
    displayTeamAnalysis,
    kosarstatPostgameContext,
    resolvedSeasonId,
    resolvedTeamId,
    scheduleStrengthByTeamKey,
    seasonKosarstatClutch,
    seasonKosarstatClutchGames,
    seasonKosarstatLineupGames,
    seasonKosarstatLineupTeam,
    teamFormSummary,
    teamLeagueRelativeZoneRows,
    teamSeasonShotSummary,
  ]);

  const effectiveTeamAnalysis = enrichedTeamAnalysis ?? displayTeamAnalysis;

  return {
    isExportingTeamSeason,
    exportTeamSeasonMd,
    teamSeasonShotZoneRows,
    teamLeagueRelativeZoneRows,
    teamSeasonHeatmapRows,
    teamTacticalWeaknesses,
    teamFormSummary,
    teamFormChartData,
    teamFormVolatilityData,
    teamFormPhaseSummary,
    rolePlayersByRole,
    effectiveTeamAnalysis,
  };
}

'use client';

import { TerminologyGlossary } from './TerminologyGlossary';
import { Loader2, Download, ClipboardList, Save } from 'lucide-react';
import { toast } from 'sonner';
import { postgameReportToMd } from '@/lib/export-to-md';
import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';
import type { Props as RechartsLabelProps } from 'recharts/types/component/Label';
import { CHART_COLORS, CHART_GRID, CHART_AXIS, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PostgameShotScatterChart } from '@/components/PostgameShotScatterChart';
import { PostgameSummary } from '@/components/PostgameSummary';
import { PostgameQuarterBreakdown } from '@/components/PostgameQuarterBreakdown';
import { PostgameZoneHeatmapChart } from '@/components/PostgameZoneHeatmapChart';
import { type Database } from '@/lib/supabase';
import type { PlayerStats, TeamGame } from '@/lib/dashboard-types';
import {
  analyzePlayerSeason,
  buildLeagueBenchmarks,
  isEligibleSample,
  normalizePlayerStats,
  type LeagueBenchmarks,
} from '@/lib/player-analysis';
import type { TeamSeasonStat } from '@/lib/team-analysis';
import { useLeagueTeamBoxTotals } from '@/hooks/useLeagueTeamBoxTotals';
import { useKosarstatPostgame } from '@/hooks/season-comparison/useKosarstatPostgame';
import { useSeasonKosarstatContext } from '@/hooks/season-comparison/useSeasonKosarstatContext';
import {
  useLeagueSeasonShots,
  usePlayerSeasonShots,
  usePostgameShotContext,
  useTeamOpponentSeasonShots,
} from '@/hooks/season-comparison/useSeasonShots';
import { useProjectionInputs } from '@/hooks/season-comparison/useProjectionInputs';
import { useProjectionModel } from '@/hooks/season-comparison/useProjectionModel';
import { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import { usePlayerSeasonModel } from '@/hooks/season-comparison/usePlayerSeasonModel';
import { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { PLAYER_TREND_MIN_GAMES } from '@/lib/player-trend-rows';
import {
  useGameTextReports,
  usePlayerTextReports,
  useTeamTextReports,
} from '@/hooks/season-comparison/useTextReportLoaders';
import { parsePostgameSummary } from '@/lib/postgame-report';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import {
  formatNullableNumber,
  normalizeTeamKey,
  round,
  roundValue,
} from '@/lib/season-comparison-helpers';
import { LINEUP_MIN_SAMPLE_SECONDS } from '@/lib/postgame-report-builder';
import type { ShotProfileSummary } from '@/lib/shot-profile';
import { buildShotProfileSummary, toShotPoints, withShotGames } from '@/lib/shot-profile';
import {
  buildTeamSeasonStats,
  toRawStat,
} from '@/lib/season-raw-stats';
import {
  formatShotPct,
} from '@/components/season-comparison/ui-helpers';
import { ProjectionSection } from '@/components/season-comparison/ProjectionSection';
import { TeamSection } from '@/components/season-comparison/TeamSection';
import { IncomingPlayerCard } from '@/components/season-comparison/IncomingPlayerCard';
import { PlayerSection } from '@/components/season-comparison/PlayerSection';
import { PregameSection } from '@/components/season-comparison/PregameSection';

type SeasonComparisonProps = {
  allPlayers: PlayerStats[];
  allSeasons: Array<{ id: string; name: string }>;
  allTeams: Array<{ id: string; name: string }>;
  currentSeasonId: string | null;
  currentTeamId: string | null;
  games: TeamGame[];
  playerGameStats: GamePlayerStatRow[];
};

const formatPostgameValue = (value: number, unit: 'pct' | 'count') => {
  if (!Number.isFinite(value)) return '-';
  if (unit === 'pct') return `${value.toFixed(1)}%`;
  return Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(1);
};

const formatPostgameDelta = (value: number, unit: 'pct' | 'count') => {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  if (unit === 'pct') return `${sign}${value.toFixed(1)}%`;
  return `${sign}${value.toFixed(1)}`;
};

const formatShotDeltaPp = (value: number) => {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)} pp`;
};

const shotDeltaTone = (value: number) => {
  if (!Number.isFinite(value) || Math.abs(value) < 0.2) return 'text-secondary';
  return value > 0 ? 'text-positive' : 'text-negative';
};

export function SeasonComparison({
  allPlayers,
  allSeasons,
  allTeams,
  currentSeasonId,
  currentTeamId,
  games,
  playerGameStats,
}: SeasonComparisonProps) {
  const [selectedSeasonId, setSelectedSeasonId] = useState(currentSeasonId ?? '');
  const [selectedTeamId, setSelectedTeamId] = useState(currentTeamId ?? 'all');
  const [activeSection, setActiveSection] = useState<'player' | 'team' | 'pregame' | 'postgame' | 'projection'>('player');
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [selectedOpponentTeamId, setSelectedOpponentTeamId] = useState('');
  const [selectedGameId, setSelectedGameId] = useState('');
  const [teamNarrativeStyle, setTeamNarrativeStyle] = useState<'fan' | 'coach' | 'scouting'>('fan');
  const MIN_PREGAME_GAMES = 4;
  const MIN_PREGAME_GAMES_FLOOR = 2;
  const MIN_RECENT_GAMES_TEAM = 3;

  const resolvedSeasonId = selectedSeasonId || currentSeasonId || allSeasons[0]?.id || '';
  const resolvedTeamId = selectedTeamId || currentTeamId || 'all';
  const selectedGameForPostgame = useMemo(() => {
    if (!selectedGameId) return null;
    return games.find(game => game.id === selectedGameId) || null;
  }, [games, selectedGameId]);
  const selectedTeamNameForPostgame = useMemo(() => {
    return allTeams.find(team => team.id === resolvedTeamId)?.name || null;
  }, [allTeams, resolvedTeamId]);
  const selectedGamePlayerNameKeysForPostgame = useMemo(() => {
    if (!selectedGameForPostgame?.id) return [] as string[];
    const names = new Set<string>();
    playerGameStats.forEach(row => {
      if (row.game_id !== selectedGameForPostgame.id) return;
      const normalized = normalizeTeamKey(row.players?.name || '');
      if (normalized) names.add(normalized);
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b, 'hu'));
  }, [playerGameStats, selectedGameForPostgame?.id]);
  const selectedGamePlayerNamesSignatureForPostgame = useMemo(() => {
    return selectedGamePlayerNameKeysForPostgame.join('|');
  }, [selectedGamePlayerNameKeysForPostgame]);
  const selectedGamePlayerNamesCsvSignatureForPostgame = useMemo(() => {
    return selectedGamePlayerNameKeysForPostgame.join(',');
  }, [selectedGamePlayerNameKeysForPostgame]);

  const {
    teamSeasonShotRows,
    opponentSeasonShotRows,
    teamAllowedSeasonShotRows,
    opponentAllowedSeasonShotRows,
  } = useTeamOpponentSeasonShots({ resolvedSeasonId, resolvedTeamId, selectedOpponentTeamId });

  const {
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
  } = useKosarstatPostgame({
    resolvedSeasonId,
    resolvedTeamId,
    selectedGameId,
    selectedGameForPostgame,
    selectedTeamNameForPostgame,
    selectedGamePlayerNamesCsvSignatureForPostgame,
    selectedGamePlayerNamesSignatureForPostgame,
  });

  const {
    seasonKosarstatClutch,
    seasonKosarstatClutchGames,
    seasonKosarstatParsedClutchGames,
    seasonKosarstatLineupTeam,
    seasonKosarstatLineupGames,
  } = useSeasonKosarstatContext({
    allPlayers,
    resolvedSeasonId,
    resolvedTeamId,
    selectedPlayerId,
    selectedTeamNameForPostgame,
  });

  const leagueSeasonShotRows = useLeagueSeasonShots({ resolvedSeasonId });

  const {
    standingsSnapshot,
    seasonFixtures,
    seasonPlayedFixtures,
    usedLegacyStandingsFallback,
  } = useProjectionInputs({ resolvedSeasonId });

  const league = useMemo(() => {
    const seasonName = allSeasons.find(season => String(season.id) === String(resolvedSeasonId))?.name;
    return seasonName ?? 'NB I/A';
  }, [allSeasons, resolvedSeasonId]);

  // Az MD exportok fejlécéhez: a riportok `season` mezője a szezon UUID-ja.
  const resolvedSeasonName = useMemo(
    () => allSeasons.find(season => String(season.id) === String(resolvedSeasonId))?.name,
    [allSeasons, resolvedSeasonId]
  );

  // A liga összes meccsének ellenfél-box score-ja (OREB%, közös tempó, DRtg).
  // A kapott pont minden elemzésben a csapat saját `games.opp_score`-jából jön (`buildTeamScoreTotals`).
  const { totals: leagueOpponentBoxes, scores: leagueGameScores } = useLeagueTeamBoxTotals(resolvedSeasonId, resolvedSeasonName);

  const seasonPlayers = useMemo(() => {
    if (!resolvedSeasonId) return [];
    return allPlayers.filter(player => {
      return String(player.seasonId ?? '') === String(resolvedSeasonId);
    });
  }, [allPlayers, resolvedSeasonId]);

  const activeSeasonPlayers = useMemo(() => {
    return seasonPlayers.filter(player => player.isActive !== false);
  }, [seasonPlayers]);

  const playerSeasonShotRows = usePlayerSeasonShots({ resolvedSeasonId, selectedPlayerId });

  const teamSeasonShotPoints = useMemo(() => toShotPoints(teamSeasonShotRows), [teamSeasonShotRows]);

  const teamSeasonShotSummary = useMemo(() => {
    if (teamSeasonShotPoints.length === 0) return null;
    return withShotGames(buildShotProfileSummary(teamSeasonShotPoints), teamSeasonShotRows);
  }, [teamSeasonShotPoints, teamSeasonShotRows]);

  const opponentSeasonShotPoints = useMemo(() => toShotPoints(opponentSeasonShotRows), [opponentSeasonShotRows]);

  const opponentSeasonShotSummary = useMemo<ShotProfileSummary | null>(() => {
    if (opponentSeasonShotPoints.length === 0) return null;
    return withShotGames(buildShotProfileSummary(opponentSeasonShotPoints), opponentSeasonShotRows);
  }, [opponentSeasonShotPoints, opponentSeasonShotRows]);

  const teamAllowedSeasonShotPoints = useMemo(() => toShotPoints(teamAllowedSeasonShotRows), [teamAllowedSeasonShotRows]);

  const teamAllowedSeasonShotSummary = useMemo<ShotProfileSummary | null>(() => {
    if (teamAllowedSeasonShotPoints.length === 0) return null;
    return withShotGames(buildShotProfileSummary(teamAllowedSeasonShotPoints), teamAllowedSeasonShotRows);
  }, [teamAllowedSeasonShotPoints, teamAllowedSeasonShotRows]);

  const opponentAllowedSeasonShotPoints = useMemo(() => toShotPoints(opponentAllowedSeasonShotRows), [opponentAllowedSeasonShotRows]);

  const opponentAllowedSeasonShotSummary = useMemo<ShotProfileSummary | null>(() => {
    if (opponentAllowedSeasonShotPoints.length === 0) return null;
    return withShotGames(buildShotProfileSummary(opponentAllowedSeasonShotPoints), opponentAllowedSeasonShotRows);
  }, [opponentAllowedSeasonShotPoints, opponentAllowedSeasonShotRows]);

  const leagueSeasonShotPoints = useMemo(() => toShotPoints(leagueSeasonShotRows), [leagueSeasonShotRows]);

  const leagueSeasonShotSummary = useMemo(() => {
    if (leagueSeasonShotPoints.length === 0) return null;
    return buildShotProfileSummary(leagueSeasonShotPoints);
  }, [leagueSeasonShotPoints]);

  const {
    playerNarratives,
    setPlayerNarratives,
    savedManualPlayer,
    setSavedManualPlayer,
  } = usePlayerTextReports({ resolvedSeasonId, selectedPlayerId });

  const selectedGame = useMemo(() => {
    if (!selectedGameId) return null;
    return games.find(game => game.id === selectedGameId) || null;
  }, [games, selectedGameId]);

  const postgameShotContext = usePostgameShotContext({
    resolvedSeasonId,
    resolvedTeamId,
    selectedGame,
    selectedOpponentTeamId,
  });

  useEffect(() => {
    if (!selectedPlayerId) return;
    if (activeSeasonPlayers.some(player => player.id === selectedPlayerId)) return;
    setSelectedPlayerId('');
  }, [activeSeasonPlayers, selectedPlayerId]);


  const benchmarks = useMemo<LeagueBenchmarks | null>(() => {
    if (!resolvedSeasonId || seasonPlayers.length === 0) return null;
    const raw = seasonPlayers.map(player => toRawStat(player, league, resolvedSeasonId));
    return buildLeagueBenchmarks(raw);
  }, [league, seasonPlayers, resolvedSeasonId]);

  const rolesByPlayerId = useMemo(() => {
    const map = new Map<string, string[]>();
    if (!benchmarks || !resolvedSeasonId) return map;
    seasonPlayers.forEach(player => {
      const raw = toRawStat(player, league, resolvedSeasonId);
      const normalized = normalizePlayerStats(raw);
      if (!isEligibleSample(normalized) && normalized.games < MIN_PREGAME_GAMES_FLOOR) {
        map.set(player.id, []);
        return;
      }
      const playerAnalysis = analyzePlayerSeason(raw, benchmarks);
      map.set(player.id, playerAnalysis.roles);
    });
    return map;
  }, [MIN_PREGAME_GAMES_FLOOR, benchmarks, league, resolvedSeasonId, seasonPlayers]);

  const teamSeasonStats = useMemo(() => {
    if (!resolvedSeasonId) return [];
    const baseStats = buildTeamSeasonStats(
      seasonPlayers,
      league,
      resolvedSeasonId,
      allTeams,
      rolesByPlayerId,
      activeSeasonPlayers
    );

    // A kapott pont a csapat saját `games` sorainak `opp_score`-jából (box score-os
    // meccsek). A korábbi `game_id`-nkénti összegzés mindig 0-t adott, mert egy
    // `game_id` alatt csak az egyik csapat játékosai vannak – így a DRtg-nek nem
    // volt szezon- és liga-referenciája (H29).
    return baseStats.map(team => ({
      ...team,
      pointsAgainst: leagueGameScores.byTeam.get(team.teamId)?.pointsAgainst ?? team.pointsAgainst,
      opponent: leagueOpponentBoxes.byTeam.get(team.teamId) ?? team.opponent,
    }));
  }, [activeSeasonPlayers, allTeams, league, leagueGameScores, leagueOpponentBoxes, resolvedSeasonId, rolesByPlayerId, seasonPlayers]);

  const selectedTeamStats = useMemo(() => {
    if (!resolvedTeamId || resolvedTeamId === 'all') return null;
    const byId = teamSeasonStats.find(team => team.teamId === resolvedTeamId) || null;
    const isEmpty = (team: TeamSeasonStat | null) => {
      if (!team) return true;
      return (team.fga2 + team.fga3 + team.fta + team.tov) === 0;
    };
    if (byId && !isEmpty(byId)) return byId;
    const selectedTeamName = allTeams.find(team => team.id === resolvedTeamId)?.name;
    if (!selectedTeamName) return byId;
    const byName = teamSeasonStats.find(team => team.teamName === selectedTeamName) || null;
    return byName ?? byId;
  }, [allTeams, resolvedTeamId, teamSeasonStats]);

  const playerTeamMap = useMemo(() => {
    const map = new Map<string, string>();
    seasonPlayers.forEach(player => {
      if (player.teamId) map.set(player.id, player.teamId);
    });
    return map;
  }, [seasonPlayers]);

  const seasonPlayerMap = useMemo(() => {
    const map = new Map<string, PlayerStats>();
    seasonPlayers.forEach(player => map.set(player.id, player));
    return map;
  }, [seasonPlayers]);

  const recentGameIdsByTeam = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    playerGameStats.forEach(row => {
      if (resolvedSeasonId && String(row.games?.season_id ?? '') !== String(resolvedSeasonId)) return;
      const teamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
      if (!teamId) return;
      const date = row.games?.date ? new Date(row.games.date).getTime() : 0;
      if (!map.has(teamId)) map.set(teamId, new Map());
      const teamGames = map.get(teamId)!;
      const existing = teamGames.get(row.game_id);
      if (!existing || date > existing) teamGames.set(row.game_id, date);
    });

    const result = new Map<string, string[]>();
    map.forEach((teamGames, teamId) => {
      const sorted = Array.from(teamGames.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([gameId]) => gameId);
      result.set(teamId, sorted.slice(0, 5));
    });

    return result;
  }, [playerGameStats, playerTeamMap, resolvedSeasonId]);

  const gameTeamPoints = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    playerGameStats.forEach(row => {
      if (resolvedSeasonId && String(row.games?.season_id ?? '') !== String(resolvedSeasonId)) return;
      const teamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
      if (!teamId) return;
      if (!map.has(row.game_id)) map.set(row.game_id, new Map());
      const byTeam = map.get(row.game_id)!;
      const current = byTeam.get(teamId) ?? 0;
      byTeam.set(teamId, current + (row.points || 0));
    });
    return map;
  }, [playerGameStats, playerTeamMap, resolvedSeasonId]);

  const teamGamePlayerRows = useMemo(() => {
    const map = new Map<string, Map<string, GamePlayerStatRow[]>>();
    playerGameStats.forEach(row => {
      if (resolvedSeasonId && String(row.games?.season_id ?? '') !== String(resolvedSeasonId)) return;
      const teamId = row.players?.team_id ?? playerTeamMap.get(row.player_id);
      if (!teamId) return;
      if (!map.has(teamId)) map.set(teamId, new Map());
      const byGame = map.get(teamId)!;
      if (!byGame.has(row.game_id)) byGame.set(row.game_id, []);
      byGame.get(row.game_id)!.push(row);
    });
    return map;
  }, [playerGameStats, playerTeamMap, resolvedSeasonId]);

  const teamNarrativeReportType = useMemo(() => {
    if (teamNarrativeStyle === 'coach') return 'season_coach';
    if (teamNarrativeStyle === 'scouting') return 'season_scouting';
    return 'season_fan';
  }, [teamNarrativeStyle]);

  const {
    teamNarrative,
    setTeamNarrative,
    savedManualTeam,
    setSavedManualTeam,
  } = useTeamTextReports({ resolvedSeasonId, resolvedTeamId, teamNarrativeReportType });

  const projectionModel = useProjectionModel({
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
  });
  const {
    opponentQualityByTeamKey,
    scheduleStrengthByTeamKey,
    headToHeadByPair,
  } = projectionModel;

  const pregameModel = usePregameModel({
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
  });
  const {
    pregamePressureWeight,
    pregamePerimeterWeight,
    pregameOwnTeam,
    pregameOpponentTeam,
    postgamePregameXFactorContext,
    pregameReport,
    pregameHeadToHeadSummary,
    pregameHeadToHeadInsight,
    pregameOptimalLineup,
    pregameKeyMatchups,
    pregameVulnerabilityPlaybook,
    controlledScenarioGuidance,
    pregameSummaryTargets,
  } = pregameModel;

  const {
    selectedComboSize,
    setSelectedComboSize,
    selectedComboPlayerA,
    setSelectedComboPlayerA,
    selectedComboPlayerB,
    setSelectedComboPlayerB,
    selectedComboPlayerC,
    setSelectedComboPlayerC,
    LINEUP_FILTER_ALL,
    lineupAnyPlayerFilter,
    setLineupAnyPlayerFilter,
    lineupPgFilter,
    setLineupPgFilter,
    lineupSgFilter,
    setLineupSgFilter,
    lineupSfFilter,
    setLineupSfFilter,
    lineupPfFilter,
    setLineupPfFilter,
    lineupCFilter,
    setLineupCFilter,
    selectedPostgameShotPlayerId,
    setSelectedPostgameShotPlayerId,
    showPostgameShotPoints,
    setShowPostgameShotPoints,
    showPostgameShotHeatmap,
    setShowPostgameShotHeatmap,
    showKosarstatOnlyPostgame,
    setShowKosarstatOnlyPostgame,
    postgameHeatmapContrast,
    setPostgameHeatmapContrast,
    postgameHeatmapMode,
    setPostgameHeatmapMode,
    selectedPostgameFactor,
    setSelectedPostgameFactor,
    selectedPostgameZone,
    setSelectedPostgameZone,
    postgameShotScatterData,
    postgameShotPlayerOptions,
    filteredPostgameShotScatterData,
    kosarstatPostgameContext,
    postgameReport,
    activeKosarstatTeamAnalysis,
    postgameLineupExport,
    rankedComboStats,
    comboPlayerOptions,
    lineupPositionOptions,
    filteredFiveManLineups,
    selectedComboStat,
    decisiveFactorGroups,
    opponentImpactChartData,
    postgameZoneDrilldownRows,
    selectedZoneDrilldown,
    selectedFactorDrilldown,
    opponentLinkedBreakdown,
    postgameExportExtras,
    displayedPostgameStrengths,
    displayedPostgameProblems,
    displayedPostgameFocus,
    selectedTrendPlayerId,
    setSelectedTrendPlayerId,
    playerUsageVsTsData,
    teamTrendGameCount,
    playerTrendSeries,
  } = usePostgameModel({
    kosarstatClutchImportNote,
    kosarstatLineupAnalysis,
    kosarstatPointSources,
    kosarstatPostgameNotes,
    kosarstatQuarterBox,
    kosarstatQuarterStats,
    kosarstatSubstitutions,
    kosarstatTeamMetrics,
    league,
    playerGameStats,
    postgamePbpContext,
    postgamePregameXFactorContext,
    postgameShotContext,
    resolvedTeamId,
    rolesByPlayerId,
    seasonPlayers,
    selectedGame,
    selectedGameForPostgame,
    selectedTeamNameForPostgame,
    selectedTeamStats,
    teamGamePlayerRows,
    teamSeasonStats,
  });

  const playerSeasonModel = usePlayerSeasonModel({
    activeKosarstatTeamAnalysis,
    activeSeasonPlayers,
    benchmarks,
    games,
    league,
    leagueSeasonShotSummary,
    opponentQualityByTeamKey,
    playerGameStats,
    playerSeasonShotRows,
    resolvedSeasonId,
    resolvedTeamId,
    seasonKosarstatLineupTeam,
    seasonKosarstatParsedClutchGames,
    seasonPlayers,
    selectedPlayerId,
  });
  const {
    filteredPlayers,
    selectedPlayer,
    playerSeasonShotSummary,
    playerShotZoneRows,
    lastFiveGames,
    playerSeasonOverview,
    analysis,
    eligibleCount,
    playerAdvancedLlmContext,
  } = playerSeasonModel;

  const teamAnalysisModel = useTeamAnalysisModel({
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
  });
  const {
    teamSeasonShotZoneRows,
    teamTacticalWeaknesses,
    effectiveTeamAnalysis,
  } = teamAnalysisModel;

  const bubbleLabelOffsets = useMemo(
    () => [
      { dx: 0, dy: -12 },
      { dx: 12, dy: -2 },
      { dx: -12, dy: -2 },
      { dx: 0, dy: 12 },
      { dx: 14, dy: 10 },
      { dx: -14, dy: 10 },
      { dx: 18, dy: -10 },
      { dx: -18, dy: -10 },
    ],
    []
  );

  const formatBubbleLabel = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const base = parts.length > 1 ? parts[parts.length - 1] : (parts[0] ?? '');
    return base.length > 12 ? `${base.slice(0, 11)}…` : base;
  };

  const renderUsageTsBubbleLabel = (props: RechartsLabelProps) => {
    const x = typeof props.x === 'number' ? props.x : Number(props.x);
    const y = typeof props.y === 'number' ? props.y : Number(props.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || props.value === null || props.value === undefined || props.value === false) return null;
    const index = typeof props.index === 'number' ? props.index : 0;
    const offset = bubbleLabelOffsets[index % bubbleLabelOffsets.length];
    const label = formatBubbleLabel(String(props.value));
    const textWidth = Math.max(24, label.length * 6.2);
    const rectX = x + offset.dx - textWidth / 2;
    const rectY = y + offset.dy - 8;

    return (
      <g pointerEvents="none">
        <rect
          x={rectX}
          y={rectY}
          width={textWidth}
          height={14}
          rx={4}
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(100, 116, 139, 0.7)"
          strokeWidth={0.6}
        />
        <text
          x={x + offset.dx}
          y={y + offset.dy + 2}
          fill="var(--text-primary)"
          textAnchor="middle"
          fontSize={10}
          fontWeight={500}
        >
          {label}
        </text>
      </g>
    );
  };

  useEffect(() => {
    if (!postgameReport?.decisiveFactorMeta?.length) {
      setSelectedPostgameFactor(null);
      return;
    }
    if (selectedPostgameFactor && postgameReport.decisiveFactorMeta.some(item => item.label === selectedPostgameFactor)) return;
    setSelectedPostgameFactor(postgameReport.decisiveFactorMeta[0].label);
  }, [postgameReport, selectedPostgameFactor, setSelectedPostgameFactor]);

  const canLookupPregameByTeams = Boolean(
    selectedOpponentTeamId &&
    resolvedTeamId &&
    resolvedTeamId !== 'all'
  );

  const {
    pregameText,
    setPregameText,
    pregameTextError,
    setPregameTextError,
    pregameTextMeta,
    setPregameTextMeta,
    pregameSaveStatus,
    setPregameSaveStatus,
    textReport,
    setTextReport,
    textReportMeta,
    setTextReportMeta,
    textReportError,
    setTextReportError,
    isLoadingTextReport,
    savedManualPregame,
    setSavedManualPregame,
    savedManualPostgame,
    setSavedManualPostgame,
  } = useGameTextReports({
    canLookupPregameByTeams,
    league,
    resolvedSeasonId,
    resolvedTeamId,
    selectedGameId,
    selectedOpponentTeamId,
  });

  const {
    isGeneratingPregameText,
    isGeneratingTextReport,
    textReportStyle,
    setTextReportStyle,
    expandedPlayerImpactId,
    isGeneratingAllPlayerNarratives,
    isGeneratingTeamNarrative,
    isGeneratingPlayerSeasonText,
    isSavingPlayerSeasonText,
    playerSeasonSaveStatus,
    manualPlayerText,
    setManualPlayerText,
    savingManualPlayer,
    manualTeamText,
    setManualTeamText,
    savingManualTeam,
    manualPregameText,
    setManualPregameText,
    savingManualPregame,
    manualPostgameText,
    setManualPostgameText,
    savingManualPostgame,
    handleSaveManualPlayer,
    handleSaveManualTeam,
    handleSaveManualPregame,
    handleSaveManualPostgame,
    formatGeneratedAt,
    isReportStale,
    canGenerateTextReport,
    canGeneratePregameText,
    hasPregameLookupTarget,
    handleGeneratePregameText,
    handleGenerateTextReport,
    handleGenerateTeamNarrative,
    handleTogglePlayerDetail,
    handleGeneratePlayerSeasonNarrative,
    handleSavePlayerSeasonNarrative,
    handleGeneratePlayerNarrative,
    handleGenerateAllPlayerNarratives,
  } = useTextReports({
    analysis,
    canLookupPregameByTeams,
    controlledScenarioGuidance,
    effectiveTeamAnalysis,
    games,
    lastFiveGames,
    playerAdvancedLlmContext,
    playerNarratives,
    playerSeasonOverview,
    playerSeasonShotSummary,
    playerShotZoneRows,
    postgameReport,
    pregameHeadToHeadInsight,
    pregameHeadToHeadSummary,
    pregameKeyMatchups,
    pregameOpponentTeam,
    pregameOptimalLineup,
    pregameOwnTeam,
    pregamePerimeterWeight,
    pregamePressureWeight,
    pregameReport,
    pregameSummaryTargets,
    pregameVulnerabilityPlaybook,
    resolvedSeasonId,
    resolvedTeamId,
    selectedGame,
    selectedGameId,
    selectedOpponentTeamId,
    selectedPlayer,
    setPlayerNarratives,
    setPregameSaveStatus,
    setPregameText,
    setPregameTextError,
    setPregameTextMeta,
    setSavedManualPlayer,
    setSavedManualPostgame,
    setSavedManualPregame,
    setSavedManualTeam,
    setTeamNarrative,
    setTextReport,
    setTextReportError,
    setTextReportMeta,
    teamNarrativeStyle,
    teamSeasonShotSummary,
    teamSeasonShotZoneRows,
    teamTacticalWeaknesses,
  });

  const showPlayerSection = activeSection === 'player';
  const showTeamSection = activeSection === 'team';
  const showPregameSection = activeSection === 'pregame';
  const showPostgameSection = activeSection === 'postgame';
  const showProjectionSection = activeSection === 'projection';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-display uppercase tracking-wide text-primary">Elemzés</h1>
        <Badge className="badge-neutral">
          {league}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide text-primary">Játékos kiválasztása</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-secondary mb-2 block">Szezon</label>
              <Select
                value={resolvedSeasonId || ''}
                onValueChange={(value) => {
                  setSelectedSeasonId(value);
                  setSelectedPlayerId('');
                  setSelectedGameId('');
                  setSelectedOpponentTeamId('');
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz szezont..." className="truncate" />
                </SelectTrigger>
                <SelectContent>
                  {allSeasons.map(season => (
                    <SelectItem key={season.id} value={String(season.id)}>
                      {season.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-secondary mb-2 block">Csapat</label>
              <Select
                value={resolvedTeamId}
                onValueChange={(value) => {
                  setSelectedTeamId(value);
                  setSelectedPlayerId('');
                  setSelectedGameId('');
                  if (value === 'all') {
                    setSelectedOpponentTeamId('');
                  } else if (selectedOpponentTeamId === value) {
                    setSelectedOpponentTeamId('');
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz csapatot..." className="truncate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes csapat</SelectItem>
                  {allTeams.map(team => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-secondary mb-2 block">Játékos</label>
              <Select
                key={`${resolvedSeasonId ?? 'none'}-${resolvedTeamId}`}
                value={selectedPlayerId}
                onValueChange={setSelectedPlayerId}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz játékost..." className="truncate" />
                </SelectTrigger>
                <SelectContent>
                  {filteredPlayers.map(player => (
                    <SelectItem key={`${player.id}-${player.seasonId}`} value={player.id}>
                      #{player.number} {player.name} ({player.teamName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
            <span>Mintaszűrés: meccs ≥ 10, perc/meccs ≥ 15</span>
            <span>Aktív minták: {eligibleCount}</span>
          </div>
        </CardContent>
      </Card>
      <TerminologyGlossary />

      <Card>
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'player', label: 'Játékos' },
              { key: 'team', label: 'Csapat' },
              { key: 'pregame', label: 'Pre-game' },
              { key: 'postgame', label: 'Post-game' },
              { key: 'projection', label: 'Előrejelzés' },
            ].map(item => (
              <Button
                key={item.key}
                type="button"
                size="sm"
                variant={activeSection === item.key ? 'default' : 'outline'}
                className={
                  activeSection === item.key
                    ? ''
                    : 'border-border-subtle text-secondary hover:bg-surface-2'
                }
                onClick={() => setActiveSection(item.key as typeof activeSection)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {showPlayerSection && <PlayerSection model={playerSeasonModel} playerNarratives={playerNarratives} savedManualPlayer={savedManualPlayer} formatGeneratedAt={formatGeneratedAt} isReportStale={isReportStale} handleGeneratePlayerSeasonNarrative={handleGeneratePlayerSeasonNarrative} handleSavePlayerSeasonNarrative={handleSavePlayerSeasonNarrative} isGeneratingPlayerSeasonText={isGeneratingPlayerSeasonText} isSavingPlayerSeasonText={isSavingPlayerSeasonText} playerSeasonSaveStatus={playerSeasonSaveStatus} manualPlayerText={manualPlayerText} setManualPlayerText={setManualPlayerText} savingManualPlayer={savingManualPlayer} handleSaveManualPlayer={handleSaveManualPlayer} />}

      {showTeamSection && <TeamSection model={teamAnalysisModel} resolvedTeamId={resolvedTeamId} teamSeasonShotSummary={teamSeasonShotSummary} teamNarrative={teamNarrative} savedManualTeam={savedManualTeam} teamNarrativeStyle={teamNarrativeStyle} setTeamNarrativeStyle={setTeamNarrativeStyle} formatGeneratedAt={formatGeneratedAt} isReportStale={isReportStale} handleGenerateTeamNarrative={handleGenerateTeamNarrative} isGeneratingTeamNarrative={isGeneratingTeamNarrative} manualTeamText={manualTeamText} setManualTeamText={setManualTeamText} savingManualTeam={savingManualTeam} handleSaveManualTeam={handleSaveManualTeam} />}

      {showProjectionSection && <ProjectionSection model={projectionModel} usedLegacyStandingsFallback={usedLegacyStandingsFallback} />}

      {showPregameSection && <PregameSection model={pregameModel} allTeams={allTeams} resolvedSeasonName={resolvedSeasonName} resolvedTeamId={resolvedTeamId} selectedGameId={selectedGameId} selectedOpponentTeamId={selectedOpponentTeamId} setSelectedOpponentTeamId={setSelectedOpponentTeamId} pregameText={pregameText} pregameTextError={pregameTextError} pregameTextMeta={pregameTextMeta} savedManualPregame={savedManualPregame} formatGeneratedAt={formatGeneratedAt} hasPregameLookupTarget={hasPregameLookupTarget} manualPregameText={manualPregameText} setManualPregameText={setManualPregameText} savingManualPregame={savingManualPregame} handleSaveManualPregame={handleSaveManualPregame} effectiveTeamAnalysis={effectiveTeamAnalysis} canGeneratePregameText={canGeneratePregameText} handleGeneratePregameText={handleGeneratePregameText} isGeneratingPregameText={isGeneratingPregameText} pregameSaveStatus={pregameSaveStatus} />}

      {showPostgameSection && <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="font-display uppercase tracking-wide text-primary">Post-game jelentés</CardTitle>
            {postgameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0"
                onClick={() => {
                  const md = postgameReportToMd(postgameReport, resolvedSeasonName, postgameLineupExport, postgameExportExtras);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `postgame-${postgameReport.teamName.replace(/\s+/g, '-')}-vs-${postgameReport.opponentName.replace(/\s+/g, '-')}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                  navigator.clipboard.writeText(md).catch(() => null);
                  toast.success('MD exportálva – vágólapra másolva és letöltve');
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Export MD
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-secondary mb-2 block">Mérkőzés</label>
              <Select value={selectedGameId} onValueChange={setSelectedGameId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz meccset..." className="truncate" />
                </SelectTrigger>
                <SelectContent className="">
                  {games.map(game => (
                    <SelectItem key={game.id} value={game.id}>
                      {game.date} • {game.opponent}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!selectedGameId && (
            <div className="text-sm text-secondary">Válassz meccset a post-game jelentéshez.</div>
          )}

          {selectedGameId && !postgameReport && (
            <div className="text-sm text-secondary">
              Nincs elég adat a post-game jelentéshez.
            </div>
          )}

          {selectedGameId && isLoadingKosarstatPostgame && (
            <div className="flex items-center gap-2 text-xs text-secondary">
              <Loader2 size={14} className="animate-spin" />
              Kosarstat lineup adatok csatolása folyamatban...
            </div>
          )}

          {postgameReport && (
            <div className="space-y-4">
              {/* A Reflexió szakasz alább, külön kiemelve jelenik meg. */}
              <PostgameSummary
                sections={parsePostgameSummary(postgameReport.summary).filter(section => section.key !== 'reflection')}
              />

              {(postgameReport.reflection.xFactor || postgameReport.reflection.risk) && (
                <div className="text-xs text-warning space-y-1">
                  {postgameReport.reflection.xFactor && (
                    <div className="font-medium">{postgameReport.reflection.xFactor}</div>
                  )}
                  {postgameReport.reflection.risk && (
                    <div className="text-secondary">{postgameReport.reflection.risk}</div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={showKosarstatOnlyPostgame ? 'default' : 'outline'}
                  onClick={() => setShowKosarstatOnlyPostgame(prev => !prev)}
                  className={showKosarstatOnlyPostgame
                    ? 'h-7 bg-cyan hover:bg-cyan/80 text-base'
                    : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
                >
                  {showKosarstatOnlyPostgame ? 'Kosarstat only: BE' : 'Kosarstat only: KI'}
                </Button>
                <span className="text-xs text-muted">
                  {showKosarstatOnlyPostgame
                    ? 'Az erősség/probléma/fókusz blokkokban csak a Kosarstat negyed- és csapatmutató-alapú sorok látszanak.'
                    : 'Az erősség/probléma/fókusz blokkokban a box score és a Kosarstat sorok együtt látszanak.'}
                </span>
              </div>

              {postgameReport.dataNotes.length > 0 && (
                <div>
                  <div className="font-display text-xs uppercase tracking-widest text-secondary mb-1">Adatminőség és megjegyzések</div>
                  <ul className="space-y-1 text-xs text-secondary">
                    {postgameReport.dataNotes.map(note => (
                      <li key={note} className="flex gap-2 leading-relaxed">
                        <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-border-strong" />
                        <span className="min-w-0 break-words">{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(
                kosarstatPostgameContext.quarterDiffRows.length > 0
                || kosarstatPostgameContext.ownMetrics
                || kosarstatPostgameContext.oppMetrics
                || Boolean(kosarstatPostgameContext.clutch)
                || Boolean(kosarstatPostgameContext.clutch?.available)
                || kosarstatPostgameContext.turnoverTypes.length > 0
              ) && (
                <div className="rounded-lg border border-cyan/30 bg-cyan/10 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-medium text-cyan">Kosarstat meccs-flow (új import)</div>
                    <div className="text-xs text-cyan/70">Negyedek + team metricek</div>
                  </div>

                  {kosarstatPostgameContext.quarterDiffRows.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs text-secondary">Negyedenkénti pontkülönbség</div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {kosarstatPostgameContext.quarterDiffRows.map(row => (
                          <div key={`quarter-flow-${row.quarter}`} className="rounded-md border border-border-subtle bg-surface-2/40 p-2">
                            <div className="text-xs text-secondary">Q{row.quarter}</div>
                            <div className="text-sm text-primary tabular-nums">{row.ownPoints} - {row.oppPoints}</div>
                            <div className={`text-xs tabular-nums ${row.diff >= 0 ? 'text-positive' : 'text-negative'}`}>
                              Diff: {row.diff > 0 ? '+' : ''}{row.diff}
                            </div>
                            {row.cumulativeDiff !== null && (
                              <div className={`text-[11px] tabular-nums ${row.cumulativeDiff >= 0 ? 'text-positive/90' : 'text-negative/90'}`}>
                                Cum: {row.cumulativeDiff > 0 ? '+' : ''}{row.cumulativeDiff}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                        <div className="text-[11px] text-secondary mb-1">Negyed trend mini chart (pontkülönbség)</div>
                        <ResponsiveContainer width="100%" height={120}>
                          <BarChart data={kosarstatPostgameContext.quarterDiffRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                            <XAxis dataKey="quarter" tickFormatter={(value: number | string) => `Q${value}`} stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                            <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                            <Tooltip
                              formatter={(value: number | string | undefined) => [`${Number(value ?? 0).toFixed(0)}`, 'Pontkülönbség']}
                              labelFormatter={(label: unknown) => `Q${String(label ?? '')}`}
                              contentStyle={{
                                backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                                border: `1px solid ${CHART_GRID.stroke}`,
                                borderRadius: '8px',
                                color: CHART_COLORS.primary,
                              }}
                            />
                            <Bar dataKey="diff" radius={[4, 4, 0, 0]}>
                              {kosarstatPostgameContext.quarterDiffRows.map(item => (
                                <Cell
                                  key={`quarter-diff-cell-${item.quarter}`}
                                  fill={item.diff >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {(() => {
                    const own = kosarstatPostgameContext.ownMetrics;
                    const opp = kosarstatPostgameContext.oppMetrics;
                    if (!own && !opp) return null;

                    const fmt = (value: unknown, digits = 1, suffix = '') => {
                      const numeric = Number(value);
                      if (!Number.isFinite(numeric)) return '-';
                      return `${roundValue(numeric, digits)}${suffix}`;
                    };

                    const diffBadge = (label: string, ownValue: unknown, oppValue: unknown, suffix = '', lowerIsBetter = false) => {
                      const ownNum = Number(ownValue);
                      const oppNum = Number(oppValue);
                      if (!Number.isFinite(ownNum) || !Number.isFinite(oppNum)) return null;
                      const diff = roundValue(ownNum - oppNum, 1);
                      const isGood = lowerIsBetter ? diff <= 0 : diff >= 0;
                      return (
                        <div key={`metric-diff-${label}`} className="rounded-md border border-border-subtle bg-surface-1/60 px-2 py-1 text-xs">
                          <span className="text-secondary">{label}: </span>
                          <span className={isGood ? 'text-positive' : 'text-negative'}>
                            {diff > 0 ? '+' : ''}{diff}{suffix}
                          </span>
                        </div>
                      );
                    };

                    return (
                      <div className="space-y-2">
                        <div className="text-xs text-secondary">Kosarstat csapatmutatók (a Kosarstat saját definícióival)</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                            <div className="text-muted mb-1">Saját csapat ({own?.team_name || 'ismeretlen'})</div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-primary tabular-nums">
                              <div>POSS: {fmt(own?.poss)}</div>
                              <div>ORTG: {fmt(own?.ortg)}</div>
                              <div>eFG: {fmt(own?.efg, 1, '%')}</div>
                              <div title="Kosarstat definíció: LV / birtoklás – eltér a riport Oliver-féle TO rate-jétől">TO% (LV/birt.): {fmt(own?.tov_pct, 1, '%')}</div>
                              <div>ORB%: {fmt(own?.orb_pct, 1, '%')}</div>
                              <div>FTM rate (FTM/FGA): {fmt(own?.ftm_rate, 3)}</div>
                            </div>
                          </div>
                          <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                            <div className="text-muted mb-1">Ellenfél ({opp?.team_name || 'ismeretlen'})</div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-primary tabular-nums">
                              <div>POSS: {fmt(opp?.poss)}</div>
                              <div>ORTG: {fmt(opp?.ortg)}</div>
                              <div>eFG: {fmt(opp?.efg, 1, '%')}</div>
                              <div title="Kosarstat definíció: LV / birtoklás – eltér a riport Oliver-féle TO rate-jétől">TO% (LV/birt.): {fmt(opp?.tov_pct, 1, '%')}</div>
                              <div>ORB%: {fmt(opp?.orb_pct, 1, '%')}</div>
                              <div>FTM rate (FTM/FGA): {fmt(opp?.ftm_rate, 3)}</div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {[
                            diffBadge('ORTG diff', own?.ortg, opp?.ortg),
                            diffBadge('eFG diff', own?.efg, opp?.efg, ' pp'),
                            diffBadge('TO% (LV/birt.) diff', own?.tov_pct, opp?.tov_pct, ' pp', true),
                            diffBadge('ORB% diff', own?.orb_pct, opp?.orb_pct, ' pp'),
                          ].filter(Boolean)}
                        </div>
                      </div>
                    );
                  })()}

                  {(() => {
                    const sources = postgameReport?.metrics.pointSources;
                    if (!sources) return null;
                    const sourceRows = [
                      { label: 'Második esélyből', own: sources.own.secondChancePoints, opp: sources.opponent.secondChancePoints },
                      { label: 'Labdaeladásból', own: sources.own.pointsOffTurnovers, opp: sources.opponent.pointsOffTurnovers },
                      { label: `Gyors befejezés (≤ ${sources.quickFinishSeconds} mp)`, own: sources.own.quickFinishPoints, opp: sources.opponent.quickFinishPoints },
                    ];
                    return (
                      <div className="space-y-2">
                        <div className="text-xs text-secondary">Pontforrások (a Kosarstat eseménylistából számolva – nem hivatalos adat)</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          {sourceRows.map(item => (
                            <div key={`point-source-${item.label}`} className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                              <div className="text-muted mb-1">{item.label}</div>
                              <div className="text-primary tabular-nums">
                                {item.own} – {item.opp}{' '}
                                <span className={item.own >= item.opp ? 'text-positive' : 'text-negative'}>
                                  ({item.own - item.opp > 0 ? '+' : ''}{item.own - item.opp})
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {(kosarstatPostgameContext.clutch?.available || kosarstatPostgameContext.turnoverTypes.length > 0) && (
                    <div className="space-y-2">
                      <div className="text-xs text-secondary">Kosarstat clutch blokk</div>

                      {kosarstatPostgameContext.clutch?.available && (
                        <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                          <div className="text-muted mb-1 text-xs">Clutch szakasz (Kosarstat clutch stat)</div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-1 text-xs tabular-nums text-primary">
                            <div>
                              Pontok: {kosarstatPostgameContext.clutch.ownPoints}-{kosarstatPostgameContext.clutch.oppPoints}
                            </div>
                            <div>
                              Diff:{' '}
                              <span className={kosarstatPostgameContext.clutch.diff >= 0 ? 'text-positive' : 'text-negative'}>
                                {kosarstatPostgameContext.clutch.diff > 0 ? '+' : ''}{kosarstatPostgameContext.clutch.diff}
                              </span>
                            </div>
                            <div>
                              TO: {kosarstatPostgameContext.clutch.ownTurnovers}-{kosarstatPostgameContext.clutch.oppTurnovers}
                            </div>
                            <div>Minta: {kosarstatPostgameContext.clutch.sampleLabel}</div>
                            <div>ORtg: {formatNullableNumber(kosarstatPostgameContext.clutch.ortg, 1)}</div>
                            <div>DRtg: {formatNullableNumber(kosarstatPostgameContext.clutch.drtg, 1)}</div>
                            <div>TO%: {formatNullableNumber(kosarstatPostgameContext.clutch.tovPct, 1, '%')}</div>
                            <div>AST/TO: {formatNullableNumber(kosarstatPostgameContext.clutch.assistToTurnover, 2)}</div>
                          </div>
                        </div>
                      )}

                      {kosarstatPostgameContext.turnoverTypes.length > 0 && (
                        <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                          <div className="text-muted mb-1 text-xs">Labdavesztés típusok (top 5)</div>
                          <div className="flex flex-wrap gap-2">
                            {kosarstatPostgameContext.turnoverTypes.map(item => (
                              <div key={`to-type-${item.type}`} className="rounded-md border border-border-subtle bg-surface-1/80 px-2 py-1 text-xs text-primary tabular-nums">
                                <span className="text-secondary">{item.type}: </span>
                                <span className="text-negative">{item.count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {kosarstatPostgameContext.clutch && kosarstatPostgameContext.turnoverTypes.length === 0 && (
                        <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2 text-xs text-secondary">
                          TO típus bontás: a Kosarstat clutch stat oldal nem ad külön turnover-típus részletezést.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {kosarstatQuarterBox && (
                <PostgameQuarterBreakdown
                  box={kosarstatQuarterBox}
                  ownSide={selectedGame?.homeAway === 'away' ? 'away' : 'home'}
                  teamName={postgameReport.teamName}
                  opponentName={postgameReport.opponentName}
                  ownBoxNames={postgameReport.playerReport.players.map(player => player.name)}
                  finalScore={{ own: postgameReport.metrics.pointsFor, opponent: postgameReport.metrics.pointsAgainst }}
                />
              )}

              {activeKosarstatTeamAnalysis && (
                <div className="rounded-lg border border-border-subtle bg-surface-1/80 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-medium text-primary">
                      Kosarstat lineup elemzés: {activeKosarstatTeamAnalysis.teamName}
                    </div>
                    <div className="text-xs text-secondary">
                      Assist alapú páros/trió adat jelenleg nem érhető el a Kosarstat lineup exportból.
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-secondary mb-2">Kezdő ötös</div>
                    <div className="flex flex-wrap gap-2">
                      {activeKosarstatTeamAnalysis.starters.map(player => (
                        <Badge key={`starter-${player}`} variant="secondary" className="badge-positive">
                          {player}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-md border border-border-subtle bg-base/60 p-3">
                      <div className="text-sm text-secondary font-medium mb-2">Játékpercek és +/-</div>
                      <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                        {activeKosarstatTeamAnalysis.playerMinutes.map(item => (
                          <div key={`pm-${item.player}`} className="flex items-center justify-between text-xs bg-surface-1/60 rounded px-2 py-1">
                            <span className="text-primary truncate pr-2">{item.player}</span>
                            <span className="text-secondary">{item.minutesLabel}</span>
                            <span className={item.plusMinus !== null && item.plusMinus >= 0 ? 'text-positive' : 'text-negative'}>
                              {item.plusMinus === null ? '-' : `${item.plusMinus > 0 ? '+' : ''}${item.plusMinus.toFixed(1)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md border border-border-subtle bg-base/60 p-3">
                      <div className="text-sm text-secondary font-medium mb-2" title={activeKosarstatTeamAnalysis.rotationSource === 'events' ? 'Forrás: a Kosarstat eseménylistája (másodpercre pontos).' : 'Forrás: a Kosarstat percrácsa – percenként egy kódot ad (2 = be, 3 = le); a * jelölésű esemény a rácsból következtetett.'}>
                        Csere-események ({activeKosarstatTeamAnalysis.rotationSource === 'events' ? 'eseménylista' : 'percrács'})
                      </div>
                      {activeKosarstatTeamAnalysis.rotationIssues.length > 0 && (
                        <div className="text-xs text-warning mb-2 space-y-1">
                          {activeKosarstatTeamAnalysis.rotationIssues.map(issue => (
                            <div key={`rot-issue-${issue}`}>{issue}</div>
                          ))}
                        </div>
                      )}
                      <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                        {activeKosarstatTeamAnalysis.substitutions.length === 0 && (
                          <div className="text-xs text-muted">Nincs használható csereesemény.</div>
                        )}
                        {activeKosarstatTeamAnalysis.substitutions.map((event, idx) => (
                          <div key={`sub-${idx}-${event.player}-${event.gameSecond}-${event.type}`} className="flex items-center justify-between text-xs bg-surface-1/60 rounded px-2 py-1">
                            <span className="text-secondary">{event.clockLabel}</span>
                            <span className={event.type === 'in' ? 'text-positive' : 'text-warning'}>
                              {event.type === 'in' ? 'be' : 'le'}{event.inferred ? ' *' : ''}
                            </span>
                            <span className="text-primary truncate pl-2">{event.player}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm text-secondary font-medium">Rotáció timeline (1 képre)</div>
                      <div className="text-xs text-muted">Színek alapján: pályánlét és cserepillanatok</div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[11px] text-secondary">
                      <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-surface-2" />Nincs pályán</div>
                      <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-positive/70" />Pályán</div>
                      <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-positive" />Beállás</div>
                      <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-warning" />Lecsere</div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px] border-collapse table-fixed" style={{ minWidth: 1320 }}>
                        <thead>
                          <tr className="text-secondary">
                            <th className="text-left px-2 py-1 w-44">Játékos</th>
                            <th className="text-center px-2 py-1 w-16 tabular-nums">Idő</th>
                            <th className="text-center px-2 py-1 w-12 tabular-nums">+/-</th>
                            {Array.from({ length: 40 }, (_, i) => i + 1).map(minute => (
                              <th
                                key={`rot-head-${minute}`}
                                className={`px-1 py-1 text-center border-l border-border-subtle/70 w-5 tabular-nums ${minute % 10 === 1 ? 'border-primary/30' : ''}`}
                              >
                                {minute}
                              </th>
                            ))}
                            <th className="text-right px-2 py-1 w-20">Be</th>
                            <th className="text-right px-2 py-1 w-20">Le</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeKosarstatTeamAnalysis.playerTimelines.map(row => (
                            <tr key={`rot-row-${row.player}`} className="border-t border-border-subtle/80">
                              <td className="px-2 py-1 text-primary whitespace-nowrap truncate">{row.player}</td>
                              <td className="px-2 py-1 text-secondary whitespace-nowrap text-center tabular-nums">{row.minutesLabel}</td>
                              <td className={`px-2 py-1 whitespace-nowrap text-center tabular-nums ${row.plusMinus !== null && row.plusMinus >= 0 ? 'text-positive' : 'text-negative'}`}>
                                {row.plusMinus === null ? '-' : `${row.plusMinus > 0 ? '+' : ''}${row.plusMinus.toFixed(0)}`}
                              </td>
                              {row.minuteCodes.map((code, idx) => {
                                const display = code || '0';
                                const cls =
                                  display === '1'
                                    ? 'bg-positive/55 text-base'
                                    : display === '2'
                                    ? 'bg-positive/80 text-base font-semibold'
                                    : display === '3'
                                    ? 'bg-warning/70 text-base font-semibold'
                                    : 'bg-surface-2/45 text-secondary';
                                return (
                                  <td
                                    key={`rot-cell-${row.player}-${idx}`}
                                    className={`px-1 py-1 text-center border-l border-border-subtle/70 ${cls} ${idx % 10 === 0 ? 'border-primary/30' : ''}`}
                                    title={
                                      display === '1'
                                        ? 'Pályán'
                                        : display === '2'
                                          ? 'Beállás'
                                          : display === '3'
                                            ? 'Lecsere'
                                            : 'Nincs pályán'
                                    }
                                  >
                                    &nbsp;
                                  </td>
                                );
                              })}
                              <td className="px-2 py-1 text-secondary whitespace-nowrap text-right tabular-nums">{row.subInMinutes.length > 0 ? row.subInMinutes.join(', ') : '-'}</td>
                              <td className="px-2 py-1 text-secondary whitespace-nowrap text-right tabular-nums">{row.subOutMinutes.length > 0 ? row.subOutMinutes.join(', ') : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm text-secondary font-medium">5-ös felállások (Kosarstat nézet)</div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="h-8"
                        onClick={() => {
                          setLineupAnyPlayerFilter(LINEUP_FILTER_ALL);
                          setLineupPgFilter(LINEUP_FILTER_ALL);
                          setLineupSgFilter(LINEUP_FILTER_ALL);
                          setLineupSfFilter(LINEUP_FILTER_ALL);
                          setLineupPfFilter(LINEUP_FILTER_ALL);
                          setLineupCFilter(LINEUP_FILTER_ALL);
                        }}
                      >
                        Szűrők törlése
                      </Button>
                    </div>

                    <div className="overflow-x-auto">
                      <div className="flex items-center gap-2 min-w-max pb-1">
                        <Select value={lineupAnyPlayerFilter} onValueChange={setLineupAnyPlayerFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-44"><SelectValue placeholder="Bármely játékos" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>Bármely játékos</SelectItem>
                            {comboPlayerOptions.map(name => (<SelectItem key={`lineup-any-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>

                        <Select value={lineupPgFilter} onValueChange={setLineupPgFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="PG" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>PG: mind</SelectItem>
                            {lineupPositionOptions.pg.map(name => (<SelectItem key={`lineup-pg-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>

                        <Select value={lineupSgFilter} onValueChange={setLineupSgFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="SG" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>SG: mind</SelectItem>
                            {lineupPositionOptions.sg.map(name => (<SelectItem key={`lineup-sg-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>

                        <Select value={lineupSfFilter} onValueChange={setLineupSfFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="SF" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>SF: mind</SelectItem>
                            {lineupPositionOptions.sf.map(name => (<SelectItem key={`lineup-sf-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>

                        <Select value={lineupPfFilter} onValueChange={setLineupPfFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="PF" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>PF: mind</SelectItem>
                            {lineupPositionOptions.pf.map(name => (<SelectItem key={`lineup-pf-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>

                        <Select value={lineupCFilter} onValueChange={setLineupCFilter}>
                          <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="C" /></SelectTrigger>
                          <SelectContent className="">
                            <SelectItem value={LINEUP_FILTER_ALL}>C: mind</SelectItem>
                            {lineupPositionOptions.c.map(name => (<SelectItem key={`lineup-c-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="text-xs text-muted">
                      Találatok: <span className="text-secondary font-medium">{filteredFiveManLineups.length}</span>
                    </div>

                    <div className="overflow-x-auto max-h-112">
                      <table className="w-full text-xs border-collapse" style={{ minWidth: 980 }}>
                        <thead>
                          <tr className="text-muted border-b border-border-subtle/80">
                            <th className="px-2 py-1 text-left">PG</th>
                            <th className="px-2 py-1 text-left">SG</th>
                            <th className="px-2 py-1 text-left">SF</th>
                            <th className="px-2 py-1 text-left">PF</th>
                            <th className="px-2 py-1 text-left">C</th>
                            <th className="px-2 py-1 text-right">Min</th>
                            <th className="px-2 py-1 text-right">Team PTS</th>
                            <th className="px-2 py-1 text-right">Opp PTS</th>
                            <th className="px-2 py-1 text-right">On +/-</th>
                            <th className="px-2 py-1 text-right" title="40 percre vetített pontkülönbség – csak legalább 5 perc együtt töltött időnél">On40</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredFiveManLineups.length === 0 && (
                            <tr>
                              <td colSpan={10} className="px-2 py-4 text-center text-muted">
                                Nincs találat a megadott szűrőkkel.
                              </td>
                            </tr>
                          )}

                          {filteredFiveManLineups.map((stint, idx) => (
                            <tr key={`lineup-five-${idx}-${stint.players.join('|')}-${stint.seconds}`} className="border-t border-border-subtle/70">
                              <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.pg || '-'}</td>
                              <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.sg || '-'}</td>
                              <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.sf || '-'}</td>
                              <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.pf || '-'}</td>
                              <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.c || '-'}</td>
                              <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.minutesLabel}</td>
                              <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.teamPts}</td>
                              <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.oppPts}</td>
                              <td className={`px-2 py-1 text-right whitespace-nowrap ${stint.plusMinus >= 0 ? 'text-positive' : 'text-negative'}`}>
                                {stint.plusMinus > 0 ? '+' : ''}{stint.plusMinus}
                              </td>
                              {/* 5 percnél rövidebb mintából nem vetítünk 40 percre – mint az Export MD-ben. */}
                              <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">
                                {stint.on40 === null || stint.seconds < LINEUP_MIN_SAMPLE_SECONDS
                                  ? '–'
                                  : `${stint.on40 > 0 ? '+' : ''}${stint.on40.toFixed(1)}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
                    <div className="text-sm text-secondary font-medium">Páros / hármas együttállás elemző</div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={selectedComboSize === 2 ? 'default' : 'secondary'}
                        onClick={() => setSelectedComboSize(2)}
                      >
                        Páros
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={selectedComboSize === 3 ? 'default' : 'secondary'}
                        onClick={() => setSelectedComboSize(3)}
                      >
                        Hármas
                      </Button>
                    </div>

                    <div className={`grid gap-2 ${selectedComboSize === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                      <Select value={selectedComboPlayerA} onValueChange={setSelectedComboPlayerA}>
                        <SelectTrigger className=""><SelectValue placeholder="1. játékos" /></SelectTrigger>
                        <SelectContent className="">
                          {comboPlayerOptions.map(name => (<SelectItem key={`combo-a-${name}`} value={name}>{name}</SelectItem>))}
                        </SelectContent>
                      </Select>

                      <Select value={selectedComboPlayerB} onValueChange={setSelectedComboPlayerB}>
                        <SelectTrigger className=""><SelectValue placeholder="2. játékos" /></SelectTrigger>
                        <SelectContent className="">
                          {comboPlayerOptions.map(name => (<SelectItem key={`combo-b-${name}`} value={name}>{name}</SelectItem>))}
                        </SelectContent>
                      </Select>

                      {selectedComboSize === 3 && (
                        <Select value={selectedComboPlayerC} onValueChange={setSelectedComboPlayerC}>
                          <SelectTrigger className=""><SelectValue placeholder="3. játékos" /></SelectTrigger>
                          <SelectContent className="">
                            {comboPlayerOptions.map(name => (<SelectItem key={`combo-c-${name}`} value={name}>{name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    {selectedComboStat ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                        <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Együtt töltött idő</div><div className="text-primary">{selectedComboStat.minutesLabel}</div></div>
                        <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">+/-</div><div className={selectedComboStat.plusMinus >= 0 ? 'text-positive' : 'text-negative'}>{selectedComboStat.plusMinus > 0 ? '+' : ''}{selectedComboStat.plusMinus.toFixed(1)}</div></div>
                        <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Off hatékonyság (40p)</div><div className="text-primary">{selectedComboStat.offPer40.toFixed(1)}</div></div>
                        <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Def hatékonyság (40p)</div><div className="text-primary">{selectedComboStat.defPer40.toFixed(1)}</div></div>
                      </div>
                    ) : (
                      <div className="text-xs text-muted">Válassz érvényes {selectedComboSize === 2 ? 'párost' : 'hármast'} az aggregált mutatókhoz.</div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <div className="text-xs text-secondary mb-1">Leghatékonyabb együttállások (Net/40, min. 5 perc)</div>
                        <div className="space-y-1">
                          {rankedComboStats.byNet.length === 0 && (
                            <div className="text-xs text-muted">Nincs legalább 5 perces együttállás.</div>
                          )}
                          {rankedComboStats.byNet
                            .slice(0, 5)
                            .map(item => (
                              <div key={`best-net-${item.key}`} className="text-xs bg-surface-1/60 rounded px-2 py-1 flex items-center justify-between">
                                <span className="text-primary truncate pr-2">{item.players.join(' + ')} <span className="text-muted">({item.minutesLabel})</span></span>
                                <span className={item.netPer40 >= 0 ? 'text-positive' : 'text-negative'}>{item.netPer40 > 0 ? '+' : ''}{item.netPer40.toFixed(1)}</span>
                              </div>
                            ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-secondary mb-1">Legjobb védekező együttállások (legalacsonyabb Def/40, min. 5 perc)</div>
                        <div className="space-y-1">
                          {rankedComboStats.byDefense.length === 0 && (
                            <div className="text-xs text-muted">Nincs legalább 5 perces együttállás.</div>
                          )}
                          {rankedComboStats.byDefense
                            .slice(0, 5)
                            .map(item => (
                              <div key={`best-def-${item.key}`} className="text-xs bg-surface-1/60 rounded px-2 py-1 flex items-center justify-between">
                                <span className="text-primary truncate pr-2">{item.players.join(' + ')} <span className="text-muted">({item.minutesLabel})</span></span>
                                <span className="text-cyan">{item.defPer40.toFixed(1)}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-surface-2/50 rounded-lg">
                  <div className="text-xs text-secondary">Pontok</div>
                  <div className="text-primary text-lg font-medium">
                    {postgameReport.metrics.pointsFor} - {postgameReport.metrics.pointsAgainst}
                  </div>
                  <div className={`text-xs ${postgameReport.metrics.margin >= 0 ? 'text-positive' : 'text-negative'}`}>
                    Margin: {postgameReport.metrics.margin > 0 ? '+' : ''}{postgameReport.metrics.margin.toFixed(1)}
                  </div>
                </div>
                <div className="p-3 bg-surface-2/50 rounded-lg">
                  <div className="text-xs text-secondary">Tempó (pace)</div>
                  <div className="text-primary text-lg font-medium">{postgameReport.metrics.pace.toFixed(1)}</div>
                  <div className="text-xs text-muted">Meccs-possessions becslés</div>
                </div>
                <div className="p-3 bg-surface-2/50 rounded-lg">
                  <div className="text-xs text-secondary">eFG%</div>
                  <div className="text-primary text-lg font-medium">{postgameReport.metrics.efg.toFixed(1)}%</div>
                  <div className="text-xs text-muted">Hatékonyság</div>
                </div>
              </div>

              <div>
                <div className="text-sm text-secondary font-medium mb-2">Kulcs mutatók (meccs vs. {postgameReport.baseline?.label ?? 'szezon'})</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {postgameReport.metrics.keyStats.map(item => (
                    <div key={item.key} className="p-3 bg-surface-2/50 rounded-lg flex items-center justify-between">
                      <div>
                        <div className="text-xs text-secondary">{item.label}</div>
                        <div className="text-primary text-lg font-medium">
                          {formatPostgameValue(item.game, item.unit)}
                        </div>
                        <div className="text-xs text-muted">
                          {postgameReport.baseline?.comparable === false
                            ? 'Nincs referencia (kis minta)'
                            : `${postgameReport.baseline?.kind === 'league' ? 'Referencia' : 'Szezon'}: ${formatPostgameValue(item.season, item.unit)}`}
                          {Number.isFinite(item.leagueMedian) ? ` • Liga medián: ${formatPostgameValue(item.leagueMedian ?? 0, item.unit)}` : ''}
                        </div>
                      </div>
                      {postgameReport.baseline?.comparable !== false && (
                        <div className={`text-sm font-medium ${item.delta >= 0 ? 'text-positive' : 'text-negative'}`}>
                          {formatPostgameDelta(item.delta, item.unit)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-3 bg-surface-2/50 rounded-lg">
                  <div className="text-sm text-secondary font-medium mb-2">Hatékonyság összevetés</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={postgameReport.charts.efficiency} margin={{ left: 8, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                      <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                      <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                          border: `1px solid ${CHART_GRID.stroke}`,
                          borderRadius: '8px',
                          color: CHART_COLORS.primary,
                        }}
                        labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                        itemStyle={{ color: CHART_COLORS.primary }}
                      />
                      <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                      <Bar dataKey="game" name="Meccs" fill={CHART_COLORS.cyan} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="season" name={postgameReport.baseline?.label ?? 'Szezon'} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                      {postgameReport.charts.efficiency.some(item => Number.isFinite(item.league)) && (
                        <Bar dataKey="league" name="Liga medián" fill={CHART_COLORS.ai} radius={[6, 6, 0, 0]} />
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-3 bg-surface-2/50 rounded-lg">
                  <div className="text-sm text-secondary font-medium mb-2">Dobásprofil</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={postgameReport.charts.shotProfile} margin={{ left: 8, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                      <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                      <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                          border: `1px solid ${CHART_GRID.stroke}`,
                          borderRadius: '8px',
                          color: CHART_COLORS.primary,
                        }}
                        labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                        itemStyle={{ color: CHART_COLORS.primary }}
                      />
                      <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                      <Bar dataKey="game" name="Meccs" fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="season" name="Szezon" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {postgameReport.shotMap?.available && postgameReport.shotMap.team && postgameReport.shotMap.comparison && (
                <div className="rounded-lg border border-border-subtle bg-surface-2/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-primary font-medium">Dobástérkép kontextus (meccs vs. szezon)</div>
                    <div className="text-xs text-muted">
                      Kísérletek: {postgameReport.shotMap.team.attempts} • FG%: {formatShotPct(postgameReport.shotMap.team.fgPct)}
                    </div>
                  </div>
                  {postgameReport.shotMap.coverage && postgameReport.shotMap.coverage.missing !== 0 && (
                    <div className="text-xs text-warning">
                      {postgameReport.shotMap.coverage.missing > 0
                        ? `${postgameReport.shotMap.coverage.missing} dobás hiányzik a dobástérképről`
                        : `${-postgameReport.shotMap.coverage.missing} dobással több van a dobástérképen`}
                      : {postgameReport.shotMap.coverage.shotMapAttempts} dobás a box score {postgameReport.shotMap.coverage.boxAttempts} mezőnykísérletével szemben{postgameReport.shotMap.coverage.missingDetail ? ` (a box score szerint: ${postgameReport.shotMap.coverage.missingDetail})` : ''} – a zónaadatok és az FG% ehhez mérten értendők.
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3 bg-surface-2/50 rounded-lg">
                      <div className="text-xs text-secondary">Gyűrű arány</div>
                      <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.rimRate)}</div>
                      <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.rimRateDelta)}`}>
                        Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.rimRateDelta)}
                      </div>
                    </div>
                    <div className="p-3 bg-surface-2/50 rounded-lg">
                      <div className="text-xs text-secondary">Középtáv arány</div>
                      <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.midRate)}</div>
                      <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.midRateDelta)}`}>
                        Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.midRateDelta)}
                      </div>
                    </div>
                    <div className="p-3 bg-surface-2/50 rounded-lg">
                      <div className="text-xs text-secondary">Tripla arány</div>
                      <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.threeRate)}</div>
                      <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.threeRateDelta)}`}>
                        Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.threeRateDelta)}
                      </div>
                    </div>
                    <div className="p-3 bg-surface-2/50 rounded-lg">
                      <div className="text-xs text-secondary">Sarok tripla arány</div>
                      <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.corner3Rate)}</div>
                      <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.corner3RateDelta)}`}>
                        Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.corner3RateDelta)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 bg-surface-2/40 rounded-lg">
                      <div className="text-xs text-secondary">Gyűrű FG%</div>
                      <div className="text-sm text-primary">
                        {formatShotPct(postgameReport.shotMap.team.rimPct)}
                        <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.rimPctDelta)}`}>
                          ({formatShotDeltaPp(postgameReport.shotMap.comparison.rimPctDelta)})
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-surface-2/40 rounded-lg">
                      <div className="text-xs text-secondary">Tripla FG%</div>
                      <div className="text-sm text-primary">
                        {formatShotPct(postgameReport.shotMap.team.threePct)}
                        <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.threePctDelta)}`}>
                          ({formatShotDeltaPp(postgameReport.shotMap.comparison.threePctDelta)})
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-surface-2/40 rounded-lg">
                      <div className="text-xs text-secondary" title="A zónaarányok súlyozott összege (gyűrű 1,25 · festék 0,8 · sarok tripla 1,2 · egyéb tripla 0,65 − középtáv 0,9). Csak a dobások helyét méri, a találatot nem: a középtáv negatív súlyú, ezért a jó százalékkal dobott középtáv is rontja.">Dobáshely-mix index (shot quality)</div>
                      <div className="text-sm text-primary">
                        {postgameReport.shotMap.team.shotQualityIndex.toFixed(2)}
                        <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.shotQualityDelta)}`}>
                          ({postgameReport.shotMap.comparison.shotQualityDelta > 0 ? '+' : ''}{postgameReport.shotMap.comparison.shotQualityDelta.toFixed(2)})
                        </span>
                      </div>
                    </div>
                  </div>

                  {postgameZoneDrilldownRows.length > 0 && (
                    <div className="space-y-2 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                      <div className="text-sm text-secondary font-medium">Interaktív zóna drilldown</div>
                      <div className="flex flex-wrap gap-2">
                        {postgameZoneDrilldownRows.map(zone => (
                          <Button
                            key={`zone-drill-${zone.key}`}
                            type="button"
                            size="sm"
                            variant={selectedPostgameZone === zone.key ? 'default' : 'outline'}
                            onClick={() => setSelectedPostgameZone(zone.key)}
                            className={selectedPostgameZone === zone.key
                              ? 'bg-cyan hover:bg-cyan/80 text-base'
                              : 'border-border-subtle text-secondary hover:bg-surface-2'}
                          >
                            {zone.label}
                          </Button>
                        ))}
                      </div>
                      {selectedZoneDrilldown && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                          <div className="rounded-md border border-border-subtle bg-surface-2p-2">
                            <div className="text-secondary">Volumen</div>
                            <div className="text-primary mt-1">Meccs: {selectedZoneDrilldown.gameRate.toFixed(1)}%</div>
                            <div className="text-secondary">Szezon: {selectedZoneDrilldown.seasonRate.toFixed(1)}%</div>
                            <div className={selectedZoneDrilldown.rateDelta >= 0 ? 'text-positive mt-1' : 'text-negative mt-1'}>
                              Delta: {selectedZoneDrilldown.rateDelta >= 0 ? '+' : ''}{selectedZoneDrilldown.rateDelta.toFixed(1)} pp
                            </div>
                          </div>
                          <div className="rounded-md border border-border-subtle bg-surface-2p-2">
                            <div className="text-secondary">Hatékonyság (FG%)</div>
                            <div className="text-primary mt-1">Meccs: {selectedZoneDrilldown.gamePct.toFixed(1)}%</div>
                            <div className="text-secondary">Szezon: {selectedZoneDrilldown.seasonPct.toFixed(1)}%</div>
                            <div className={selectedZoneDrilldown.pctDelta >= 0 ? 'text-positive mt-1' : 'text-negative mt-1'}>
                              Delta: {selectedZoneDrilldown.pctDelta >= 0 ? '+' : ''}{selectedZoneDrilldown.pctDelta.toFixed(1)} pp
                            </div>
                          </div>
                          <div className="rounded-md border border-border-subtle bg-surface-2p-2 text-secondary">
                            <div className="text-secondary">Kísérlet</div>
                            <div className="mt-1">Meccs: {selectedZoneDrilldown.gameAttempts}</div>
                            <div>Szezon: {selectedZoneDrilldown.seasonAttempts}</div>
                            <div className="text-muted mt-1">A zóna részletes összevetése meccs-szezon kontextusban.</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {postgameReport.shotMap.season && (() => {
                    const team = postgameReport.shotMap!.team!;
                    const season = postgameReport.shotMap!.season!;

                    const zoneRows = [
                      {
                        label: 'Gyűrű',
                        gameRate: team.attempts > 0 ? (team.zones.rim.attempts / team.attempts) * 100 : 0,
                        seasonRate: season.attempts > 0 ? (season.zones.rim.attempts / season.attempts) * 100 : 0,
                        gamePct: team.zones.rim.pct,
                        seasonPct: season.zones.rim.pct,
                      },
                      {
                        label: 'Festék',
                        gameRate: team.attempts > 0 ? (team.zones.paint.attempts / team.attempts) * 100 : 0,
                        seasonRate: season.attempts > 0 ? (season.zones.paint.attempts / season.attempts) * 100 : 0,
                        gamePct: team.zones.paint.pct,
                        seasonPct: season.zones.paint.pct,
                      },
                      {
                        label: 'Középtáv',
                        gameRate: team.attempts > 0 ? (team.zones.mid.attempts / team.attempts) * 100 : 0,
                        seasonRate: season.attempts > 0 ? (season.zones.mid.attempts / season.attempts) * 100 : 0,
                        gamePct: team.zones.mid.pct,
                        seasonPct: season.zones.mid.pct,
                      },
                      {
                        label: 'Sarok tripla',
                        gameRate: team.attempts > 0 ? (team.zones.corner3.attempts / team.attempts) * 100 : 0,
                        seasonRate: season.attempts > 0 ? (season.zones.corner3.attempts / season.attempts) * 100 : 0,
                        gamePct: team.zones.corner3.pct,
                        seasonPct: season.zones.corner3.pct,
                      },
                      {
                        label: 'Egyéb tripla',
                        gameRate: team.attempts > 0 ? (team.zones.aboveBreak3.attempts / team.attempts) * 100 : 0,
                        seasonRate: season.attempts > 0 ? (season.zones.aboveBreak3.attempts / season.attempts) * 100 : 0,
                        gamePct: team.zones.aboveBreak3.pct,
                        seasonPct: season.zones.aboveBreak3.pct,
                      },
                    ];

                    const zoneHeatCells = zoneRows.map(row => {
                      const rateDelta = round(row.gameRate - row.seasonRate, 1);
                      const pctDelta = round(row.gamePct - row.seasonPct, 1);
                      // Weighted composite highlights where higher efficiency in meaningful volume matters most.
                      const compositeDelta = round(pctDelta * 0.65 + rateDelta * 0.35, 1);

                      const tone = compositeDelta >= 4
                        ? 'bg-positive/20 border-positive/50 text-positive'
                        : compositeDelta >= 1.5
                          ? 'bg-positive/10 border-positive/30 text-positive'
                          : compositeDelta <= -4
                            ? 'bg-negative/20 border-negative/50 text-negative'
                            : compositeDelta <= -1.5
                              ? 'bg-negative/10 border-negative/30 text-negative'
                              : 'bg-surface-1/60 border-border-subtle text-primary';

                      const trendLabel = compositeDelta >= 1.5
                        ? 'Pozitív zóna-trend'
                        : compositeDelta <= -1.5
                          ? 'Negatív zóna-trend'
                          : 'Semleges trend';

                      return {
                        ...row,
                        rateDelta,
                        pctDelta,
                        compositeDelta,
                        tone,
                        trendLabel,
                      };
                    });

                    const weakZones = zoneHeatCells
                      .filter(item => item.compositeDelta <= -1.5)
                      .sort((a, b) => a.compositeDelta - b.compositeDelta)
                      .slice(0, 2)
                      .map(item => item.label);

                    const strongZones = zoneHeatCells
                      .filter(item => item.compositeDelta >= 1.5)
                      .sort((a, b) => b.compositeDelta - a.compositeDelta)
                      .slice(0, 2)
                      .map(item => item.label);

                    return (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          <div className="p-3 bg-surface-2/50 rounded-lg">
                            <div className="text-sm text-secondary font-medium mb-2">Zónaeloszlás (%)</div>
                            <ResponsiveContainer width="100%" height={260}>
                              <BarChart data={zoneRows} margin={{ left: 8, right: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                                <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                                <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} domain={[0, 60]} />
                                <Tooltip
                                  formatter={(value: number | string | undefined) => `${Number(value ?? 0).toFixed(1)}%`}
                                  contentStyle={{
                                    backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                                    border: `1px solid ${CHART_GRID.stroke}`,
                                    borderRadius: '8px',
                                    color: CHART_COLORS.primary,
                                  }}
                                  labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                                  itemStyle={{ color: CHART_COLORS.primary }}
                                />
                                <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                                <Bar dataKey="gameRate" name="Meccs" fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
                                <Bar dataKey="seasonRate" name="Szezon" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="p-3 bg-surface-2/50 rounded-lg">
                            <div className="text-sm text-secondary font-medium mb-2">Zónahatékonyság (FG%)</div>
                            <ResponsiveContainer width="100%" height={260}>
                              <LineChart data={zoneRows} margin={{ left: 8, right: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                                <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                                <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} domain={[0, 100]} />
                                <Tooltip
                                  formatter={(value: number | string | undefined) => `${Number(value ?? 0).toFixed(1)}%`}
                                  contentStyle={{
                                    backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                                    border: `1px solid ${CHART_GRID.stroke}`,
                                    borderRadius: '8px',
                                    color: CHART_COLORS.primary,
                                  }}
                                  labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                                  itemStyle={{ color: CHART_COLORS.primary }}
                                />
                                <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                                <Line type="monotone" dataKey="gamePct" name="Meccs FG%" stroke={CHART_COLORS.orange} strokeWidth={2.5} dot={{ r: 3 }} />
                                <Line type="monotone" dataKey="seasonPct" name="Szezon FG%" stroke={CHART_COLORS.positive} strokeWidth={2.5} dot={{ r: 3 }} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
                          <div className="text-sm text-secondary font-medium">Zóna delta hőtérkép (meccs vs szezon)</div>
                          <PostgameZoneHeatmapChart cells={zoneHeatCells} />
                          <div className="text-xs text-secondary">
                            Erős zónák: {strongZones.length > 0 ? strongZones.join(', ') : 'nincs kiugró pozitív zóna'} •
                            Gyenge zónák: {weakZones.length > 0 ? weakZones.join(', ') : 'nincs kiugró gyenge zóna'}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {postgameShotScatterData.length > 0 && (
                    <div className="p-3 bg-surface-2/40 rounded-lg">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm text-secondary font-medium" title="Pontok: konkrét dobások. Heatmap: területi sűrűség vagy FG% hatékonyság réteg.">Dobástérkép kombó nézet (aktuális meccs, félpálya)</div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={showPostgameShotPoints ? 'default' : 'outline'}
                            className={showPostgameShotPoints
                              ? 'h-7 bg-positive hover:bg-positive/80 text-base'
                              : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
                            onClick={() => {
                              if (showPostgameShotPoints && !showPostgameShotHeatmap) return;
                              setShowPostgameShotPoints(prev => !prev);
                            }}
                          >
                            Pontok
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={showPostgameShotHeatmap ? 'default' : 'outline'}
                            className={showPostgameShotHeatmap
                              ? 'h-7 bg-orange hover:bg-orange/80 text-base'
                              : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
                            onClick={() => {
                              if (showPostgameShotHeatmap && !showPostgameShotPoints) return;
                              setShowPostgameShotHeatmap(prev => !prev);
                            }}
                          >
                            Heatmap
                          </Button>
                          {showPostgameShotHeatmap && (
                            <div className="ml-1 flex flex-wrap items-center gap-1 rounded-md border border-border-subtle bg-surface-1/70 p-1">
                              <div className="flex items-center gap-1">
                                {[
                                  { key: 'volume', label: 'Volumen' },
                                  { key: 'efficiency', label: 'FG%' },
                                ].map(option => (
                                  <Button
                                    key={`heat-mode-${option.key}`}
                                    type="button"
                                    size="sm"
                                    variant={postgameHeatmapMode === option.key ? 'default' : 'outline'}
                                    className={postgameHeatmapMode === option.key
                                      ? 'h-6 px-2 bg-warning/30 text-primary hover:bg-warning/40'
                                      : 'h-6 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                                    onClick={() => setPostgameHeatmapMode(option.key as 'volume' | 'efficiency')}
                                    title={option.key === 'volume' ? 'Dobáskísérlet sűrűség alapján színez' : 'FG% alapján színez, minimum mintaszámmal'}
                                  >
                                    {option.label}
                                  </Button>
                                ))}
                              </div>
                              <div className="hidden sm:block h-4 w-px bg-border-subtle mx-1" />
                              {[
                                { key: 'soft', label: 'Lágy' },
                                { key: 'normal', label: 'Normál' },
                                { key: 'sharp', label: 'Éles' },
                              ].map(option => (
                                <Button
                                  key={`heat-contrast-${option.key}`}
                                  type="button"
                                  size="sm"
                                  variant={postgameHeatmapContrast === option.key ? 'default' : 'outline'}
                                  className={postgameHeatmapContrast === option.key
                                    ? 'h-6 px-2 bg-surface-3 text-primary hover:bg-border-subtle'
                                    : 'h-6 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                                  onClick={() => setPostgameHeatmapContrast(option.key as 'soft' | 'normal' | 'sharp')}
                                >
                                  {option.label}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {showPostgameShotHeatmap && filteredPostgameShotScatterData.length < 24 && (
                        <div className="mb-2 rounded-md border border-warning/40 bg-warning/10 px-2.5 py-2 text-xs text-warning">
                          Alacsony mintaszám a heatmaphez ({filteredPostgameShotScatterData.length} dobás). A zónák trendje óvatosan értelmezendő.
                        </div>
                      )}
                      <PostgameShotScatterChart
                        shots={filteredPostgameShotScatterData}
                        showPoints={showPostgameShotPoints}
                        showHeatmap={showPostgameShotHeatmap}
                        heatmapContrast={postgameHeatmapContrast}
                        heatmapMode={postgameHeatmapMode}
                      />
                      <div className="mt-3 rounded-md border border-border-subtle bg-surface-1/70 p-2.5">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-secondary">Játékos:</span>
                            <Select value={selectedPostgameShotPlayerId} onValueChange={setSelectedPostgameShotPlayerId}>
                              <SelectTrigger className="h-8 w-57.5 text-xs text-primary">
                                <SelectValue placeholder="Minden játékos" />
                              </SelectTrigger>
                              <SelectContent className="">
                                <SelectItem className="" value="all">Minden játékos</SelectItem>
                                {postgameShotPlayerOptions.players.map(player => (
                                  <SelectItem className="" key={player.id} value={player.id}>{player.name}</SelectItem>
                                ))}
                                {postgameShotPlayerOptions.unknownShotCount > 0 && (
                                  <SelectItem className="" value="__unknown__">Ismeretlen játékos ({postgameShotPlayerOptions.unknownShotCount})</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <span className="text-xs text-secondary">Szűrt dobások: {filteredPostgameShotScatterData.length}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted">
                          {showPostgameShotPoints && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-positive" />Bement</span>}
                          {showPostgameShotPoints && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-negative" />Kimaradt</span>}
                          {showPostgameShotHeatmap && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-orange/90" />Heatmap ({postgameHeatmapMode === 'volume' ? 'volumen' : 'FG% hatékonyság'})</span>}
                          <span>Kék vonal: hárompontos ív és sarokhatár, fehér vonal: alapvonal/palánk</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-secondary font-medium mb-2">Döntő tényezők</div>
                  {decisiveFactorGroups.length > 0 ? (
                    <div className="space-y-3">
                      {decisiveFactorGroups.map(group => (
                        <div
                          key={group.key}
                          className="rounded-lg border border-border-subtle bg-linear-to-r from-surface-1/80 to-surface-2/30 p-3"
                        >
                          <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-secondary">
                            <span>{group.label}</span>
                            <span className={group.axis === 'offense' ? 'text-orange' : 'text-cyan'}>
                              {group.axis === 'offense' ? '⚡' : '🛡️'}
                            </span>
                          </div>
                          <ul className="mt-2 space-y-1">
                            {group.items.map(({ label, negative: isNegative }) => {
                              const toneClass = isNegative ? 'text-negative' : 'text-positive';
                              const icon = isNegative ? '🔻' : '▲';
                              const isActive = selectedPostgameFactor === label;
                              return (
                                <li key={label}>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedPostgameFactor(label)}
                                    className={`w-full text-left flex items-start gap-2 rounded-md px-2 py-1.5 text-sm transition ${isActive ? 'bg-surface-2/70 ring-1 ring-cyan/40 text-primary' : 'text-primary hover:bg-surface-2/50'}`}
                                  >
                                    <span className={`${toneClass} text-xs mt-0.5`}>{icon}</span>
                                    <span>{label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-secondary">Nincs kiemelt faktor.</div>
                  )}
                </div>
                <div className="space-y-3">
                  {opponentImpactChartData.length > 0 && (
                  <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                    <div className="text-sm text-secondary font-medium mb-2" title="Megmutatja, hogy típusonként hány döntő faktor jelent meg a meccs képében.">Ellenfél-hatás faktoronként</div>
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={opponentImpactChartData} margin={{ top: 8, right: 10, left: 0, bottom: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                            <XAxis dataKey="label" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={55} />
                            <YAxis allowDecimals={false} tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                            <Tooltip
                              contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                              labelStyle={{ color: CHART_COLORS.primary }}
                              itemStyle={{ color: CHART_COLORS.primary }}
                              formatter={(value: number | string | undefined, _name?: string, item?: { payload?: { axis?: string } }) => {
                                const axis = item?.payload?.axis ?? '-';
                                return [`${Number(value ?? 0)} faktor`, `${axis}`];
                              }}
                            />
                            <Bar dataKey="impact" radius={[6, 6, 0, 0]}>
                              {opponentImpactChartData.map((item) => (
                                <Cell key={`impact-${item.label}`} fill={item.axis === 'Védekezés' ? CHART_COLORS.cyan : CHART_COLORS.orange} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                  </div>
                  )}

                  <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                    <div className="text-sm text-secondary font-medium mb-1">Kiválasztott faktor részletei</div>
                    {selectedFactorDrilldown ? (
                      <div className="space-y-2 text-sm">
                        <div className="text-primary">{selectedFactorDrilldown.label}</div>
                        <div className="text-xs text-secondary">
                          Tengely: {selectedFactorDrilldown.axis === 'offense' ? 'támadás' : 'védekezés'} • Típus: {selectedFactorDrilldown.type}
                        </div>
                        {selectedFactorDrilldown.relatedStats.length > 0 ? (
                          <div className="space-y-1">
                            {selectedFactorDrilldown.relatedStats.map(stat => (
                              <div key={`factor-stat-${stat.key}`} className="text-xs text-secondary flex items-center justify-between rounded border border-border-subtle bg-surface-2/40 px-2 py-1">
                                <span>{stat.label}</span>
                                <span className="text-primary">{stat.delta >= 0 ? '+' : ''}{stat.delta.toFixed(1)}{stat.unit === 'pct' ? ' pp' : ''}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-muted">Nincs közvetlenül kapcsolt key stat.</div>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-muted">Válassz egy faktort a bal oldali listából.</div>
                    )}
                  </div>

                  <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                    <div className="text-sm text-secondary font-medium mb-1">Ellenfélhez kötött bontás</div>
                    {opponentLinkedBreakdown.length > 0 ? (
                      <div className="space-y-1.5">
                        {opponentLinkedBreakdown.map((row, index) => (
                          <button
                            key={`linked-breakdown-${index}`}
                            type="button"
                            onClick={() => row.linkedFactor && setSelectedPostgameFactor(row.linkedFactor)}
                            className="w-full text-left rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 hover:bg-surface-3"
                          >
                            <div className="text-xs text-secondary">{row.title}</div>
                            <div className="text-sm text-primary">{row.detail}</div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-muted">Nincs ellenfélhez kapcsolt extra bontás.</div>
                    )}
                  </div>

                  <div>
                    <div className="text-sm text-secondary font-medium mb-2">Játékos hatás</div>
                    <div className="text-sm text-primary">Pozitív: {postgameReport.playerImpact.positive.join(', ') || '-'}</div>
                    <div className="text-sm text-primary">Negatív: {postgameReport.playerImpact.negative.join(', ') || '-'}</div>
                  </div>
                </div>
              </div>

              {postgameReport.playerReport && (
                <div className="space-y-3 rounded-lg border border-border-subtle bg-surface-2/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm text-secondary font-medium">Játékos post-game elemzés</div>
                    <div className="text-xs text-muted">Usage% = standard USG% (perc-normalizált, átlag ~20%) • kattints a sorokra a részletekért</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(() => {
                      const highlightCards = [
                        {
                          key: 'mvp',
                          title: 'Meccs motor',
                          player: postgameReport.playerReport.highlights.mvp,
                          classes: 'bg-positive/10 border border-positive/30',
                          fallback: 'Nincs kiemelt motor ezen a meccsen.',
                        },
                        {
                          key: 'engines',
                          title: 'Stabil alappillérek',
                          player: postgameReport.playerReport.highlights.engines[0],
                          classes: 'bg-cyan/10 border border-cyan/30',
                          fallback: 'Nincs stabil másodlagos motor.',
                        },
                        {
                          key: 'spark',
                          title: 'Padlóról érkező szikra',
                          player: postgameReport.playerReport.highlights.sparkPlugs[0],
                          classes: 'bg-warning/10 border border-warning/30',
                          fallback: 'Nem volt kiugró spark plug.',
                        },
                      ];
                      return highlightCards.map(card => (
                        <div key={card.key} className={`rounded-lg p-3 text-sm text-primary ${card.classes}`}>
                          <div className="text-[11px] uppercase tracking-wide text-muted">{card.title}</div>
                          {card.player ? (
                            <>
                              <div className="text-base font-semibold text-primary">{card.player.name}</div>
                              <div className="text-xs text-secondary">{card.player.summaryLine}</div>
                              <div className="text-[11px] text-secondary mt-1">{card.player.impactLabel}</div>
                            </>
                          ) : (
                            <div className="text-xs text-muted">{card.fallback}</div>
                          )}
                        </div>
                      ));
                    })()}
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                      <div className="text-sm text-secondary font-medium mb-2" title="X: Usage%, Y: TS%, buborékméret: VAL/36.">Usage vs TS% buborék</div>
                      {playerUsageVsTsData.length > 0 ? (
                        <>
                          <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                              <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                                <XAxis
                                  type="number"
                                  dataKey="usagePct"
                                  name="Usage%"
                                  tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }}
                                  label={{ value: 'Usage %', position: 'insideBottom', offset: -4, fill: CHART_AXIS.stroke, fontSize: 11 }}
                                />
                                <YAxis
                                  type="number"
                                  dataKey="tsPct"
                                  name="TS%"
                                  tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }}
                                  label={{ value: 'TS %', angle: -90, position: 'insideLeft', fill: CHART_AXIS.stroke, fontSize: 11 }}
                                />
                                <ZAxis type="number" dataKey="valPer36" range={[70, 320]} name="VAL/36" />
                                <Tooltip
                                  cursor={{ strokeDasharray: '3 3' }}
                                  contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                                  labelStyle={{ color: CHART_COLORS.primary }}
                                  itemStyle={{ color: CHART_COLORS.primary }}
                                  formatter={(value: number | string | undefined, name?: string) => {
                                    if (name === 'Usage%') return [`${Number(value ?? 0).toFixed(1)}%`, 'Usage'];
                                    if (name === 'TS%') return [`${Number(value ?? 0).toFixed(1)}%`, 'TS'];
                                    return [`${Number(value ?? 0).toFixed(1)}`, 'VAL/36'];
                                  }}
                                  labelFormatter={(label) => String(label)}
                                />
                                <Scatter name="Játékosok" data={playerUsageVsTsData} fill={CHART_COLORS.cyan}>
                                  <LabelList dataKey="name" content={renderUsageTsBubbleLabel} />
                                </Scatter>
                              </ScatterChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="mt-1 text-[11px] text-muted">Névfelirat: vezetéknév (hosszabb név rövidítve).</div>
                        </>
                      ) : (
                        <div className="text-sm text-muted">Nincs játékosadat a buborékdiagramhoz.</div>
                      )}
                    </div>

                    {teamTrendGameCount >= PLAYER_TREND_MIN_GAMES && (
                    <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="text-sm text-secondary font-medium" title="Időbeli alakulás az utolsó 8 meccsen: TS%, Usage%, VAL/36.">Játékos trend (utolsó {Math.min(teamTrendGameCount, 8)} meccs)</div>
                        <Select value={selectedTrendPlayerId} onValueChange={setSelectedTrendPlayerId}>
                          <SelectTrigger className="h-8 w-52 text-primary">
                            <SelectValue placeholder="Válassz játékost" />
                          </SelectTrigger>
                          <SelectContent className="">
                            {(postgameReport.playerReport?.players ?? []).map(player => (
                              <SelectItem key={`trend-player-${player.playerId}`} value={player.playerId}>
                                {player.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {playerTrendSeries.length >= PLAYER_TREND_MIN_GAMES ? (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={playerTrendSeries} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                              <XAxis dataKey="label" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                              <YAxis yAxisId="left" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                              <YAxis yAxisId="right" orientation="right" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                              <Tooltip
                                contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                                labelStyle={{ color: CHART_COLORS.primary }}
                                itemStyle={{ color: CHART_COLORS.primary }}
                                formatter={(value: number | string | undefined, name?: string) => {
                                  if (name === 'TS%') return [`${Number(value ?? 0).toFixed(1)}%`, 'TS%'];
                                  if (name === 'Usage%') return [`${Number(value ?? 0).toFixed(1)}%`, 'Usage%'];
                                  return [`${Number(value ?? 0).toFixed(1)}`, 'VAL/36'];
                                }}
                              />
                              <Legend />
                              <Line yAxisId="left" type="monotone" dataKey="tsPct" stroke={CHART_COLORS.cyan} strokeWidth={2} dot={false} name="TS%" />
                              <Line yAxisId="left" type="monotone" dataKey="usagePct" stroke={CHART_COLORS.warning} strokeWidth={2} dot={false} name="Usage%" />
                              <Line yAxisId="right" type="monotone" dataKey="valPer36" stroke={CHART_COLORS.positive} strokeWidth={2} dot={false} name="VAL/36" />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="text-sm text-muted">A játékosnak {playerTrendSeries.length} meccse van – a trendhez legalább {PLAYER_TREND_MIN_GAMES} kell.</div>
                      )}
                    </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-muted">Kattints egy sorra a részletekért</div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleGenerateAllPlayerNarratives}
                      disabled={isGeneratingAllPlayerNarratives || !postgameReport.playerReport.players.length}
                      className="bg-ai/15 text-ai border-ai/50 hover:bg-ai/25"
                    >
                      {isGeneratingAllPlayerNarratives ? 'LLM értékelések készülnek…' : 'Összes játékos LLM értékelése'}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {postgameReport.playerReport.players.map(player => {
                      const isExpanded = expandedPlayerImpactId === player.playerId;
                      const narrativeState = playerNarratives[player.playerId];
                      return (
                        <div key={player.playerId} className="rounded-lg border border-border-subtle bg-surface-1/60">
                          <button
                            type="button"
                            onClick={() => handleTogglePlayerDetail(player.playerId)}
                            className="w-full px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-left"
                          >
                            <div>
                              <div className="text-sm text-primary font-medium">{player.name}</div>
                              <div className="text-xs text-secondary">{player.summaryLine}</div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="px-2 py-1 rounded-full bg-surface-2 text-primary">{player.impactLabel}</span>
                              <span className="px-2 py-1 rounded-full bg-surface-2 text-primary">{player.usageLabel}</span>
                              <span className="text-muted">TS {player.hasShotAttempts ? `${player.tsPct.toFixed(1)}%` : '–'}</span>
                              <span className="text-muted">VAL {player.val}</span>
                              <span className="text-muted">VAL/36 {player.valPer36.toFixed(1)}</span>
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="border-t border-border-subtle px-3 py-3 space-y-3">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-secondary">
                                <div>
                                  <div className="text-[11px] uppercase tracking-wide text-muted">Erősségek</div>
                                  {player.strengths.length > 0 ? (
                                    player.strengths.map(item => <div key={item}>• {item}</div>)
                                  ) : (
                                    <div className="text-muted">Nincs kiemelt erősség.</div>
                                  )}
                                </div>
                                <div>
                                  <div className="text-[11px] uppercase tracking-wide text-muted">Limitációk</div>
                                  {player.issues.length > 0 ? (
                                    player.issues.map(item => <div key={item}>• {item}</div>)
                                  ) : (
                                    <div className="text-muted">Stabil végrehajtás.</div>
                                  )}
                                </div>
                                <div>
                                  <div className="text-[11px] uppercase tracking-wide text-muted">Fókusz</div>
                                  {player.focus.length > 0 ? (
                                    player.focus.map(item => <div key={item}>• {item}</div>)
                                  ) : (
                                    <div className="text-muted">Fenntartandó teljesítmény.</div>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-secondary">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleGeneratePlayerNarrative(player.playerId)}
                                  disabled={narrativeState?.status === 'loading'}
                                  className="bg-surface-2 text-primary border-border-subtle hover:bg-surface-3"
                                >
                                  {narrativeState?.status === 'loading'
                                    ? 'LLM értékelés készül…'
                                    : 'LLM szöveges értékelés'}
                                </Button>
                                {narrativeState?.generatedAt && (
                                  <span>Mentve: {formatGeneratedAt(narrativeState.generatedAt) ?? 'friss'}</span>
                                )}
                                {narrativeState?.status === 'error' && (
                                  <span className="text-negative">{narrativeState.error}</span>
                                )}
                              </div>
                              {narrativeState?.text && (
                                <div className="text-sm text-primary whitespace-pre-line break-words bg-surface-1/80 border border-border-subtle rounded-md px-3 py-2">
                                  {narrativeState.text}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-secondary font-medium mb-2">Erősségek</div>
                  {displayedPostgameStrengths.length > 0 ? (
                    displayedPostgameStrengths.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
                  ) : (
                    <div className="text-sm text-secondary">Nincs kiemelt erősség.</div>
                  )}
                </div>
                <div>
                  <div className="text-sm text-secondary font-medium mb-2">Problémák</div>
                  {displayedPostgameProblems.length > 0 ? (
                    displayedPostgameProblems.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
                  ) : (
                    <div className="text-sm text-secondary">Nincs kiemelt probléma.</div>
                  )}
                </div>
              </div>

              <div>
                <div className="text-sm text-secondary font-medium mb-2">Következő fókusz (auto ajánlás)</div>
                {displayedPostgameFocus.length > 0 ? (
                  displayedPostgameFocus.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
                ) : (
                  <div className="text-sm text-secondary">Nincs kiemelt fókuszpont.</div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>}

      {showPostgameSection && <Card>
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide text-primary">Szöveges mérkőzés-elemzés (GPT)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-md border border-border-subtle bg-surface-1/80 p-1">
              {[
                { key: 'fan', label: 'Szurkolóbarát' },
                { key: 'balanced', label: 'Balanced' },
                { key: 'coach', label: 'Edzői' },
              ].map(option => (
                <Button
                  key={`postgame-style-${option.key}`}
                  type="button"
                  size="sm"
                  variant={textReportStyle === option.key ? 'default' : 'outline'}
                  className={textReportStyle === option.key
                    ? 'h-7 px-2 bg-cyan text-base hover:bg-cyan/80'
                    : 'h-7 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                  onClick={() => setTextReportStyle(option.key as 'fan' | 'balanced' | 'coach')}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              onClick={handleGenerateTextReport}
              disabled={!canGenerateTextReport || isGeneratingTextReport}
              className="bg-ai text-white hover:opacity-90 disabled:opacity-60"
            >
              {isGeneratingTextReport
                ? 'Elemzés készítése...'
                : textReport
                  ? 'Elemzés újragenerálása'
                  : 'Szöveges elemzés generálása'}
            </Button>
            <div className="text-xs text-secondary">
              {(() => {
                if (!selectedGameId) return 'Válassz mérkőzést a gomb aktiválásához.';
                if (!pregameReport) return 'A pre-game elemzés szükséges a generáláshoz.';
                if (!postgameReport) return 'A post-game jelentés nélkül nem generálható.';
                if (isLoadingTextReport) return 'Korábbi jelentés betöltése folyamatban…';
                if (textReportMeta.generatedAt) {
                  return `Utolsó mentés: ${formatGeneratedAt(textReportMeta.generatedAt) ?? 'ismeretlen időpont'}`;
                }
                return `Aktív stílus: ${textReportStyle === 'fan' ? 'szurkolóbarát' : textReportStyle === 'coach' ? 'edzői' : 'kiegyensúlyozott'}. Generálj egy szöveges összefoglalót, amit automatikusan el is mentünk.`;
              })()}
            </div>
          </div>

          {textReportError && (
            <div className="text-sm text-negative bg-negative/15 border border-negative/40 rounded-md px-3 py-2">
              {textReportError}
            </div>
          )}

          {isLoadingTextReport && !textReport && (
            <div className="text-sm text-secondary">Korábbi jelentés betöltése…</div>
          )}

          {textReport && (
            <div className="space-y-2">
              <div className="text-xs text-secondary">
                Mentve: {formatGeneratedAt(textReportMeta.generatedAt) ?? 'ismeretlen időpont'} • Forrás:{' '}
                {textReportMeta.generatedBy ?? 'gpt-automata'}
              </div>
              <div className="text-sm text-primary whitespace-pre-line break-words bg-surface-2/60 border border-border-subtle rounded-lg px-4 py-3">
                {textReport}
              </div>
            </div>
          )}

          {!textReport && !isLoadingTextReport && !textReportError && (
            <div className="text-sm text-secondary">
              Még nincs elmentett szöveges elemzés ehhez a meccshez.
            </div>
          )}
        </CardContent>
      </Card>}

      {showPostgameSection && <Card className="shadow-panel">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4 text-cyan" strokeWidth={1.6} />
            Manuális postgame elemzés beillesztése
            {postgameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0 ml-auto"
                onClick={() => {
                  const md = postgameReportToMd(postgameReport, resolvedSeasonName, postgameLineupExport, postgameExportExtras);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `postgame-${postgameReport.teamName.replace(/\s+/g, '-')}-vs-${postgameReport.opponentName.replace(/\s+/g, '-')}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                  navigator.clipboard.writeText(md).catch(() => null);
                  toast.success('MD exportálva – vágólapra másolva és letöltve');
                }}
              >
                <Download className="w-4 h-4 mr-2" strokeWidth={1.6} />
                Export MD
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {!selectedGameId && (
            <p className="text-xs text-secondary">Válassz meccset a mentéshez.</p>
          )}
          {selectedGameId && (
            <>
              <p className="text-xs text-secondary">
                Exportáld a statokat MD-be, add át Claude-nak, majd illeszd be az elemzés szövegét és mentsd el.
              </p>
              {savedManualPostgame && (
                <div className="ai-marker border border-border-subtle rounded-lg p-3 space-y-1">
                  <div className="text-xs text-muted">Manuális postgame • Mentve: {formatGeneratedAt(savedManualPostgame.savedAt) ?? 'ismeretlen'}</div>
                  <div className="text-sm text-secondary whitespace-pre-wrap break-words leading-relaxed">{savedManualPostgame.text}</div>
                </div>
              )}
              <Textarea
                placeholder="Illeszd be a Claude postgame elemzés szövegét..."
                value={manualPostgameText}
                onChange={(e) => setManualPostgameText(e.target.value)}
                className="min-h-[100px]"
              />
              <Button
                onClick={handleSaveManualPostgame}
                disabled={!manualPostgameText.trim() || savingManualPostgame}
                size="sm"
              >
                {savingManualPostgame ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" strokeWidth={1.6} />
                )}
                {savingManualPostgame ? 'Mentés...' : 'Mentés'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>}

      {showPlayerSection && !selectedPlayer && (
        <Card>
          <CardContent className="p-6 text-sm text-secondary">
            Válassz szezont, csapatot és játékost a scouting szintű elemzéshez.
          </CardContent>
        </Card>
      )}

      {showPlayerSection && (
        <details className="rounded-lg border border-border-subtle bg-surface-1 px-4 py-3">
          <summary className="cursor-pointer text-primary font-medium">Fogalmak (röviden)</summary>
          <div className="mt-3 space-y-2 text-sm text-secondary">
            <div><span className="text-primary font-medium">Pace (tempó):</span> dobáskísérlet + 0.44×büntető + labdaeladás, meccsenként.</div>
            <div><span className="text-primary font-medium">eFG%:</span> dobáshatékonyság, ahol a tripla 1.5-nek számít.</div>
            <div><span className="text-primary font-medium">Assist rate:</span> gólpassz / dobáskísérlet arány.</div>
            <div><span className="text-primary font-medium">TO rate:</span> labdaeladás arány a tempóhoz viszonyítva.</div>
            <div><span className="text-primary font-medium">3P/FT rate:</span> triplák/büntetők aránya az összes dobáskísérlethez.</div>
            <div><span className="text-primary font-medium">Usage proxy:</span> FGA + 0.44×FTA + TO – támadó terheltség becslése.</div>
          </div>
        </details>
      )}

      {showPlayerSection && <IncomingPlayerCard model={playerSeasonModel} benchmarks={benchmarks} />}

      <div className="flex justify-end">
        <Button variant="secondary" className="badge-neutral" disabled>
          Determinisztikus értékelés · Ligafüggetlen
        </Button>
      </div>
    </div>
  );
}

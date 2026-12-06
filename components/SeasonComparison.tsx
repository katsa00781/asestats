'use client';

import { TerminologyGlossary } from './TerminologyGlossary';
import { useEffect, useMemo, useState } from 'react';
import type { Props as RechartsLabelProps } from 'recharts/types/component/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
  useGameTextReports,
  usePlayerTextReports,
  useTeamTextReports,
} from '@/hooks/season-comparison/useTextReportLoaders';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import {
  normalizeTeamKey,
} from '@/lib/season-comparison-helpers';
import type { ShotProfileSummary } from '@/lib/shot-profile';
import { buildShotProfileSummary, toShotPoints, withShotGames } from '@/lib/shot-profile';
import {
  buildTeamSeasonStats,
  toRawStat,
} from '@/lib/season-raw-stats';
import { ProjectionSection } from '@/components/season-comparison/ProjectionSection';
import { TeamSection } from '@/components/season-comparison/TeamSection';
import { IncomingPlayerCard } from '@/components/season-comparison/IncomingPlayerCard';
import { PlayerSection } from '@/components/season-comparison/PlayerSection';
import { PregameSection } from '@/components/season-comparison/PregameSection';
import { PostgameSection } from '@/components/season-comparison/PostgameSection';

type SeasonComparisonProps = {
  allPlayers: PlayerStats[];
  allSeasons: Array<{ id: string; name: string }>;
  allTeams: Array<{ id: string; name: string }>;
  currentSeasonId: string | null;
  currentTeamId: string | null;
  games: TeamGame[];
  playerGameStats: GamePlayerStatRow[];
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

  const postgameModel = usePostgameModel({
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
  const {
    selectedPostgameFactor,
    setSelectedPostgameFactor,
    kosarstatPostgameContext,
    postgameReport,
    activeKosarstatTeamAnalysis,
  } = postgameModel;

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

      {showPostgameSection && <PostgameSection model={postgameModel} canGenerateTextReport={canGenerateTextReport} expandedPlayerImpactId={expandedPlayerImpactId} formatGeneratedAt={formatGeneratedAt} games={games} handleGenerateAllPlayerNarratives={handleGenerateAllPlayerNarratives} handleGeneratePlayerNarrative={handleGeneratePlayerNarrative} handleGenerateTextReport={handleGenerateTextReport} handleSaveManualPostgame={handleSaveManualPostgame} handleTogglePlayerDetail={handleTogglePlayerDetail} isGeneratingAllPlayerNarratives={isGeneratingAllPlayerNarratives} isGeneratingTextReport={isGeneratingTextReport} isLoadingKosarstatPostgame={isLoadingKosarstatPostgame} isLoadingTextReport={isLoadingTextReport} kosarstatQuarterBox={kosarstatQuarterBox} manualPostgameText={manualPostgameText} playerNarratives={playerNarratives} pregameReport={pregameReport} renderUsageTsBubbleLabel={renderUsageTsBubbleLabel} resolvedSeasonName={resolvedSeasonName} savedManualPostgame={savedManualPostgame} savingManualPostgame={savingManualPostgame} selectedGame={selectedGame} selectedGameId={selectedGameId} setManualPostgameText={setManualPostgameText} setSelectedGameId={setSelectedGameId} setTextReportStyle={setTextReportStyle} textReport={textReport} textReportError={textReportError} textReportMeta={textReportMeta} textReportStyle={textReportStyle} />}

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

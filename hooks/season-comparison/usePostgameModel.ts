'use client';

import type { UseKosarstatPostgameParams, useKosarstatPostgame } from '@/hooks/season-comparison/useKosarstatPostgame';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { usePostgameShotContext } from '@/hooks/season-comparison/useSeasonShots';
import type { PlayerStats, TeamGame } from '@/lib/dashboard-types';
import type { PostgameExportExtras, PostgameLineupsMd } from '@/lib/export-to-md';
import type { PostgamePbpContext } from '@/lib/kosarstat-clutch-context';
import type {
  KosarstatComboStat,
  KosarstatLineupStint,
  KosarstatTeamLineupAnalysis,
} from '@/lib/kosarstat-lineup-analysis';
import { applyRotationSource } from '@/lib/kosarstat-lineup-analysis';
import type { KosarstatSide } from '@/lib/kosarstat-substitutions';
import { resolvePlayerNames } from '@/lib/player-name-match';
import { PLAYER_TREND_MIN_GAMES, buildPlayerTrendRows, type PlayerTrendRow } from '@/lib/player-trend-rows';
import { buildPostgameLineupSides } from '@/lib/postgame-lineup-export';
import {
  buildTeamBenchmarks as buildPostgameBenchmarks,
  type TeamSeasonStat as PostgameTeamSeasonStat,
  type PostGameReport,
  buildKosarstatPostgameContext,
  buildOpponentLinkedBreakdown,
  buildPostgameAutoFocus,
  isNegativeDecisiveLabel,
} from '@/lib/postgame-report';
import { LINEUP_MIN_SAMPLE_SECONDS, buildPostgameReport } from '@/lib/postgame-report-builder';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import { roundValue } from '@/lib/season-comparison-helpers';
import type { TeamSeasonStat } from '@/lib/team-analysis';
import { useEffect, useMemo, useState } from 'react';

export type UsePostgameModelParams = {
  kosarstatClutchImportNote: ReturnType<typeof useKosarstatPostgame>['kosarstatClutchImportNote'];
  kosarstatLineupAnalysis: ReturnType<typeof useKosarstatPostgame>['kosarstatLineupAnalysis'];
  kosarstatPointSources: ReturnType<typeof useKosarstatPostgame>['kosarstatPointSources'];
  kosarstatPostgameNotes: ReturnType<typeof useKosarstatPostgame>['kosarstatPostgameNotes'];
  kosarstatQuarterBox: ReturnType<typeof useKosarstatPostgame>['kosarstatQuarterBox'];
  kosarstatQuarterStats: ReturnType<typeof useKosarstatPostgame>['kosarstatQuarterStats'];
  kosarstatSubstitutions: ReturnType<typeof useKosarstatPostgame>['kosarstatSubstitutions'];
  kosarstatTeamMetrics: ReturnType<typeof useKosarstatPostgame>['kosarstatTeamMetrics'];
  league: string;
  playerGameStats: GamePlayerStatRow[];
  postgamePbpContext: ReturnType<typeof useKosarstatPostgame>['postgamePbpContext'];
  postgamePregameXFactorContext: ReturnType<typeof usePregameModel>['postgamePregameXFactorContext'];
  postgameShotContext: ReturnType<typeof usePostgameShotContext>;
  resolvedTeamId: string;
  rolesByPlayerId: Map<string, string[]>;
  seasonPlayers: PlayerStats[];
  selectedGame: TeamGame | null;
  selectedGameForPostgame: UseKosarstatPostgameParams['selectedGameForPostgame'];
  selectedTeamNameForPostgame: UseKosarstatPostgameParams['selectedTeamNameForPostgame'];
  selectedTeamStats: TeamSeasonStat | null;
  teamGamePlayerRows: Map<string, Map<string, GamePlayerStatRow[]>>;
  teamSeasonStats: TeamSeasonStat[];
};

/**
 * A Post-game modell (H34/F4c – a SeasonComparison-ből változatlanul áthelyezve): a fül state-jei (páros / hármas
 * választó, ötös-szűrők, dobástérkép-szűrők és -nézet, döntő tényező / zóna lenyitás), a lineup-váltáskori
 * reset-effekt, a meccs dobáspontjai és játékosszűrője (érvénytelen szűrőnél visszaálló effekttel), valamint a
 * teljes post-game blokk: referencia-benchmarkok, Kosarstat-kontextus, a riport, lineup-elemzés és -export, döntő
 * tényezők, zóna- és tényező-lenyitás, az Export MD kiegészítői és a megjelenített erősségek / problémák / fókusz.
 * A Post-game fül játékos-trend kártyája (USG–TS buborék, trendjátékos és -sorok, a riporthoz igazító effekt) a H34/F4f-ben
 * került ide. A memók és a függőséglisták az eredetiek; a Reflexió a `postgamePregameXFactorContext`-et kapja a pregame modellből.
 */
export function usePostgameModel({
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
}: UsePostgameModelParams) {
  const [selectedTrendPlayerId, setSelectedTrendPlayerId] = useState<string>('');
  const [selectedComboSize, setSelectedComboSize] = useState<2 | 3>(2);
  const [selectedComboPlayerA, setSelectedComboPlayerA] = useState('');
  const [selectedComboPlayerB, setSelectedComboPlayerB] = useState('');
  const [selectedComboPlayerC, setSelectedComboPlayerC] = useState('');
  const LINEUP_FILTER_ALL = '__all__';
  const [lineupAnyPlayerFilter, setLineupAnyPlayerFilter] = useState(LINEUP_FILTER_ALL);
  const [lineupPgFilter, setLineupPgFilter] = useState(LINEUP_FILTER_ALL);
  const [lineupSgFilter, setLineupSgFilter] = useState(LINEUP_FILTER_ALL);
  const [lineupSfFilter, setLineupSfFilter] = useState(LINEUP_FILTER_ALL);
  const [lineupPfFilter, setLineupPfFilter] = useState(LINEUP_FILTER_ALL);
  const [lineupCFilter, setLineupCFilter] = useState(LINEUP_FILTER_ALL);
  const [selectedPostgameShotPlayerId, setSelectedPostgameShotPlayerId] = useState('all');
  const [showPostgameShotPoints, setShowPostgameShotPoints] = useState(true);
  const [showPostgameShotHeatmap, setShowPostgameShotHeatmap] = useState(true);
  const [showKosarstatOnlyPostgame, setShowKosarstatOnlyPostgame] = useState(false);
  const [postgameHeatmapContrast, setPostgameHeatmapContrast] = useState<'soft' | 'normal' | 'sharp'>('normal');
  const [postgameHeatmapMode, setPostgameHeatmapMode] = useState<'volume' | 'efficiency'>('volume');
  const [selectedPostgameFactor, setSelectedPostgameFactor] = useState<string | null>(null);
  const [selectedPostgameZone, setSelectedPostgameZone] = useState<'rim' | 'paint' | 'mid' | 'corner3' | 'aboveBreak3' | null>(null);

  useEffect(() => {
    const activeTeam =
      kosarstatLineupAnalysis?.selectedTeam ||
      kosarstatLineupAnalysis?.homeTeam ||
      kosarstatLineupAnalysis?.awayTeam ||
      null;

    setLineupAnyPlayerFilter(LINEUP_FILTER_ALL);
    setLineupPgFilter(LINEUP_FILTER_ALL);
    setLineupSgFilter(LINEUP_FILTER_ALL);
    setLineupSfFilter(LINEUP_FILTER_ALL);
    setLineupPfFilter(LINEUP_FILTER_ALL);
    setLineupCFilter(LINEUP_FILTER_ALL);

    if (!activeTeam) {
      setSelectedComboPlayerA('');
      setSelectedComboPlayerB('');
      setSelectedComboPlayerC('');
      return;
    }

    const defaults = activeTeam.starters.slice(0, 3);
    setSelectedComboPlayerA(defaults[0] || '');
    setSelectedComboPlayerB(defaults[1] || '');
    setSelectedComboPlayerC(defaults[2] || '');
  }, [kosarstatLineupAnalysis]);

  const postgameShotScatterData = useMemo(() => {
    if (!postgameShotContext?.gameShots?.length) {
      return [] as Array<{ x: number; y: number; result: string; player: string; playerId: string | null }>;
    }
    const playerNameById = new Map(seasonPlayers.map(player => [player.id, player.name]));
    return postgameShotContext.gameShots.map(shot => ({
      x: shot.shotSide === 'away' ? 100 - shot.x : shot.x,
      y: shot.y,
      result: shot.isSuccessful ? 'Bement' : 'Kimaradt',
      player: shot.playerId ? (playerNameById.get(shot.playerId) ?? 'Ismeretlen') : 'Ismeretlen',
      playerId: shot.playerId,
    }));
  }, [postgameShotContext, seasonPlayers]);

  const postgameShotPlayerOptions = useMemo(() => {
    const byPlayer = new Map<string, string>();
    let unknownShotCount = 0;

    postgameShotScatterData.forEach(shot => {
      if (shot.playerId) {
        if (!byPlayer.has(shot.playerId)) byPlayer.set(shot.playerId, shot.player);
      } else {
        unknownShotCount += 1;
      }
    });

    const players = Array.from(byPlayer.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, 'hu'));

    return {
      players,
      unknownShotCount,
    };
  }, [postgameShotScatterData]);

  const filteredPostgameShotScatterData = useMemo(() => {
    if (selectedPostgameShotPlayerId === 'all') return postgameShotScatterData;
    if (selectedPostgameShotPlayerId === '__unknown__') {
      return postgameShotScatterData.filter(shot => !shot.playerId);
    }
    return postgameShotScatterData.filter(shot => shot.playerId === selectedPostgameShotPlayerId);
  }, [postgameShotScatterData, selectedPostgameShotPlayerId]);

  useEffect(() => {
    if (selectedPostgameShotPlayerId === 'all') return;
    if (selectedPostgameShotPlayerId === '__unknown__') {
      if (postgameShotPlayerOptions.unknownShotCount > 0) return;
      setSelectedPostgameShotPlayerId('all');
      return;
    }

    const stillExists = postgameShotPlayerOptions.players.some(player => player.id === selectedPostgameShotPlayerId);
    if (!stillExists) setSelectedPostgameShotPlayerId('all');
  }, [postgameShotPlayerOptions, selectedPostgameShotPlayerId]);

  // Csapatonként az ellenfelek szezonos védő lepattanói és birtoklásbecslése:
  // a postgame OREB% (T-lep + ellenfél V-lep) és a közös birtoklásszám
  // ugyanazzal a definícióval számol a referenciában, mint a meccsértéknél.
  // Forrás a `teamSeasonStats` ellenfél-box-a (liga-szintű tükörmeccs-párosítás,
  // `useLeagueTeamBoxTotals`). A párosított mintát a csapat meccsszámára
  // vetítjük (meccsenkénti átlag × meccsszám), mert a post-game a saját
  // szezon-összegekkel veti össze; egy hiányzó tükörmeccs így nem torzít.
  const postgameOpponentTotalsByTeam = useMemo(() => {
    const result = new Map<string, { dreb: number; possessions: number }>();
    teamSeasonStats.forEach(team => {
      const opponent = team.opponent;
      if (!opponent.games) return;
      const scale = (team.games || opponent.games) / opponent.games;
      const possessions = Math.max(
        opponent.fga2 + opponent.fga3 + 0.44 * opponent.fta + opponent.tov - opponent.oreb,
        0
      );
      result.set(team.teamId, {
        dreb: opponent.dreb * scale,
        possessions: possessions * scale,
      });
    });
    return result;
  }, [teamSeasonStats]);

  const postgameBenchmarks = useMemo(() => {
    if (teamSeasonStats.length === 0) return null;
    const postTeams: PostgameTeamSeasonStat[] = teamSeasonStats.map(team => ({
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
      oppDreb: postgameOpponentTotalsByTeam.get(team.teamId)?.dreb,
      oppPossessions: postgameOpponentTotalsByTeam.get(team.teamId)?.possessions,
    }));
    return buildPostgameBenchmarks(postTeams);
  }, [postgameOpponentTotalsByTeam, teamSeasonStats]);

  const kosarstatPostgameContext = useMemo(() => {
    const targetGame = selectedGameForPostgame;
    if (!targetGame) return buildKosarstatPostgameContext<PostgamePbpContext['clutch']>(null);

    return buildKosarstatPostgameContext<PostgamePbpContext['clutch']>({
      ownSide: targetGame.homeAway === 'away' ? 'away' : 'home',
      teamName: selectedTeamNameForPostgame,
      quarterStats: kosarstatQuarterStats,
      teamMetrics: kosarstatTeamMetrics,
      clutch: postgamePbpContext?.clutch ?? null,
      turnoverTypes: postgamePbpContext?.turnoverTypes ?? [],
      clutchImportNote: kosarstatClutchImportNote,
      pointSources: kosarstatPointSources,
      expectedPoints: { own: targetGame.ourScore, opponent: targetGame.oppScore },
    });
  }, [kosarstatClutchImportNote, kosarstatPointSources, kosarstatQuarterStats, kosarstatTeamMetrics, postgamePbpContext, selectedGameForPostgame, selectedTeamNameForPostgame]);

  const postgameReport = useMemo<PostGameReport | null>(() => buildPostgameReport({
    selectedGame,
    selectedTeamStats,
    postgameBenchmarks,
    resolvedTeamId,
    playerGameStats,
    league,
    kosarstatLineupAnalysis,
    seasonPlayers,
    rolesByPlayerId,
    postgameOpponentTotalsByTeam,
    postgamePregameXFactorContext,
    postgameShotContext,
    kosarstatPostgameContext,
    kosarstatPostgameNotes,
  }), [kosarstatLineupAnalysis, kosarstatPostgameContext, kosarstatPostgameNotes, league, playerGameStats, postgameBenchmarks, postgameOpponentTotalsByTeam, postgamePregameXFactorContext, postgameShotContext, rolesByPlayerId, seasonPlayers, selectedGame, resolvedTeamId, selectedTeamStats]);

  const activeKosarstatTeamAnalysis = useMemo(() => {
    if (!kosarstatLineupAnalysis) return null;
    const { selectedTeam, selectedSide, homeTeam, awayTeam } = kosarstatLineupAnalysis;
    const team = selectedTeam || homeTeam || awayTeam;
    if (!team) return null;
    const side: KosarstatSide | null = selectedTeam ? selectedSide : homeTeam ? 'home' : 'away';
    // A cserék az eseménylistából jönnek (Q4-gyel és az azonos perces dupla cserékkel együtt).
    return applyRotationSource(team, side ? kosarstatSubstitutions?.[side] : undefined);
  }, [kosarstatLineupAnalysis, kosarstatSubstitutions]);

  // A post-game Export MD ötös-blokkja: a saját és az ellenfél Kosarstat lineupja,
  // box score névírással. Az ellenfél a lineup oldal másik oldala – a
  // `selectedTeam` másolat lehet, ezért objektum-azonossággal nem kereshető.
  const postgameLineupExport = useMemo<PostgameLineupsMd>(() => {
    const ownTeam = activeKosarstatTeamAnalysis;
    if (!postgameReport || !kosarstatLineupAnalysis || !ownTeam) return { own: null, opponent: null };

    const opponentTeam = kosarstatLineupAnalysis.selectedSide === 'home'
      ? kosarstatLineupAnalysis.awayTeam
      : kosarstatLineupAnalysis.selectedSide === 'away'
        ? kosarstatLineupAnalysis.homeTeam
        : null;
    const toInput = (team: KosarstatTeamLineupAnalysis) => ({
      teamName: team.teamName,
      starters: team.starters,
      stints: team.stints,
      officialPlayers: team.playerMinutes.map(item => ({ player: item.player, plusMinus: item.plusMinus })),
    });
    const opponentBoxNames = selectedGame?.opponentGameId
      ? playerGameStats
          .filter(row => row.game_id === selectedGame.opponentGameId)
          .map(row => row.players?.name?.trim() ?? '')
          .filter(Boolean)
      : [];

    return buildPostgameLineupSides({
      own: toInput(ownTeam),
      opponent: opponentTeam ? toInput(opponentTeam) : null,
      ownBoxNames: postgameReport.playerReport.players.map(player => player.name),
      opponentBoxNames,
    });
  }, [activeKosarstatTeamAnalysis, kosarstatLineupAnalysis, playerGameStats, postgameReport, selectedGame]);

  // Páros / hármas rangsor csak legalább 5 perces együttállásból.
  const rankedComboStats = useMemo(() => {
    if (!activeKosarstatTeamAnalysis) return { byNet: [] as KosarstatComboStat[], byDefense: [] as KosarstatComboStat[] };
    const pool = (selectedComboSize === 2 ? activeKosarstatTeamAnalysis.pairStats : activeKosarstatTeamAnalysis.trioStats)
      .filter(item => item.seconds >= LINEUP_MIN_SAMPLE_SECONDS);
    return {
      byNet: [...pool].sort((a, b) => b.netPer40 - a.netPer40 || b.seconds - a.seconds),
      byDefense: [...pool].sort((a, b) => a.defPer40 - b.defPer40 || b.seconds - a.seconds),
    };
  }, [activeKosarstatTeamAnalysis, selectedComboSize]);

  const comboPlayerOptions = useMemo(() => {
    if (!activeKosarstatTeamAnalysis) return [] as string[];
    const names = new Set<string>();
    activeKosarstatTeamAnalysis.playerMinutes.forEach(item => names.add(item.player));
    activeKosarstatTeamAnalysis.stints.forEach(stint => stint.players.forEach(player => names.add(player)));
    return Array.from(names).sort((a, b) => a.localeCompare(b, 'hu'));
  }, [activeKosarstatTeamAnalysis]);

  const lineupPositionOptions = useMemo(() => {
    if (!activeKosarstatTeamAnalysis) {
      return {
        pg: [] as string[],
        sg: [] as string[],
        sf: [] as string[],
        pf: [] as string[],
        c: [] as string[],
      };
    }

    const pg = new Set<string>();
    const sg = new Set<string>();
    const sf = new Set<string>();
    const pf = new Set<string>();
    const c = new Set<string>();

    activeKosarstatTeamAnalysis.stints.forEach(stint => {
      if (stint.players[0]) pg.add(stint.players[0]);
      if (stint.players[1]) sg.add(stint.players[1]);
      if (stint.players[2]) sf.add(stint.players[2]);
      if (stint.players[3]) pf.add(stint.players[3]);
      if (stint.players[4]) c.add(stint.players[4]);
    });

    const sorter = (a: string, b: string) => a.localeCompare(b, 'hu');
    return {
      pg: Array.from(pg).sort(sorter),
      sg: Array.from(sg).sort(sorter),
      sf: Array.from(sf).sort(sorter),
      pf: Array.from(pf).sort(sorter),
      c: Array.from(c).sort(sorter),
    };
  }, [activeKosarstatTeamAnalysis]);

  useEffect(() => {
    if (lineupPgFilter !== LINEUP_FILTER_ALL && !lineupPositionOptions.pg.includes(lineupPgFilter)) {
      setLineupPgFilter(LINEUP_FILTER_ALL);
    }
    if (lineupSgFilter !== LINEUP_FILTER_ALL && !lineupPositionOptions.sg.includes(lineupSgFilter)) {
      setLineupSgFilter(LINEUP_FILTER_ALL);
    }
    if (lineupSfFilter !== LINEUP_FILTER_ALL && !lineupPositionOptions.sf.includes(lineupSfFilter)) {
      setLineupSfFilter(LINEUP_FILTER_ALL);
    }
    if (lineupPfFilter !== LINEUP_FILTER_ALL && !lineupPositionOptions.pf.includes(lineupPfFilter)) {
      setLineupPfFilter(LINEUP_FILTER_ALL);
    }
    if (lineupCFilter !== LINEUP_FILTER_ALL && !lineupPositionOptions.c.includes(lineupCFilter)) {
      setLineupCFilter(LINEUP_FILTER_ALL);
    }
  }, [
    LINEUP_FILTER_ALL,
    lineupPgFilter,
    lineupSgFilter,
    lineupSfFilter,
    lineupPfFilter,
    lineupCFilter,
    lineupPositionOptions,
  ]);

  const filteredFiveManLineups = useMemo(() => {
    if (!activeKosarstatTeamAnalysis) {
      return [] as Array<
        KosarstatLineupStint & {
          pg: string;
          sg: string;
          sf: string;
          pf: string;
          c: string;
        }
      >;
    }

    return activeKosarstatTeamAnalysis.stints
      .map(stint => ({
        ...stint,
        pg: stint.players[0] || '',
        sg: stint.players[1] || '',
        sf: stint.players[2] || '',
        pf: stint.players[3] || '',
        c: stint.players[4] || '',
      }))
      .filter(stint => {
        if (lineupAnyPlayerFilter !== LINEUP_FILTER_ALL && !stint.players.includes(lineupAnyPlayerFilter)) {
          return false;
        }
        if (lineupPgFilter !== LINEUP_FILTER_ALL && stint.pg !== lineupPgFilter) return false;
        if (lineupSgFilter !== LINEUP_FILTER_ALL && stint.sg !== lineupSgFilter) return false;
        if (lineupSfFilter !== LINEUP_FILTER_ALL && stint.sf !== lineupSfFilter) return false;
        if (lineupPfFilter !== LINEUP_FILTER_ALL && stint.pf !== lineupPfFilter) return false;
        if (lineupCFilter !== LINEUP_FILTER_ALL && stint.c !== lineupCFilter) return false;
        return true;
      })
      .sort((a, b) => b.seconds - a.seconds || b.plusMinus - a.plusMinus);
  }, [
    LINEUP_FILTER_ALL,
    activeKosarstatTeamAnalysis,
    lineupAnyPlayerFilter,
    lineupPgFilter,
    lineupSgFilter,
    lineupSfFilter,
    lineupPfFilter,
    lineupCFilter,
  ]);

  const selectedComboStat = useMemo(() => {
    if (!activeKosarstatTeamAnalysis) return null;
    const source = selectedComboSize === 2 ? activeKosarstatTeamAnalysis.pairStats : activeKosarstatTeamAnalysis.trioStats;
    const selectedPlayers = [selectedComboPlayerA, selectedComboPlayerB, selectedComboPlayerC]
      .slice(0, selectedComboSize)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'hu'));

    if (selectedPlayers.length !== selectedComboSize) return null;
    const key = selectedPlayers.join(' | ');
    return source.find(item => item.key === key) || null;
  }, [activeKosarstatTeamAnalysis, selectedComboPlayerA, selectedComboPlayerB, selectedComboPlayerC, selectedComboSize]);

  const decisiveFactorGroups = useMemo(() => {
    type DecisiveItem = { label: string; negative: boolean };
    if (!postgameReport) return [] as Array<{ key: string; axis: 'offense' | 'defense'; type: string; label: string; items: DecisiveItem[] }>;
    const grouped = new Map<string, { key: string; axis: 'offense' | 'defense'; type: string; items: DecisiveItem[] }>();
    postgameReport.decisiveFactorMeta.forEach(factor => {
      const key = `${factor.axis}-${factor.type}`;
      if (!grouped.has(key)) {
        grouped.set(key, { key, axis: factor.axis, type: factor.type, items: [] });
      }
      // Az explicit előjel az irányadó; a szövegalapú becslés csak régi riportnál.
      const negative = factor.tone ? factor.tone === 'negative' : isNegativeDecisiveLabel(factor.label, factor.axis);
      grouped.get(key)!.items.push({ label: factor.label, negative });
    });
    return Array.from(grouped.values()).map(group => ({
      ...group,
      label: `${group.axis === 'offense' ? 'Támadás' : 'Védekezés'} – ${group.type}`,
    }));
  }, [postgameReport]);

  const opponentImpactChartData = useMemo(() => {
    if (!postgameReport) return [] as Array<{ label: string; impact: number; axis: string }>;

    const counters = new Map<string, { impact: number; axis: string }>();
    postgameReport.decisiveFactorMeta.forEach(item => {
      const key = item.type;
      const current = counters.get(key) ?? { impact: 0, axis: item.axis === 'defense' ? 'Védekezés' : 'Támadás' };
      current.impact += 1;
      if (item.axis === 'defense') current.axis = 'Védekezés';
      counters.set(key, current);
    });

    return Array.from(counters.entries()).map(([label, value]) => ({
      label,
      impact: value.impact,
      axis: value.axis,
    }));
  }, [postgameReport]);

  const postgameZoneDrilldownRows = useMemo(() => {
    if (!postgameReport?.shotMap?.team || !postgameReport.shotMap.season) return [] as Array<{
      key: 'rim' | 'paint' | 'mid' | 'corner3' | 'aboveBreak3';
      label: string;
      gameAttempts: number;
      seasonAttempts: number;
      gamePct: number;
      seasonPct: number;
      gameRate: number;
      seasonRate: number;
      rateDelta: number;
      pctDelta: number;
    }>;

    const team = postgameReport.shotMap.team;
    const season = postgameReport.shotMap.season;
    const makeRow = (key: 'rim' | 'paint' | 'mid' | 'corner3' | 'aboveBreak3', label: string) => ({
      key,
      label,
      gameAttempts: team.zones[key].attempts,
      seasonAttempts: season.zones[key].attempts,
      gamePct: team.zones[key].pct,
      seasonPct: season.zones[key].pct,
      gameRate: team.attempts > 0 ? roundValue((team.zones[key].attempts / team.attempts) * 100, 1) : 0,
      seasonRate: season.attempts > 0 ? roundValue((season.zones[key].attempts / season.attempts) * 100, 1) : 0,
      rateDelta: team.attempts > 0 && season.attempts > 0
        ? roundValue((team.zones[key].attempts / team.attempts) * 100 - (season.zones[key].attempts / season.attempts) * 100, 1)
        : 0,
      pctDelta: roundValue(team.zones[key].pct - season.zones[key].pct, 1),
    });

    return [
      makeRow('rim', 'Gyűrű'),
      makeRow('paint', 'Festék'),
      makeRow('mid', 'Középtáv'),
      makeRow('corner3', 'Sarok tripla'),
      makeRow('aboveBreak3', 'Egyéb tripla'),
    ];
  }, [postgameReport]);

  const selectedZoneDrilldown = useMemo(() => {
    if (!selectedPostgameZone) return null;
    return postgameZoneDrilldownRows.find(row => row.key === selectedPostgameZone) ?? null;
  }, [postgameZoneDrilldownRows, selectedPostgameZone]);

  const selectedFactorDrilldown = useMemo(() => {
    if (!postgameReport || !selectedPostgameFactor) return null;
    const factor = postgameReport.decisiveFactorMeta.find(item => item.label === selectedPostgameFactor);
    if (!factor) return null;

    // A kulcsmutatók a saját csapat értékei: védekezési (ellenfél-) faktorhoz
    // nem kapcsolhatók, referencia nélkül pedig a delta 0 lenne.
    const hasOwnReference = factor.axis === 'offense' && postgameReport.baseline?.comparable !== false;
    const relatedStats = !hasOwnReference ? [] : postgameReport.metrics.keyStats.filter(stat => {
      const l = factor.label.toLowerCase();
      if (l.includes('3p') || l.includes('periméter')) return stat.key.includes('three');
      if (l.includes('ft')) return stat.key.includes('ft');
      if (l.includes('oreb') || l.includes('második')) return stat.key.includes('oreb');
      if (l.includes('labdajár') || l.includes('assist')) return stat.key.includes('assist');
      if (l.includes('to') || l.includes('labdaelad')) return stat.key.includes('turnover');
      return stat.key.includes('efg') || stat.key.includes('pace');
    }).slice(0, 2);

    return {
      ...factor,
      relatedStats,
    };
  }, [postgameReport, selectedPostgameFactor]);

  const opponentLinkedBreakdown = useMemo(
    () => (postgameReport ? buildOpponentLinkedBreakdown(postgameReport) : []),
    [postgameReport]
  );

  // A megjelenített fókuszlista – az Export MD ugyanezt kapja.
  const nextGameAutoFocus = useMemo(
    () => (postgameReport ? buildPostgameAutoFocus(postgameReport, kosarstatPostgameContext) : [] as string[]),
    [kosarstatPostgameContext, postgameReport]
  );

  // A riportobjektumon kívüli, a nézetben megjelenő adatok az Export MD-hez.
  const postgameExportExtras = useMemo<PostgameExportExtras>(() => {
    if (!postgameReport) return { focus: nextGameAutoFocus };

    // A Kosarstat lineup nevei box score írásmódra – ugyanaz a párosítás, mint az ötös-blokkban.
    const lineupTeam = activeKosarstatTeamAnalysis;
    const boxNames = postgameReport.playerReport.players.map(player => player.name);
    const lineupNames = lineupTeam
      ? Array.from(new Set([
          ...lineupTeam.playerMinutes.map(item => item.player),
          ...lineupTeam.playerTimelines.map(item => item.player),
          ...lineupTeam.starters,
        ]))
      : [];
    const matched = resolvePlayerNames(lineupNames, boxNames).matched;
    // Ha egyetlen név sem párosítható, a lineup nem ehhez a csapathoz tartozik.
    const lineupUsable = lineupTeam !== null && matched.size > 0;
    const boxName = (name: string) => matched.get(name) ?? name;

    const officialPlusMinus: Record<string, number> = {};
    if (lineupUsable) {
      lineupTeam.playerMinutes.forEach(item => {
        const name = matched.get(item.player);
        if (name && item.plusMinus !== null) officialPlusMinus[name] = item.plusMinus;
      });
    }
    const starters = new Set(lineupUsable ? lineupTeam.starters : []);

    const gamesByTeam = resolvedTeamId ? teamGamePlayerRows.get(resolvedTeamId) : undefined;
    const gameTime = selectedGame?.date ? new Date(selectedGame.date).getTime() : undefined;
    const playerTrends = gamesByTeam
      ? postgameReport.playerReport.players
          .filter(player => player.minutes > 0)
          .map(player => ({
            player: player.name,
            games: buildPlayerTrendRows(gamesByTeam, player.playerId, {
              limit: PLAYER_TREND_MIN_GAMES,
              untilTime: gameTime,
              playedOnly: true,
            }),
          }))
      : [];

    return {
      focus: nextGameAutoFocus,
      game: selectedGame
        ? {
            date: selectedGame.date,
            homeAway: selectedGame.homeAway,
            round: selectedGame.round ?? null,
            kosarstatGameId: kosarstatLineupAnalysis?.gameId ?? selectedGame.kosarstatGameId ?? null,
          }
        : undefined,
      kosarstat: {
        quarterDiffRows: kosarstatPostgameContext.quarterDiffRows,
        ownMetrics: kosarstatPostgameContext.ownMetrics,
        oppMetrics: kosarstatPostgameContext.oppMetrics,
      },
      quarterBox: kosarstatQuarterBox
        ? { box: kosarstatQuarterBox, ownSide: selectedGame?.homeAway === 'away' ? 'away' : 'home' }
        : undefined,
      rotation: lineupUsable
        ? lineupTeam.playerTimelines.map(row => ({
            player: boxName(row.player),
            seconds: row.seconds,
            plusMinus: row.plusMinus,
            isStarter: starters.has(row.player),
            subInMinutes: row.subInMinutes,
            subOutMinutes: row.subOutMinutes,
            inferredInMinutes: row.inferredInMinutes,
            inferredOutMinutes: row.inferredOutMinutes,
            endsOnCourt: row.endsOnCourt,
          }))
        : undefined,
      rotationSource: lineupUsable ? lineupTeam.rotationSource : undefined,
      // Az ellenőrzés üzenetei is box score névírással.
      rotationIssues: lineupUsable
        ? lineupTeam.rotationIssues.map(issue =>
            Array.from(matched.entries()).reduce((text, [lineupName, name]) => text.split(lineupName).join(name), issue)
          )
        : undefined,
      officialPlusMinus,
      playerTrends,
    };
  }, [activeKosarstatTeamAnalysis, kosarstatLineupAnalysis, kosarstatPostgameContext, kosarstatQuarterBox, nextGameAutoFocus, postgameReport, resolvedTeamId, selectedGame, teamGamePlayerRows]);

  const displayedPostgameStrengths = useMemo(() => {
    if (!postgameReport) return [] as string[];
    if (showKosarstatOnlyPostgame) return kosarstatPostgameContext.strengths;
    return postgameReport.strengths;
  }, [kosarstatPostgameContext.strengths, postgameReport, showKosarstatOnlyPostgame]);

  const displayedPostgameProblems = useMemo(() => {
    if (!postgameReport) return [] as string[];
    if (showKosarstatOnlyPostgame) return kosarstatPostgameContext.problems;
    return postgameReport.problems;
  }, [kosarstatPostgameContext.problems, postgameReport, showKosarstatOnlyPostgame]);

  const displayedPostgameFocus = useMemo(() => {
    if (!postgameReport) return [] as string[];
    if (!showKosarstatOnlyPostgame) return nextGameAutoFocus;

    const focus = [...kosarstatPostgameContext.nextFocus];
    if (focus.length === 0 && kosarstatPostgameContext.problems.length > 0) {
      focus.push(`Kosarstat javítási pont: ${kosarstatPostgameContext.problems[0]}`);
    }
    return focus.slice(0, 3);
  }, [kosarstatPostgameContext.nextFocus, kosarstatPostgameContext.problems, nextGameAutoFocus, postgameReport, showKosarstatOnlyPostgame]);

  const playerUsageVsTsData = useMemo(() => {
    if (!postgameReport?.playerReport?.players) return [] as Array<{ name: string; usagePct: number; tsPct: number; valPer36: number }>;
    return postgameReport.playerReport.players.map(player => ({
      name: player.name,
      usagePct: roundValue(player.usageShare * 100, 1),
      tsPct: roundValue(player.tsPct, 1),
      valPer36: roundValue(player.valPer36, 1),
    }));
  }, [postgameReport]);

  // A csapat szezonbeli meccsszáma a trendkártya megjelenítéséhez.
  const teamTrendGameCount = useMemo(
    () => (resolvedTeamId ? teamGamePlayerRows.get(resolvedTeamId)?.size ?? 0 : 0),
    [resolvedTeamId, teamGamePlayerRows]
  );

  const playerTrendSeries = useMemo(() => {
    if (!resolvedTeamId || !selectedTrendPlayerId) return [] as PlayerTrendRow[];
    const gamesByTeam = teamGamePlayerRows.get(resolvedTeamId);
    if (!gamesByTeam) return [] as PlayerTrendRow[];
    return buildPlayerTrendRows(gamesByTeam, selectedTrendPlayerId, { limit: 8 });
  }, [resolvedTeamId, selectedTrendPlayerId, teamGamePlayerRows]);

  useEffect(() => {
    if (!postgameReport?.playerReport?.players?.length) {
      setSelectedTrendPlayerId('');
      return;
    }

    if (postgameReport.playerReport.players.some(player => player.playerId === selectedTrendPlayerId)) return;
    setSelectedTrendPlayerId(postgameReport.playerReport.players[0].playerId);
  }, [postgameReport, selectedTrendPlayerId]);

  return {
    selectedTrendPlayerId,
    setSelectedTrendPlayerId,
    playerUsageVsTsData,
    teamTrendGameCount,
    playerTrendSeries,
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
  };
}

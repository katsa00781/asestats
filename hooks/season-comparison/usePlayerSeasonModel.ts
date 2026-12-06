'use client';

import type {
  IncomingEurobasketCandidate,
  IncomingEurobasketPayload,
  IncomingField,
  IncomingPlayerInput,
} from '@/components/season-comparison/types';
import {
  DEFAULT_INCOMING_PLAYER,
  INCOMING_PLAYER_PLACEHOLDER,
  SKILL_LABELS_HU,
  isUnavailableIncomingPhoto,
} from '@/components/season-comparison/ui-helpers';
import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { useProjectionModel } from '@/hooks/season-comparison/useProjectionModel';
import type { useSeasonKosarstatContext } from '@/hooks/season-comparison/useSeasonKosarstatContext';
import { authFetch } from '@/lib/api-fetch';
import type { GamePerformance, PlayerStats, TeamGame } from '@/lib/dashboard-types';
import { buildPlayerAdvancedInsights } from '@/lib/player-advanced-insights';
import {
  analyzePlayerSeason,
  buildAdvancedPlayerBlocks,
  computeSimilarity,
  isEligibleSample,
  normalizePlayerStats,
  type AdvancedPlayerBlocks,
  type LeagueBenchmarks,
  type PlayerAnalysis,
  type RawPlayerSeasonStat,
} from '@/lib/player-analysis';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import { round } from '@/lib/season-comparison-helpers';
import { mapPosition, toRawStat, toRawStatFromGameRows } from '@/lib/season-raw-stats';
import type { ShotEventRow, ShotProfileSummary } from '@/lib/shot-profile';
import { buildShotProfileSummary, toShotPoints } from '@/lib/shot-profile';
import { useMemo, useState } from 'react';

const buildSimilarityReason = (base: PlayerAnalysis, other: PlayerAnalysis) => {
  const sharedRoles = base.roles.filter(role => other.roles.includes(role)).slice(0, 1);
  const sharedSkills = (Object.keys(base.skillScores) as Array<keyof PlayerAnalysis['skillScores']>)
    .filter(key => base.skillScores[key] >= 70 && other.skillScores[key] >= 70)
    .slice(0, 2)
    .map(key => SKILL_LABELS_HU[key] ?? key);

  const parts = [...sharedRoles, ...sharedSkills].filter(Boolean);
  if (parts.length === 0) return 'profil-azonosság';
  return parts.join(', ');
};

export type UsePlayerSeasonModelParams = {
  activeKosarstatTeamAnalysis: ReturnType<typeof usePostgameModel>['activeKosarstatTeamAnalysis'];
  activeSeasonPlayers: PlayerStats[];
  benchmarks: LeagueBenchmarks | null;
  games: TeamGame[];
  league: string;
  leagueSeasonShotSummary: ShotProfileSummary | null;
  opponentQualityByTeamKey: ReturnType<typeof useProjectionModel>['opponentQualityByTeamKey'];
  playerGameStats: GamePlayerStatRow[];
  playerSeasonShotRows: ShotEventRow[];
  resolvedSeasonId: string;
  resolvedTeamId: string;
  seasonKosarstatLineupTeam: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatLineupTeam'];
  seasonKosarstatParsedClutchGames: ReturnType<typeof useSeasonKosarstatContext>['seasonKosarstatParsedClutchGames'];
  seasonPlayers: PlayerStats[];
  selectedPlayerId: string;
};

/**
 * A Játékos nézet modellje (H34/F4d – a SeasonComparison-ből változatlanul áthelyezve): a játékoslista szűrése, a
 * kiválasztott játékos meccssorai, szezon-áttekintése, elemzése és haladó blokkjai, dobásprofilja és utolsó meccsei;
 * az érkező játékos (Eurobasket-import) state-jei, handlerei és elemzése; a hasonló játékosok, a haladó betekintések
 * és az AI-kontextus. Effekt nincs benne. A memók és a függőséglisták az eredetiek.
 */
export function usePlayerSeasonModel({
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
}: UsePlayerSeasonModelParams) {
  const [incomingPlayer, setIncomingPlayer] = useState<IncomingPlayerInput>(DEFAULT_INCOMING_PLAYER);
  const [focusedIncomingField, setFocusedIncomingField] = useState<IncomingField | null>(null);
  const [isImportingIncomingPlayer, setIsImportingIncomingPlayer] = useState(false);
  const [incomingImportError, setIncomingImportError] = useState<string | null>(null);
  const [incomingImportInfo, setIncomingImportInfo] = useState<string | null>(null);
  const [incomingImportSource, setIncomingImportSource] = useState<{ url: string; seasonYear: number } | null>(null);
  const [incomingImportCareer, setIncomingImportCareer] = useState<{
    currentTeam?: string;
    currentCountry?: string;
    currentCountryFlagUrl?: string;
    previousTeam?: string;
    previousCountry?: string;
    previousCountryFlagUrl?: string;
  } | null>(null);
  const [incomingCandidates, setIncomingCandidates] = useState<IncomingEurobasketCandidate[]>([]);
  const [incomingPhotoLoadFailed, setIncomingPhotoLoadFailed] = useState<Record<string, boolean>>({});

  const filteredPlayers = useMemo(() => {
    const base = resolvedTeamId !== 'all'
      ? activeSeasonPlayers.filter(player => String(player.teamId ?? '') === String(resolvedTeamId))
      : activeSeasonPlayers;

    const uniqueMap = new Map<string, PlayerStats>();
    base.forEach(player => {
      const nameKey = player.name?.trim().toLowerCase() ?? player.id;
      const teamKey = String(player.teamId ?? 'unknown-team');
      const numberKey = typeof player.number === 'number' ? player.number : 'unknown-number';
      const key = `${teamKey}::${nameKey}::${numberKey}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, player);
      }
    });

    return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'hu'));
  }, [resolvedTeamId, activeSeasonPlayers]);

  const selectedPlayer = useMemo(() => {
    if (!selectedPlayerId) return null;
    return activeSeasonPlayers.find(player => player.id === selectedPlayerId) || null;
  }, [activeSeasonPlayers, selectedPlayerId]);

  const selectedPlayerRows = useMemo(() => {
    if (!selectedPlayer) return [] as GamePlayerStatRow[];
    return playerGameStats
      .filter(row => row.player_id === selectedPlayer.id)
      .filter(row => {
        if (!resolvedSeasonId) return true;
        if (String(row.games?.season_id ?? '') === String(resolvedSeasonId)) return true;
        return String(selectedPlayer.seasonId ?? '') === String(resolvedSeasonId);
      })
      .sort((a, b) => {
        const aDate = a.games?.date ? new Date(a.games.date).getTime() : 0;
        const bDate = b.games?.date ? new Date(b.games.date).getTime() : 0;
        return bDate - aDate;
      });
  }, [playerGameStats, resolvedSeasonId, selectedPlayer]);

  // Az MD export „Utolsó meccsek” táblája: a szezonlista játékosobjektuma nem
  // hoz meccstörténetet, ezért a játékos meccssoraiból (legfrissebb elöl).
  const selectedPlayerRecentGames = useMemo<GamePerformance[]>(() => selectedPlayerRows.map(row => ({
    date: row.games?.date ?? '',
    opponent: String(row.games?.opponent ?? ''),
    points: row.points || 0,
    minutes: row.minutes || 0,
    shooting: {
      close: { made: row.close_made || 0, attempted: row.close_attempted || 0 },
      mid: { made: row.mid_made || 0, attempted: row.mid_attempted || 0 },
      three: { made: row.three_made || 0, attempted: row.three_attempted || 0 },
      freeThrow: { made: row.free_throw_made || 0, attempted: row.free_throw_attempted || 0 },
    },
    rebounds: {
      offensive: row.offensive_rebounds || 0,
      defensive: row.defensive_rebounds || 0,
      total: row.total_rebounds ?? (row.offensive_rebounds || 0) + (row.defensive_rebounds || 0),
    },
    assists: row.assists || 0,
    steals: row.steals || 0,
    turnovers: row.turnovers || 0,
    blocks: row.blocks || 0,
    valuation: row.valuation || 0,
  })), [selectedPlayerRows]);

  const playerSeasonShotPoints = useMemo(() => toShotPoints(playerSeasonShotRows), [playerSeasonShotRows]);

  const playerSeasonShotSummary = useMemo(() => {
    if (playerSeasonShotPoints.length === 0) return null;
    return buildShotProfileSummary(playerSeasonShotPoints);
  }, [playerSeasonShotPoints]);

  const playerShotZoneRows = useMemo(() => {
    if (!playerSeasonShotSummary) return [] as Array<{ label: string; attempts: number; pct: number }>;
    return [
      { label: 'Gyűrű', attempts: playerSeasonShotSummary.zoneStats.rim.attempts, pct: playerSeasonShotSummary.zoneStats.rim.pct },
      { label: 'Festék', attempts: playerSeasonShotSummary.zoneStats.paint.attempts, pct: playerSeasonShotSummary.zoneStats.paint.pct },
      { label: 'Középtáv', attempts: playerSeasonShotSummary.zoneStats.mid.attempts, pct: playerSeasonShotSummary.zoneStats.mid.pct },
      { label: 'Sarok tripla', attempts: playerSeasonShotSummary.zoneStats.corner3.attempts, pct: playerSeasonShotSummary.zoneStats.corner3.pct },
      { label: 'Egyéb tripla', attempts: playerSeasonShotSummary.zoneStats.aboveBreak3.attempts, pct: playerSeasonShotSummary.zoneStats.aboveBreak3.pct },
    ];
  }, [playerSeasonShotSummary]);

  const lastFiveGames = useMemo(() => {
    return selectedPlayerRows.slice(0, 5);
  }, [selectedPlayerRows]);

  const selectedPlayerRaw = useMemo<RawPlayerSeasonStat | null>(() => {
    if (!selectedPlayer || !resolvedSeasonId) return null;
    return selectedPlayerRows.length > 0
      ? toRawStatFromGameRows(selectedPlayer, selectedPlayerRows, league, resolvedSeasonId)
      : toRawStat(selectedPlayer, league, resolvedSeasonId);
  }, [league, resolvedSeasonId, selectedPlayer, selectedPlayerRows]);

  const selectedPlayerNormalized = useMemo(() => {
    if (!selectedPlayerRaw) return null;
    return normalizePlayerStats(selectedPlayerRaw);
  }, [selectedPlayerRaw]);

  const playerSeasonOverview = useMemo(() => {
    if (!selectedPlayerRaw || !selectedPlayerNormalized) return null;

    const games = selectedPlayerRaw.games || 0;
    const fga = selectedPlayerNormalized.fga;
    const fgm = selectedPlayerRaw.close.made + selectedPlayerRaw.mid.made + selectedPlayerRaw.three.made;
    const tsDen = 2 * (selectedPlayerNormalized.fga + 0.44 * selectedPlayerNormalized.fta);
    const tsPct = tsDen > 0 ? (selectedPlayerRaw.points / tsDen) * 100 : null;
    const fgPct = fga > 0 ? (fgm / fga) * 100 : null;
    const totalRebounds = selectedPlayerRaw.rebounds.total ?? (selectedPlayerRaw.rebounds.offensive + selectedPlayerRaw.rebounds.defensive);
    const foulsPer36 = selectedPlayerRaw.minutes > 0 ? (selectedPlayerRaw.fouls.committed / selectedPlayerRaw.minutes) * 36 : null;

    return {
      games,
      minutesPerGame: selectedPlayerNormalized.minutesPerGame,
      pointsPerGame: games > 0 ? selectedPlayerRaw.points / games : 0,
      reboundsPerGame: games > 0 ? totalRebounds / games : 0,
      assistsPerGame: games > 0 ? selectedPlayerRaw.assists / games : 0,
      blocksPerGame: games > 0 ? selectedPlayerRaw.blocks / games : 0,
      stealsPerGame: games > 0 ? selectedPlayerRaw.steals / games : 0,
      foulsPerGame: games > 0 ? selectedPlayerRaw.fouls.committed / games : 0,
      fgPct,
      twoPct: (() => {
        const twoAttempts = selectedPlayerRaw.close.attempted + selectedPlayerRaw.mid.attempted;
        const twoMade = selectedPlayerRaw.close.made + selectedPlayerRaw.mid.made;
        return twoAttempts > 0 ? (twoMade / twoAttempts) * 100 : null;
      })(),
      threePct: selectedPlayerRaw.three.attempted > 0 ? (selectedPlayerRaw.three.made / selectedPlayerRaw.three.attempted) * 100 : null,
      ftPct: selectedPlayerRaw.ft.attempted > 0 ? (selectedPlayerRaw.ft.made / selectedPlayerRaw.ft.attempted) * 100 : null,
      tsPct,
      valPer36: selectedPlayerNormalized.valPer36,
      usageProxyPer36: selectedPlayerNormalized.usageProxyPer36,
      astTo: selectedPlayerNormalized.astTo,
      foulsPer36,
      defRebPer36: selectedPlayerNormalized.defRebPer36,
      blkPer36: selectedPlayerNormalized.blkPer36,
      stlPer36: selectedPlayerNormalized.stlPer36,
    };
  }, [selectedPlayerNormalized, selectedPlayerRaw]);

  const analysis = useMemo<PlayerAnalysis | null>(() => {
    if (!benchmarks || !selectedPlayerRaw || !selectedPlayerNormalized) return null;
    const normalized = selectedPlayerNormalized;
    if (!isEligibleSample(normalized)) return null;
    return analyzePlayerSeason(selectedPlayerRaw, benchmarks);
  }, [benchmarks, selectedPlayerNormalized, selectedPlayerRaw]);

  const advancedBlocks = useMemo<AdvancedPlayerBlocks | null>(() => {
    if (!benchmarks || !selectedPlayerRaw || !selectedPlayerNormalized) return null;
    if (!isEligibleSample(selectedPlayerNormalized)) return null;
    return buildAdvancedPlayerBlocks(selectedPlayerRaw, benchmarks);
  }, [benchmarks, selectedPlayerNormalized, selectedPlayerRaw]);

  const displayIncomingValue = (field: IncomingField, value: number) => {
    if (focusedIncomingField !== field && (!Number.isFinite(value) || value === 0)) return '';
    if (!Number.isFinite(value)) return '';
    if (field === 'games') return Math.round(value);
    return round(value, 1).toFixed(1);
  };

  const handleIncomingNumberChange = (field: keyof IncomingPlayerInput, value: string) => {
    const numeric = Number(value);
    const normalized = Number.isFinite(numeric)
      ? field === 'games'
        ? Math.max(0, Math.round(numeric))
        : Math.max(0, round(numeric, 1))
      : 0;

    setIncomingPlayer(prev => ({
      ...prev,
      [field]: normalized,
    }));
  };

  const applyImportedIncomingPlayer = (imported: IncomingEurobasketPayload) => {
    setIncomingPlayer(prev => ({
      ...prev,
      name: imported.name || prev.name,
      position: imported.position ? mapPosition(imported.position) : prev.position,
      games: Math.max(0, Math.round(imported.games || 0)),
      minutesPerGame: imported.minutesPerGame || 0,
      pointsPerGame: imported.pointsPerGame || 0,
      assistsPerGame: imported.assistsPerGame || 0,
      orebPerGame: imported.orebPerGame || 0,
      drebPerGame: imported.drebPerGame || 0,
      valuationPerGame: imported.valuationPerGame || 0,
      twoPct: imported.twoPct || 0,
      twoAttemptedPerGame: imported.twoAttemptedPerGame || 0,
      threePct: imported.threePct || 0,
      threeAttemptedPerGame: imported.threeAttemptedPerGame || 0,
      ftPct: imported.ftPct || 0,
      ftAttemptedPerGame: imported.ftAttemptedPerGame || 0,
      turnoversPerGame: imported.turnoversPerGame || 0,
      stealsPerGame: imported.stealsPerGame || 0,
      blocksPerGame: imported.blocksPerGame || 0,
      foulsCommittedPerGame: imported.foulsCommittedPerGame || 0,
      foulsReceivedPerGame: imported.foulsReceivedPerGame || 0,
    }));

    setIncomingImportSource({ url: imported.sourceUrl, seasonYear: imported.seasonYearUsed });
    setIncomingImportCareer({
      currentTeam: imported.currentTeam,
      currentCountry: imported.currentCountry,
      currentCountryFlagUrl: imported.currentCountryFlagUrl,
      previousTeam: imported.previousTeam,
      previousCountry: imported.previousCountry,
      previousCountryFlagUrl: imported.previousCountryFlagUrl,
    });

    const fallbackNote = imported.usedFallbackSeason
      ? `Nem volt elérhető ${new Date().getFullYear() - 1}-es minta, ezért a profil legfrissebb publikus meccslogját használtam (${imported.gamesSampled} meccs).`
      : `${imported.seasonYearUsed}-es publikus meccslog alapján importálva (${imported.gamesSampled} meccs).`;

    setIncomingImportInfo(fallbackNote);
    setIncomingCandidates([]);
    setIncomingPhotoLoadFailed({});
  };

  const getCandidatePhotoSrc = (candidate: IncomingEurobasketCandidate) => {
    if (incomingPhotoLoadFailed[candidate.profileUrl]) return INCOMING_PLAYER_PLACEHOLDER;
    if (isUnavailableIncomingPhoto(candidate.photoUrl)) return INCOMING_PLAYER_PLACEHOLDER;
    return candidate.photoUrl as string;
  };

  const importIncomingPlayerFromEurobasket = async (forcedProfileUrl?: string) => {
    const name = incomingPlayer.name.trim();
    if (!name) {
      setIncomingImportError('Adj meg egy játékosnevet az Eurobasket importhoz.');
      setIncomingImportInfo(null);
      setIncomingImportCareer(null);
      return;
    }

    setIsImportingIncomingPlayer(true);
    setIncomingImportError(null);
    setIncomingImportInfo(null);
    setIncomingImportCareer(null);

    try {
      let selectedProfileUrl = forcedProfileUrl;

      if (!selectedProfileUrl) {
        const searchResponse = await authFetch('/api/eurobasket-player-import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'search', playerName: name, maxCandidates: 12 }),
        });

        const searchPayload = await searchResponse.json().catch(() => null) as
          | { ok: true; candidates: IncomingEurobasketCandidate[]; multiple: boolean }
          | { ok: false; error?: string }
          | null;

        if (!searchResponse.ok || !searchPayload || !('ok' in searchPayload) || !searchPayload.ok) {
          throw new Error((searchPayload && 'error' in searchPayload && searchPayload.error) || 'Nem sikerült játékost keresni Eurobasketen.');
        }

        if (!searchPayload.candidates || searchPayload.candidates.length === 0) {
          throw new Error('Nem találtam játékost erre a névre Eurobasketen.');
        }

        if (searchPayload.candidates.length > 1) {
          setIncomingCandidates(searchPayload.candidates);
          setIncomingPhotoLoadFailed({});
          setIncomingImportInfo('Több azonos nevű játékos található. Válaszd ki a megfelelőt a fotó alapján.');
          return;
        }

        selectedProfileUrl = searchPayload.candidates[0].profileUrl;
      }

      const response = await authFetch('/api/eurobasket-player-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'import', playerName: name, profileUrl: selectedProfileUrl }),
      });

      const payload = await response.json().catch(() => null) as
        | { ok: true; player: IncomingEurobasketPayload }
        | { ok: false; error?: string; code?: string; candidates?: IncomingEurobasketCandidate[] }
        | null;

      if (!response.ok || !payload || !('ok' in payload) || !payload.ok) {
        if (payload && 'code' in payload && payload.code === 'MULTIPLE_MATCHES' && Array.isArray(payload.candidates)) {
          setIncomingCandidates(payload.candidates);
          setIncomingPhotoLoadFailed({});
          setIncomingImportInfo('Több azonos nevű játékos található. Válaszd ki a megfelelőt a fotó alapján.');
          return;
        }
        throw new Error((payload && 'error' in payload && payload.error) || 'Nem sikerült importálni a játékos statisztikát.');
      }

      applyImportedIncomingPlayer(payload.player);
    } catch (error) {
      setIncomingImportError(error instanceof Error ? error.message : 'Ismeretlen hiba történt az import során.');
      setIncomingImportSource(null);
      setIncomingImportCareer(null);
    } finally {
      setIsImportingIncomingPlayer(false);
    }
  };

  const incomingRaw = useMemo<RawPlayerSeasonStat | null>(() => {
    if (!resolvedSeasonId) return null;
    const gamesCount = incomingPlayer.games || 0;
    const twoAttempts = (incomingPlayer.twoAttemptedPerGame || 0) * gamesCount;
    const threeAttempts = (incomingPlayer.threeAttemptedPerGame || 0) * gamesCount;
    const ftAttempts = (incomingPlayer.ftAttemptedPerGame || 0) * gamesCount;
    const twoMade = twoAttempts * (incomingPlayer.twoPct || 0) / 100;
    const threeMade = threeAttempts * (incomingPlayer.threePct || 0) / 100;
    const ftMade = ftAttempts * (incomingPlayer.ftPct || 0) / 100;
    const oreb = (incomingPlayer.orebPerGame || 0) * gamesCount;
    const dreb = (incomingPlayer.drebPerGame || 0) * gamesCount;

    return {
      playerId: 'incoming',
      name: incomingPlayer.name || 'Érkező játékos',
      league,
      season: resolvedSeasonId,
      position: incomingPlayer.position,
      positionLabel: incomingPlayer.position,
      positionBuckets: [incomingPlayer.position],
      games: gamesCount,
      minutes: (incomingPlayer.minutesPerGame || 0) * gamesCount,
      points: (incomingPlayer.pointsPerGame || 0) * gamesCount,
      close: { made: 0, attempted: 0 },
      mid: { made: twoMade, attempted: twoAttempts },
      three: { made: threeMade, attempted: threeAttempts },
      ft: { made: ftMade, attempted: ftAttempts },
      rebounds: { offensive: oreb, defensive: dreb, total: oreb + dreb },
      assists: (incomingPlayer.assistsPerGame || 0) * gamesCount,
      steals: (incomingPlayer.stealsPerGame || 0) * gamesCount,
      blocks: (incomingPlayer.blocksPerGame || 0) * gamesCount,
      turnovers: (incomingPlayer.turnoversPerGame || 0) * gamesCount,
      fouls: {
        committed: (incomingPlayer.foulsCommittedPerGame || 0) * gamesCount,
        received: (incomingPlayer.foulsReceivedPerGame || 0) * gamesCount,
      },
      valuation: (incomingPlayer.valuationPerGame || 0) * gamesCount,
    };
  }, [incomingPlayer, league, resolvedSeasonId]);

  const incomingEligibility = useMemo(() => {
    if (!incomingRaw) return false;
    return isEligibleSample(normalizePlayerStats(incomingRaw));
  }, [incomingRaw]);

  const incomingAnalysis = useMemo<PlayerAnalysis | null>(() => {
    if (!benchmarks || !incomingRaw || !incomingEligibility) return null;
    return analyzePlayerSeason(incomingRaw, benchmarks);
  }, [benchmarks, incomingEligibility, incomingRaw]);

  const similarityList = useMemo(() => {
    if (!analysis || !benchmarks || !resolvedSeasonId || !selectedPlayer) return [];

    const poolRaw = seasonPlayers
      .map(player => toRawStat(player, league, resolvedSeasonId))
      .map(raw => ({ raw, normalized: normalizePlayerStats(raw) }))
      .filter(item => isEligibleSample(item.normalized))
      .filter(item => item.raw.playerId !== selectedPlayer.id)
      .filter(item => item.raw.position === analysis.position);

    const poolAnalyses = poolRaw.map(item => ({
      raw: item.raw,
      analysis: analyzePlayerSeason(item.raw, benchmarks),
    }));

    return poolAnalyses
      .map(item => ({
        playerId: item.raw.playerId,
        name: item.raw.name,
        season: item.raw.season,
        similarity: computeSimilarity(analysis, item.analysis),
        reason: buildSimilarityReason(analysis, item.analysis),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);
  }, [analysis, benchmarks, league, seasonPlayers, selectedPlayer, resolvedSeasonId]);

  const lastFiveChartData = useMemo(() => {
    return lastFiveGames
      .slice(0, 5)
      .map(game => ({
        label: game.games?.date
          ? new Date(game.games.date).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })
          : 'N/A',
        val: game.valuation,
        minutes: game.minutes,
      }))
      .reverse();
  }, [lastFiveGames]);

  // A `seasonKosarstatLineupTeam` a refaktor előtt sem volt a függőséglistán (meglévő
  // exhaustive-deps jelzés); a H34 a viselkedést 1:1 megtartja, a javítás külön döntés.
  const playerAdvancedInsights = useMemo(() => buildPlayerAdvancedInsights({
    selectedPlayer,
    analysis,
    selectedPlayerRows,
    games,
    playerGameStats,
    opponentQualityByTeamKey,
    playerSeasonShotSummary,
    leagueSeasonShotSummary,
    seasonKosarstatParsedClutchGames,
    seasonKosarstatLineupTeam,
    activeKosarstatTeamAnalysis,
    activeSeasonPlayers,
  }), [
    activeKosarstatTeamAnalysis,
    activeSeasonPlayers,
    analysis,
    games,
    leagueSeasonShotSummary,
    opponentQualityByTeamKey,
    playerGameStats,
    playerSeasonShotSummary,
    seasonKosarstatParsedClutchGames,
    selectedPlayer,
    selectedPlayerRows,
  ]);

  const eligibleCount = useMemo(() => {
    if (!resolvedSeasonId) return 0;
    return seasonPlayers
      .map(player => normalizePlayerStats(toRawStat(player, league, resolvedSeasonId)))
      .filter(isEligibleSample).length;
  }, [league, seasonPlayers, resolvedSeasonId]);

  const playerAdvancedLlmContext = useMemo(() => {
    if (!playerAdvancedInsights) return null;

    return {
      shotQualityVsMaking: {
        confidence: playerAdvancedInsights.shotQualityVsMaking.confidence ?? 'alacsony',
        expectedEfg: playerAdvancedInsights.shotQualityVsMaking.expectedEfg,
        actualEfg: playerAdvancedInsights.shotQualityVsMaking.actualEfg,
        valueAdd: playerAdvancedInsights.shotQualityVsMaking.valueAdd,
        interpretation: playerAdvancedInsights.shotQualityVsMaking.interpretation ?? null,
        note: playerAdvancedInsights.shotQualityVsMaking.note ?? null,
      },
      clutchIdentity: {
        confidence: playerAdvancedInsights.clutchIdentity.confidence ?? 'alacsony',
        games: playerAdvancedInsights.clutchIdentity.games,
        usagePct: playerAdvancedInsights.clutchIdentity.usagePct,
        tsPct: playerAdvancedInsights.clutchIdentity.tsPct,
        tovPct: playerAdvancedInsights.clutchIdentity.tovPct,
        astTo: playerAdvancedInsights.clutchIdentity.astTo,
        ppp: playerAdvancedInsights.clutchIdentity.ppp,
        sampleWarning: playerAdvancedInsights.clutchIdentity.sampleWarning ?? null,
        roleNote: playerAdvancedInsights.clutchIdentity.roleNote ?? null,
      },
      plusMinusContext: {
        confidence: playerAdvancedInsights.plusMinusContext.confidence ?? 'alacsony',
        onNet40: playerAdvancedInsights.plusMinusContext.onNet40,
        offNet40: playerAdvancedInsights.plusMinusContext.offNet40,
        delta: playerAdvancedInsights.plusMinusContext.delta,
        lineupMinutes: playerAdvancedInsights.plusMinusContext.lineupMinutes,
        topPair: playerAdvancedInsights.plusMinusContext.topPair ?? null,
      },
      roleEfficiency: {
        confidence: playerAdvancedInsights.roleEfficiency.confidence,
        ballHandlerSample: playerAdvancedInsights.roleEfficiency.ballHandlerSample,
        offBallSample: playerAdvancedInsights.roleEfficiency.offBallSample,
        ballHandlerTs: playerAdvancedInsights.roleEfficiency.ballHandlerTs,
        offBallTs: playerAdvancedInsights.roleEfficiency.offBallTs,
        highThreeTs: playerAdvancedInsights.roleEfficiency.highThreeTs,
        rimPressureTs: playerAdvancedInsights.roleEfficiency.rimPressureTs,
      },
      decisionQuality: {
        confidence: playerAdvancedInsights.decisionQuality.confidence,
        score: playerAdvancedInsights.decisionQuality.score,
        tier: playerAdvancedInsights.decisionQuality.tier,
        astTo: playerAdvancedInsights.decisionQuality.astTo,
        tovPct: playerAdvancedInsights.decisionQuality.tovPct,
      },
      stability: {
        confidence: playerAdvancedInsights.stability.confidence,
        volatility: playerAdvancedInsights.stability.volatility,
        tsStd: playerAdvancedInsights.stability.tsStd,
        pppStd: playerAdvancedInsights.stability.pppStd,
        trend: playerAdvancedInsights.stability.trend,
      },
      matchupSensitivity: {
        confidence: playerAdvancedInsights.matchupSensitivity.confidence ?? 'alacsony',
        sampleSize: playerAdvancedInsights.matchupSensitivity.sampleSize ?? 0,
        strongTs: playerAdvancedInsights.matchupSensitivity.strongTs,
        weakTs: playerAdvancedInsights.matchupSensitivity.weakTs,
        tsDelta: playerAdvancedInsights.matchupSensitivity.tsDelta,
        interpretation: playerAdvancedInsights.matchupSensitivity.interpretation ?? null,
        strongOpponents: playerAdvancedInsights.matchupSensitivity.strongOpponents ?? [],
        weakOpponents: playerAdvancedInsights.matchupSensitivity.weakOpponents ?? [],
      },
      fatigueLoad: {
        confidence: playerAdvancedInsights.fatigueLoad.confidence,
        sampleSize: playerAdvancedInsights.fatigueLoad.sampleSize,
        highLoadGames: playerAdvancedInsights.fatigueLoad.highLoadGames,
        b2bGames: playerAdvancedInsights.fatigueLoad.b2bGames,
        highLoadTs: playerAdvancedInsights.fatigueLoad.highLoadTs,
        normalLoadTs: playerAdvancedInsights.fatigueLoad.normalLoadTs,
        tsDrop: playerAdvancedInsights.fatigueLoad.tsDrop,
        note: playerAdvancedInsights.fatigueLoad.note ?? null,
      },
      seasonSummary: playerSeasonOverview,
      blockVerdicts: playerAdvancedInsights.blockVerdicts,
      coachingFocus: playerAdvancedInsights.coachingFocus,
    };
  }, [playerAdvancedInsights, playerSeasonOverview]);

  return {
    incomingPlayer,
    setIncomingPlayer,
    setFocusedIncomingField,
    isImportingIncomingPlayer,
    incomingImportError,
    incomingImportInfo,
    incomingImportSource,
    incomingImportCareer,
    incomingCandidates,
    setIncomingPhotoLoadFailed,
    filteredPlayers,
    selectedPlayer,
    selectedPlayerRecentGames,
    playerSeasonShotSummary,
    playerShotZoneRows,
    lastFiveGames,
    playerSeasonOverview,
    analysis,
    advancedBlocks,
    displayIncomingValue,
    handleIncomingNumberChange,
    getCandidatePhotoSrc,
    importIncomingPlayerFromEurobasket,
    incomingRaw,
    incomingEligibility,
    incomingAnalysis,
    similarityList,
    lastFiveChartData,
    playerAdvancedInsights,
    eligibleCount,
    playerAdvancedLlmContext,
  };
}

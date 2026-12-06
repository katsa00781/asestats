'use client';

import type { GameTextReportRow, TeamTextReportRow } from '@/components/season-comparison/types';
import type { usePlayerSeasonModel } from '@/hooks/season-comparison/usePlayerSeasonModel';
import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type {
  useGameTextReports,
  usePlayerTextReports,
  useTeamTextReports,
} from '@/hooks/season-comparison/useTextReportLoaders';
import { authFetch } from '@/lib/api-fetch';
import type { TeamGame } from '@/lib/dashboard-types';
import type { ShotProfileSummary } from '@/lib/shot-profile';
import type { TeamAnalysis } from '@/lib/team-analysis';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

export type UseTextReportsParams = {
  analysis: ReturnType<typeof usePlayerSeasonModel>['analysis'];
  canLookupPregameByTeams: boolean;
  controlledScenarioGuidance: ReturnType<typeof usePregameModel>['controlledScenarioGuidance'];
  effectiveTeamAnalysis: TeamAnalysis | null;
  games: TeamGame[];
  lastFiveGames: ReturnType<typeof usePlayerSeasonModel>['lastFiveGames'];
  playerAdvancedLlmContext: ReturnType<typeof usePlayerSeasonModel>['playerAdvancedLlmContext'];
  playerNarratives: ReturnType<typeof usePlayerTextReports>['playerNarratives'];
  playerSeasonOverview: ReturnType<typeof usePlayerSeasonModel>['playerSeasonOverview'];
  playerSeasonShotSummary: ReturnType<typeof usePlayerSeasonModel>['playerSeasonShotSummary'];
  playerShotZoneRows: ReturnType<typeof usePlayerSeasonModel>['playerShotZoneRows'];
  postgameReport: ReturnType<typeof usePostgameModel>['postgameReport'];
  pregameHeadToHeadInsight: ReturnType<typeof usePregameModel>['pregameHeadToHeadInsight'];
  pregameHeadToHeadSummary: ReturnType<typeof usePregameModel>['pregameHeadToHeadSummary'];
  pregameKeyMatchups: ReturnType<typeof usePregameModel>['pregameKeyMatchups'];
  pregameOpponentTeam: ReturnType<typeof usePregameModel>['pregameOpponentTeam'];
  pregameOptimalLineup: ReturnType<typeof usePregameModel>['pregameOptimalLineup'];
  pregameOwnTeam: ReturnType<typeof usePregameModel>['pregameOwnTeam'];
  pregamePerimeterWeight: ReturnType<typeof usePregameModel>['pregamePerimeterWeight'];
  pregamePressureWeight: ReturnType<typeof usePregameModel>['pregamePressureWeight'];
  pregameReport: ReturnType<typeof usePregameModel>['pregameReport'];
  pregameSummaryTargets: ReturnType<typeof usePregameModel>['pregameSummaryTargets'];
  pregameVulnerabilityPlaybook: ReturnType<typeof usePregameModel>['pregameVulnerabilityPlaybook'];
  resolvedSeasonId: string;
  resolvedTeamId: string;
  selectedGame: TeamGame | null;
  selectedGameId: string;
  selectedOpponentTeamId: string;
  selectedPlayer: ReturnType<typeof usePlayerSeasonModel>['selectedPlayer'];
  setPlayerNarratives: ReturnType<typeof usePlayerTextReports>['setPlayerNarratives'];
  setPregameSaveStatus: ReturnType<typeof useGameTextReports>['setPregameSaveStatus'];
  setPregameText: ReturnType<typeof useGameTextReports>['setPregameText'];
  setPregameTextError: ReturnType<typeof useGameTextReports>['setPregameTextError'];
  setPregameTextMeta: ReturnType<typeof useGameTextReports>['setPregameTextMeta'];
  setSavedManualPlayer: ReturnType<typeof usePlayerTextReports>['setSavedManualPlayer'];
  setSavedManualPostgame: ReturnType<typeof useGameTextReports>['setSavedManualPostgame'];
  setSavedManualPregame: ReturnType<typeof useGameTextReports>['setSavedManualPregame'];
  setSavedManualTeam: ReturnType<typeof useTeamTextReports>['setSavedManualTeam'];
  setTeamNarrative: ReturnType<typeof useTeamTextReports>['setTeamNarrative'];
  setTextReport: ReturnType<typeof useGameTextReports>['setTextReport'];
  setTextReportError: ReturnType<typeof useGameTextReports>['setTextReportError'];
  setTextReportMeta: ReturnType<typeof useGameTextReports>['setTextReportMeta'];
  teamNarrativeStyle: 'fan' | 'coach' | 'scouting';
  teamSeasonShotSummary: ShotProfileSummary | null;
  teamSeasonShotZoneRows: Array<{ label: string; rate: number; pct: number; attempts: number }>;
  teamTacticalWeaknesses: string[];
};

/**
 * A szöveges riportok generálása és mentése (H34/F4e – a SeasonComparison-ből változatlanul áthelyezve): a
 * generálás / mentés állapotai, a 4 kézi riport (játékos, csapat, pre-game, post-game) szövege és mentése, a
 * riport-időbélyeg és ELAVULT-jelzés segédei, a generálhatósági jelzők, a 2 reset-effekt (meccs- / ellenfélváltás)
 * és a generáló handlerek (pre-game, összevont meccs, csapat-narratíva, játékos szezon- és meccs-narratíva). A
 * betöltő hookok (`useTextReportLoaders`) a szülőben maradtak; a handlerek az általuk visszaadott settereket kapják.
 */
export function useTextReports({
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
}: UseTextReportsParams) {
  const [isGeneratingPregameText, setIsGeneratingPregameText] = useState(false);
  const [isGeneratingTextReport, setIsGeneratingTextReport] = useState(false);
  const [textReportStyle, setTextReportStyle] = useState<'fan' | 'balanced' | 'coach'>('balanced');
  const [expandedPlayerImpactId, setExpandedPlayerImpactId] = useState<string | null>(null);
  const [isGeneratingAllPlayerNarratives, setIsGeneratingAllPlayerNarratives] = useState(false);
  const [isGeneratingTeamNarrative, setIsGeneratingTeamNarrative] = useState(false);
  const [isGeneratingPlayerSeasonText, setIsGeneratingPlayerSeasonText] = useState(false);
  const [isSavingPlayerSeasonText, setIsSavingPlayerSeasonText] = useState(false);
  const [playerSeasonSaveStatus, setPlayerSeasonSaveStatus] = useState<
    { type: 'success' | 'error'; message: string } | null
  >(null);
  const [manualPlayerText, setManualPlayerText] = useState('');
  const [savingManualPlayer, setSavingManualPlayer] = useState(false);
  const [manualTeamText, setManualTeamText] = useState('');
  const [savingManualTeam, setSavingManualTeam] = useState(false);
  const [manualPregameText, setManualPregameText] = useState('');
  const [savingManualPregame, setSavingManualPregame] = useState(false);
  const [manualPostgameText, setManualPostgameText] = useState('');
  const [savingManualPostgame, setSavingManualPostgame] = useState(false);
  const handleSaveManualPlayer = async () => {
    if (!selectedPlayer || !resolvedSeasonId || !manualPlayerText.trim()) return;
    setSavingManualPlayer(true);
    try {
      const resp = await authFetch('/api/save-manual-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTarget: 'player_season',
          playerId: selectedPlayer.id,
          playerName: selectedPlayer.name,
          seasonId: resolvedSeasonId,
          teamId: resolvedTeamId !== 'all' ? resolvedTeamId : null,
          narrative: manualPlayerText.trim(),
        }),
      });
      const json = (await resp.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? 'Mentési hiba');
      toast.success('Elemzés elmentve');
      setSavedManualPlayer({ text: manualPlayerText.trim(), savedAt: new Date().toISOString() });
      setManualPlayerText('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mentési hiba');
    } finally {
      setSavingManualPlayer(false);
    }
  };
  const handleSaveManualTeam = async () => {
    if (!resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all' || !manualTeamText.trim()) return;
    setSavingManualTeam(true);
    try {
      const resp = await authFetch('/api/save-manual-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTarget: 'team_season',
          seasonId: resolvedSeasonId,
          teamId: resolvedTeamId,
          narrative: manualTeamText.trim(),
        }),
      });
      const json = (await resp.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? 'Mentési hiba');
      toast.success('Elemzés elmentve');
      setSavedManualTeam({ text: manualTeamText.trim(), savedAt: new Date().toISOString() });
      setManualTeamText('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mentési hiba');
    } finally {
      setSavingManualTeam(false);
    }
  };
  const handleSaveManualPregame = async () => {
    if (!selectedGameId || !manualPregameText.trim()) return;
    setSavingManualPregame(true);
    try {
      const resp = await authFetch('/api/save-manual-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTarget: 'game',
          reportType: 'pregame_manual',
          gameId: selectedGameId,
          narrative: manualPregameText.trim(),
        }),
      });
      const json = (await resp.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? 'Mentési hiba');
      toast.success('Pregame elemzés elmentve');
      setSavedManualPregame({ text: manualPregameText.trim(), savedAt: new Date().toISOString() });
      setManualPregameText('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mentési hiba');
    } finally {
      setSavingManualPregame(false);
    }
  };
  const handleSaveManualPostgame = async () => {
    if (!selectedGameId || !manualPostgameText.trim()) return;
    setSavingManualPostgame(true);
    try {
      const resp = await authFetch('/api/save-manual-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTarget: 'game',
          gameId: selectedGameId,
          narrative: manualPostgameText.trim(),
        }),
      });
      const json = (await resp.json()) as { ok: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? 'Mentési hiba');
      toast.success('Postgame elemzés elmentve');
      setSavedManualPostgame({ text: manualPostgameText.trim(), savedAt: new Date().toISOString() });
      setManualPostgameText('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mentési hiba');
    } finally {
      setSavingManualPostgame(false);
    }
  };
  const formatGeneratedAt = (value?: string | null) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('hu-HU', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  // A szezon legutóbbi meccsének dátuma – ha ennél régebbi egy riport generálási
  // időpontja, a riport már nem tükrözi a legfrissebb adatokat (ELAVULT jelzés).
  const latestGameDate = useMemo(() => {
    if (games.length === 0) return null;
    return games.reduce<string | null>((latest, game) => {
      if (!game.date) return latest;
      if (!latest || new Date(game.date) > new Date(latest)) return game.date;
      return latest;
    }, null);
  }, [games]);

  const isReportStale = (generatedAt?: string | null) => {
    if (!generatedAt || !latestGameDate) return false;
    const generated = new Date(generatedAt).getTime();
    const latest = new Date(latestGameDate).getTime();
    if (Number.isNaN(generated) || Number.isNaN(latest)) return false;
    return latest > generated;
  };

  const canGenerateTextReport = Boolean(selectedGame && pregameReport && postgameReport);

  const canGeneratePregameText = Boolean(pregameReport);
  const hasPregameLookupTarget = Boolean(selectedGameId || canLookupPregameByTeams);

  useEffect(() => {
    setPregameSaveStatus(null);
  }, [selectedGameId, selectedOpponentTeamId, setPregameSaveStatus]);

  useEffect(() => {
    setExpandedPlayerImpactId(null);
    setPlayerNarratives({});
    setPlayerSeasonSaveStatus(null);
  }, [selectedGameId, setPlayerNarratives]);

  const handleGeneratePregameText = async () => {
    if (!pregameReport) return;

    const opponentLabel = pregameOpponentTeam?.teamName ?? pregameReport.opponentTeamName ?? 'ellenfél';
    const confirmed = window.confirm(
      `Biztosan lefuttatod a ${opponentLabel} elleni pre-game GPT értékelést? A meglévő szöveg felülíródhat.`
    );
    if (!confirmed) {
      return;
    }
    setIsGeneratingPregameText(true);
    setPregameTextError(null);
    setPregameSaveStatus(null);
    try {
      const ownTeamIdPayload =
        resolvedTeamId && resolvedTeamId !== 'all'
          ? resolvedTeamId
          : pregameReport.ownTeamId ?? null;
      const ownTeamNamePayload =
        pregameOwnTeam?.teamName ?? pregameReport.ownTeamName ?? 'Saját csapat';
      const opponentTeamIdPayload = selectedOpponentTeamId || pregameReport.opponentTeamId;
      const opponentTeamNamePayload =
        pregameOpponentTeam?.teamName ?? pregameReport.opponentTeamName;

      const response = await authFetch('/api/generate-pregame-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: selectedGame?.id ?? selectedGameId ?? null,
          pregameReport,
          headToHeadSummary: pregameHeadToHeadSummary,
          keyMatchups: pregameKeyMatchups,
          focusPriority: {
            pressure: pregamePressureWeight,
            perimeter: pregamePerimeterWeight,
            paint: Math.max(0, 100 - pregamePressureWeight - pregamePerimeterWeight),
          },
          extraContext: {
            lineupContext: pregameOptimalLineup ? {
              recommendedLineup: pregameOptimalLineup.best.roleAssignments,
              primaryHandler: pregameOptimalLineup.best.roleAssignments.find(item => item.role === 'PG')?.name ?? null,
              secondaryHandler: pregameOptimalLineup.best.roleAssignments.find(item => item.role === 'SG')?.name ?? null,
            } : null,
            vulnerabilityPlaybook: pregameVulnerabilityPlaybook,
            headToHeadInsight: pregameHeadToHeadInsight,
            scenarioGuidance: controlledScenarioGuidance,
            summaryTargets: pregameSummaryTargets,
          },
          ownTeamId: ownTeamIdPayload,
          ownTeamName: ownTeamNamePayload,
          opponentTeamId: opponentTeamIdPayload,
          opponentTeamName: opponentTeamNamePayload,
          generatedBy: 'season-comparison-ui',
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        narrative?: string;
        report?: GameTextReportRow | null;
        saveStatus?: { saved?: boolean; message?: string } | null;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? 'A pre-game szöveges elemzés nem sikerült.');
      }

      setPregameText(payload.narrative ?? '');
      if (payload.report) {
        setPregameTextMeta({
          generatedAt: payload.report.generated_at,
          generatedBy: payload.report.generated_by,
        });
      } else {
        setPregameTextMeta({});
      }

      if (payload.saveStatus?.message) {
        setPregameSaveStatus({
          type: payload.saveStatus.saved ? 'success' : 'warning',
          message: payload.saveStatus.message,
        });
      } else {
        setPregameSaveStatus(
          payload.report
            ? { type: 'success', message: 'Pre-game jelentés elmentve.' }
            : {
                type: 'warning',
                message: 'Nem történt mentés, mert nem volt kiválasztott meccs (gameId).',
              }
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt a generálás során.';
      setPregameTextError(message);
      setPregameSaveStatus({ type: 'error', message: `Mentés meghiúsult: ${message}` });
    } finally {
      setIsGeneratingPregameText(false);
    }
  };

  const handleGenerateTextReport = async () => {
    if (!selectedGame || !pregameReport || !postgameReport) return;
    setIsGeneratingTextReport(true);
    setTextReportError(null);
    try {
      const response = await authFetch('/api/generate-game-text-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: selectedGame.id,
          opponentName: selectedGame.opponent,
          reportType: 'combined',
          stylePreset: textReportStyle,
          pregameReport,
          postgameReport,
          generatedBy: `season-comparison-ui:${textReportStyle}`,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        narrative?: string;
        report?: GameTextReportRow;
        error?: string;
        unverifiedNumbers?: string[];
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? 'A szöveges elemzés generálása nem sikerült.');
      }

      const narrative = payload.narrative ?? payload.report?.narrative ?? '';
      setTextReport(narrative);
      // A szerver jelzi, ha a szöveg olyan számot tartalmaz, ami nincs a bemeneti adatokban.
      if (Array.isArray(payload.unverifiedNumbers) && payload.unverifiedNumbers.length > 0) {
        toast.warning(`Ellenőrizd az AI szöveget: ${payload.unverifiedNumbers.length} szám nem található a bemeneti adatokban (${payload.unverifiedNumbers.join(', ')}).`, { duration: 15000 });
      }
      setTextReportMeta({
        generatedAt: payload.report?.generated_at ?? new Date().toISOString(),
        generatedBy: payload.report?.generated_by ?? 'gpt-automata',
      });
    } catch (error) {
      setTextReportError(error instanceof Error ? error.message : 'Ismeretlen hiba történt a generálás során.');
    } finally {
      setIsGeneratingTextReport(false);
    }
  };

  const handleGenerateTeamNarrative = async () => {
    if (!effectiveTeamAnalysis || !resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') return;

    setIsGeneratingTeamNarrative(true);
    setTeamNarrative({ status: 'loading' });

    try {
      const response = await authFetch('/api/generate-team-analysis-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: resolvedSeasonId,
          teamId: resolvedTeamId,
          teamName: effectiveTeamAnalysis.teamName,
          stylePreset: teamNarrativeStyle,
          teamAnalysis: effectiveTeamAnalysis,
          shotProfile: teamSeasonShotSummary
            ? {
                attempts: teamSeasonShotSummary.attempts,
                made: teamSeasonShotSummary.made,
                fgPct: teamSeasonShotSummary.fgPct,
                zones: teamSeasonShotZoneRows,
              }
            : null,
          tacticalWeaknesses: teamTacticalWeaknesses,
          generatedBy: 'season-comparison-ui',
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        narrative?: string;
        generatedAt?: string;
        generatedBy?: string;
        report?: TeamTextReportRow;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.narrative) {
        throw new Error(payload.error ?? 'A csapat LLM értékelés generálása nem sikerült.');
      }

      setTeamNarrative({
        status: 'success',
        text: payload.narrative ?? payload.report?.narrative,
        generatedAt: payload.report?.generated_at ?? payload.generatedAt ?? new Date().toISOString(),
        generatedBy: payload.report?.generated_by ?? payload.generatedBy ?? 'gpt-automata',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      setTeamNarrative({ status: 'error', error: message });
    } finally {
      setIsGeneratingTeamNarrative(false);
    }
  };

  const handleTogglePlayerDetail = (playerId: string) => {
    setExpandedPlayerImpactId(current => (current === playerId ? null : playerId));
  };

  const handleGeneratePlayerSeasonNarrative = async () => {
    if (!analysis || !selectedPlayer || !resolvedSeasonId) return;

    setIsGeneratingPlayerSeasonText(true);
    setPlayerSeasonSaveStatus(null);
    setPlayerNarratives(prev => ({
      ...prev,
      [selectedPlayer.id]: { status: 'loading' },
    }));

    try {
      const response = await authFetch('/api/generate-player-season-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: resolvedSeasonId,
          teamId: selectedPlayer.teamId ?? null,
          teamName: selectedPlayer.teamName ?? null,
          playerId: selectedPlayer.id,
          playerName: selectedPlayer.name,
          generatedBy: 'season-comparison-ui',
          analysis,
          advancedStats: playerAdvancedLlmContext,
          seasonSummary: playerSeasonOverview,
          shotProfile: playerSeasonShotSummary
            ? {
                attempts: playerSeasonShotSummary.attempts,
                made: playerSeasonShotSummary.made,
                fgPct: playerSeasonShotSummary.fgPct,
                zones: playerShotZoneRows,
              }
            : null,
          recentGames: lastFiveGames.map(game => ({
            date: game.games?.date ?? null,
            opponent: game.games?.opponent ?? null,
            points: game.points,
            minutes: game.minutes,
            valuation: game.valuation,
            assists: game.assists,
            rebounds: game.total_rebounds,
            turnovers: game.turnovers,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        narrative?: string;
        report?: { generated_at?: string | null; generated_by?: string | null };
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.narrative) {
        throw new Error(payload.error ?? 'A játékos szezonértékelés generálása nem sikerült.');
      }

      setPlayerNarratives(prev => ({
        ...prev,
        [selectedPlayer.id]: {
          status: 'success',
          text: payload.narrative,
          generatedAt: payload.report?.generated_at ?? new Date().toISOString(),
          generatedBy: payload.report?.generated_by ?? 'gpt-automata',
        },
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      setPlayerNarratives(prev => ({
        ...prev,
        [selectedPlayer.id]: {
          status: 'error',
          error: message,
        },
      }));
    } finally {
      setIsGeneratingPlayerSeasonText(false);
    }
  };

  const handleSavePlayerSeasonNarrative = async () => {
    if (!analysis || !selectedPlayer || !resolvedSeasonId) return;
    const current = playerNarratives[selectedPlayer.id];
    const narrative = current?.text?.trim();
    if (!narrative) return;

    setIsSavingPlayerSeasonText(true);
    setPlayerSeasonSaveStatus(null);

    try {
      const response = await authFetch('/api/player-text-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: resolvedSeasonId,
          teamId: selectedPlayer.teamId ?? null,
          playerId: selectedPlayer.id,
          reportType: 'season',
          narrative,
          generatedBy: 'season-comparison-ui',
          analysisSnapshot: {
            analysis,
            advancedStats: playerAdvancedLlmContext,
            seasonSummary: playerSeasonOverview,
            shotProfile: playerSeasonShotSummary
              ? {
                  attempts: playerSeasonShotSummary.attempts,
                  made: playerSeasonShotSummary.made,
                  fgPct: playerSeasonShotSummary.fgPct,
                  zones: playerShotZoneRows,
                }
              : null,
            recentGames: lastFiveGames.map(game => ({
              date: game.games?.date ?? null,
              opponent: game.games?.opponent ?? null,
              points: game.points,
              minutes: game.minutes,
              valuation: game.valuation,
              assists: game.assists,
              rebounds: game.total_rebounds,
              turnovers: game.turnovers,
            })),
          },
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        report?: { generated_at?: string | null; generated_by?: string | null; narrative?: string | null };
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? 'A játékos szezonértékelés mentése nem sikerült.');
      }

      setPlayerNarratives(prev => ({
        ...prev,
        [selectedPlayer.id]: {
          status: 'success',
          text: payload.report?.narrative ?? narrative,
          generatedAt: payload.report?.generated_at ?? new Date().toISOString(),
          generatedBy: payload.report?.generated_by ?? 'season-comparison-ui',
        },
      }));

      setPlayerSeasonSaveStatus({ type: 'success', message: 'Játékos szezonértékelés elmentve.' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt a mentés során.';
      setPlayerSeasonSaveStatus({ type: 'error', message });
    } finally {
      setIsSavingPlayerSeasonText(false);
    }
  };

  const handleGeneratePlayerNarrative = async (playerId: string) => {
    if (!postgameReport?.playerReport) return;
    const targetPlayer = postgameReport.playerReport.players.find(player => player.playerId === playerId);
    if (!targetPlayer) return;

    setPlayerNarratives(prev => ({
      ...prev,
      [playerId]: { status: 'loading' },
    }));

    try {
      const response = await authFetch('/api/generate-player-postgame-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: selectedGame?.id ?? selectedGameId ?? null,
          playerId: targetPlayer.playerId,
          playerName: targetPlayer.name,
          teamName: postgameReport.teamName,
          opponentName: postgameReport.opponentName,
          result: postgameReport.result,
          report: targetPlayer,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        narrative?: string;
        generatedAt?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.narrative) {
        throw new Error(payload.error ?? 'A játékos posztmeccses értékelés generálása nem sikerült.');
      }

      setPlayerNarratives(prev => ({
        ...prev,
        [playerId]: {
          status: 'success',
          text: payload.narrative,
          generatedAt: payload.generatedAt,
        },
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ismeretlen hiba történt.';
      setPlayerNarratives(prev => ({
        ...prev,
        [playerId]: {
          status: 'error',
          error: message,
        },
      }));
    }
  };

  const handleGenerateAllPlayerNarratives = async () => {
    if (!postgameReport?.playerReport?.players?.length) return;
    setIsGeneratingAllPlayerNarratives(true);
    await Promise.all(postgameReport.playerReport.players.map(p => handleGeneratePlayerNarrative(p.playerId)));
    setIsGeneratingAllPlayerNarratives(false);
  };

  return {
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
  };
}

'use client';

import type {
  PlayerNarrativeStatus,
  TeamNarrativeStatus,
  TeamTextReportRow,
} from '@/components/season-comparison/types';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

/*
 * A SeasonComparison szöveges riport-betöltői (H34/F3e – változatlanul áthelyezve): AI-narratívák és
 * kézi riportok játékosra, csapatra és meccsre. Három külön hook, mert az eredeti effektek a komponens három
 * pontján futottak: mindegyik a régi effektek helyén hívódik (sorrend és függőséglisták az eredetiek).
 * A state-eket a komponens generáló / mentő handlerei és reset-effektjei is írják, ezért a hookok a
 * settereket is visszaadják (felhasználói döntés, 2026-12-06) – a generálás az F4-ben költözik.
 */

export type UsePlayerTextReportsParams = {
  resolvedSeasonId: string;
  selectedPlayerId: string;
};

/** A játékos szezon-narratívája és mentett kézi elemzése. */
export function usePlayerTextReports({ resolvedSeasonId, selectedPlayerId }: UsePlayerTextReportsParams) {
  const [playerNarratives, setPlayerNarratives] = useState<Record<string, PlayerNarrativeStatus>>({});
  const [savedManualPlayer, setSavedManualPlayer] = useState<{ text: string; savedAt: string } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadPlayerSeasonNarrative = async () => {
      if (!resolvedSeasonId || !selectedPlayerId) {
        if (!cancelled) setPlayerNarratives({});
        return;
      }

      try {
        const { data, error } = (await supabase
          .from('player_text_reports' as never)
          .select('narrative, generated_at, generated_by')
          .eq('season_id', resolvedSeasonId)
          .eq('player_id', selectedPlayerId)
          .eq('report_type', 'season')
          .order('generated_at', { ascending: false })
          .limit(1)
          .maybeSingle()) as {
            data: { narrative: string | null; generated_at: string | null; generated_by: string | null } | null;
            error: { message?: string } | null;
          };

        if (cancelled) return;

        if (error || !data) {
          setPlayerNarratives({});
          return;
        }

        setPlayerNarratives({
          [selectedPlayerId]: {
            status: 'success',
            text: data.narrative ?? '',
            generatedAt: data.generated_at ?? undefined,
            generatedBy: data.generated_by ?? undefined,
          },
        });
      } catch {
        if (!cancelled) setPlayerNarratives({});
      }
    };

    loadPlayerSeasonNarrative();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, selectedPlayerId]);

  useEffect(() => {
    if (!resolvedSeasonId || !selectedPlayerId) { setSavedManualPlayer(null); return; }
    supabase
      .from('player_text_reports' as never)
      .select('narrative, generated_at')
      .eq('player_id', selectedPlayerId)
      .eq('season_id', resolvedSeasonId)
      .eq('report_type', 'manual')
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        const row = data as { narrative: string | null; generated_at: string | null } | null;
        if (row?.narrative) setSavedManualPlayer({ text: row.narrative, savedAt: row.generated_at ?? new Date().toISOString() });
        else setSavedManualPlayer(null);
      });
  }, [resolvedSeasonId, selectedPlayerId]);

  return {
    playerNarratives,
    setPlayerNarratives,
    savedManualPlayer,
    setSavedManualPlayer,
  };
}

export type UseTeamTextReportsParams = {
  resolvedSeasonId: string;
  resolvedTeamId: string;
  teamNarrativeReportType: string;
};

/** A csapat szezon-narratívája (stílus szerinti riporttípussal, régi 'season' tartalékkal) és kézi elemzése. */
export function useTeamTextReports({
  resolvedSeasonId,
  resolvedTeamId,
  teamNarrativeReportType,
}: UseTeamTextReportsParams) {
  const [teamNarrative, setTeamNarrative] = useState<TeamNarrativeStatus>({ status: 'idle' });
  const [savedManualTeam, setSavedManualTeam] = useState<{ text: string; savedAt: string } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadTeamNarrative = async () => {
      if (!resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') {
        if (!cancelled) setTeamNarrative({ status: 'idle' });
        return;
      }

      try {
        const { data, error } = await supabase
          .from('team_text_reports')
          .select('narrative, generated_at, generated_by')
          .eq('season_id', resolvedSeasonId)
          .eq('team_id', resolvedTeamId)
          .eq('report_type', teamNarrativeReportType)
          .order('generated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (cancelled) return;

        const applyNarrative = (row: Pick<TeamTextReportRow, 'narrative' | 'generated_at' | 'generated_by'> | null) => {
          if (!row?.narrative) {
            setTeamNarrative({ status: 'idle' });
            return;
          }
          setTeamNarrative({
            status: 'success',
            text: row.narrative,
            generatedAt: row.generated_at ?? undefined,
            generatedBy: row.generated_by ?? undefined,
          });
        };

        if (!error && data?.narrative) {
          applyNarrative(data as Pick<TeamTextReportRow, 'narrative' | 'generated_at' | 'generated_by'>);
          return;
        }

        // Legacy fallback: old rows saved as 'season' should still be visible in fan preset.
        if (teamNarrativeReportType === 'season_fan') {
          const { data: legacyData, error: legacyError } = await supabase
            .from('team_text_reports')
            .select('narrative, generated_at, generated_by')
            .eq('season_id', resolvedSeasonId)
            .eq('team_id', resolvedTeamId)
            .eq('report_type', 'season')
            .order('generated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (cancelled) return;
          if (!legacyError && legacyData?.narrative) {
            applyNarrative(legacyData as Pick<TeamTextReportRow, 'narrative' | 'generated_at' | 'generated_by'>);
            return;
          }
        }

        setTeamNarrative({ status: 'idle' });
      } catch {
        if (!cancelled) setTeamNarrative({ status: 'idle' });
      }
    };

    loadTeamNarrative();

    return () => {
      cancelled = true;
    };
  }, [resolvedSeasonId, resolvedTeamId, teamNarrativeReportType]);

  useEffect(() => {
    if (!resolvedSeasonId || !resolvedTeamId || resolvedTeamId === 'all') { setSavedManualTeam(null); return; }
    supabase
      .from('team_text_reports')
      .select('narrative, generated_at')
      .eq('season_id', resolvedSeasonId)
      .eq('team_id', resolvedTeamId)
      .eq('report_type', 'manual')
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.narrative) setSavedManualTeam({ text: data.narrative, savedAt: (data.generated_at as string | null) ?? new Date().toISOString() });
        else setSavedManualTeam(null);
      });
  }, [resolvedSeasonId, resolvedTeamId]);

  return {
    teamNarrative,
    setTeamNarrative,
    savedManualTeam,
    setSavedManualTeam,
  };
}

export type UseGameTextReportsParams = {
  canLookupPregameByTeams: boolean;
  league: string;
  resolvedSeasonId: string;
  resolvedTeamId: string;
  selectedGameId: string;
  selectedOpponentTeamId: string;
};

/** A meccs pre-game és összevont (post-game) AI-szövege, valamint a két kézi elemzés. */
export function useGameTextReports({
  canLookupPregameByTeams,
  league,
  resolvedSeasonId,
  resolvedTeamId,
  selectedGameId,
  selectedOpponentTeamId,
}: UseGameTextReportsParams) {
  const [pregameText, setPregameText] = useState('');
  const [pregameTextError, setPregameTextError] = useState<string | null>(null);
  const [pregameTextMeta, setPregameTextMeta] = useState<{ generatedAt?: string | null; generatedBy?: string | null }>({});
  const [pregameSaveStatus, setPregameSaveStatus] = useState<
    { type: 'success' | 'warning' | 'error'; message: string } | null
  >(null);
  const [textReport, setTextReport] = useState('');
  const [textReportMeta, setTextReportMeta] = useState<{ generatedAt?: string | null; generatedBy?: string | null }>({});
  const [textReportError, setTextReportError] = useState<string | null>(null);
  const [isLoadingTextReport, setIsLoadingTextReport] = useState(false);
  const [savedManualPregame, setSavedManualPregame] = useState<{ text: string; savedAt: string } | null>(null);
  const [savedManualPostgame, setSavedManualPostgame] = useState<{ text: string; savedAt: string } | null>(null);

  useEffect(() => {
    if (selectedGameId || canLookupPregameByTeams) return;
    setPregameText('');
    setPregameTextError(null);
    setPregameTextMeta({});
    setPregameSaveStatus(null);
  }, [canLookupPregameByTeams, selectedGameId]);

  useEffect(() => {
    let isMounted = true;

    const loadPregameNarrative = async () => {
      if (!selectedGameId && !canLookupPregameByTeams) {
        if (!isMounted) return;
        setPregameText('');
        setPregameTextError(null);
        return;
      }

      setPregameTextError(null);

      try {
        let query = supabase
          .from('game_text_reports')
          .select('narrative, generated_at, generated_by')
          .eq('report_type', 'pregame');
        let usedTeamMatch = false;

        if (selectedGameId) {
          query = query.eq('game_id', selectedGameId);
        } else if (canLookupPregameByTeams && resolvedTeamId && resolvedTeamId !== 'all' && selectedOpponentTeamId) {
          usedTeamMatch = true;
          query = query
            .eq('own_team_id', resolvedTeamId)
            .eq('opponent_team_id', selectedOpponentTeamId);

          if (resolvedSeasonId) {
            query = query.filter('pregame_snapshot->>season', 'eq', resolvedSeasonId);
          }

          if (league) {
            query = query.filter('pregame_snapshot->>league', 'eq', league);
          }
        } else if (selectedOpponentTeamId) {
          query = query.filter('pregame_snapshot->>opponentTeamId', 'eq', selectedOpponentTeamId);

          if (resolvedSeasonId) {
            query = query.filter('pregame_snapshot->>season', 'eq', resolvedSeasonId);
          }

          if (league) {
            query = query.filter('pregame_snapshot->>league', 'eq', league);
          }
        }

        const { data, error } = await query
          .order('generated_at', { ascending: false })
          .limit(1);

        let finalData = data?.[0] ?? null;
        let finalError = error ?? null;

        if (!finalData && !finalError && usedTeamMatch && selectedOpponentTeamId) {
          let legacyQuery = supabase
            .from('game_text_reports')
            .select('narrative, generated_at, generated_by')
            .eq('report_type', 'pregame')
            .filter('pregame_snapshot->>opponentTeamId', 'eq', selectedOpponentTeamId);

          if (resolvedSeasonId) {
            legacyQuery = legacyQuery.filter('pregame_snapshot->>season', 'eq', resolvedSeasonId);
          }

          if (league) {
            legacyQuery = legacyQuery.filter('pregame_snapshot->>league', 'eq', league);
          }

          const legacyResult = await legacyQuery
            .order('generated_at', { ascending: false })
            .limit(1);

          finalData = legacyResult.data?.[0] ?? null;
          finalError = legacyResult.error ?? null;
        }

        if (!isMounted) return;

        if (finalError) {
          setPregameText('');
          setPregameTextError('Nem sikerült betölteni a pre-game elemzést.');
          setPregameTextMeta({});
          setPregameSaveStatus(null);
          return;
        }

        setPregameText(finalData?.narrative ?? '');
        setPregameTextMeta(
          finalData
            ? { generatedAt: finalData.generated_at, generatedBy: finalData.generated_by }
            : {}
        );
      } catch {
        if (!isMounted) return;
        setPregameText('');
        setPregameTextError('Nem sikerült betölteni a pre-game elemzést.');
        setPregameTextMeta({});
        setPregameSaveStatus(null);
      }
    };

    loadPregameNarrative();

    return () => {
      isMounted = false;
    };
  }, [canLookupPregameByTeams, league, resolvedSeasonId, resolvedTeamId, selectedGameId, selectedOpponentTeamId]);

  useEffect(() => {
    let isMounted = true;

    const loadReport = async () => {
      if (!selectedGameId) {
        if (!isMounted) return;
        setTextReport('');
        setTextReportMeta({});
        setTextReportError(null);
        setIsLoadingTextReport(false);
        return;
      }

      setIsLoadingTextReport(true);
      setTextReportError(null);

      try {
        const { data, error } = await supabase
          .from('game_text_reports')
          .select('narrative, generated_at, generated_by')
          .eq('game_id', selectedGameId)
          .eq('report_type', 'combined')
          .maybeSingle();

        if (!isMounted) return;

        if (error && error.code !== 'PGRST116') {
          setTextReport('');
          setTextReportMeta({});
          setTextReportError('Nem sikerült betölteni a szöveges elemzést.');
          return;
        }

        if (data) {
          setTextReport(data.narrative ?? '');
          setTextReportMeta({ generatedAt: data.generated_at, generatedBy: data.generated_by });
        } else {
          setTextReport('');
          setTextReportMeta({});
        }
      } catch {
        if (!isMounted) return;
        setTextReport('');
        setTextReportMeta({});
        setTextReportError('Nem sikerült betölteni a szöveges elemzést.');
      } finally {
        if (isMounted) {
          setIsLoadingTextReport(false);
        }
      }
    };

    loadReport();

    return () => {
      isMounted = false;
    };
  }, [selectedGameId]);

  useEffect(() => {
    if (!selectedGameId) { setSavedManualPregame(null); setSavedManualPostgame(null); return; }
    supabase
      .from('game_text_reports')
      .select('report_type, narrative, generated_at')
      .eq('game_id', selectedGameId)
      .in('report_type', ['manual', 'pregame_manual'])
      .then(({ data }) => {
        setSavedManualPregame(null);
        setSavedManualPostgame(null);
        for (const row of (data ?? []) as Array<{ report_type: string; narrative: string | null; generated_at: string | null }>) {
          if (row.report_type === 'pregame_manual' && row.narrative)
            setSavedManualPregame({ text: row.narrative, savedAt: row.generated_at ?? new Date().toISOString() });
          else if (row.report_type === 'manual' && row.narrative)
            setSavedManualPostgame({ text: row.narrative, savedAt: row.generated_at ?? new Date().toISOString() });
        }
      });
  }, [selectedGameId]);

  return {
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
  };
}

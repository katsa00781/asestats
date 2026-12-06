'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { useGameTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { PostgameZoneHeatmapChart } from '@/components/PostgameZoneHeatmapChart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import {
  BASELINE_RISK_SCENARIO_TITLE,
  CONFIDENCE_LABELS,
  PROXY_PER_DEFINITION,
  PROXY_WIN_SHARE_DEFINITION,
} from '@/lib/pregame-scouting';
import { clampPercent, roundValue } from '@/lib/season-comparison-helpers';
import { cn } from '@/lib/utils';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export type PregameReportViewProps = {
  /** A `usePregameModel` teljes visszatérési objektuma. */
  model: ReturnType<typeof usePregameModel>;
  /** A modell `pregameReport`-ja – a szülő csak nem üres riportnál rendereli. */
  pregameReport: NonNullable<ReturnType<typeof usePregameModel>['pregameReport']>;
  effectiveTeamAnalysis: ReturnType<typeof useTeamAnalysisModel>['effectiveTeamAnalysis'];
  canGeneratePregameText: ReturnType<typeof useTextReports>['canGeneratePregameText'];
  handleGeneratePregameText: ReturnType<typeof useTextReports>['handleGeneratePregameText'];
  isGeneratingPregameText: ReturnType<typeof useTextReports>['isGeneratingPregameText'];
  pregameSaveStatus: ReturnType<typeof useGameTextReports>['pregameSaveStatus'];
};

/**
 * A Pre-game riport nézete (H34/F5d – a SeasonComparison JSX-éből változatlanul áthelyezve; korábban a JSX-ben
 * egy azonnal meghívott függvény volt): a riport-mezők helyi kivonatai, a fejléc-rács (esély, kulcsok, AI-szöveg),
 * a matchup réteg, az interaktív modellezés (nyomás / perem súly, hatékonysági what-if), a forgatókönyv- és
 * kalibrációs grafikonok, a poszt-összehasonlítás, a kulcsjátékosok és az optimális kezdőötös.
 */
export function PregameReportView({
  model,
  pregameReport,
  effectiveTeamAnalysis,
  canGeneratePregameText,
  handleGeneratePregameText,
  isGeneratingPregameText,
  pregameSaveStatus,
}: PregameReportViewProps) {
  const {
    controlledScenarioGuidance,
    pregameEfficiencyBaseline,
    pregameEfficiencyInputs,
    pregameEfficiencyModel,
    pregameHeadToHeadInsight,
    pregameHeadToHeadSummary,
    pregameKeyMatchups,
    pregameOpponentKeyPlayerFingerprints,
    pregameOptimalLineup,
    pregameOwnKeyPlayerFingerprints,
    pregameOwnTeam,
    pregamePerimeterWeight,
    pregamePressureWeight,
    pregameStyleMetricChartData,
    pregameVulnerabilityPlaybook,
    setPregameEfficiencyInputs,
    setPregamePerimeterWeight,
    setPregamePressureWeight,
  } = model;

  const ownLabel = pregameOwnTeam?.teamName ?? pregameReport.ownTeamName ?? 'Saját csapat';
  const opponentLabel = pregameReport.opponentTeamName;
  const predictedWinner = pregameReport.winProbability.predictedWinner;
  const favoredTeamLabel = predictedWinner === 'even'
    ? 'Kiegyenlített'
    : predictedWinner === 'own'
      ? ownLabel
      : opponentLabel;
  const probabilitySpread = predictedWinner === 'even'
    ? '50-50'
    : `${pregameReport.winProbability.ownPct.toFixed(1)}% - ${pregameReport.winProbability.opponentPct.toFixed(1)}%`;
  const probabilityConfidenceLabel = CONFIDENCE_LABELS[pregameReport.winProbability.confidence];
  const riskFlags = pregameReport.riskFlags ?? [];
  const riskScenarios = pregameReport.riskScenarios ?? [];
  const xFactorImpact = pregameReport.xFactorImpact;
  const fanSummary = pregameReport.fanSummary;
  const advancedPlayers = pregameReport.advancedPlayers;
  const calibrationDiagnostics = pregameReport.calibrationDiagnostics;
  const ownProfile = pregameReport.ownTeamProfile;
  const opponentProfile = pregameReport.profile;
  const llmContext = pregameReport.llmContext;
  const confidenceReasons = pregameReport.winProbability.confidenceReasons ?? [];
  const shotProfileContext = pregameReport.shotProfileContext;
  const efficiencyBaseline = pregameEfficiencyBaseline;
  const efficiencyModel = pregameEfficiencyModel;
  const ownOffenseLabels = ownProfile?.offense?.length ? ownProfile.offense : ['Kiegyensúlyozott támadás'];
  const ownDefenseLabels = ownProfile?.defense?.length ? ownProfile.defense : ['Nincs kiugró védőszignatúra'];
  const opponentOffenseLabels = opponentProfile?.offense?.length ? opponentProfile.offense : ['Kiegyensúlyozott támadás'];
  const opponentDefenseLabels = opponentProfile?.defense?.length ? opponentProfile.defense : ['Nincs kiugró védőszignatúra'];
  const pressureWeight = pregamePressureWeight;
  const perimeterWeight = pregamePerimeterWeight;
  const paintWeight = Math.max(0, 100 - pressureWeight - perimeterWeight);

  const scoreFocusPriority = (item: string) => {
    const lowered = item.toLowerCase();
    const pressureScore = /labdaelad|nyomás|letámadás|labdaszerzés|to/.test(lowered) ? pressureWeight : 0;
    const perimeterScore = /tripla|periméter|kilépés|closeout|3p/.test(lowered) ? perimeterWeight : 0;
    const paintScore = /festék|lepattanó|oreb|betörés|fault/.test(lowered) ? paintWeight : 0;
    const coverage = [pressureScore > 0, perimeterScore > 0, paintScore > 0].filter(Boolean).length;
    if (coverage === 0) return (pressureWeight + perimeterWeight + paintWeight) / 3;
    return pressureScore + perimeterScore + paintScore;
  };

  const prioritizedFocusPoints = [...pregameReport.focusPoints]
    .map(item => ({ item, priorityScore: scoreFocusPriority(item) }))
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .map(item => item.item);

  const adjustedScenarioOutcomes = (pregameReport.scenarioOutcomes ?? []).map(scenario => {
    let interactiveDelta = 0;
    if (scenario.key === 'controlled_tempo') {
      interactiveDelta = (perimeterWeight - 33) * 0.17 + (paintWeight - 33) * 0.05 + (pressureWeight - 33) * 0.03;
    } else if (scenario.key === 'high_variance') {
      interactiveDelta = (perimeterWeight - 33) * 0.12 + (paintWeight - 33) * 0.02 - (pressureWeight - 33) * 0.04;
    }
    const ownPct = Math.max(8, Math.min(92, scenario.ownPct + interactiveDelta));
    const opponentPct = 100 - ownPct;
    return {
      ...scenario,
      ownPct,
      opponentPct,
      deltaVsBase: ownPct - pregameReport.winProbability.ownPct,
      modelDeltaVsBase: scenario.deltaVsBase,
    };
  });

  const scenarioChartData = adjustedScenarioOutcomes.map(item => ({
    label: item.label,
    ownPct: roundValue(item.ownPct, 1),
    opponentPct: roundValue(item.opponentPct, 1),
  }));

  const calibrationChartData = (calibrationDiagnostics?.dimensions ?? []).map(item => ({
    label: item.label,
    score: item.score,
    note: item.note,
    context: item.context,
  }));

  const shotProfileChartData = shotProfileContext
    ? shotProfileContext.ownZones.map(zone => {
        const opponentZone = shotProfileContext.opponentZones.find(item => item.label === zone.label);
        return {
          label: zone.label,
          ownRate: zone.rate,
          opponentRate: opponentZone?.rate ?? 0,
          ownPct: zone.pct,
          opponentPct: opponentZone?.pct ?? 0,
        };
      })
    : [];

  const shotProfileHeatmapCells = shotProfileContext
    ? shotProfileContext.ownZones.map(zone => ({
        label: zone.label,
        rateDelta: roundValue(zone.rateDeltaVsLeague - (shotProfileContext.opponentZones.find(item => item.label === zone.label)?.rateDeltaVsLeague ?? 0), 1),
        pctDelta: roundValue(zone.pctDeltaVsLeague - (shotProfileContext.opponentZones.find(item => item.label === zone.label)?.pctDeltaVsLeague ?? 0), 1),
        compositeDelta: roundValue(
          (zone.rateDeltaVsLeague - (shotProfileContext.opponentZones.find(item => item.label === zone.label)?.rateDeltaVsLeague ?? 0)) * 0.6
          + (zone.pctDeltaVsLeague - (shotProfileContext.opponentZones.find(item => item.label === zone.label)?.pctDeltaVsLeague ?? 0)) * 0.4,
          1
        ),
      }))
    : [];

  const offenseDefenseZoneData = shotProfileContext
    ? shotProfileContext.ownZones.map(zone => {
        const opponentAllowed = shotProfileContext.opponentAllowedZones.find(item => item.label === zone.label);
        const opponentOffense = shotProfileContext.opponentZones.find(item => item.label === zone.label);
        const ownAllowed = shotProfileContext.ownAllowedZones.find(item => item.label === zone.label);
        return {
          label: zone.label,
          ownOffensePct: zone.pct,
          opponentAllowedPct: opponentAllowed?.pct ?? 0,
          opponentOffensePct: opponentOffense?.pct ?? 0,
          ownAllowedPct: ownAllowed?.pct ?? 0,
          ownAttackEdge: roundValue(zone.pct - (opponentAllowed?.pct ?? 0), 1),
          opponentAttackEdge: roundValue((opponentOffense?.pct ?? 0) - (ownAllowed?.pct ?? 0), 1),
        };
      })
    : [];

  const focusWeightBars = [
    { label: 'Labdanyomás', value: pressureWeight, fill: CHART_COLORS.warning },
    { label: 'Periméter', value: perimeterWeight, fill: CHART_COLORS.cyan },
    { label: 'Festék', value: paintWeight, fill: CHART_COLORS.positive },
  ];
  const overallIntensityLabel = calibrationDiagnostics
    ? calibrationDiagnostics.overallIntensity >= 70
      ? 'Magas'
      : calibrationDiagnostics.overallIntensity >= 45
        ? 'Közepes'
        : 'Alacsony'
    : null;
  const recommendedFocusPreset = (() => {
    const strongestDimension = [...(calibrationDiagnostics?.dimensions ?? [])]
      .sort((a, b) => b.score - a.score)[0];
    if (!strongestDimension) return null;
    if (strongestDimension.key === 'perimeter_pressure') {
      return { label: 'Periméter-prioritás', pressure: 25, perimeter: 50, paint: 25 };
    }
    if (strongestDimension.key === 'ball_pressure') {
      return { label: 'Labdanyomás-prioritás', pressure: 45, perimeter: 30, paint: 25 };
    }
    if (strongestDimension.key === 'paint_edge') {
      return { label: 'Festék-prioritás', pressure: 25, perimeter: 30, paint: 45 };
    }
    return { label: 'Kiegyensúlyozott', pressure: 33, perimeter: 34, paint: 33 };
  })();
  const axisLabelMap: Record<'transition' | 'periméter' | 'festék', string> = {
    transition: 'átmeneti játék',
    periméter: 'periméter',
    festék: 'festék',
  };
  const formatDelta = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}`;
  const topFocusPoints = prioritizedFocusPoints.slice(0, 5);
  const secondaryFocusPoints = prioritizedFocusPoints.slice(5);
  const controlledScenario = adjustedScenarioOutcomes.find(item => item.key === 'controlled_tempo') ?? null;
  const highVarianceScenario = adjustedScenarioOutcomes.find(item => item.key === 'high_variance') ?? null;
  const pregameXAxisProps = {
    stroke: CHART_AXIS.stroke,
    tick: { fill: CHART_AXIS.stroke, fontSize: 10 },
    interval: 0 as const,
    angle: -18,
    textAnchor: 'end' as const,
    height: 56,
    tickMargin: 10,
  };
  const zoneChartLabelMap: Record<string, string> = {
    'Gyűrű': 'Gyűrű',
    'Festék': 'Festék',
    'Középtáv': 'Közép',
    'Sarok tripla': 'Sarok 3',
    'Egyéb tripla': 'Tripla',
  };
  const pregameOptimalLineupNarrative = (() => {
    if (!pregameOptimalLineup) return '';

    const best = pregameOptimalLineup.best;
    const roleMap = new Map(best.roleAssignments.map(item => [item.role, item.name] as const));
    const primaryAxis = pregameOptimalLineup.matchupWeights.perimeter >= pregameOptimalLineup.matchupWeights.paint
      && pregameOptimalLineup.matchupWeights.perimeter >= pregameOptimalLineup.matchupWeights.ballSecurity
      ? 'periméter'
      : pregameOptimalLineup.matchupWeights.paint >= pregameOptimalLineup.matchupWeights.ballSecurity
        ? 'festék'
        : 'labdabiztonság';

    const evidenceLine = best.exactSampleMinutes >= 10
      ? `A közvetlen ötösminta már használható méretű (${best.exactSampleMinutes.toFixed(1)} perc), ezért nem csak profil-, hanem konkrét lineup-bizonyíték is támogatja a döntést.`
      : best.exactSampleMinutes >= 4
        ? `Van közvetlen ötösminta (${best.exactSampleMinutes.toFixed(1)} perc), de a modell ezt páros/trió szinergiával együtt értelmezi a kis minta miatt.`
        : 'Közvetlen ötösminta limitált, ezért a rendszer főleg szerepkiosztási fitre és páros/trió szinergiára támaszkodik.';

    const roleLine = [
      roleMap.get('PG') ? `A labdás irányítás fő felelőse ${roleMap.get('PG')}.` : '',
      roleMap.get('SG') ? `${roleMap.get('SG')} második labdás/scorer tengelyt ad a backcourtban.` : '',
      roleMap.get('SF') ? `${roleMap.get('SF')} wing-kapcsoló szerepben stabilizálja a szerkezetet.` : '',
      roleMap.get('C') ? `${roleMap.get('C')} adja a belső védelmi és lepattanó alapot.` : '',
    ].filter(Boolean).join(' ');

    const reasonLine = best.reasons.length > 0
      ? `Fő döntési tényezők: ${best.reasons.slice(0, 2).join('; ')}.`
      : '';

    return `Szöveges indoklás: az ajánlott ötös a ${primaryAxis}-fókuszú matchupra optimalizál, miközben a valós rotációs stabilitást is megtartja. ${evidenceLine} ${roleLine} ${reasonLine}`.trim();
  })();
  const combinedKeyPlayerCards = (() => {
    const rows: Array<{
      teamKey: 'own' | 'opponent';
      teamLabel: string;
      accentClass: string;
      card: (typeof pregameOwnKeyPlayerFingerprints)[number];
    }> = [];
    const maxLength = Math.max(
      pregameOwnKeyPlayerFingerprints.length,
      pregameOpponentKeyPlayerFingerprints.length
    );

    for (let index = 0; index < maxLength; index += 1) {
      const ownCard = pregameOwnKeyPlayerFingerprints[index];
      const opponentCard = pregameOpponentKeyPlayerFingerprints[index];
      if (ownCard) {
        rows.push({
          teamKey: 'own',
          teamLabel: ownLabel,
          accentClass: 'border-positive/30 bg-positive/10',
          card: ownCard,
        });
      }
      if (opponentCard) {
        rows.push({
          teamKey: 'opponent',
          teamLabel: opponentLabel,
          accentClass: 'border-orange/30 bg-orange/10',
          card: opponentCard,
        });
      }
    }

    return rows;
  })();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] gap-4">
        <div className="p-4 bg-surface-2/50 rounded-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
            <span>Elemzés nézőpontja: {ownLabel}</span>
            <span>Ellenfél: {opponentLabel}</span>
          </div>
          <div className="space-y-2">
            <div className="text-sm text-secondary font-medium">Pregame összkép</div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-2xl font-semibold text-primary">{favoredTeamLabel}</div>
                <div className="text-sm text-secondary">modellfavorit • {probabilitySpread}</div>
              </div>
              <div className="flex gap-2 text-xs">
                <div className="px-2 py-1 rounded-full border border-positive/30 bg-positive/15 text-positive">
                  {ownLabel}: {pregameReport.winProbability.ownPct.toFixed(1)}%
                </div>
                <div className="px-2 py-1 rounded-full border border-orange/40 bg-orange/15 text-orange">
                  {opponentLabel}: {pregameReport.winProbability.opponentPct.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
          <div className="h-2 w-full bg-surface-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-positive"
              style={{ width: `${pregameReport.winProbability.ownPct}%` }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2">
              <div className="text-muted uppercase tracking-wide text-[10px]">Bizonyosság</div>
              <div className="text-primary mt-1">{probabilityConfidenceLabel}</div>
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2">
              <div className="text-muted uppercase tracking-wide text-[10px]">Döntő tengely</div>
              {llmContext?.matchupAxis ? (
                <div className="text-primary mt-1">
                  {llmContext.matchupAxis.axisLabel}
                  {llmContext.matchupAxis.ownAttack && llmContext.matchupAxis.opponentAttack ? (
                    <>
                      <span className="text-secondary"> · nettó z = <span className="font-mono tabular-nums">{llmContext.matchupAxis.z >= 0 ? '+' : ''}{llmContext.matchupAxis.z.toFixed(1)}</span></span>
                      <div className="text-secondary mt-1">
                        Saját {llmContext.matchupAxis.metricLabel} <span className="font-mono tabular-nums">{llmContext.matchupAxis.ownAttack.attackValue}</span> vs. engedett <span className="font-mono tabular-nums">{llmContext.matchupAxis.ownAttack.allowedValue}</span>
                      </div>
                      <div className="text-secondary">
                        Ellenfél {llmContext.matchupAxis.metricLabel} <span className="font-mono tabular-nums">{llmContext.matchupAxis.opponentAttack.attackValue}</span> vs. engedett <span className="font-mono tabular-nums">{llmContext.matchupAxis.opponentAttack.allowedValue}</span>
                      </div>
                    </>
                  ) : (
                    <span className="text-secondary"> · {llmContext.matchupAxis.metricLabel} {llmContext.matchupAxis.ownValue} vs {llmContext.matchupAxis.opponentValue} (z = <span className="font-mono tabular-nums">{llmContext.matchupAxis.z >= 0 ? '+' : ''}{llmContext.matchupAxis.z.toFixed(1)}</span>)</span>
                  )}
                </div>
              ) : (
                <div className="text-primary mt-1">{axisLabelMap[llmContext?.opponentDominantAxis ?? 'periméter'] ?? 'periméter'}</div>
              )}
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2">
              <div className="text-muted uppercase tracking-wide text-[10px]">Fő fókusz</div>
              <div className="text-primary mt-1">{topFocusPoints[0] ?? 'Nincs kiemelt fókuszpont'}</div>
            </div>
          </div>
          <div className="text-sm text-primary leading-relaxed whitespace-pre-line break-words">{pregameReport.summary}</div>
          {confidenceReasons.length > 0 && (
            <div className="text-xs text-warning bg-warning/10 border border-warning/30 rounded-md px-3 py-2">
              Bizonyosság oka: {confidenceReasons.join(' • ')}
            </div>
          )}
          {(effectiveTeamAnalysis?.leagueProfile.clusterPeers?.length ?? 0) > 0 && (
            <div className="text-xs text-muted space-y-1">
              <div>Klaszter-társak: {effectiveTeamAnalysis?.leagueProfile.clusterPeers.join(', ')}</div>
              <div>Ez stílusrokonságot jelez, nem közvetlen H2H- vagy eredménybizonyítékot.</div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {fanSummary && (
            <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
              <div className="text-sm text-secondary font-medium">Szurkolói gyorskép</div>
              <div className="text-sm text-primary">{fanSummary.headline}</div>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Előnyeink</div>
                  {fanSummary.keyEdges.length > 0 ? fanSummary.keyEdges.map(item => (
                    <div key={`fan-edge-${item}`} className="text-primary">• {item}</div>
                  )) : <div className="text-muted">Nincs kiemelt előny.</div>}
                </div>
                <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Fő kockázatok</div>
                  {fanSummary.majorRisks.length > 0 ? fanSummary.majorRisks.map(item => (
                    <div key={`fan-risk-${item}`} className="text-primary">• {item}</div>
                  )) : <div className="text-muted">Nincs kiemelt kockázat.</div>}
                </div>
              </div>
            </div>
          )}

          <div className="p-3 bg-surface-2/50 rounded-lg space-y-2">
            <div className="text-sm text-secondary font-medium">Head-to-head</div>
            {pregameHeadToHeadSummary.games > 0 ? (
              <>
                <div className="text-sm text-primary">
                  {ownLabel} vs {opponentLabel}: {pregameHeadToHeadSummary.ownWins}-{pregameHeadToHeadSummary.opponentWins}
                </div>
                <div className="text-xs text-secondary">
                  Átlagpontok: {pregameHeadToHeadSummary.ownAvgPoints.toFixed(1)} - {pregameHeadToHeadSummary.opponentAvgPoints.toFixed(1)}
                  {' '}({pregameHeadToHeadSummary.games} meccs)
                </div>
                {pregameHeadToHeadInsight && (
                  <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 space-y-1 text-xs">
                    <div className="text-primary">
                      Legutóbbi H2H: {pregameHeadToHeadInsight.ownScore}-{pregameHeadToHeadInsight.opponentScore}
                      {' '}• tripla: {pregameHeadToHeadInsight.ownThreePct.toFixed(1)}% - {pregameHeadToHeadInsight.opponentThreePct.toFixed(1)}%
                    </div>
                    {pregameHeadToHeadInsight.ownStandouts.length > 0 && (
                      <div className="text-secondary">Saját húzóemberek: {pregameHeadToHeadInsight.ownStandouts.join(', ')}</div>
                    )}
                    {pregameHeadToHeadInsight.opponentStandouts.length > 0 && (
                      <div className="text-secondary">Ellenfél húzóemberek: {pregameHeadToHeadInsight.opponentStandouts.join(', ')}</div>
                    )}
                    <div className="text-positive">Tanulság: {pregameHeadToHeadInsight.takeaway}</div>
                    <div className="text-warning">Veszély: {pregameHeadToHeadInsight.warning}</div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-secondary">Első találkozó a szezonban.</div>
            )}
          </div>

          {pregameOptimalLineup && (
            <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-sm text-secondary font-medium">Ajánlott kezdő ötös az ellenfél ellen</div>
                <div className={`text-[11px] px-2 py-1 rounded-full border ${
                  pregameOptimalLineup.best.certainty === 'high'
                    ? 'border-positive/30 bg-positive/15 text-positive'
                    : pregameOptimalLineup.best.certainty === 'medium'
                      ? 'border-warning/30 bg-warning/15 text-warning'
                      : 'border-border-subtle bg-surface-1/60 text-secondary'
                }`}>
                  Bizonyosság: {pregameOptimalLineup.best.certainty === 'high' ? 'magas' : pregameOptimalLineup.best.certainty === 'medium' ? 'közepes' : 'alacsony'}
                </div>
              </div>
              <div className="text-xs text-secondary">{pregameOptimalLineup.headline}</div>
              <div className="flex flex-wrap gap-2">
                {pregameOptimalLineup.best.roleAssignments.map(item => (
                  <Badge key={`pregame-optimal-${item.playerId}-${item.role}`} variant="secondary" className="bg-cyan/15 text-cyan border border-cyan/40">
                    {item.role}: {item.name}
                  </Badge>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2">
                  <div className="text-muted">Közvetlen ötösminta</div>
                  <div className="text-primary mt-1">{pregameOptimalLineup.best.exactSampleMinutes.toFixed(1)} perc</div>
                  <div className="text-muted">{pregameOptimalLineup.best.exactNetPer40 !== null ? `${pregameOptimalLineup.best.exactNetPer40 >= 0 ? '+' : ''}${pregameOptimalLineup.best.exactNetPer40.toFixed(1)} net/40` : 'nincs direkt ötösminta'}</div>
                </div>
                <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2">
                  <div className="text-muted">Páros / trió háttér</div>
                  <div className="text-primary mt-1">{pregameOptimalLineup.best.pairSampleMinutes.toFixed(1)} / {pregameOptimalLineup.best.trioSampleMinutes.toFixed(1)} perc</div>
                  <div className="text-muted">szinergia-shrinkage a kis mintára</div>
                </div>
                <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2">
                  <div className="text-muted">Matchup-súlyok</div>
                  <div className="text-primary mt-1">Periméter {pregameOptimalLineup.matchupWeights.perimeter}%</div>
                  <div className="text-secondary">Festék {pregameOptimalLineup.matchupWeights.paint}% • Labdabiztonság {pregameOptimalLineup.matchupWeights.ballSecurity}%</div>
                </div>
              </div>
              <div className="space-y-1 text-xs text-secondary">
                {pregameOptimalLineup.best.reasons.map(reason => (
                  <div key={`pregame-optimal-reason-${reason}`}>• {reason}</div>
                ))}
              </div>
              {pregameOptimalLineupNarrative && (
                <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 text-xs text-primary leading-relaxed">
                  {pregameOptimalLineupNarrative}
                </div>
              )}
              {pregameOptimalLineup.alternates.length > 0 && (
                <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 space-y-2">
                  <div className="text-xs uppercase tracking-wide text-muted">Alternatív kezdő variációk</div>
                  {pregameOptimalLineup.alternates.map(option => (
                    <div key={`pregame-alt-${option.key}`} className="text-xs text-secondary">
                      <span className="text-primary">{option.roleAssignments.map(item => `${item.role}: ${item.name}`).join(', ')}</span>
                      {' '}• {option.reasons[0] ?? 'alternatív szerkezeti válasz'}
                    </div>
                  ))}
                </div>
              )}
              <div className="text-[11px] text-muted">
                Forrás: {pregameOptimalLineup.sourceGames > 0 ? `${pregameOptimalLineup.sourceGames} aggregált Kosarstat lineup-meccs` : 'egyéni és matchup profil'} • {pregameOptimalLineup.candidateCount} vizsgált ötös.
              </div>
            </div>
          )}

          {pregameReport.injuryImpact && (pregameReport.injuryImpact.own.status !== 'unknown' || pregameReport.injuryImpact.opponent.status !== 'unknown') && (
            <div className="p-3 bg-surface-2/50 rounded-lg space-y-2">
              <div className="text-sm text-secondary font-medium">Hiányzások becsült hatása</div>
              <div className="text-xs text-muted">Bruttó meccsátlag (perc, VAL, pont); a győzelmi esélyre a nettó kiesés hat (pótlással és a velük játszott meccsek arányával korrigálva), log-odds térben.</div>
              <div className="grid grid-cols-1 gap-3 text-sm">
                {([
                  { key: 'own', title: 'Saját kiesés', side: pregameReport.injuryImpact.own, tone: 'text-negative' },
                  { key: 'opponent', title: 'Ellenfél kiesés', side: pregameReport.injuryImpact.opponent, tone: 'text-positive' },
                ] as const).map(({ key, title, side, tone }) => (
                  <div key={key} className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
                    <div className="text-xs uppercase tracking-wide text-muted mb-1">{title}</div>
                    {side.status === 'unknown' ? (
                      <div className="text-secondary">Nincs adat (a keret nincs ellenőrizve).</div>
                    ) : side.status === 'confirmedNone' ? (
                      <div className="text-secondary">Nincs ismert hiányzó.</div>
                    ) : (
                      <>
                        <div className={cn(tone, 'font-mono tabular-nums')}>
                          −{side.lostMinutesPerGame.toFixed(1)} perc · −{side.lostValPerGame.toFixed(1)} VAL · −{side.lostPointsPerGame.toFixed(1)} pont / meccs
                        </div>
                        <div className="text-xs text-secondary mt-1">
                          Nettó <span className="font-mono tabular-nums">−{side.netLostValPerGame.toFixed(1)}</span> VAL/meccs (pótlás <span className="font-mono tabular-nums">{side.replacementValPer36.toFixed(1)}</span> VAL/36, jelenlét <span className="font-mono tabular-nums">{(side.presenceShare * 100).toFixed(0)}%</span>)
                        </div>
                        <div className="text-xs text-secondary mt-1">
                          A csapat VAL-jának {(side.valShare * 100).toFixed(0)}%-a · hatás: {side.logit >= 0 ? '+' : ''}{side.logit.toFixed(2)} logit
                        </div>
                        {side.coreNames.length > 0 && (
                          <div className="text-xs text-secondary mt-1">Kulcs kiesők: {side.coreNames.join(', ')}</div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="text-xs uppercase tracking-[0.18em] text-muted px-1">Matchup réteg</div>

      {(ownProfile || opponentProfile) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-3 bg-surface-2/50 rounded-lg space-y-3 lg:col-span-2">
            <div className="text-sm text-secondary font-medium">Játékstílus összevetés</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>{ownLabel}</span>
                  <span>Tempó: {ownProfile?.tempo ?? 'n.a.'}</span>
                </div>
                {ownProfile ? (
                  <div className="mt-2 space-y-2 text-sm">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Támadás</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {ownOffenseLabels.map(item => (
                          <Badge
                            key={`own-offense-${item}`}
                            className="bg-cyan/15 text-cyan border border-cyan/40"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Védekezés</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {ownDefenseLabels.map(item => (
                          <Badge
                            key={`own-defense-${item}`}
                            className="bg-positive/15 text-positive border border-positive/30"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-muted">Ehhez a csapathoz még nincs profil adat.</div>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>{opponentLabel}</span>
                  <span>Tempó: {opponentProfile?.tempo ?? 'n.a.'}</span>
                </div>
                {opponentProfile ? (
                  <div className="mt-2 space-y-2 text-sm">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Támadás</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {opponentOffenseLabels.map(item => (
                          <Badge
                            key={`opp-offense-${item}`}
                            className="bg-orange/15 text-orange border border-orange/40"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Védekezés</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {opponentDefenseLabels.map(item => (
                          <Badge
                            key={`opp-defense-${item}`}
                            className="bg-positive/15 text-positive border border-positive/30"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-muted">Ehhez az ellenfélhez nincs profil adat.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {shotProfileContext && (
          <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="text-sm text-secondary font-medium">Dobástérkép matchup</div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Zónaarány összevetés</div>
              <ResponsiveContainer width="100%" height={244}>
                <BarChart data={shotProfileChartData} margin={{ top: 8, right: 8, left: 8, bottom: 22 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis
                    dataKey="label"
                    {...pregameXAxisProps}
                    angle={-28}
                    height={68}
                    tickFormatter={(value: string | number) => zoneChartLabelMap[String(value)] ?? String(value)}
                  />
                  <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                      border: `1px solid ${CHART_GRID.stroke}`,
                      borderRadius: '8px',
                      color: CHART_COLORS.primary,
                    }}
                  />
                  <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                  <Bar dataKey="ownRate" name={`${ownLabel} zónaarány`} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="opponentRate" name={`${opponentLabel} zónaarány`} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="text-xs text-muted mt-1">A sávok a szezonos dobásmegoszlást mutatják zónánként.</div>
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Liga-delta heatmap</div>
              <PostgameZoneHeatmapChart
                cells={shotProfileHeatmapCells}
                interpretation="relative"
                perspectiveLabel={ownLabel}
                opponentLabel={opponentLabel}
              />
              <div className="text-xs text-muted mt-1">Pozitív érték: saját liga-delta mínusz ellenfél liga-delta ugyanabban a zónában. Ezért lehet piros akkor is, ha az ellenfél ligaátlag felett dob az adott zónából.</div>
            </div>
          </div>
          <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
            <div className="text-xs uppercase tracking-wide text-muted mb-2">Offense vs defense zóna-matchup</div>
            <ResponsiveContainer width="100%" height={252}>
              <BarChart data={offenseDefenseZoneData} margin={{ top: 8, right: 8, left: 8, bottom: 14 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                <XAxis dataKey="label" {...pregameXAxisProps} />
                <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                    border: `1px solid ${CHART_GRID.stroke}`,
                    borderRadius: '8px',
                    color: CHART_COLORS.primary,
                  }}
                />
                <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                <Bar dataKey="ownAttackEdge" name={`${ownLabel} támadás vs ${opponentLabel} engedett`} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                <Bar dataKey="opponentAttackEdge" name={`${opponentLabel} támadás vs ${ownLabel} engedett`} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="text-xs text-muted mt-1">A pozitív érték zónaszinten kedvezőbb támadás-védekezés matchupot jelez az adott oldalon.</div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-sm">
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Saját zónafegyverek</div>
              {shotProfileContext.ownTopZones.length > 0 ? shotProfileContext.ownTopZones.map(zone => (
                <div key={`own-shot-zone-${zone.label}`} className="flex items-center justify-between py-1 border-b border-border-subtle last:border-0">
                  <div>
                    <div className="text-primary">{zone.label}</div>
                    <div className="text-xs text-secondary">Arány: {zone.rate.toFixed(1)}% • Hatékonyság: {zone.pct.toFixed(1)}%</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className={zone.rateDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                      {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp ráta
                    </div>
                    <div className={zone.pctDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                      {zone.pctDeltaVsLeague >= 0 ? '+' : ''}{zone.pctDeltaVsLeague.toFixed(1)} pp liga vs
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted">Nincs elég saját shot-profile minta.</div>}
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Ellenfél zónafegyverek</div>
              {shotProfileContext.opponentTopZones.length > 0 ? shotProfileContext.opponentTopZones.map(zone => (
                <div key={`opp-shot-zone-${zone.label}`} className="flex items-center justify-between py-1 border-b border-border-subtle last:border-0">
                  <div>
                    <div className="text-primary">{zone.label}</div>
                    <div className="text-xs text-secondary">Arány: {zone.rate.toFixed(1)}% • Hatékonyság: {zone.pct.toFixed(1)}%</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className={zone.rateDeltaVsLeague >= 0 ? 'text-orange' : 'text-secondary'}>
                      {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp ráta
                    </div>
                    <div className={zone.pctDeltaVsLeague >= 0 ? 'text-orange' : 'text-secondary'}>
                      {zone.pctDeltaVsLeague >= 0 ? '+' : ''}{zone.pctDeltaVsLeague.toFixed(1)} pp liga vs
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted">Nincs elég ellenfél shot-profile minta.</div>}
            </div>
          </div>
          {(shotProfileContext.notes.length > 0 || shotProfileContext.defenseNotes.length > 0 || shotProfileContext.clashZones.length > 0) && (
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2 space-y-1">
              {shotProfileContext.notes.map(note => (
                <div key={note} className="text-xs text-secondary">• {note}</div>
              ))}
              {shotProfileContext.defenseNotes.map(note => (
                <div key={note} className="text-xs text-warning">• {note}</div>
              ))}
              {shotProfileContext.clashZones.length > 0 && (
                <div className="text-xs text-warning">
                  Közös hangsúlyzónák: {shotProfileContext.clashZones.join(', ')}
                </div>
              )}
            </div>
          )}
          </div>
        )}

        <div className="space-y-4">
          <div className="p-3 bg-surface-2/50 rounded-lg">
            <div className="text-sm text-secondary font-medium mb-2">Kulcsjátékosok</div>
            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3 mb-4">
              {[
                {
                  key: 'own',
                  title: ownLabel,
                  accentClass: 'border-positive/30 bg-positive/10',
                  groups: pregameReport.ownKeyPlayers,
                },
                {
                  key: 'opponent',
                  title: opponentLabel,
                  accentClass: 'border-orange/30 bg-orange/10',
                  groups: pregameReport.keyPlayers,
                },
              ].map(section => (
                <div key={section.key} className={`rounded-md border p-3 space-y-2 ${section.accentClass}`}>
                  <div className="text-xs uppercase tracking-wide text-secondary">{section.title}</div>
                  <div className="text-xs text-secondary">Pontfelelősök: <span className="text-primary">{section.groups.primaryScorers.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Szervezők: <span className="text-primary">{section.groups.primaryPlaymakers.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Stretch: <span className="text-primary">{section.groups.stretchThreats.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Mismatch: <span className="text-primary">{section.groups.mismatchCandidates.join(', ') || '-'}</span></div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
              {combinedKeyPlayerCards.map(item => {
                const player = item.card;
                return (
                  <div key={`${item.teamKey}-${player.playerId}`} className={`rounded-md border p-3 space-y-2 ${item.accentClass}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] uppercase tracking-wide text-muted">{item.teamLabel}</div>
                        <div className="text-sm font-medium text-primary">{player.name}</div>
                        <div className="text-[11px] text-muted">{player.positionLabel} • {player.attempts} kísérlet</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-muted">FG%</div>
                        <div className="text-sm text-warning">{player.fgPct.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {player.topZones.map(zone => (
                        <Badge
                          key={`${item.teamKey}-${player.playerId}-${zone.label}`}
                          variant="secondary"
                          className="border border-border-subtle bg-surface-2/70 text-[11px] text-primary"
                        >
                          {zone.label} {zone.rate.toFixed(0)}%
                        </Badge>
                      ))}
                    </div>
                    <div className="text-[11px] text-secondary">{player.profileNote} • {player.sampleNote}</div>
                    <div className="space-y-2">
                      {player.zones.map(zone => (
                        <div key={`${item.teamKey}-${player.playerId}-${zone.key}`} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-secondary">{zone.label}</span>
                            <span className="text-muted">{zone.attempts} kís.</span>
                          </div>
                          <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                            <div
                              className={`${zone.fillClass} h-full rounded-full`}
                              style={{ width: `${zone.attempts > 0 ? Math.max(zone.rate, 6) : 0}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-muted">Ráta {zone.rate.toFixed(1)}% • FG {zone.pct.toFixed(1)}%</span>
                            <span className={zone.rateDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                              {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp liga
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {pregameKeyMatchups.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="text-sm text-secondary font-medium">Kritikus párosítások</div>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                  {pregameKeyMatchups.map(item => (
                    <div key={`${item.title}-${item.ownPlayer}-${item.opponentPlayer}`} className="rounded-md border border-border-subtle bg-surface-2/40 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm text-primary font-medium">{item.title}</div>
                        <div className={`text-[11px] px-2 py-1 rounded-full border ${
                          item.edge === 'own'
                            ? 'border-positive/30 bg-positive/15 text-positive'
                            : item.edge === 'opponent'
                              ? 'border-negative/30 bg-negative/15 text-negative'
                              : 'border-border-subtle bg-surface-2 text-secondary'
                        }`}>
                          {item.edge === 'own' ? 'Saját él' : item.edge === 'opponent' ? 'Ellenfél él' : 'Kiegyenlített'}
                        </div>
                      </div>
                      <div className="text-xs text-secondary">{item.ownPlayer} vs {item.opponentPlayer}</div>
                      <div className="text-xs text-secondary">{item.summary}</div>
                      <div className="text-xs text-warning">Taktikai kulcs: {item.tacticalNote}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Fókuszpontok</div>
              {topFocusPoints.length > 0 ? (
                <div className="space-y-2">
                  {topFocusPoints.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)}
                  {secondaryFocusPoints.length > 0 && (
                    <div className="pt-2 border-t border-border-subtle text-xs text-muted">
                      További pontok: {secondaryFocusPoints.join(' • ')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-secondary">Nincs kiemelt fókuszpont.</div>
              )}
            </div>

            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Kockázati térkép</div>
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Fő veszélyek</div>
                  {pregameReport.threats.length > 0 ? (
                    pregameReport.threats.map(item => <div key={item} className="text-primary">• {item}</div>)
                  ) : (
                    <div className="text-secondary">Kiegyensúlyozott fegyvertár, extrém veszély nélkül.</div>
                  )}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Feltételes sebezhetőségek</div>
                  {pregameReport.vulnerabilities.length > 0 ? (
                    <>
                      {pregameReport.vulnerabilities.map(item => <div key={item} className="text-primary">• {item}</div>)}
                      {pregameVulnerabilityPlaybook && (
                        <div className="mt-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning space-y-1">
                          <div>
                            {pregameVulnerabilityPlaybook.title} ({ownLabel} kiharcolt FTA/FGA {pregameVulnerabilityPlaybook.ownFtRatePct.toFixed(1)}% · {opponentLabel} által engedett {pregameVulnerabilityPlaybook.opponentFtRatePct.toFixed(1)}%)
                          </div>
                          {pregameVulnerabilityPlaybook.actions.map(action => (
                            <div key={action}>• {action}</div>
                          ))}
                          <div className="text-warning">Várható hatás: {pregameVulnerabilityPlaybook.expectedImpact}</div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-secondary">Matchupfüggő, rendszerszintű rés nem látszik.</div>
                  )}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Saját kockázati pontok</div>
                  {riskFlags.length > 0 ? (
                    riskFlags.map(item => <div key={item} className="text-primary">• {item}</div>)
                  ) : (
                    <div className="text-secondary">Általános faultterhelés- és lepattanó-kontroll figyelmeztetés, konkrét riasztás nélkül.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs uppercase tracking-[0.18em] text-muted px-1">Interaktív modellezés</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">Támadó-védő profil mutatók</div>
          <ResponsiveContainer width="100%" height={248}>
            <BarChart data={pregameStyleMetricChartData} margin={{ top: 8, right: 8, left: 8, bottom: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
              <XAxis dataKey="label" {...pregameXAxisProps} />
              <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                  border: `1px solid ${CHART_GRID.stroke}`,
                  borderRadius: '8px',
                  color: CHART_COLORS.primary,
                }}
              />
              <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
              <Bar dataKey="own" name={ownLabel} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
              <Bar dataKey="opponent" name={opponentLabel} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="text-xs text-muted mt-1">
            Tempó, tripla-, TO- és FT-mutatók összevetése gyors meccsképhez.
          </div>
        </div>

        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="text-sm text-secondary font-medium">Interaktív fókusz prioritás</div>
          <div className="text-xs text-secondary">Súlyozd a meccsterv hangsúlyait; a kontrollált és a magas varianciás forgatókönyv azonnal újraszámolódik.</div>
          <div className="space-y-2 text-xs text-secondary">
            <label className="block">
              <div className="flex justify-between mb-1"><span>Labdanyomás</span><span>{pressureWeight}%</span></div>
              <input
                type="range"
                min={0}
                max={100 - perimeterWeight}
                step={1}
                value={pressureWeight}
                onChange={event => setPregamePressureWeight(Math.min(Number(event.target.value), 100 - perimeterWeight))}
                className="w-full accent-warning"
              />
            </label>
            <label className="block">
              <div className="flex justify-between mb-1"><span>Periméter kontroll</span><span>{perimeterWeight}%</span></div>
              <input
                type="range"
                min={0}
                max={100 - pressureWeight}
                step={1}
                value={perimeterWeight}
                onChange={event => setPregamePerimeterWeight(Math.min(Number(event.target.value), 100 - pressureWeight))}
                className="w-full accent-cyan"
              />
            </label>
            <div className="flex justify-between"><span>Festék kontroll (auto)</span><span>{paintWeight}%</span></div>
          </div>
          <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 text-xs text-secondary space-y-1">
            <div>Slider-hatás: labdanyomás emelése a press, visszazárás és TO-kontroll hangsúlyát növeli.</div>
            <div>Periméter kontroll emelése a closeout-fegyelmet és a tiszta triplahelyzetek elvételét priorizálja.</div>
            <div>Festék kontroll emelése a help-rotációt, rim protectiont és belső segítséget tolja előtérbe.</div>
            {recommendedFocusPreset && (
              <div className="text-warning">
                Ajánlott preset ehhez a matchuphoz: {recommendedFocusPreset.label} ({recommendedFocusPreset.pressure}-{recommendedFocusPreset.perimeter}-{recommendedFocusPreset.paint}).
              </div>
            )}
            {(controlledScenario || highVarianceScenario) && (
              <div className="text-secondary">
                Aktuális hatás: kontrollált forgatókönyv {controlledScenario ? `${controlledScenario.deltaVsBase >= 0 ? '+' : ''}${controlledScenario.deltaVsBase.toFixed(1)} pp` : 'n.a.'}, magas variancia {highVarianceScenario ? `${highVarianceScenario.deltaVsBase >= 0 ? '+' : ''}${highVarianceScenario.deltaVsBase.toFixed(1)} pp` : 'n.a.'} az alapmodellhez képest.
              </div>
            )}
          </div>

          <ResponsiveContainer width="100%" height={128}>
            <BarChart data={focusWeightBars} layout="vertical" margin={{ top: 6, right: 10, left: 18, bottom: 6 }}>
              <XAxis type="number" domain={[0, 100]} stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
              <YAxis dataKey="label" type="category" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} width={108} />
              <Tooltip
                contentStyle={{
                  backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                  border: `1px solid ${CHART_GRID.stroke}`,
                  borderRadius: '8px',
                  color: CHART_COLORS.primary,
                }}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {focusWeightBars.map(item => (
                  <Cell key={`priority-${item.label}`} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {efficiencyBaseline && efficiencyModel && (
        <div className="p-3 bg-surface-2/50 rounded-lg space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-sm text-secondary font-medium">Hatékonysági sandbox</div>
              <div className="text-xs text-muted mt-1">
                Szezonos 2PA, 3PA és FTA volumen mellett modellezi, mennyit mozdít a ponttermelésen a dobáshatékonyság változása.
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-8 border-border-subtle bg-surface-1/60 text-primary"
              onClick={() => setPregameEfficiencyInputs({
                ownPossessions: efficiencyBaseline.own.possessions,
                ownThreeSharePct: efficiencyBaseline.own.threeSharePct,
                ownFtRatePct: efficiencyBaseline.own.ftRatePct,
                ownTovRatePct: efficiencyBaseline.own.tovRatePct,
                ownOrebBonusPct: efficiencyBaseline.own.orebBonusPct,
                ownTwoPct: efficiencyBaseline.own.twoPct,
                ownThreePct: efficiencyBaseline.own.threePct,
                ownFtPct: efficiencyBaseline.own.ftPct,
                opponentPossessions: efficiencyBaseline.opponent.possessions,
                opponentThreeSharePct: efficiencyBaseline.opponent.threeSharePct,
                opponentFtRatePct: efficiencyBaseline.opponent.ftRatePct,
                opponentTovRatePct: efficiencyBaseline.opponent.tovRatePct,
                opponentOrebBonusPct: efficiencyBaseline.opponent.orebBonusPct,
                opponentTwoPct: efficiencyBaseline.opponent.twoPct,
                opponentThreePct: efficiencyBaseline.opponent.threePct,
                opponentFtPct: efficiencyBaseline.opponent.ftPct,
              })}
            >
              Alaphelyzet visszaállítása
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Várható nettó pontkülönbség</div>
              <div className={`mt-1 text-lg font-semibold ${efficiencyModel.netExpectedPoints >= 0 ? 'text-positive' : 'text-negative'}`}>
                {efficiencyModel.netExpectedPoints >= 0 ? '+' : ''}{efficiencyModel.netExpectedPoints.toFixed(1)}
              </div>
              <div className="text-muted">fix volumen, állított hatékonyság</div>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Ellenfél pontcsökkentés</div>
              <div className="mt-1 text-lg font-semibold text-cyan">{efficiencyModel.opponentSuppression.toFixed(1)}</div>
              <div className="text-muted">pont/meccs a bázishoz képest</div>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Nettó eltolás</div>
              <div className={`mt-1 text-lg font-semibold ${efficiencyModel.netDeltaVsBaseline >= 0 ? 'text-positive' : 'text-negative'}`}>
                {efficiencyModel.netDeltaVsBaseline >= 0 ? '+' : ''}{efficiencyModel.netDeltaVsBaseline.toFixed(1)}
              </div>
              <div className="text-muted">pont/meccs a bázis sandboxhoz képest</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {
                label: ownLabel,
                toneClass: 'accent-positive',
                baseline: efficiencyBaseline.own,
                projection: efficiencyModel.own,
                values: {
                  possessions: pregameEfficiencyInputs.ownPossessions,
                  threeSharePct: pregameEfficiencyInputs.ownThreeSharePct,
                  ftRatePct: pregameEfficiencyInputs.ownFtRatePct,
                  tovRatePct: pregameEfficiencyInputs.ownTovRatePct,
                  orebBonusPct: pregameEfficiencyInputs.ownOrebBonusPct,
                  twoPct: pregameEfficiencyInputs.ownTwoPct,
                  threePct: pregameEfficiencyInputs.ownThreePct,
                  ftPct: pregameEfficiencyInputs.ownFtPct,
                },
                onPossessions: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownPossessions: value })),
                onThreeSharePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownThreeSharePct: value })),
                onFtRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownFtRatePct: value })),
                onTovRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownTovRatePct: value })),
                onOrebBonusPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownOrebBonusPct: value })),
                onTwoPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownTwoPct: value })),
                onThreePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownThreePct: value })),
                onFtPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownFtPct: value })),
              },
              {
                label: opponentLabel,
                toneClass: 'accent-orange',
                baseline: efficiencyBaseline.opponent,
                projection: efficiencyModel.opponent,
                values: {
                  possessions: pregameEfficiencyInputs.opponentPossessions,
                  threeSharePct: pregameEfficiencyInputs.opponentThreeSharePct,
                  ftRatePct: pregameEfficiencyInputs.opponentFtRatePct,
                  tovRatePct: pregameEfficiencyInputs.opponentTovRatePct,
                  orebBonusPct: pregameEfficiencyInputs.opponentOrebBonusPct,
                  twoPct: pregameEfficiencyInputs.opponentTwoPct,
                  threePct: pregameEfficiencyInputs.opponentThreePct,
                  ftPct: pregameEfficiencyInputs.opponentFtPct,
                },
                onPossessions: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentPossessions: value })),
                onThreeSharePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentThreeSharePct: value })),
                onFtRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentFtRatePct: value })),
                onTovRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentTovRatePct: value })),
                onOrebBonusPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentOrebBonusPct: value })),
                onTwoPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentTwoPct: value })),
                onThreePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentThreePct: value })),
                onFtPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentFtPct: value })),
              },
            ].map(teamSandbox => (
              <div key={teamSandbox.label} className="rounded-lg border border-border-subtle bg-surface-2/40 p-3 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-primary">{teamSandbox.label}</div>
                    <div className="text-xs text-muted mt-1">
                        Bázis: {teamSandbox.baseline.possessions.toFixed(1)} poss • {teamSandbox.baseline.twoPA.toFixed(1)} 2PA • {teamSandbox.baseline.threePA.toFixed(1)} 3PA • {teamSandbox.baseline.fta.toFixed(1)} FTA
                    </div>
                  </div>
                  <div className="text-right text-xs text-secondary">
                    <div>Valós PPG: {teamSandbox.baseline.actualPointsPerGame.toFixed(1)}</div>
                      <div>Bázis PPP: {teamSandbox.baseline.ppp.toFixed(3)}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-secondary">
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>Possz./meccs</span><span>{teamSandbox.values.possessions.toFixed(1)}</span></div>
                      <input
                        type="range"
                        min={55}
                        max={85}
                        step={0.5}
                        value={teamSandbox.values.possessions}
                        onChange={event => teamSandbox.onPossessions(Number(event.target.value))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>3PA arány</span><span>{teamSandbox.values.threeSharePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={15}
                        max={65}
                        step={0.5}
                        value={teamSandbox.values.threeSharePct}
                        onChange={event => teamSandbox.onThreeSharePct(clampPercent(Number(event.target.value), 15, 65))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                      <div className="mt-1 text-[11px] text-muted">
                        2PA arány automatikusan: {(100 - teamSandbox.values.threeSharePct).toFixed(1)}%
                      </div>
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>FT rate</span><span>{teamSandbox.values.ftRatePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={10}
                        max={55}
                        step={0.5}
                        value={teamSandbox.values.ftRatePct}
                        onChange={event => teamSandbox.onFtRatePct(clampPercent(Number(event.target.value), 10, 55))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>TO%</span><span>{teamSandbox.values.tovRatePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={7}
                        max={25}
                        step={0.5}
                        value={teamSandbox.values.tovRatePct}
                        onChange={event => teamSandbox.onTovRatePct(clampPercent(Number(event.target.value), 7, 25))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>OREB bónusz</span><span>{teamSandbox.values.orebBonusPct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={0}
                        max={15}
                        step={0.5}
                        value={teamSandbox.values.orebBonusPct}
                        onChange={event => teamSandbox.onOrebBonusPct(clampPercent(Number(event.target.value), 0, 15))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>2P%</span><span>{teamSandbox.values.twoPct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={35}
                      max={75}
                      step={0.5}
                      value={teamSandbox.values.twoPct}
                      onChange={event => teamSandbox.onTwoPct(clampPercent(Number(event.target.value), 35, 75))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>3P%</span><span>{teamSandbox.values.threePct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={20}
                      max={50}
                      step={0.5}
                      value={teamSandbox.values.threePct}
                      onChange={event => teamSandbox.onThreePct(clampPercent(Number(event.target.value), 20, 50))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>FT%</span><span>{teamSandbox.values.ftPct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={55}
                      max={90}
                      step={0.5}
                      value={teamSandbox.values.ftPct}
                      onChange={event => teamSandbox.onFtPct(clampPercent(Number(event.target.value), 55, 90))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Várható pont</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.expectedPoints.toFixed(1)}</div>
                    <div className={teamSandbox.projection.deltaPoints >= 0 ? 'text-positive' : 'text-negative'}>
                      {teamSandbox.projection.deltaPoints >= 0 ? '+' : ''}{teamSandbox.projection.deltaPoints.toFixed(1)} vs bázis
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Származtatott eFG%</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.efg.toFixed(1)}%</div>
                    <div className={teamSandbox.projection.deltaEfg >= 0 ? 'text-positive' : 'text-negative'}>
                      {teamSandbox.projection.deltaEfg >= 0 ? '+' : ''}{teamSandbox.projection.deltaEfg.toFixed(1)} pp vs bázis
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">PPP</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.ppp.toFixed(3)}</div>
                    <div className="text-muted">{teamSandbox.projection.possessions.toFixed(1)} poss alapján</div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Kísérletmix</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.twoPA.toFixed(1)} / {teamSandbox.projection.threePA.toFixed(1)}</div>
                    <div className="text-muted">
                      2PA / 3PA • {(100 - teamSandbox.projection.threeSharePct).toFixed(1)}% / {teamSandbox.projection.threeSharePct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-muted leading-relaxed">
            Ez a blokk továbbra sem teljes meccs-előrejelzés, hanem expected possessions sandbox. A ponttermelés a possz./meccs, a 3PA arány, a FT rate, a TO% és az OREB bónusz alapján számolt várható dobásvolumenből épül fel, így már a lehetőségek és a hatékonyság együtt mozgatják a kimenetet.
          </div>
        </div>
      )}

      {scenarioChartData.length > 0 && (
        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="text-sm text-secondary font-medium">Forgatókönyv-modellezés</div>
          <ResponsiveContainer width="100%" height={248}>
            <BarChart data={scenarioChartData} margin={{ top: 8, right: 8, left: 8, bottom: 14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
              <XAxis dataKey="label" {...pregameXAxisProps} />
              <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                  border: `1px solid ${CHART_GRID.stroke}`,
                  borderRadius: '8px',
                  color: CHART_COLORS.primary,
                }}
              />
              <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
              <Bar dataKey="ownPct" name={ownLabel} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
              <Bar dataKey="opponentPct" name={opponentLabel} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="space-y-2">
            {adjustedScenarioOutcomes.map(item => (
              <div
                key={item.key}
                className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2 text-xs text-secondary"
              >
                <div className="flex items-center justify-between">
                  <span className="text-primary font-mono tabular-nums font-medium">{item.label}</span>
                  <span className={item.deltaVsBase >= 0 ? 'text-positive' : 'text-negative'}>
                    {item.deltaVsBase >= 0 ? '+' : ''}{item.deltaVsBase.toFixed(1)} pp vs alap
                    {Math.abs(item.deltaVsBase - item.modelDeltaVsBase) >= 0.05 && (
                      <span className="text-secondary"> (modell: {item.modelDeltaVsBase >= 0 ? '+' : ''}{item.modelDeltaVsBase.toFixed(1)}, fókuszsúlyokkal módosítva)</span>
                    )}
                  </span>
                </div>
                <div className="mt-1 text-secondary">{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {calibrationDiagnostics && calibrationChartData.length > 0 && (
        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-secondary font-medium">Kalibrációs diagnosztika</div>
            <div
              className={`text-xs px-2 py-1 rounded-full border ${
                calibrationDiagnostics.overallIntensity >= 70
                  ? 'bg-negative/15 border-negative/40 text-negative'
                  : calibrationDiagnostics.overallIntensity >= 45
                    ? 'bg-warning/15 border-warning/40 text-warning'
                    : 'bg-positive/15 border-positive/40 text-positive'
              }`}
            >
              Össz-intenzitás: {calibrationDiagnostics.overallIntensity.toFixed(1)}
            </div>
          </div>
          <div className="text-xs text-secondary">
            {calibrationDiagnostics.scaleLabel ?? '0-100 matchup-intenzitás skála'} • {overallIntensityLabel ? `${overallIntensityLabel} nehézségű matchup.` : ''} {calibrationDiagnostics.summary ?? ''}
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={calibrationChartData} layout="vertical" margin={{ top: 8, right: 10, left: 18, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
              <XAxis type="number" domain={[0, 100]} stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
              <YAxis dataKey="label" type="category" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} width={188} />
              <Tooltip
                contentStyle={{
                  backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                  border: `1px solid ${CHART_GRID.stroke}`,
                  borderRadius: '8px',
                  color: CHART_COLORS.primary,
                }}
              />
              <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                {calibrationChartData.map(item => (
                  <Cell
                    key={`calibration-${item.label}`}
                    fill={item.score >= 70 ? CHART_COLORS.negative : item.score >= 45 ? CHART_COLORS.warning : CHART_COLORS.positive}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs">
            {calibrationChartData.map(item => (
              <div key={`calibration-detail-${item.label}`} className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-primary">{item.label}</span>
                  <span className={item.score >= 70 ? 'text-negative' : item.score >= 45 ? 'text-warning' : 'text-positive'}>
                    {item.score.toFixed(1)} • {item.note}
                  </span>
                </div>
                {item.context && <div className="text-muted mt-1">{item.context}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 bg-surface-2/50 rounded-lg">
      <div className="text-sm text-secondary font-medium mb-2">Poszt-összehasonlítás (VAL/36)</div>
      {(() => {
        const positionLabels: Record<string, string> = {
          PG: 'Irányító',
          SG: 'Dobó',
          SF: 'Bedobó',
          PF: 'Erőcsatár',
          C: 'Center',
        };
        const positionComparisonChart = pregameReport.positionComparison.map(item => ({
          ...item,
          label: positionLabels[item.position] ?? item.position,
        }));
        return (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={positionComparisonChart} margin={{ top: 8, right: 8, left: 8, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                <XAxis dataKey="label" {...pregameXAxisProps} />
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
                <Bar dataKey="ownValPer36" name="Saját csapat" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                <Bar dataKey="oppValPer36" name="Ellenfél" fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {positionComparisonChart.map(item => {
                const deltaLabel = `${item.deltaValPer36 >= 0 ? '+' : ''}${item.deltaValPer36.toFixed(1)} VAL/36`;
                let tone = 'text-secondary';
                let label = `Kiegyenlített (${deltaLabel})`;
                let container = 'bg-surface-1/60 border border-border-subtle';

                if (item.matchupFlag === 'critical_disadvantage') {
                  tone = 'text-negative';
                  label = `Kritikus hátrány (${deltaLabel})`;
                  container = 'bg-negative/15 border border-negative/40';
                } else if (item.matchupFlag === 'clear_advantage') {
                  tone = 'text-positive';
                  label = `Egyértelmű előny (${deltaLabel})`;
                  container = 'bg-positive/15 border border-positive/40';
                } else if (item.deltaValPer36 >= 2) {
                  tone = 'text-positive';
                  label = `Saját előny (${deltaLabel})`;
                } else if (item.deltaValPer36 <= -2) {
                  tone = 'text-negative';
                  label = `Ellenfél előny (${deltaLabel})`;
                }

                return (
                  <div
                    key={item.position}
                    className={`${container} flex items-center justify-between rounded-md px-3 py-2`}
                  >
                    <span className="text-primary">{item.label}</span>
                    <span className={tone}>{label}</span>
                  </div>
                );
              })}
            </div>

            {pregameReport.positionComparisonNote && (
              <div className="mt-3 text-xs text-warning bg-warning/10 border border-warning/30 rounded-md px-3 py-2">
                {pregameReport.positionComparisonNote}
              </div>
            )}
          </>
        );
      })()}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">Kockázati forgatókönyvek (mi történik, ha...)</div>
          {riskScenarios.length > 0 ? (
            <div className="space-y-2">
              {riskScenarios.map(item => (
                <div key={item.title} className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary">{item.title}</span>
                    {item.swingPpAtEven < 0 ? (
                      <span className="text-negative font-mono tabular-nums" title={`Modellhatás 50%-os esélynél: ${item.swingPpAtEven.toFixed(1)} pp`}>{item.estimatedOwnSwingPct.toFixed(1)} pp</span>
                    ) : (
                      <span className="text-secondary">nincs swing</span>
                    )}
                  </div>
                  {item.title === BASELINE_RISK_SCENARIO_TITLE && controlledScenarioGuidance ? (
                    <div className="mt-1 space-y-1 text-xs">
                      <div className="text-secondary">Triggerek:</div>
                      {controlledScenarioGuidance.triggers.map(trigger => (
                        <div key={trigger} className="text-secondary">• {trigger}</div>
                      ))}
                      <div className="text-warning mt-1">Azonnali válaszok:</div>
                      {controlledScenarioGuidance.response.map(step => (
                        <div key={step} className="text-warning">• {step}</div>
                      ))}
                      <div className="text-secondary mt-1">{controlledScenarioGuidance.expectedOutcome}</div>
                    </div>
                  ) : (
                    <>
                      <div className="text-xs text-secondary mt-1">Trigger: {item.trigger}</div>
                      <div className="text-xs text-warning mt-1">Azonnali válasz: {item.instantResponse}</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-secondary">Nincs külön kockázati forgatókönyv.</div>
          )}
        </div>

        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">X-faktor számszerűsítés</div>
          {xFactorImpact ? (
            <div className="space-y-2">
              <div className="text-xs text-muted">Ezek a számok swing-potenciált mutatnak kontrollált forgatókönyvben, nem garantált nyereséget.</div>
              <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2 text-sm text-primary">
                Elsődleges x-faktor hatás: <span className="text-positive">+{xFactorImpact.primaryDeltaPct.toFixed(1)}%</span>
              </div>
              <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2 text-sm text-primary">
                Másodlagos x-faktor hatás: <span className="text-positive">+{xFactorImpact.secondaryDeltaPct.toFixed(1)}%</span>
              </div>
              <div className="bg-surface-1/60 border border-border-subtle rounded-md px-3 py-2 text-sm text-primary">
                Kombinált modellhatás: <span className="text-positive">+{xFactorImpact.combinedDeltaPct.toFixed(1)}%</span>
                {xFactorImpact.controlledScenarioCapped && xFactorImpact.controlledScenarioDeltaPct !== undefined && (
                  <span className="text-secondary"> · a {'92%'}-os modellsáv miatt a kontrollált forgatókönyvben +{xFactorImpact.controlledScenarioDeltaPct.toFixed(1)} pp</span>
                )}
              </div>
              {(() => {
                // A fókuszsúly-csúszkák a modellértéket interaktívan módosítják;
                // csak akkor mutatjuk külön, ha ténylegesen eltér a modelltől.
                const weighted = adjustedScenarioOutcomes.find(item => item.key === 'controlled_tempo');
                const modelDelta = xFactorImpact.controlledScenarioDeltaPct;
                if (!weighted || modelDelta === undefined || Math.abs(weighted.deltaVsBase - modelDelta) < 0.05) return null;
                return (
                  <div className="bg-positive/10 border border-positive/30 rounded-md px-3 py-2 text-xs text-positive">
                    A fókuszsúlyokkal módosított kontrollált forgatókönyv: {weighted.deltaVsBase >= 0 ? '+' : ''}{weighted.deltaVsBase.toFixed(1)} pp vs alap (modell: {modelDelta >= 0 ? '+' : ''}{modelDelta.toFixed(1)} pp).
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="text-sm text-secondary">Nincs számszerűsíthető x-faktor hatás.</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-secondary font-medium mb-2">Saját sérültek / hiányzók</div>
          {pregameReport.injuryContext?.own?.length ? (
            pregameReport.injuryContext.own.map(name => (
              <div key={`own-injury-${name}`} className="text-sm text-primary">
                • {name}
              </div>
            ))
          ) : (
            <div className="text-sm text-secondary">Nincs megjelölt kihagyó.</div>
          )}
        </div>
        <div>
          <div className="text-sm text-secondary font-medium mb-2">Ellenfél sérültek / hiányzók</div>
          {pregameReport.injuryContext?.opponent?.length ? (
            pregameReport.injuryContext.opponent.map(name => (
              <div key={`opp-injury-${name}`} className="text-sm text-primary">
                • {name}
              </div>
            ))
          ) : (
            <div className="text-sm text-secondary">Nincs megjelölt kihagyó.</div>
          )}
        </div>
      </div>

      {advancedPlayers && (
        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="flex items-center gap-2">
            <div className="text-sm text-secondary font-medium">Haladó játékosmutatók (proxy PER / proxy WS)</div>
            <TooltipProvider>
              <UiTooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="h-5 w-5 rounded-full border border-border-subtle text-[11px] text-secondary hover:text-primary hover:border-border-active"
                    aria-label="Haladó mutatók magyarázata"
                  >
                    i
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs leading-relaxed">
                  <div className="space-y-1">
                    <div>
                      Szűrés (dinamikus): saját csapat minimum
                      {' '}{pregameReport.advancedPlayersEligibility?.own.minTotalMinutes ?? 90} összperc,
                      {' '}{pregameReport.advancedPlayersEligibility?.own.minMinutesPerGame ?? 8} perc/meccs,
                      {' '}{pregameReport.advancedPlayersEligibility?.own.minEligibleGames ?? 3} meccs.
                    </div>
                    <div>
                      Ellenfél minimum
                      {' '}{pregameReport.advancedPlayersEligibility?.opponent.minTotalMinutes ?? 90} összperc,
                      {' '}{pregameReport.advancedPlayersEligibility?.opponent.minMinutesPerGame ?? 8} perc/meccs,
                      {' '}{pregameReport.advancedPlayersEligibility?.opponent.minEligibleGames ?? 3} meccs.
                    </div>
                    <div>{PROXY_PER_DEFINITION}</div>
                    <div>{PROXY_WIN_SHARE_DEFINITION}</div>
                    <div>VAL/36: 36 percre normalizált értéktermelés (összehasonlíthatóság miatt).</div>
                  </div>
                </TooltipContent>
              </UiTooltip>
            </TooltipProvider>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted mb-1">{ownLabel}</div>
              <div className="space-y-1">
                {advancedPlayers.own.length > 0 ? advancedPlayers.own.map(player => (
                  <div
                    key={`own-adv-${player.playerId}`}
                    className="grid grid-cols-[1fr_auto_auto] gap-2 items-center bg-surface-1/60 border border-border-subtle rounded-md px-2 py-1 text-xs"
                  >
                    <span className="text-primary">{player.name} <span className="text-muted">({player.minutesPerGame.toFixed(1)} mpg)</span></span>
                    <span className="text-cyan">PER*: {player.proxyPer.toFixed(1)}</span>
                    <span className="text-positive">WS*: {player.proxyWinShare === null ? '–' : player.proxyWinShare.toFixed(2)}</span>
                  </div>
                )) : <div className="text-xs text-muted">Nincs elég adat.</div>}
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted mb-1">{opponentLabel}</div>
              <div className="space-y-1">
                {advancedPlayers.opponent.length > 0 ? advancedPlayers.opponent.map(player => (
                  <div
                    key={`opp-adv-${player.playerId}`}
                    className="grid grid-cols-[1fr_auto_auto] gap-2 items-center bg-surface-1/60 border border-border-subtle rounded-md px-2 py-1 text-xs"
                  >
                    <span className="text-primary">{player.name} <span className="text-muted">({player.minutesPerGame.toFixed(1)} mpg)</span></span>
                    <span className="text-cyan">PER*: {player.proxyPer.toFixed(1)}</span>
                    <span className="text-orange">WS*: {player.proxyWinShare === null ? '–' : player.proxyWinShare.toFixed(2)}</span>
                  </div>
                )) : <div className="text-xs text-muted">Nincs elég adat.</div>}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-muted">
            A PER* és WS* saját, boxscore-alapú proxy mutató, összehasonlító célra.
            {pregameReport.leagueProxyPerAverage != null && (
              <> Ligaátlag PER*: <span className="font-mono tabular-nums text-secondary">{pregameReport.leagueProxyPerAverage.toFixed(1)}</span> (percekkel súlyozva, a listával azonos küszöbbel).</>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-border-subtle pt-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={handleGeneratePregameText}
              disabled={!canGeneratePregameText || isGeneratingPregameText}
              className="bg-ai text-white hover:opacity-90 disabled:opacity-60"
            >
              {isGeneratingPregameText ? 'Pre-game értékelés készítése…' : 'Pre-game GPT értékelés'}
            </Button>
            <div className="text-xs text-secondary">
              Szigorúan adat-alapú, 6 rövid bekezdéses összefoglaló készül.
            </div>
          </div>
          {pregameSaveStatus && (
            <div
              className={`text-xs ${
                pregameSaveStatus.type === 'success'
                  ? 'text-positive'
                  : pregameSaveStatus.type === 'warning'
                    ? 'text-warning'
                    : 'text-negative'
              }`}
            >
              {pregameSaveStatus.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

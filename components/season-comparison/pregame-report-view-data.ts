// A Pre-game riport nézetének helyi kivonatai (H34/F5d2 – a `PregameReportView`-ból, korábban a SeasonComparison
// JSX-ében egy azonnal meghívott függvény törzséből, változatlanul áthelyezve): címkék, esély-szöveg, profil-címkék,
// fókusz-súlyok, forgatókönyv- / kalibrációs / dobásprofil-grafikon adatok, kulcsjátékos-kártyák. Tiszta függvény,
// hookot nem használ; minden rendereléskor újraszámolódik, mint korábban. Nem @core modul.
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { CHART_AXIS, CHART_COLORS } from '@/lib/chart-theme';
import { CONFIDENCE_LABELS } from '@/lib/pregame-scouting';
import { roundValue } from '@/lib/season-comparison-helpers';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameReportViewDataInput = {
  pregameReport: NonNullable<PregameModel['pregameReport']>;
  pregameOwnTeam: PregameModel['pregameOwnTeam'];
  pregameEfficiencyBaseline: PregameModel['pregameEfficiencyBaseline'];
  pregameEfficiencyModel: PregameModel['pregameEfficiencyModel'];
  pregamePressureWeight: PregameModel['pregamePressureWeight'];
  pregamePerimeterWeight: PregameModel['pregamePerimeterWeight'];
  pregameOwnKeyPlayerFingerprints: PregameModel['pregameOwnKeyPlayerFingerprints'];
  pregameOpponentKeyPlayerFingerprints: PregameModel['pregameOpponentKeyPlayerFingerprints'];
  pregameOptimalLineup: PregameModel['pregameOptimalLineup'];
};

export function buildPregameReportViewData({
  pregameReport,
  pregameOwnTeam,
  pregameEfficiencyBaseline,
  pregameEfficiencyModel,
  pregamePressureWeight,
  pregamePerimeterWeight,
  pregameOwnKeyPlayerFingerprints,
  pregameOpponentKeyPlayerFingerprints,
  pregameOptimalLineup,
}: PregameReportViewDataInput) {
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

  return {
    ownLabel,
    opponentLabel,
    favoredTeamLabel,
    probabilitySpread,
    probabilityConfidenceLabel,
    riskFlags,
    riskScenarios,
    xFactorImpact,
    fanSummary,
    advancedPlayers,
    calibrationDiagnostics,
    ownProfile,
    opponentProfile,
    llmContext,
    confidenceReasons,
    shotProfileContext,
    efficiencyBaseline,
    efficiencyModel,
    ownOffenseLabels,
    ownDefenseLabels,
    opponentOffenseLabels,
    opponentDefenseLabels,
    pressureWeight,
    perimeterWeight,
    paintWeight,
    adjustedScenarioOutcomes,
    scenarioChartData,
    calibrationChartData,
    shotProfileChartData,
    shotProfileHeatmapCells,
    offenseDefenseZoneData,
    focusWeightBars,
    overallIntensityLabel,
    recommendedFocusPreset,
    axisLabelMap,
    topFocusPoints,
    secondaryFocusPoints,
    controlledScenario,
    highVarianceScenario,
    pregameXAxisProps,
    zoneChartLabelMap,
    pregameOptimalLineupNarrative,
    combinedKeyPlayerCards,
  };
}

export type PregameReportViewData = ReturnType<typeof buildPregameReportViewData>;

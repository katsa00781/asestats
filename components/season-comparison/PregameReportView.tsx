'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { useGameTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { PregameEfficiencySandbox } from '@/components/season-comparison/PregameEfficiencySandbox';
import { PregameFocusPanel } from '@/components/season-comparison/PregameFocusPanel';
import { PregameMatchupPanel } from '@/components/season-comparison/PregameMatchupPanel';
import { PregameOverviewPanel } from '@/components/season-comparison/PregameOverviewPanel';
import { PregameRiskPlayersPanel } from '@/components/season-comparison/PregameRiskPlayersPanel';
import { PregameScenarioPanels } from '@/components/season-comparison/PregameScenarioPanels';
import { buildPregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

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
 * A Pre-game riport nézete (H34/F5d – a SeasonComparison JSX-ében korábban egy azonnal meghívott függvény): a helyi
 * kivonatokat a `buildPregameReportViewData` számolja (H34/F5d2), a tartalmat 6 alpanel rendereli – összkép, matchup
 * réteg, interaktív modellezés, hatékonysági sandbox, forgatókönyv / kalibráció / poszt-összehasonlítás, kockázatok
 * és játékosok.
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
    pregameOwnTeam,
    pregameEfficiencyBaseline,
    pregameEfficiencyModel,
    pregamePressureWeight,
    pregamePerimeterWeight,
    pregameOwnKeyPlayerFingerprints,
    pregameOpponentKeyPlayerFingerprints,
    pregameOptimalLineup,
  } = model;
  const data = buildPregameReportViewData({
    pregameReport,
    pregameOwnTeam,
    pregameEfficiencyBaseline,
    pregameEfficiencyModel,
    pregamePressureWeight,
    pregamePerimeterWeight,
    pregameOwnKeyPlayerFingerprints,
    pregameOpponentKeyPlayerFingerprints,
    pregameOptimalLineup,
  });

  return (
    <div className="space-y-5">
      <PregameOverviewPanel data={data} model={model} pregameReport={pregameReport} effectiveTeamAnalysis={effectiveTeamAnalysis} />

      <div className="text-xs uppercase tracking-[0.18em] text-muted px-1">Matchup réteg</div>

      <PregameMatchupPanel data={data} model={model} pregameReport={pregameReport} />

      <PregameFocusPanel data={data} model={model} />

      <PregameEfficiencySandbox data={data} model={model} />

      <PregameScenarioPanels data={data} pregameReport={pregameReport} />

      <PregameRiskPlayersPanel data={data} model={model} pregameReport={pregameReport} canGeneratePregameText={canGeneratePregameText} handleGeneratePregameText={handleGeneratePregameText} isGeneratingPregameText={isGeneratingPregameText} pregameSaveStatus={pregameSaveStatus} />
    </div>
  );
}

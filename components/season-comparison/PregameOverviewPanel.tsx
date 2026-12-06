'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameOverviewPanelProps = {
  data: PregameReportViewData;
  model: PregameModel;
  pregameReport: NonNullable<PregameModel['pregameReport']>;
  effectiveTeamAnalysis: ReturnType<typeof useTeamAnalysisModel>['effectiveTeamAnalysis'];
};

/**
 * A Pre-game riport összképe: esély és bizonyosság, döntő tengelyek, fókuszpontok, egymás elleni mérleg, szurkolói
 * összefoglaló, az optimális kezdőötös szövege és az LLM-kontextus.
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameOverviewPanel({ data, model, pregameReport, effectiveTeamAnalysis }: PregameOverviewPanelProps) {
  const {
    axisLabelMap,
    confidenceReasons,
    fanSummary,
    favoredTeamLabel,
    llmContext,
    opponentLabel,
    ownLabel,
    pregameOptimalLineupNarrative,
    probabilityConfidenceLabel,
    probabilitySpread,
    topFocusPoints,
  } = data;
  const {
    pregameHeadToHeadInsight,
    pregameHeadToHeadSummary,
    pregameOptimalLineup,
  } = model;

  return (
    <>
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
    </>
  );
}

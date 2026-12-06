'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { useGameTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { Button } from '@/components/ui/button';
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { BASELINE_RISK_SCENARIO_TITLE, PROXY_PER_DEFINITION, PROXY_WIN_SHARE_DEFINITION } from '@/lib/pregame-scouting';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameRiskPlayersPanelProps = {
  data: PregameReportViewData;
  model: PregameModel;
  pregameReport: NonNullable<PregameModel['pregameReport']>;
  canGeneratePregameText: ReturnType<typeof useTextReports>['canGeneratePregameText'];
  handleGeneratePregameText: ReturnType<typeof useTextReports>['handleGeneratePregameText'];
  isGeneratingPregameText: ReturnType<typeof useTextReports>['isGeneratingPregameText'];
  pregameSaveStatus: ReturnType<typeof useGameTextReports>['pregameSaveStatus'];
};

/**
 * A Pre-game kockázati forgatókönyvei (triggerek, azonnali válaszok), a sérültek / hiányzók, a haladó játékos-
 * mutatók (proxy PER / WS) és az AI pre-game szöveg generálása.
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameRiskPlayersPanel({ data, model, pregameReport, canGeneratePregameText, handleGeneratePregameText, isGeneratingPregameText, pregameSaveStatus }: PregameRiskPlayersPanelProps) {
  const {
    adjustedScenarioOutcomes,
    advancedPlayers,
    opponentLabel,
    ownLabel,
    riskScenarios,
    xFactorImpact,
  } = data;
  const {
    controlledScenarioGuidance,
  } = model;

  return (
    <>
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
    </>
  );
}

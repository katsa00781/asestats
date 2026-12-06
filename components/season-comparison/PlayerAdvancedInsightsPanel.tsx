'use client';

import type { usePlayerSeasonModel } from '@/hooks/season-comparison/usePlayerSeasonModel';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  ThresholdTooltip,
  formatSampleConfidenceLabel,
  getInsightToneClass,
  getSampleConfidenceBadgeClass,
  normalizeSampleConfidence,
} from '@/components/season-comparison/ui-helpers';
import { IMPACT_MIN_COVERAGE, ROLE_MIN_GAMES_FOR_VERDICT } from '@/lib/player-advanced-insights';
import { formatNullableNumber } from '@/lib/season-comparison-helpers';

export type PlayerAdvancedInsightsPanelProps = {
  analysis: NonNullable<ReturnType<typeof usePlayerSeasonModel>['analysis']>;
  playerAdvancedInsights: ReturnType<typeof usePlayerSeasonModel>['playerAdvancedInsights'];
  advancedBlocks: ReturnType<typeof usePlayerSeasonModel>['advancedBlocks'];
};

/**
 * A Játékos fül haladó blokkjai (H34/F5c – változatlanul áthelyezve): dobásminőség, clutch, kontextusos +/-,
 * szerepkör, döntésminőség, stabilitás, matchup, terhelés és a dobásprofil / játéképítés / védekezés / pontszerzés /
 * hatékonyság blokkok.
 */
export function PlayerAdvancedInsightsPanel({ analysis, playerAdvancedInsights, advancedBlocks }: PlayerAdvancedInsightsPanelProps) {
  return (
    <>
      {playerAdvancedInsights && (
        <Card>
          <CardHeader>
            <CardTitle className="font-display uppercase tracking-wide text-primary">Haladó játékos blokkok (új statok)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TooltipProvider delayDuration={120}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">

              {/* 1) Shot quality vs shot making */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">1) Dobásminőség vs kivitelezés</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.shot} />
                  </div>
                  {'confidence' in playerAdvancedInsights.shotQualityVsMaking && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.shotQualityVsMaking.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.shotQualityVsMaking.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.shot.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.shot.text}
                  {'interpretation' in playerAdvancedInsights.shotQualityVsMaking && playerAdvancedInsights.shotQualityVsMaking.interpretation
                    ? ` (${playerAdvancedInsights.shotQualityVsMaking.interpretation})` : ''}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Várt eFG: {formatNullableNumber(playerAdvancedInsights.shotQualityVsMaking.expectedEfg, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Dobástérkép-eFG: {formatNullableNumber(playerAdvancedInsights.shotQualityVsMaking.actualEfg, 1, '%')}</span>
                  <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${Number(playerAdvancedInsights.shotQualityVsMaking.valueAdd ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                    Értéktöbblet: {formatNullableNumber(playerAdvancedInsights.shotQualityVsMaking.valueAdd, 1, ' pp')}
                  </span>
                </div>
                {'coverage' in playerAdvancedInsights.shotQualityVsMaking && playerAdvancedInsights.shotQualityVsMaking.coverage && (
                  <div className={`text-[10px] ${(playerAdvancedInsights.shotQualityVsMaking.coverage.pct ?? 0) < 95 ? 'text-warning' : 'text-secondary'}`}>
                    Minta: a dobástérkép (Hunbasket) {playerAdvancedInsights.shotQualityVsMaking.coverage.mapAttempts} / {playerAdvancedInsights.shotQualityVsMaking.coverage.boxAttempts} mezőnykísérletet és {playerAdvancedInsights.shotQualityVsMaking.coverage.mapMade} / {playerAdvancedInsights.shotQualityVsMaking.coverage.boxMade} találatot tartalmaz ({formatNullableNumber(playerAdvancedInsights.shotQualityVsMaking.coverage.pct, 0, '%')}). A dobástérkép-eFG csak erre a mintára vonatkozik, nem a szezon-eFG.
                  </div>
                )}
                {playerAdvancedInsights.shotQualityVsMaking.zoneAdds.length > 0 && (
                  <div className="text-[10px] text-muted">
                    Zóna delta: {playerAdvancedInsights.shotQualityVsMaking.zoneAdds.slice(0, 3).map(item => `${item.label} ${item.delta >= 0 ? '+' : ''}${item.delta.toFixed(1)}`).join(' • ')}
                  </div>
                )}
              </div>

              {/* 2) Clutch identitás */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">2) Clutch identitás</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.clutch} />
                  </div>
                  {'confidence' in playerAdvancedInsights.clutchIdentity && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.clutchIdentity.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.clutchIdentity.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.clutch.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.clutch.text}
                  {'roleNote' in playerAdvancedInsights.clutchIdentity && playerAdvancedInsights.clutchIdentity.roleNote
                    ? ` ${playerAdvancedInsights.clutchIdentity.roleNote}` : ''}
                </p>
                {playerAdvancedInsights.clutchIdentity.games === 0 && (
                  <div className="text-[10px] text-negative font-semibold">Nincs clutch minta – adatok tájékoztató jellegűek.</div>
                )}
                {'sampleWarning' in playerAdvancedInsights.clutchIdentity && playerAdvancedInsights.clutchIdentity.sampleWarning && (
                  <div className="text-[10px] text-warning font-semibold">{playerAdvancedInsights.clutchIdentity.sampleWarning}</div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Minta: {playerAdvancedInsights.clutchIdentity.games} meccs</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Usage: {formatNullableNumber(playerAdvancedInsights.clutchIdentity.usagePct, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TS%: {formatNullableNumber(playerAdvancedInsights.clutchIdentity.tsPct, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TOV%: {formatNullableNumber(playerAdvancedInsights.clutchIdentity.tovPct, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">AST/TO: {formatNullableNumber(playerAdvancedInsights.clutchIdentity.astTo, 2)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">PPP: {formatNullableNumber(playerAdvancedInsights.clutchIdentity.ppp, 3)}</span>
                </div>
              </div>

              {/* 3) Kontextusos +/- (lineup) */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">3) Kontextusos +/- (lineup)</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.impact} />
                  </div>
                  {'confidence' in playerAdvancedInsights.plusMinusContext && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.plusMinusContext.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.plusMinusContext.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.impact.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.impact.text}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Pályán: {formatNullableNumber(playerAdvancedInsights.plusMinusContext.onNet40, 1)} net/40</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Pályán kívül: {formatNullableNumber(playerAdvancedInsights.plusMinusContext.offNet40, 1)} net/40</span>
                  <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${Number(playerAdvancedInsights.plusMinusContext.delta ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                    On/Off delta: {formatNullableNumber(playerAdvancedInsights.plusMinusContext.delta, 1)}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${(playerAdvancedInsights.plusMinusContext.coveragePct ?? 0) < IMPACT_MIN_COVERAGE * 100 ? 'text-warning' : 'text-muted'}`}>Minta: {playerAdvancedInsights.plusMinusContext.lineupMinutes.toFixed(0)} / {playerAdvancedInsights.plusMinusContext.playedMinutes} játszott perc ({playerAdvancedInsights.plusMinusContext.coveragePct}%)</span>
                </div>
                {playerAdvancedInsights.plusMinusContext.topPair && (
                  <div className="text-[10px] text-muted">
                    Legjobb páros: {playerAdvancedInsights.plusMinusContext.topPair.label} ({playerAdvancedInsights.plusMinusContext.topPair.netPer40.toFixed(1)} net/40)
                  </div>
                )}
              </div>

              {/* 4) Szerepkör-hatékonyság */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">4) Szerepkör-hatékonyság</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.role} />
                  </div>
                  {'confidence' in playerAdvancedInsights.roleEfficiency && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.roleEfficiency.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.roleEfficiency.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.role.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.role.text}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Ball-handler TS/PPP: {formatNullableNumber(playerAdvancedInsights.roleEfficiency.ballHandlerTs, 1, '%')} / {formatNullableNumber(playerAdvancedInsights.roleEfficiency.ballHandlerPpp, 3)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Off-ball TS/PPP: {formatNullableNumber(playerAdvancedInsights.roleEfficiency.offBallTs, 1, '%')} / {formatNullableNumber(playerAdvancedInsights.roleEfficiency.offBallPpp, 3)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Rim nyomás TS%: {formatNullableNumber(playerAdvancedInsights.roleEfficiency.rimPressureTs, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Magas 3PA TS%: {formatNullableNumber(playerAdvancedInsights.roleEfficiency.highThreeTs, 1, '%')}</span>
                </div>
                {'ballHandlerSample' in playerAdvancedInsights.roleEfficiency && 'offBallSample' in playerAdvancedInsights.roleEfficiency && (
                  <div className="text-[10px] text-muted">Minta: ball-handler {playerAdvancedInsights.roleEfficiency.ballHandlerSample} • off-ball {playerAdvancedInsights.roleEfficiency.offBallSample} • magas 3PA {playerAdvancedInsights.roleEfficiency.highThreeSample} • gyűrűnyomás {playerAdvancedInsights.roleEfficiency.rimPressureSample} meccs; a verdiktbe csak a legalább {ROLE_MIN_GAMES_FOR_VERDICT} meccses csoport számít.</div>
                )}
              </div>

              {/* 5) Döntésminőség index */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">5) Döntésminőség index</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.decision} />
                  </div>
                  {'confidence' in playerAdvancedInsights.decisionQuality && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.decisionQuality.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.decisionQuality.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.decision.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.decision.text}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-cyan font-semibold">{playerAdvancedInsights.decisionQuality.score.toFixed(1)} / 100 — {playerAdvancedInsights.decisionQuality.tier}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">AST/TO: {playerAdvancedInsights.decisionQuality.astTo.toFixed(2)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TOV%: {playerAdvancedInsights.decisionQuality.tovPct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Midrange arány: {playerAdvancedInsights.decisionQuality.midRate.toFixed(1)}%</span>
                </div>
              </div>

              {/* 6) Stabilitás és hullámzás */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">6) Stabilitás és hullámzás</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.stability} />
                  </div>
                  {'confidence' in playerAdvancedInsights.stability && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.stability.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.stability.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.stability.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.stability.text}
                </p>
                <div className="text-[10px] text-muted">
                  Skála: 0 = meccsről meccsre egyenletes, 100 = erősen hullámzó (TS-, PPP- és TO-szórásból). Posztküszöb ({analysis?.position}): legfeljebb {playerAdvancedInsights.positionThresholds.stabilityGood} stabil, {playerAdvancedInsights.positionThresholds.stabilityRisk} fölött hullámzó.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Volatilitás: {playerAdvancedInsights.stability.volatility.toFixed(1)} / 100 (magasabb = hullámzóbb)</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TS szórás: {playerAdvancedInsights.stability.tsStd.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">PPP szórás: {playerAdvancedInsights.stability.pppStd.toFixed(3)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TO szórás: {playerAdvancedInsights.stability.tovStd.toFixed(1)} pp</span>
                  <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${playerAdvancedInsights.stability.trend >= 0 ? 'text-positive' : 'text-negative'}`}>
                    Trend (TS): {playerAdvancedInsights.stability.trend >= 0 ? '+' : ''}{playerAdvancedInsights.stability.trend.toFixed(1)} pp
                  </span>
                </div>
              </div>

              {/* 7) Matchup érzékenység */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">7) Matchup érzékenység</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.matchup} />
                  </div>
                  {'confidence' in playerAdvancedInsights.matchupSensitivity && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.matchupSensitivity.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.matchupSensitivity.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.matchup.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.matchup.text}
                  {'interpretation' in playerAdvancedInsights.matchupSensitivity && playerAdvancedInsights.matchupSensitivity.interpretation
                    ? ` (${playerAdvancedInsights.matchupSensitivity.interpretation})` : ''}
                </p>
                {playerAdvancedInsights.matchupSensitivity.available ? (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Erős véd. TS/PPP: {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.strongTs, 1, '%')} / {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.strongPpp, 3)}{'strongGames' in playerAdvancedInsights.matchupSensitivity ? ` (${playerAdvancedInsights.matchupSensitivity.strongGames} meccs)` : ''}</span>
                      <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Gyengébb véd. TS/PPP: {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.weakTs, 1, '%')} / {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.weakPpp, 3)}{'weakGames' in playerAdvancedInsights.matchupSensitivity ? ` (${playerAdvancedInsights.matchupSensitivity.weakGames} meccs)` : ''}</span>
                      {(playerAdvancedInsights.matchupSensitivity.middleGames ?? 0) > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Többi meccs TS: {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.middleTs, 1, '%')} ({playerAdvancedInsights.matchupSensitivity.middleGames} meccs)</span>
                      )}
                      <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${Number(playerAdvancedInsights.matchupSensitivity.tsDelta ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                        TS delta: {formatNullableNumber(playerAdvancedInsights.matchupSensitivity.tsDelta, 1, ' pp')}
                      </span>
                    </div>
                    {'strongOpponents' in playerAdvancedInsights.matchupSensitivity && playerAdvancedInsights.matchupSensitivity.strongOpponents?.length > 0 && (
                      <div className="text-[10px] text-muted">Erős: {playerAdvancedInsights.matchupSensitivity.strongOpponents.join(' • ')}</div>
                    )}
                    {'weakOpponents' in playerAdvancedInsights.matchupSensitivity && playerAdvancedInsights.matchupSensitivity.weakOpponents?.length > 0 && (
                      <div className="text-[10px] text-muted">Gyengébb: {playerAdvancedInsights.matchupSensitivity.weakOpponents.join(' • ')}</div>
                    )}
                    {(playerAdvancedInsights.matchupSensitivity.middleOpponents?.length ?? 0) > 0 && (
                      <div className="text-[10px] text-muted">Többi (középmezőny / besorolás nélkül): {playerAdvancedInsights.matchupSensitivity.middleOpponents?.join(' • ')}</div>
                    )}
                  </>
                ) : (
                  <div className="text-[10px] text-secondary">Nincs elég minta az ellenfél-minőség szerinti splithez.</div>
                )}
              </div>

              {/* 8) Fáradás és terhelés */}
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="text-primary font-medium">8) Fáradás és terhelés</div>
                    <ThresholdTooltip content={playerAdvancedInsights.thresholdHints.fatigue} />
                  </div>
                  {'confidence' in playerAdvancedInsights.fatigueLoad && (
                    <Badge className={getSampleConfidenceBadgeClass(normalizeSampleConfidence(playerAdvancedInsights.fatigueLoad.confidence))}>{formatSampleConfidenceLabel(normalizeSampleConfidence(playerAdvancedInsights.fatigueLoad.confidence))}</Badge>
                  )}
                </div>
                <p className={`text-[11px] leading-relaxed ${getInsightToneClass(playerAdvancedInsights.blockVerdicts.fatigue.tone)}`}>
                  {playerAdvancedInsights.blockVerdicts.fatigue.text}
                  {'note' in playerAdvancedInsights.fatigueLoad && playerAdvancedInsights.fatigueLoad.note
                    ? ` ${playerAdvancedInsights.fatigueLoad.note}` : ''}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">High-load meccsek: {playerAdvancedInsights.fatigueLoad.highLoadGames}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">B2B minta: {playerAdvancedInsights.fatigueLoad.b2bGames}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">High-load TS%: {formatNullableNumber(playerAdvancedInsights.fatigueLoad.highLoadTs, 1, '%')}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Normál TS%: {formatNullableNumber(playerAdvancedInsights.fatigueLoad.normalLoadTs, 1, '%')}</span>
                  <span className={`px-1.5 py-0.5 rounded bg-surface-2 text-[10px] ${Number(playerAdvancedInsights.fatigueLoad.tsDrop ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                    TS különbség: {formatNullableNumber(playerAdvancedInsights.fatigueLoad.tsDrop, 1, ' pp')}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">B2B TOV%: {formatNullableNumber(playerAdvancedInsights.fatigueLoad.b2bTovPct, 1, '%')}</span>
                </div>
              </div>

              {/* 9–13) advancedBlocks — dobásprofil, játéképítés, védekezés, pontszerzés, hatékonyság */}
              {advancedBlocks && (<>
              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="text-primary font-medium">9) Dobásprofil (per-36)</div>
                <p className="text-[11px] leading-relaxed text-secondary">{advancedBlocks.shooting.narrative}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TS%: {advancedBlocks.shooting.tsPct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">eFG%: {advancedBlocks.shooting.efg.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">3P%: {advancedBlocks.shooting.threePct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">FT%: {advancedBlocks.shooting.ftPct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Rim: {(advancedBlocks.shooting.rimRate * 100).toFixed(0)}% ({advancedBlocks.shooting.closeEffPct.toFixed(0)}%)</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Mid: {(advancedBlocks.shooting.midRate * 100).toFixed(0)}% ({advancedBlocks.shooting.midEffPct.toFixed(0)}%)</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">3P-arány: {(advancedBlocks.shooting.threeRate * 100).toFixed(0)}%</span>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="text-primary font-medium">10) Játéképítés (per-36)</div>
                <p className="text-[11px] leading-relaxed text-secondary">{advancedBlocks.playmaking.narrative}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">AST/36: {advancedBlocks.playmaking.astPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">AST/TO: {advancedBlocks.playmaking.astTo.toFixed(2)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Usage/36: {advancedBlocks.playmaking.usageProxy.toFixed(1)}</span>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="text-primary font-medium">11) Védekezés (per-36)</div>
                <p className="text-[11px] leading-relaxed text-secondary">{advancedBlocks.defense.narrative}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">STL/36: {advancedBlocks.defense.stlPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">BLK/36: {advancedBlocks.defense.blkPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">DREB/36: {advancedBlocks.defense.defRebPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Faultok/36: {advancedBlocks.defense.foulsPer36.toFixed(1)}</span>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="text-primary font-medium">12) Pontszerzés (per-36)</div>
                <p className="text-[11px] leading-relaxed text-secondary">{advancedBlocks.scoring.narrative}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">PTS/36: {advancedBlocks.scoring.ptsPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TS%: {advancedBlocks.scoring.tsPct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">Usage/36: {advancedBlocks.scoring.usageProxy.toFixed(1)}</span>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-2">
                <div className="text-primary font-medium">13) Összhatékonyság (per-36)</div>
                <p className="text-[11px] leading-relaxed text-secondary">{advancedBlocks.efficiency.narrative}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">VAL/36: {advancedBlocks.efficiency.valPer36.toFixed(1)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">TS%: {advancedBlocks.efficiency.tsPct.toFixed(1)}%</span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-2 text-[10px] text-secondary">eFG%: {advancedBlocks.efficiency.efg.toFixed(1)}%</span>
                </div>
              </div>
              </>)}

              </div>
            </TooltipProvider>

            {playerAdvancedInsights.coachingFocus.length > 0 && (
              <div className="space-y-1 rounded-md border border-cyan/30 bg-cyan/10 p-3">
                <div className="text-xs font-medium text-cyan">Edzői fókusz (automatikus)</div>
                {playerAdvancedInsights.coachingFocus.map(item => (
                  <div key={item} className="text-xs text-cyan">• {item}</div>
                ))}
              </div>
            )}

            <div className="text-[11px] text-muted">
              Megjegyzés: több blokk továbbra is proxy mutatókat használ (lineup/pályahatás), de a clutch blokk ezen a nézeten már a Kosarstat clutch stat oldalról épül.
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

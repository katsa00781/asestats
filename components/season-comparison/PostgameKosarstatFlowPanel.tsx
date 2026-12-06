'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { formatNullableNumber, roundValue } from '@/lib/season-comparison-helpers';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export type PostgameKosarstatFlowPanelProps = {
  model: ReturnType<typeof usePostgameModel>;
  postgameReport: NonNullable<ReturnType<typeof usePostgameModel>['postgameReport']>;
};

/**
 * A Post-game Kosarstat meccs-flow: negyedek és csapatmutatók, negyedenkénti pontkülönbség, futások és
 * pontforrások (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve).
 */
export function PostgameKosarstatFlowPanel({
  model,
  postgameReport,
}: PostgameKosarstatFlowPanelProps) {
  const {
    kosarstatPostgameContext,
  } = model;

  return (
    <>
      {(
        kosarstatPostgameContext.quarterDiffRows.length > 0
        || kosarstatPostgameContext.ownMetrics
        || kosarstatPostgameContext.oppMetrics
        || Boolean(kosarstatPostgameContext.clutch)
        || Boolean(kosarstatPostgameContext.clutch?.available)
        || kosarstatPostgameContext.turnoverTypes.length > 0
      ) && (
        <div className="rounded-lg border border-cyan/30 bg-cyan/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-medium text-cyan">Kosarstat meccs-flow (új import)</div>
            <div className="text-xs text-cyan/70">Negyedek + team metricek</div>
          </div>

          {kosarstatPostgameContext.quarterDiffRows.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-secondary">Negyedenkénti pontkülönbség</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {kosarstatPostgameContext.quarterDiffRows.map(row => (
                  <div key={`quarter-flow-${row.quarter}`} className="rounded-md border border-border-subtle bg-surface-2/40 p-2">
                    <div className="text-xs text-secondary">Q{row.quarter}</div>
                    <div className="text-sm text-primary tabular-nums">{row.ownPoints} - {row.oppPoints}</div>
                    <div className={`text-xs tabular-nums ${row.diff >= 0 ? 'text-positive' : 'text-negative'}`}>
                      Diff: {row.diff > 0 ? '+' : ''}{row.diff}
                    </div>
                    {row.cumulativeDiff !== null && (
                      <div className={`text-[11px] tabular-nums ${row.cumulativeDiff >= 0 ? 'text-positive/90' : 'text-negative/90'}`}>
                        Cum: {row.cumulativeDiff > 0 ? '+' : ''}{row.cumulativeDiff}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                <div className="text-[11px] text-secondary mb-1">Negyed trend mini chart (pontkülönbség)</div>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={kosarstatPostgameContext.quarterDiffRows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                    <XAxis dataKey="quarter" tickFormatter={(value: number | string) => `Q${value}`} stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                    <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                    <Tooltip
                      formatter={(value: number | string | undefined) => [`${Number(value ?? 0).toFixed(0)}`, 'Pontkülönbség']}
                      labelFormatter={(label: unknown) => `Q${String(label ?? '')}`}
                      contentStyle={{
                        backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                        border: `1px solid ${CHART_GRID.stroke}`,
                        borderRadius: '8px',
                        color: CHART_COLORS.primary,
                      }}
                    />
                    <Bar dataKey="diff" radius={[4, 4, 0, 0]}>
                      {kosarstatPostgameContext.quarterDiffRows.map(item => (
                        <Cell
                          key={`quarter-diff-cell-${item.quarter}`}
                          fill={item.diff >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {(() => {
            const own = kosarstatPostgameContext.ownMetrics;
            const opp = kosarstatPostgameContext.oppMetrics;
            if (!own && !opp) return null;

            const fmt = (value: unknown, digits = 1, suffix = '') => {
              const numeric = Number(value);
              if (!Number.isFinite(numeric)) return '-';
              return `${roundValue(numeric, digits)}${suffix}`;
            };

            const diffBadge = (label: string, ownValue: unknown, oppValue: unknown, suffix = '', lowerIsBetter = false) => {
              const ownNum = Number(ownValue);
              const oppNum = Number(oppValue);
              if (!Number.isFinite(ownNum) || !Number.isFinite(oppNum)) return null;
              const diff = roundValue(ownNum - oppNum, 1);
              const isGood = lowerIsBetter ? diff <= 0 : diff >= 0;
              return (
                <div key={`metric-diff-${label}`} className="rounded-md border border-border-subtle bg-surface-1/60 px-2 py-1 text-xs">
                  <span className="text-secondary">{label}: </span>
                  <span className={isGood ? 'text-positive' : 'text-negative'}>
                    {diff > 0 ? '+' : ''}{diff}{suffix}
                  </span>
                </div>
              );
            };

            return (
              <div className="space-y-2">
                <div className="text-xs text-secondary">Kosarstat csapatmutatók (a Kosarstat saját definícióival)</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                    <div className="text-muted mb-1">Saját csapat ({own?.team_name || 'ismeretlen'})</div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-primary tabular-nums">
                      <div>POSS: {fmt(own?.poss)}</div>
                      <div>ORTG: {fmt(own?.ortg)}</div>
                      <div>eFG: {fmt(own?.efg, 1, '%')}</div>
                      <div title="Kosarstat definíció: LV / birtoklás – eltér a riport Oliver-féle TO rate-jétől">TO% (LV/birt.): {fmt(own?.tov_pct, 1, '%')}</div>
                      <div>ORB%: {fmt(own?.orb_pct, 1, '%')}</div>
                      <div>FTM rate (FTM/FGA): {fmt(own?.ftm_rate, 3)}</div>
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                    <div className="text-muted mb-1">Ellenfél ({opp?.team_name || 'ismeretlen'})</div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-primary tabular-nums">
                      <div>POSS: {fmt(opp?.poss)}</div>
                      <div>ORTG: {fmt(opp?.ortg)}</div>
                      <div>eFG: {fmt(opp?.efg, 1, '%')}</div>
                      <div title="Kosarstat definíció: LV / birtoklás – eltér a riport Oliver-féle TO rate-jétől">TO% (LV/birt.): {fmt(opp?.tov_pct, 1, '%')}</div>
                      <div>ORB%: {fmt(opp?.orb_pct, 1, '%')}</div>
                      <div>FTM rate (FTM/FGA): {fmt(opp?.ftm_rate, 3)}</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    diffBadge('ORTG diff', own?.ortg, opp?.ortg),
                    diffBadge('eFG diff', own?.efg, opp?.efg, ' pp'),
                    diffBadge('TO% (LV/birt.) diff', own?.tov_pct, opp?.tov_pct, ' pp', true),
                    diffBadge('ORB% diff', own?.orb_pct, opp?.orb_pct, ' pp'),
                  ].filter(Boolean)}
                </div>
              </div>
            );
          })()}

          {(() => {
            const sources = postgameReport?.metrics.pointSources;
            if (!sources) return null;
            const sourceRows = [
              { label: 'Második esélyből', own: sources.own.secondChancePoints, opp: sources.opponent.secondChancePoints },
              { label: 'Labdaeladásból', own: sources.own.pointsOffTurnovers, opp: sources.opponent.pointsOffTurnovers },
              { label: `Gyors befejezés (≤ ${sources.quickFinishSeconds} mp)`, own: sources.own.quickFinishPoints, opp: sources.opponent.quickFinishPoints },
            ];
            return (
              <div className="space-y-2">
                <div className="text-xs text-secondary">Pontforrások (a Kosarstat eseménylistából számolva – nem hivatalos adat)</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  {sourceRows.map(item => (
                    <div key={`point-source-${item.label}`} className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                      <div className="text-muted mb-1">{item.label}</div>
                      <div className="text-primary tabular-nums">
                        {item.own} – {item.opp}{' '}
                        <span className={item.own >= item.opp ? 'text-positive' : 'text-negative'}>
                          ({item.own - item.opp > 0 ? '+' : ''}{item.own - item.opp})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {(kosarstatPostgameContext.clutch?.available || kosarstatPostgameContext.turnoverTypes.length > 0) && (
            <div className="space-y-2">
              <div className="text-xs text-secondary">Kosarstat clutch blokk</div>

              {kosarstatPostgameContext.clutch?.available && (
                <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                  <div className="text-muted mb-1 text-xs">Clutch szakasz (Kosarstat clutch stat)</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-1 text-xs tabular-nums text-primary">
                    <div>
                      Pontok: {kosarstatPostgameContext.clutch.ownPoints}-{kosarstatPostgameContext.clutch.oppPoints}
                    </div>
                    <div>
                      Diff:{' '}
                      <span className={kosarstatPostgameContext.clutch.diff >= 0 ? 'text-positive' : 'text-negative'}>
                        {kosarstatPostgameContext.clutch.diff > 0 ? '+' : ''}{kosarstatPostgameContext.clutch.diff}
                      </span>
                    </div>
                    <div>
                      TO: {kosarstatPostgameContext.clutch.ownTurnovers}-{kosarstatPostgameContext.clutch.oppTurnovers}
                    </div>
                    <div>Minta: {kosarstatPostgameContext.clutch.sampleLabel}</div>
                    <div>ORtg: {formatNullableNumber(kosarstatPostgameContext.clutch.ortg, 1)}</div>
                    <div>DRtg: {formatNullableNumber(kosarstatPostgameContext.clutch.drtg, 1)}</div>
                    <div>TO%: {formatNullableNumber(kosarstatPostgameContext.clutch.tovPct, 1, '%')}</div>
                    <div>AST/TO: {formatNullableNumber(kosarstatPostgameContext.clutch.assistToTurnover, 2)}</div>
                  </div>
                </div>
              )}

              {kosarstatPostgameContext.turnoverTypes.length > 0 && (
                <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2">
                  <div className="text-muted mb-1 text-xs">Labdavesztés típusok (top 5)</div>
                  <div className="flex flex-wrap gap-2">
                    {kosarstatPostgameContext.turnoverTypes.map(item => (
                      <div key={`to-type-${item.type}`} className="rounded-md border border-border-subtle bg-surface-1/80 px-2 py-1 text-xs text-primary tabular-nums">
                        <span className="text-secondary">{item.type}: </span>
                        <span className="text-negative">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {kosarstatPostgameContext.clutch && kosarstatPostgameContext.turnoverTypes.length === 0 && (
                <div className="rounded-md border border-border-subtle bg-surface-1/60 p-2 text-xs text-secondary">
                  TO típus bontás: a Kosarstat clutch stat oldal nem ad külön turnover-típus részletezést.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

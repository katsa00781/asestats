'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameScenarioPanelsProps = {
  data: PregameReportViewData;
  pregameReport: NonNullable<PregameModel['pregameReport']>;
};

/**
 * A Pre-game forgatókönyv-modellezés és kalibrációs diagnosztika grafikonjai, valamint a poszt-összehasonlítás
 * (VAL/36).
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameScenarioPanels({ data, pregameReport }: PregameScenarioPanelsProps) {
  const {
    adjustedScenarioOutcomes,
    calibrationChartData,
    calibrationDiagnostics,
    opponentLabel,
    overallIntensityLabel,
    ownLabel,
    scenarioChartData,
    pregameXAxisProps,
  } = data;

  return (
    <>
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
    </>
  );
}

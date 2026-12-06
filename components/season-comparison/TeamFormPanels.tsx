'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import { Badge } from '@/components/ui/badge';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { TEAM_FORM_ROLLING_WINDOW } from '@/lib/team-form-metrics';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export type TeamFormPanelsProps = {
  teamFormSummary: ReturnType<typeof useTeamAnalysisModel>['teamFormSummary'];
  teamFormChartData: ReturnType<typeof useTeamAnalysisModel>['teamFormChartData'];
  teamFormVolatilityData: ReturnType<typeof useTeamAnalysisModel>['teamFormVolatilityData'];
  teamFormPhaseSummary: ReturnType<typeof useTeamAnalysisModel>['teamFormPhaseSummary'];
};

/**
 * A Csapat fül forma-alpanelje (H34/F5b – változatlanul áthelyezve): az utolsó meccsek formája (összegzés, gördülő
 * grafikon) és a volatilitás / szakaszok blokkja.
 */
export function TeamFormPanels({ teamFormSummary, teamFormChartData, teamFormVolatilityData, teamFormPhaseSummary }: TeamFormPanelsProps) {
  return (
    <>
      {teamFormSummary && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-secondary font-medium">
              Forma trend (utolsó {teamFormSummary.windowSize} meccs)
            </div>
            <Badge className={teamFormSummary.badgeClass}>{teamFormSummary.badgeLabel}</Badge>
            <div className="text-sm text-primary">{teamFormSummary.description}</div>
            <div className="text-xs text-secondary">
              Pontkülönbség: {teamFormSummary.marginAvg >= 0 ? '+' : ''}{teamFormSummary.marginAvg.toFixed(1)} • Szezon: {teamFormSummary.seasonMargin >= 0 ? '+' : ''}{teamFormSummary.seasonMargin.toFixed(1)}
            </div>
            {teamFormSummary.recentEfgAvg !== null && teamFormSummary.efgDelta !== null && (
              <div className="text-xs text-secondary">
                eFG: {teamFormSummary.recentEfgAvg.toFixed(1)}% ({teamFormSummary.efgDelta >= 0 ? '+' : ''}{teamFormSummary.efgDelta.toFixed(1)} pp)
              </div>
            )}
            <div className="text-xs text-secondary">
              Volatilitás-index: {teamFormSummary.volatilityIndex.toFixed(1)} / 100
              {' '}• eFG szórás: {teamFormSummary.efgStd.toFixed(1)}
              {' '}• TS szórás: {teamFormSummary.tsStd.toFixed(1)}
              {' '}• TO szórás: {teamFormSummary.tovStdPct.toFixed(1)} pp
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="h-56 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              {teamFormChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={teamFormChartData} margin={{ left: 8, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                    <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="margin" stroke={CHART_COLORS.orange} tick={{ fontSize: 11 }} width={48} />
                    <YAxis
                      yAxisId="efg"
                      orientation="right"
                      stroke={CHART_COLORS.cyan}
                      tickFormatter={value => `${value}%`}
                      tick={{ fontSize: 11 }}
                      width={56}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const datum = payload[0]?.payload as {
                          label: string;
                          opponent: string;
                          margin: number;
                          efg: number | null;
                          tsPct: number | null;
                          turnoverPct: number | null;
                          ppp: number | null;
                          result: 'win' | 'loss';
                        };
                        if (!datum) return null;
                        return (
                          <div className="rounded-md border border-border-subtle bg-surface-1 px-3 py-2 text-xs text-primary space-y-1">
                            <div className="font-semibold text-primary">
                              {datum.label} • {datum.opponent}
                            </div>
                            <div>
                              Eredmény: {datum.result === 'win' ? 'Győzelem' : 'Vereség'} ({datum.margin >= 0 ? '+' : ''}{datum.margin})
                            </div>
                            {typeof datum.efg === 'number' && (
                              <div>eFG: {datum.efg.toFixed(1)}%</div>
                            )}
                            {typeof datum.tsPct === 'number' && (
                              <div>TS: {datum.tsPct.toFixed(1)}%</div>
                            )}
                            {typeof datum.turnoverPct === 'number' && (
                              <div>TO: {datum.turnoverPct.toFixed(1)}%</div>
                            )}
                            {typeof datum.ppp === 'number' && (
                              <div>PPP: {datum.ppp.toFixed(3)}</div>
                            )}
                          </div>
                        );
                      }}
                    />
                    <Line
                      yAxisId="margin"
                      type="monotone"
                      dataKey="margin"
                      stroke={CHART_COLORS.orange}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name="Pontkülönbség"
                    />
                    <Line
                      yAxisId="efg"
                      type="monotone"
                      dataKey="efg"
                      stroke={CHART_COLORS.cyan}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name="eFG%"
                      connectNulls
                    />
                    <Line
                      yAxisId="efg"
                      type="monotone"
                      dataKey="tsPct"
                      stroke={CHART_COLORS.ai}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name="TS%"
                      connectNulls
                    />
                    <Line
                      yAxisId="efg"
                      type="monotone"
                      dataKey="turnoverPct"
                      stroke={CHART_COLORS.negative}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name="TO%"
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-sm text-secondary">Nincs trend adat.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {teamFormVolatilityData.length > 0 && teamFormPhaseSummary && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-secondary font-medium">
              Teljesítmény-hullámzás (rolling {TEAM_FORM_ROLLING_WINDOW} meccs)
            </div>
            <Badge className={teamFormPhaseSummary.latestBadgeClass}>
              Aktuális fázis: {teamFormPhaseSummary.latest.phase}
            </Badge>
            <div className="text-xs text-secondary">
              Fázis-pontszám: {teamFormPhaseSummary.latest.phaseScore.toFixed(1)} / 100
            </div>
            <div className="text-xs text-secondary">
              Felfelé: {teamFormPhaseSummary.counts.Felfelé} • Stabil: {teamFormPhaseSummary.counts.Stabil}
              {' '}• Hektikus: {teamFormPhaseSummary.counts.Hektikus} • Lejtmenet: {teamFormPhaseSummary.counts.Lejtmenet}
            </div>
            <div className="text-xs text-secondary">
              A rolling panel megmutatja, hogy a hatékonyság trendje stabilan javul-e, vagy inkább variancia-vezérelt hullámzás látszik.
            </div>
          </div>
          <div className="xl:col-span-2 space-y-3">
            <div className="h-56 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={teamFormVolatilityData} margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="eff" stroke={CHART_COLORS.cyan} tick={{ fontSize: 11 }} width={52} domain={[35, 75]} />
                  <YAxis yAxisId="to" orientation="right" stroke={CHART_COLORS.negative} tick={{ fontSize: 11 }} width={52} domain={[5, 25]} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const datum = payload[0]?.payload as {
                        label: string;
                        rollEfg: number | null;
                        rollTs: number | null;
                        rollTo: number | null;
                        rollPpp: number | null;
                        phase: string;
                      };
                      if (!datum) return null;
                      return (
                        <div className="rounded-md border border-border-subtle bg-surface-1 px-3 py-2 text-xs text-primary space-y-1">
                          <div className="font-semibold text-primary">{datum.label} • {datum.phase}</div>
                          {typeof datum.rollEfg === 'number' && <div>Rolling eFG: {datum.rollEfg.toFixed(1)}%</div>}
                          {typeof datum.rollTs === 'number' && <div>Rolling TS: {datum.rollTs.toFixed(1)}%</div>}
                          {typeof datum.rollTo === 'number' && <div>Rolling TO: {datum.rollTo.toFixed(1)}%</div>}
                          {typeof datum.rollPpp === 'number' && <div>Rolling PPP: {datum.rollPpp.toFixed(3)}</div>}
                        </div>
                      );
                    }}
                  />
                  <Line yAxisId="eff" type="monotone" dataKey="rollEfg" stroke={CHART_COLORS.cyan} strokeWidth={2} dot={{ r: 2 }} name="Rolling eFG%" connectNulls />
                  <Line yAxisId="eff" type="monotone" dataKey="rollTs" stroke={CHART_COLORS.ai} strokeWidth={2} dot={{ r: 2 }} name="Rolling TS%" connectNulls />
                  <Line yAxisId="to" type="monotone" dataKey="rollTo" stroke={CHART_COLORS.negative} strokeWidth={2} dot={{ r: 2 }} name="Rolling TO%" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="h-44 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={teamFormVolatilityData} margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 11 }} />
                  <YAxis stroke={CHART_COLORS.warning} tick={{ fontSize: 11 }} width={52} />
                  <Tooltip
                    formatter={(value: number | string | undefined, name?: string) => {
                      const numeric = Number(value ?? 0);
                      const label = name ?? '';
                      if (label.includes('PPP')) return [numeric.toFixed(3), label];
                      return [numeric.toFixed(1), label];
                    }}
                    contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}`, borderRadius: '8px', color: CHART_COLORS.primary }}
                  />
                  <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} verticalAlign="top" height={24} />
                  <Line type="monotone" dataKey="stdEfg" stroke={CHART_COLORS.warning} strokeWidth={2} dot={{ r: 2 }} name="eFG szórás" connectNulls />
                  <Line type="monotone" dataKey="stdTs" stroke={CHART_COLORS.negative} strokeWidth={2} dot={{ r: 2 }} name="TS szórás" connectNulls />
                  <Line type="monotone" dataKey="stdPpp" stroke={CHART_COLORS.cyan} strokeWidth={2} dot={{ r: 2 }} name="PPP szórás" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import { formatShotPct } from '@/components/season-comparison/ui-helpers';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import type { ShotProfileSummary } from '@/lib/shot-profile';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export type TeamShotZonesPanelProps = {
  teamSeasonShotSummary: ShotProfileSummary | null;
  teamSeasonShotZoneRows: ReturnType<typeof useTeamAnalysisModel>['teamSeasonShotZoneRows'];
  teamLeagueRelativeZoneRows: ReturnType<typeof useTeamAnalysisModel>['teamLeagueRelativeZoneRows'];
  teamSeasonHeatmapRows: ReturnType<typeof useTeamAnalysisModel>['teamSeasonHeatmapRows'];
};

/**
 * A Csapat fül dobászóna-alpanelje (H34/F5b – változatlanul áthelyezve): zónánkénti dobásprofil, liga-relatív
 * eltérés és hőtérkép.
 */
export function TeamShotZonesPanel({ teamSeasonShotSummary, teamSeasonShotZoneRows, teamLeagueRelativeZoneRows, teamSeasonHeatmapRows }: TeamShotZonesPanelProps) {
  return (
    <div className="space-y-2">
      <div className="text-sm text-secondary font-medium">Szezon dobásprofil (Hunbasket)</div>
      {teamSeasonShotSummary ? (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-md bg-surface-2 border border-border-subtle px-3 py-2">
              <div className="text-xs text-secondary">Kísérlet</div>
              <div className="text-primary font-mono tabular-nums font-medium">{teamSeasonShotSummary.attempts}</div>
            </div>
            <div className="rounded-md bg-surface-2 border border-border-subtle px-3 py-2">
              <div className="text-xs text-secondary">Bedobott</div>
              <div className="text-primary font-mono tabular-nums font-medium">{teamSeasonShotSummary.made}</div>
            </div>
            <div className="rounded-md bg-surface-2 border border-border-subtle px-3 py-2">
              <div className="text-xs text-secondary">FG%</div>
              <div className="text-primary font-mono tabular-nums font-medium">{formatShotPct(teamSeasonShotSummary.fgPct)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Zónaeloszlás (%)</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={teamSeasonShotZoneRows} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                  <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} domain={[0, 60]} />
                  <Tooltip
                    formatter={(value: number | string | undefined) => `${Number(value ?? 0).toFixed(1)}%`}
                    contentStyle={{
                      backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                      border: `1px solid ${CHART_GRID.stroke}`,
                      borderRadius: '8px',
                      color: CHART_COLORS.primary,
                    }}
                    labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                    itemStyle={{ color: CHART_COLORS.primary }}
                  />
                  <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} verticalAlign="top" height={24} />
                  <Bar dataKey="rate" name="Zónaarány" fill={CHART_COLORS.cyan} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Zónahatékonyság (FG%)</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={teamSeasonShotZoneRows} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                  <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip
                    formatter={(value: number | string | undefined) => `${Number(value ?? 0).toFixed(1)}%`}
                    contentStyle={{
                      backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                      border: `1px solid ${CHART_GRID.stroke}`,
                      borderRadius: '8px',
                      color: CHART_COLORS.primary,
                    }}
                    labelStyle={{ color: CHART_COLORS.primary, fontWeight: 'bold' }}
                    itemStyle={{ color: CHART_COLORS.primary }}
                  />
                  <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} verticalAlign="top" height={24} />
                  <Bar dataKey="pct" name="FG%" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {teamSeasonHeatmapRows.length > 0 && (
            <div className="p-3 bg-surface-2/40 rounded-lg space-y-2">
              <div className="text-sm text-secondary font-medium">Szezon zóna heatmap</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-secondary">Volumen (kísérlet)</div>
                  {teamSeasonHeatmapRows.map(row => (
                    <div key={`team-heat-rate-${row.label}`} className="rounded-md border border-border-subtle px-2 py-1" style={{
                      backgroundColor: `rgba(56, 189, 248, ${0.14 + row.rateNorm * 0.56})`,
                    }}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-primary">{row.label}</span>
                        <span className="text-base font-semibold">{row.attempts} ({row.rate.toFixed(1)}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-secondary">Hatékonyság (FG%)</div>
                  {teamSeasonHeatmapRows.map(row => (
                    <div key={`team-heat-pct-${row.label}`} className="rounded-md border border-border-subtle px-2 py-1" style={{
                      backgroundColor: `rgba(34, 197, 94, ${0.14 + row.pctNorm * 0.56})`,
                    }}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-primary">{row.label}</span>
                        <span className="text-base font-semibold">{row.pct.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {teamLeagueRelativeZoneRows.length > 0 && (
            <div className="p-3 bg-surface-2/40 rounded-lg space-y-2">
              <div className="text-sm text-secondary font-medium">Liga-átlag overlay (relatív zónadelta)</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {teamLeagueRelativeZoneRows.map(row => {
                  const tone = row.rateDelta >= 0 ? 'text-positive' : 'text-negative';
                  const tonePct = row.pctDelta >= 0 ? 'text-positive' : 'text-negative';
                  const bgAlpha = Math.min(0.12 + Math.abs(row.rateDelta) / 25, 0.5);
                  return (
                    <div
                      key={`league-overlay-${row.label}`}
                      className="rounded-md border border-border-subtle px-2.5 py-2"
                      style={{
                        backgroundColor: row.rateDelta >= 0
                          ? `rgba(16, 185, 129, ${bgAlpha})`
                          : `rgba(244, 63, 94, ${bgAlpha})`,
                      }}
                    >
                      <div className="text-xs text-primary font-medium">{row.label}</div>
                      <div className="text-xs text-secondary mt-1">
                        Volumen delta: <span className={tone}>{row.rateDelta >= 0 ? '+' : ''}{row.rateDelta.toFixed(1)} pp</span>
                      </div>
                      <div className="text-xs text-secondary">
                        FG% delta: <span className={tonePct}>{row.pctDelta >= 0 ? '+' : ''}{row.pctDelta.toFixed(1)} pp</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] text-muted">Pozitív delta: csapat a ligaátlag felett, negatív delta: ligaátlag alatt.</div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-sm text-secondary">Nincs elérhető szezon dobástérkép adat ehhez a csapathoz.</div>
      )}
    </div>
  );
}

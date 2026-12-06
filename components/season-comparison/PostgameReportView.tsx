'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import type { usePlayerTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useKosarstatPostgame } from '@/hooks/season-comparison/useKosarstatPostgame';
import type { TeamGame } from '@/lib/dashboard-types';
import type { ReactElement } from 'react';
import type { Props as RechartsLabelProps } from 'recharts/types/component/Label';
import { PostgameQuarterBreakdown } from '@/components/PostgameQuarterBreakdown';
import { PostgameSummary } from '@/components/PostgameSummary';
import { Button } from '@/components/ui/button';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { parsePostgameSummary } from '@/lib/postgame-report';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PostgameKosarstatFlowPanel } from '@/components/season-comparison/PostgameKosarstatFlowPanel';
import { PostgameLineupExplorer } from '@/components/season-comparison/PostgameLineupExplorer';
import { PostgamePlayerReportPanel } from '@/components/season-comparison/PostgamePlayerReportPanel';
import { PostgameShotMapPanel } from '@/components/season-comparison/PostgameShotMapPanel';

const formatPostgameValue = (value: number, unit: 'pct' | 'count') => {
  if (!Number.isFinite(value)) return '-';
  if (unit === 'pct') return `${value.toFixed(1)}%`;
  return Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(1);
};

const formatPostgameDelta = (value: number, unit: 'pct' | 'count') => {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  if (unit === 'pct') return `${sign}${value.toFixed(1)}%`;
  return `${sign}${value.toFixed(1)}`;
};

export type PostgameReportViewProps = {
  model: ReturnType<typeof usePostgameModel>;
  postgameReport: NonNullable<ReturnType<typeof usePostgameModel>['postgameReport']>;
  expandedPlayerImpactId: ReturnType<typeof useTextReports>['expandedPlayerImpactId'];
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  handleGenerateAllPlayerNarratives: ReturnType<typeof useTextReports>['handleGenerateAllPlayerNarratives'];
  handleGeneratePlayerNarrative: ReturnType<typeof useTextReports>['handleGeneratePlayerNarrative'];
  handleTogglePlayerDetail: ReturnType<typeof useTextReports>['handleTogglePlayerDetail'];
  isGeneratingAllPlayerNarratives: ReturnType<typeof useTextReports>['isGeneratingAllPlayerNarratives'];
  kosarstatQuarterBox: ReturnType<typeof useKosarstatPostgame>['kosarstatQuarterBox'];
  playerNarratives: ReturnType<typeof usePlayerTextReports>['playerNarratives'];
  renderUsageTsBubbleLabel: (props: RechartsLabelProps) => ReactElement | null;
  selectedGame: TeamGame | null;
};

/**
 * A Post-game riport nézete (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve): összefoglaló és reflexió,
 * adatmegjegyzések, negyedenkénti bontás, fő számok, hatékonysági grafikonok, döntő tényezők, ellenfél-hatás,
 * erősségek / problémák / fókusz – a Kosarstat-flow, a lineup-böngésző, a dobástérkép és a játékos-elemzés alpanelekben.
 */
export function PostgameReportView({
  model,
  postgameReport,
  expandedPlayerImpactId,
  formatGeneratedAt,
  handleGenerateAllPlayerNarratives,
  handleGeneratePlayerNarrative,
  handleTogglePlayerDetail,
  isGeneratingAllPlayerNarratives,
  kosarstatQuarterBox,
  playerNarratives,
  renderUsageTsBubbleLabel,
  selectedGame,
}: PostgameReportViewProps) {
  const {
    decisiveFactorGroups,
    displayedPostgameFocus,
    displayedPostgameProblems,
    displayedPostgameStrengths,
    opponentImpactChartData,
    opponentLinkedBreakdown,
    selectedFactorDrilldown,
    selectedPostgameFactor,
    setSelectedPostgameFactor,
    setShowKosarstatOnlyPostgame,
    showKosarstatOnlyPostgame,
  } = model;

  return (
    <div className="space-y-4">
      {/* A Reflexió szakasz alább, külön kiemelve jelenik meg. */}
      <PostgameSummary
        sections={parsePostgameSummary(postgameReport.summary).filter(section => section.key !== 'reflection')}
      />

      {(postgameReport.reflection.xFactor || postgameReport.reflection.risk) && (
        <div className="text-xs text-warning space-y-1">
          {postgameReport.reflection.xFactor && (
            <div className="font-medium">{postgameReport.reflection.xFactor}</div>
          )}
          {postgameReport.reflection.risk && (
            <div className="text-secondary">{postgameReport.reflection.risk}</div>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={showKosarstatOnlyPostgame ? 'default' : 'outline'}
          onClick={() => setShowKosarstatOnlyPostgame(prev => !prev)}
          className={showKosarstatOnlyPostgame
            ? 'h-7 bg-cyan hover:bg-cyan/80 text-base'
            : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
        >
          {showKosarstatOnlyPostgame ? 'Kosarstat only: BE' : 'Kosarstat only: KI'}
        </Button>
        <span className="text-xs text-muted">
          {showKosarstatOnlyPostgame
            ? 'Az erősség/probléma/fókusz blokkokban csak a Kosarstat negyed- és csapatmutató-alapú sorok látszanak.'
            : 'Az erősség/probléma/fókusz blokkokban a box score és a Kosarstat sorok együtt látszanak.'}
        </span>
      </div>

      {postgameReport.dataNotes.length > 0 && (
        <div>
          <div className="font-display text-xs uppercase tracking-widest text-secondary mb-1">Adatminőség és megjegyzések</div>
          <ul className="space-y-1 text-xs text-secondary">
            {postgameReport.dataNotes.map(note => (
              <li key={note} className="flex gap-2 leading-relaxed">
                <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-border-strong" />
                <span className="min-w-0 break-words">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PostgameKosarstatFlowPanel model={model} postgameReport={postgameReport} />

      {kosarstatQuarterBox && (
        <PostgameQuarterBreakdown
          box={kosarstatQuarterBox}
          ownSide={selectedGame?.homeAway === 'away' ? 'away' : 'home'}
          teamName={postgameReport.teamName}
          opponentName={postgameReport.opponentName}
          ownBoxNames={postgameReport.playerReport.players.map(player => player.name)}
          finalScore={{ own: postgameReport.metrics.pointsFor, opponent: postgameReport.metrics.pointsAgainst }}
        />
      )}

      <PostgameLineupExplorer model={model} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-xs text-secondary">Pontok</div>
          <div className="text-primary text-lg font-medium">
            {postgameReport.metrics.pointsFor} - {postgameReport.metrics.pointsAgainst}
          </div>
          <div className={`text-xs ${postgameReport.metrics.margin >= 0 ? 'text-positive' : 'text-negative'}`}>
            Margin: {postgameReport.metrics.margin > 0 ? '+' : ''}{postgameReport.metrics.margin.toFixed(1)}
          </div>
        </div>
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-xs text-secondary">Tempó (pace)</div>
          <div className="text-primary text-lg font-medium">{postgameReport.metrics.pace.toFixed(1)}</div>
          <div className="text-xs text-muted">Meccs-possessions becslés</div>
        </div>
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-xs text-secondary">eFG%</div>
          <div className="text-primary text-lg font-medium">{postgameReport.metrics.efg.toFixed(1)}%</div>
          <div className="text-xs text-muted">Hatékonyság</div>
        </div>
      </div>

      <div>
        <div className="text-sm text-secondary font-medium mb-2">Kulcs mutatók (meccs vs. {postgameReport.baseline?.label ?? 'szezon'})</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {postgameReport.metrics.keyStats.map(item => (
            <div key={item.key} className="p-3 bg-surface-2/50 rounded-lg flex items-center justify-between">
              <div>
                <div className="text-xs text-secondary">{item.label}</div>
                <div className="text-primary text-lg font-medium">
                  {formatPostgameValue(item.game, item.unit)}
                </div>
                <div className="text-xs text-muted">
                  {postgameReport.baseline?.comparable === false
                    ? 'Nincs referencia (kis minta)'
                    : `${postgameReport.baseline?.kind === 'league' ? 'Referencia' : 'Szezon'}: ${formatPostgameValue(item.season, item.unit)}`}
                  {Number.isFinite(item.leagueMedian) ? ` • Liga medián: ${formatPostgameValue(item.leagueMedian ?? 0, item.unit)}` : ''}
                </div>
              </div>
              {postgameReport.baseline?.comparable !== false && (
                <div className={`text-sm font-medium ${item.delta >= 0 ? 'text-positive' : 'text-negative'}`}>
                  {formatPostgameDelta(item.delta, item.unit)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">Hatékonyság összevetés</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={postgameReport.charts.efficiency} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
              <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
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
              <Bar dataKey="game" name="Meccs" fill={CHART_COLORS.cyan} radius={[6, 6, 0, 0]} />
              <Bar dataKey="season" name={postgameReport.baseline?.label ?? 'Szezon'} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
              {postgameReport.charts.efficiency.some(item => Number.isFinite(item.league)) && (
                <Bar dataKey="league" name="Liga medián" fill={CHART_COLORS.ai} radius={[6, 6, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">Dobásprofil</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={postgameReport.charts.shotProfile} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
              <XAxis dataKey="label" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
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
              <Bar dataKey="game" name="Meccs" fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
              <Bar dataKey="season" name="Szezon" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <PostgameShotMapPanel model={model} postgameReport={postgameReport} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-secondary font-medium mb-2">Döntő tényezők</div>
          {decisiveFactorGroups.length > 0 ? (
            <div className="space-y-3">
              {decisiveFactorGroups.map(group => (
                <div
                  key={group.key}
                  className="rounded-lg border border-border-subtle bg-linear-to-r from-surface-1/80 to-surface-2/30 p-3"
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-secondary">
                    <span>{group.label}</span>
                    <span className={group.axis === 'offense' ? 'text-orange' : 'text-cyan'}>
                      {group.axis === 'offense' ? '⚡' : '🛡️'}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {group.items.map(({ label, negative: isNegative }) => {
                      const toneClass = isNegative ? 'text-negative' : 'text-positive';
                      const icon = isNegative ? '🔻' : '▲';
                      const isActive = selectedPostgameFactor === label;
                      return (
                        <li key={label}>
                          <button
                            type="button"
                            onClick={() => setSelectedPostgameFactor(label)}
                            className={`w-full text-left flex items-start gap-2 rounded-md px-2 py-1.5 text-sm transition ${isActive ? 'bg-surface-2/70 ring-1 ring-cyan/40 text-primary' : 'text-primary hover:bg-surface-2/50'}`}
                          >
                            <span className={`${toneClass} text-xs mt-0.5`}>{icon}</span>
                            <span>{label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-secondary">Nincs kiemelt faktor.</div>
          )}
        </div>
        <div className="space-y-3">
          {opponentImpactChartData.length > 0 && (
          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
            <div className="text-sm text-secondary font-medium mb-2" title="Megmutatja, hogy típusonként hány döntő faktor jelent meg a meccs képében.">Ellenfél-hatás faktoronként</div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={opponentImpactChartData} margin={{ top: 8, right: 10, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                    <XAxis dataKey="label" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={55} />
                    <YAxis allowDecimals={false} tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                      labelStyle={{ color: CHART_COLORS.primary }}
                      itemStyle={{ color: CHART_COLORS.primary }}
                      formatter={(value: number | string | undefined, _name?: string, item?: { payload?: { axis?: string } }) => {
                        const axis = item?.payload?.axis ?? '-';
                        return [`${Number(value ?? 0)} faktor`, `${axis}`];
                      }}
                    />
                    <Bar dataKey="impact" radius={[6, 6, 0, 0]}>
                      {opponentImpactChartData.map((item) => (
                        <Cell key={`impact-${item.label}`} fill={item.axis === 'Védekezés' ? CHART_COLORS.cyan : CHART_COLORS.orange} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </div>
          )}

          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
            <div className="text-sm text-secondary font-medium mb-1">Kiválasztott faktor részletei</div>
            {selectedFactorDrilldown ? (
              <div className="space-y-2 text-sm">
                <div className="text-primary">{selectedFactorDrilldown.label}</div>
                <div className="text-xs text-secondary">
                  Tengely: {selectedFactorDrilldown.axis === 'offense' ? 'támadás' : 'védekezés'} • Típus: {selectedFactorDrilldown.type}
                </div>
                {selectedFactorDrilldown.relatedStats.length > 0 ? (
                  <div className="space-y-1">
                    {selectedFactorDrilldown.relatedStats.map(stat => (
                      <div key={`factor-stat-${stat.key}`} className="text-xs text-secondary flex items-center justify-between rounded border border-border-subtle bg-surface-2/40 px-2 py-1">
                        <span>{stat.label}</span>
                        <span className="text-primary">{stat.delta >= 0 ? '+' : ''}{stat.delta.toFixed(1)}{stat.unit === 'pct' ? ' pp' : ''}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-muted">Nincs közvetlenül kapcsolt key stat.</div>
                )}
              </div>
            ) : (
              <div className="text-sm text-muted">Válassz egy faktort a bal oldali listából.</div>
            )}
          </div>

          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
            <div className="text-sm text-secondary font-medium mb-1">Ellenfélhez kötött bontás</div>
            {opponentLinkedBreakdown.length > 0 ? (
              <div className="space-y-1.5">
                {opponentLinkedBreakdown.map((row, index) => (
                  <button
                    key={`linked-breakdown-${index}`}
                    type="button"
                    onClick={() => row.linkedFactor && setSelectedPostgameFactor(row.linkedFactor)}
                    className="w-full text-left rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 hover:bg-surface-3"
                  >
                    <div className="text-xs text-secondary">{row.title}</div>
                    <div className="text-sm text-primary">{row.detail}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted">Nincs ellenfélhez kapcsolt extra bontás.</div>
            )}
          </div>

          <div>
            <div className="text-sm text-secondary font-medium mb-2">Játékos hatás</div>
            <div className="text-sm text-primary">Pozitív: {postgameReport.playerImpact.positive.join(', ') || '-'}</div>
            <div className="text-sm text-primary">Negatív: {postgameReport.playerImpact.negative.join(', ') || '-'}</div>
          </div>
        </div>
      </div>

      <PostgamePlayerReportPanel model={model} expandedPlayerImpactId={expandedPlayerImpactId} formatGeneratedAt={formatGeneratedAt} handleGenerateAllPlayerNarratives={handleGenerateAllPlayerNarratives} handleGeneratePlayerNarrative={handleGeneratePlayerNarrative} handleTogglePlayerDetail={handleTogglePlayerDetail} isGeneratingAllPlayerNarratives={isGeneratingAllPlayerNarratives} playerNarratives={playerNarratives} postgameReport={postgameReport} renderUsageTsBubbleLabel={renderUsageTsBubbleLabel} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-secondary font-medium mb-2">Erősségek</div>
          {displayedPostgameStrengths.length > 0 ? (
            displayedPostgameStrengths.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
          ) : (
            <div className="text-sm text-secondary">Nincs kiemelt erősség.</div>
          )}
        </div>
        <div>
          <div className="text-sm text-secondary font-medium mb-2">Problémák</div>
          {displayedPostgameProblems.length > 0 ? (
            displayedPostgameProblems.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
          ) : (
            <div className="text-sm text-secondary">Nincs kiemelt probléma.</div>
          )}
        </div>
      </div>

      <div>
        <div className="text-sm text-secondary font-medium mb-2">Következő fókusz (auto ajánlás)</div>
        {displayedPostgameFocus.length > 0 ? (
          displayedPostgameFocus.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)
        ) : (
          <div className="text-sm text-secondary">Nincs kiemelt fókuszpont.</div>
        )}
      </div>
    </div>
  );
}

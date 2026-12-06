'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import type { usePlayerTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { ReactElement } from 'react';
import type { Props as RechartsLabelProps } from 'recharts/types/component/Label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { PLAYER_TREND_MIN_GAMES } from '@/lib/player-trend-rows';
import { CartesianGrid, LabelList, Legend, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';

export type PostgamePlayerReportPanelProps = {
  model: ReturnType<typeof usePostgameModel>;
  expandedPlayerImpactId: ReturnType<typeof useTextReports>['expandedPlayerImpactId'];
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  handleGenerateAllPlayerNarratives: ReturnType<typeof useTextReports>['handleGenerateAllPlayerNarratives'];
  handleGeneratePlayerNarrative: ReturnType<typeof useTextReports>['handleGeneratePlayerNarrative'];
  handleTogglePlayerDetail: ReturnType<typeof useTextReports>['handleTogglePlayerDetail'];
  isGeneratingAllPlayerNarratives: ReturnType<typeof useTextReports>['isGeneratingAllPlayerNarratives'];
  playerNarratives: ReturnType<typeof usePlayerTextReports>['playerNarratives'];
  postgameReport: NonNullable<ReturnType<typeof usePostgameModel>['postgameReport']>;
  renderUsageTsBubbleLabel: (props: RechartsLabelProps) => ReactElement | null;
};

/**
 * A Post-game játékos-elemzés: játékoskártyák AI-narratívával, USG–TS buborék és játékos-trend (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve).
 */
export function PostgamePlayerReportPanel({
  model,
  expandedPlayerImpactId,
  formatGeneratedAt,
  handleGenerateAllPlayerNarratives,
  handleGeneratePlayerNarrative,
  handleTogglePlayerDetail,
  isGeneratingAllPlayerNarratives,
  playerNarratives,
  postgameReport,
  renderUsageTsBubbleLabel,
}: PostgamePlayerReportPanelProps) {
  const {
    playerTrendSeries,
    playerUsageVsTsData,
    selectedTrendPlayerId,
    setSelectedTrendPlayerId,
    teamTrendGameCount,
  } = model;

  return (
    <>
      {postgameReport.playerReport && (
        <div className="space-y-3 rounded-lg border border-border-subtle bg-surface-2/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-secondary font-medium">Játékos post-game elemzés</div>
            <div className="text-xs text-muted">Usage% = standard USG% (perc-normalizált, átlag ~20%) • kattints a sorokra a részletekért</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(() => {
              const highlightCards = [
                {
                  key: 'mvp',
                  title: 'Meccs motor',
                  player: postgameReport.playerReport.highlights.mvp,
                  classes: 'bg-positive/10 border border-positive/30',
                  fallback: 'Nincs kiemelt motor ezen a meccsen.',
                },
                {
                  key: 'engines',
                  title: 'Stabil alappillérek',
                  player: postgameReport.playerReport.highlights.engines[0],
                  classes: 'bg-cyan/10 border border-cyan/30',
                  fallback: 'Nincs stabil másodlagos motor.',
                },
                {
                  key: 'spark',
                  title: 'Padlóról érkező szikra',
                  player: postgameReport.playerReport.highlights.sparkPlugs[0],
                  classes: 'bg-warning/10 border border-warning/30',
                  fallback: 'Nem volt kiugró spark plug.',
                },
              ];
              return highlightCards.map(card => (
                <div key={card.key} className={`rounded-lg p-3 text-sm text-primary ${card.classes}`}>
                  <div className="text-[11px] uppercase tracking-wide text-muted">{card.title}</div>
                  {card.player ? (
                    <>
                      <div className="text-base font-semibold text-primary">{card.player.name}</div>
                      <div className="text-xs text-secondary">{card.player.summaryLine}</div>
                      <div className="text-[11px] text-secondary mt-1">{card.player.impactLabel}</div>
                    </>
                  ) : (
                    <div className="text-xs text-muted">{card.fallback}</div>
                  )}
                </div>
              ));
            })()}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              <div className="text-sm text-secondary font-medium mb-2" title="X: Usage%, Y: TS%, buborékméret: VAL/36.">Usage vs TS% buborék</div>
              {playerUsageVsTsData.length > 0 ? (
                <>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                        <XAxis
                          type="number"
                          dataKey="usagePct"
                          name="Usage%"
                          tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }}
                          label={{ value: 'Usage %', position: 'insideBottom', offset: -4, fill: CHART_AXIS.stroke, fontSize: 11 }}
                        />
                        <YAxis
                          type="number"
                          dataKey="tsPct"
                          name="TS%"
                          tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }}
                          label={{ value: 'TS %', angle: -90, position: 'insideLeft', fill: CHART_AXIS.stroke, fontSize: 11 }}
                        />
                        <ZAxis type="number" dataKey="valPer36" range={[70, 320]} name="VAL/36" />
                        <Tooltip
                          cursor={{ strokeDasharray: '3 3' }}
                          contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                          labelStyle={{ color: CHART_COLORS.primary }}
                          itemStyle={{ color: CHART_COLORS.primary }}
                          formatter={(value: number | string | undefined, name?: string) => {
                            if (name === 'Usage%') return [`${Number(value ?? 0).toFixed(1)}%`, 'Usage'];
                            if (name === 'TS%') return [`${Number(value ?? 0).toFixed(1)}%`, 'TS'];
                            return [`${Number(value ?? 0).toFixed(1)}`, 'VAL/36'];
                          }}
                          labelFormatter={(label) => String(label)}
                        />
                        <Scatter name="Játékosok" data={playerUsageVsTsData} fill={CHART_COLORS.cyan}>
                          <LabelList dataKey="name" content={renderUsageTsBubbleLabel} />
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-1 text-[11px] text-muted">Névfelirat: vezetéknév (hosszabb név rövidítve).</div>
                </>
              ) : (
                <div className="text-sm text-muted">Nincs játékosadat a buborékdiagramhoz.</div>
              )}
            </div>

            {teamTrendGameCount >= PLAYER_TREND_MIN_GAMES && (
            <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="text-sm text-secondary font-medium" title="Időbeli alakulás az utolsó 8 meccsen: TS%, Usage%, VAL/36.">Játékos trend (utolsó {Math.min(teamTrendGameCount, 8)} meccs)</div>
                <Select value={selectedTrendPlayerId} onValueChange={setSelectedTrendPlayerId}>
                  <SelectTrigger className="h-8 w-52 text-primary">
                    <SelectValue placeholder="Válassz játékost" />
                  </SelectTrigger>
                  <SelectContent className="">
                    {(postgameReport.playerReport?.players ?? []).map(player => (
                      <SelectItem key={`trend-player-${player.playerId}`} value={player.playerId}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {playerTrendSeries.length >= PLAYER_TREND_MIN_GAMES ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={playerTrendSeries} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                      <XAxis dataKey="label" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                      <YAxis yAxisId="left" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fill: CHART_AXIS.stroke, fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor, border: `1px solid ${CHART_GRID.stroke}` }}
                        labelStyle={{ color: CHART_COLORS.primary }}
                        itemStyle={{ color: CHART_COLORS.primary }}
                        formatter={(value: number | string | undefined, name?: string) => {
                          if (name === 'TS%') return [`${Number(value ?? 0).toFixed(1)}%`, 'TS%'];
                          if (name === 'Usage%') return [`${Number(value ?? 0).toFixed(1)}%`, 'Usage%'];
                          return [`${Number(value ?? 0).toFixed(1)}`, 'VAL/36'];
                        }}
                      />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="tsPct" stroke={CHART_COLORS.cyan} strokeWidth={2} dot={false} name="TS%" />
                      <Line yAxisId="left" type="monotone" dataKey="usagePct" stroke={CHART_COLORS.warning} strokeWidth={2} dot={false} name="Usage%" />
                      <Line yAxisId="right" type="monotone" dataKey="valPer36" stroke={CHART_COLORS.positive} strokeWidth={2} dot={false} name="VAL/36" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-sm text-muted">A játékosnak {playerTrendSeries.length} meccse van – a trendhez legalább {PLAYER_TREND_MIN_GAMES} kell.</div>
              )}
            </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-muted">Kattints egy sorra a részletekért</div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleGenerateAllPlayerNarratives}
              disabled={isGeneratingAllPlayerNarratives || !postgameReport.playerReport.players.length}
              className="bg-ai/15 text-ai border-ai/50 hover:bg-ai/25"
            >
              {isGeneratingAllPlayerNarratives ? 'LLM értékelések készülnek…' : 'Összes játékos LLM értékelése'}
            </Button>
          </div>

          <div className="space-y-2">
            {postgameReport.playerReport.players.map(player => {
              const isExpanded = expandedPlayerImpactId === player.playerId;
              const narrativeState = playerNarratives[player.playerId];
              return (
                <div key={player.playerId} className="rounded-lg border border-border-subtle bg-surface-1/60">
                  <button
                    type="button"
                    onClick={() => handleTogglePlayerDetail(player.playerId)}
                    className="w-full px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-left"
                  >
                    <div>
                      <div className="text-sm text-primary font-medium">{player.name}</div>
                      <div className="text-xs text-secondary">{player.summaryLine}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-1 rounded-full bg-surface-2 text-primary">{player.impactLabel}</span>
                      <span className="px-2 py-1 rounded-full bg-surface-2 text-primary">{player.usageLabel}</span>
                      <span className="text-muted">TS {player.hasShotAttempts ? `${player.tsPct.toFixed(1)}%` : '–'}</span>
                      <span className="text-muted">VAL {player.val}</span>
                      <span className="text-muted">VAL/36 {player.valPer36.toFixed(1)}</span>
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-border-subtle px-3 py-3 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-secondary">
                        <div>
                          <div className="text-[11px] uppercase tracking-wide text-muted">Erősségek</div>
                          {player.strengths.length > 0 ? (
                            player.strengths.map(item => <div key={item}>• {item}</div>)
                          ) : (
                            <div className="text-muted">Nincs kiemelt erősség.</div>
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] uppercase tracking-wide text-muted">Limitációk</div>
                          {player.issues.length > 0 ? (
                            player.issues.map(item => <div key={item}>• {item}</div>)
                          ) : (
                            <div className="text-muted">Stabil végrehajtás.</div>
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] uppercase tracking-wide text-muted">Fókusz</div>
                          {player.focus.length > 0 ? (
                            player.focus.map(item => <div key={item}>• {item}</div>)
                          ) : (
                            <div className="text-muted">Fenntartandó teljesítmény.</div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-secondary">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleGeneratePlayerNarrative(player.playerId)}
                          disabled={narrativeState?.status === 'loading'}
                          className="bg-surface-2 text-primary border-border-subtle hover:bg-surface-3"
                        >
                          {narrativeState?.status === 'loading'
                            ? 'LLM értékelés készül…'
                            : 'LLM szöveges értékelés'}
                        </Button>
                        {narrativeState?.generatedAt && (
                          <span>Mentve: {formatGeneratedAt(narrativeState.generatedAt) ?? 'friss'}</span>
                        )}
                        {narrativeState?.status === 'error' && (
                          <span className="text-negative">{narrativeState.error}</span>
                        )}
                      </div>
                      {narrativeState?.text && (
                        <div className="text-sm text-primary whitespace-pre-line break-words bg-surface-1/80 border border-border-subtle rounded-md px-3 py-2">
                          {narrativeState.text}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

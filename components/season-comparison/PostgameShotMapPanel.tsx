'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import { PostgameShotScatterChart } from '@/components/PostgameShotScatterChart';
import { PostgameZoneHeatmapChart } from '@/components/PostgameZoneHeatmapChart';
import { formatShotPct } from '@/components/season-comparison/ui-helpers';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { round } from '@/lib/season-comparison-helpers';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const formatShotDeltaPp = (value: number) => {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)} pp`;
};

const shotDeltaTone = (value: number) => {
  if (!Number.isFinite(value) || Math.abs(value) < 0.2) return 'text-secondary';
  return value > 0 ? 'text-positive' : 'text-negative';
};

export type PostgameShotMapPanelProps = {
  model: ReturnType<typeof usePostgameModel>;
  postgameReport: NonNullable<ReturnType<typeof usePostgameModel>['postgameReport']>;
};

/**
 * A Post-game dobástérkép-kontextus (meccs vs. szezon): zónaarányok, pontdiagram és hőtérkép játékos- és
 * zóna-szűrővel, zóna-lebontás (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve).
 */
export function PostgameShotMapPanel({
  model,
  postgameReport,
}: PostgameShotMapPanelProps) {
  const {
    filteredPostgameShotScatterData,
    postgameHeatmapContrast,
    postgameHeatmapMode,
    postgameShotPlayerOptions,
    postgameShotScatterData,
    postgameZoneDrilldownRows,
    selectedPostgameShotPlayerId,
    selectedPostgameZone,
    selectedZoneDrilldown,
    setPostgameHeatmapContrast,
    setPostgameHeatmapMode,
    setSelectedPostgameShotPlayerId,
    setSelectedPostgameZone,
    setShowPostgameShotHeatmap,
    setShowPostgameShotPoints,
    showPostgameShotHeatmap,
    showPostgameShotPoints,
  } = model;

  return (
    <>
      {postgameReport.shotMap?.available && postgameReport.shotMap.team && postgameReport.shotMap.comparison && (
        <div className="rounded-lg border border-border-subtle bg-surface-2/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-primary font-medium">Dobástérkép kontextus (meccs vs. szezon)</div>
            <div className="text-xs text-muted">
              Kísérletek: {postgameReport.shotMap.team.attempts} • FG%: {formatShotPct(postgameReport.shotMap.team.fgPct)}
            </div>
          </div>
          {postgameReport.shotMap.coverage && postgameReport.shotMap.coverage.missing !== 0 && (
            <div className="text-xs text-warning">
              {postgameReport.shotMap.coverage.missing > 0
                ? `${postgameReport.shotMap.coverage.missing} dobás hiányzik a dobástérképről`
                : `${-postgameReport.shotMap.coverage.missing} dobással több van a dobástérképen`}
              : {postgameReport.shotMap.coverage.shotMapAttempts} dobás a box score {postgameReport.shotMap.coverage.boxAttempts} mezőnykísérletével szemben{postgameReport.shotMap.coverage.missingDetail ? ` (a box score szerint: ${postgameReport.shotMap.coverage.missingDetail})` : ''} – a zónaadatok és az FG% ehhez mérten értendők.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-xs text-secondary">Gyűrű arány</div>
              <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.rimRate)}</div>
              <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.rimRateDelta)}`}>
                Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.rimRateDelta)}
              </div>
            </div>
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-xs text-secondary">Középtáv arány</div>
              <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.midRate)}</div>
              <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.midRateDelta)}`}>
                Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.midRateDelta)}
              </div>
            </div>
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-xs text-secondary">Tripla arány</div>
              <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.threeRate)}</div>
              <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.threeRateDelta)}`}>
                Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.threeRateDelta)}
              </div>
            </div>
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-xs text-secondary">Sarok tripla arány</div>
              <div className="text-primary text-lg font-medium">{formatShotPct(postgameReport.shotMap.team.corner3Rate)}</div>
              <div className={`text-xs ${shotDeltaTone(postgameReport.shotMap.comparison.corner3RateDelta)}`}>
                Delta: {formatShotDeltaPp(postgameReport.shotMap.comparison.corner3RateDelta)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="text-xs text-secondary">Gyűrű FG%</div>
              <div className="text-sm text-primary">
                {formatShotPct(postgameReport.shotMap.team.rimPct)}
                <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.rimPctDelta)}`}>
                  ({formatShotDeltaPp(postgameReport.shotMap.comparison.rimPctDelta)})
                </span>
              </div>
            </div>
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="text-xs text-secondary">Tripla FG%</div>
              <div className="text-sm text-primary">
                {formatShotPct(postgameReport.shotMap.team.threePct)}
                <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.threePctDelta)}`}>
                  ({formatShotDeltaPp(postgameReport.shotMap.comparison.threePctDelta)})
                </span>
              </div>
            </div>
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="text-xs text-secondary" title="A zónaarányok súlyozott összege (gyűrű 1,25 · festék 0,8 · sarok tripla 1,2 · egyéb tripla 0,65 − középtáv 0,9). Csak a dobások helyét méri, a találatot nem: a középtáv negatív súlyú, ezért a jó százalékkal dobott középtáv is rontja.">Dobáshely-mix index (shot quality)</div>
              <div className="text-sm text-primary">
                {postgameReport.shotMap.team.shotQualityIndex.toFixed(2)}
                <span className={`ml-2 ${shotDeltaTone(postgameReport.shotMap.comparison.shotQualityDelta)}`}>
                  ({postgameReport.shotMap.comparison.shotQualityDelta > 0 ? '+' : ''}{postgameReport.shotMap.comparison.shotQualityDelta.toFixed(2)})
                </span>
              </div>
            </div>
          </div>

          {postgameZoneDrilldownRows.length > 0 && (
            <div className="space-y-2 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
              <div className="text-sm text-secondary font-medium">Interaktív zóna drilldown</div>
              <div className="flex flex-wrap gap-2">
                {postgameZoneDrilldownRows.map(zone => (
                  <Button
                    key={`zone-drill-${zone.key}`}
                    type="button"
                    size="sm"
                    variant={selectedPostgameZone === zone.key ? 'default' : 'outline'}
                    onClick={() => setSelectedPostgameZone(zone.key)}
                    className={selectedPostgameZone === zone.key
                      ? 'bg-cyan hover:bg-cyan/80 text-base'
                      : 'border-border-subtle text-secondary hover:bg-surface-2'}
                  >
                    {zone.label}
                  </Button>
                ))}
              </div>
              {selectedZoneDrilldown && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-md border border-border-subtle bg-surface-2p-2">
                    <div className="text-secondary">Volumen</div>
                    <div className="text-primary mt-1">Meccs: {selectedZoneDrilldown.gameRate.toFixed(1)}%</div>
                    <div className="text-secondary">Szezon: {selectedZoneDrilldown.seasonRate.toFixed(1)}%</div>
                    <div className={selectedZoneDrilldown.rateDelta >= 0 ? 'text-positive mt-1' : 'text-negative mt-1'}>
                      Delta: {selectedZoneDrilldown.rateDelta >= 0 ? '+' : ''}{selectedZoneDrilldown.rateDelta.toFixed(1)} pp
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-surface-2p-2">
                    <div className="text-secondary">Hatékonyság (FG%)</div>
                    <div className="text-primary mt-1">Meccs: {selectedZoneDrilldown.gamePct.toFixed(1)}%</div>
                    <div className="text-secondary">Szezon: {selectedZoneDrilldown.seasonPct.toFixed(1)}%</div>
                    <div className={selectedZoneDrilldown.pctDelta >= 0 ? 'text-positive mt-1' : 'text-negative mt-1'}>
                      Delta: {selectedZoneDrilldown.pctDelta >= 0 ? '+' : ''}{selectedZoneDrilldown.pctDelta.toFixed(1)} pp
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-surface-2p-2 text-secondary">
                    <div className="text-secondary">Kísérlet</div>
                    <div className="mt-1">Meccs: {selectedZoneDrilldown.gameAttempts}</div>
                    <div>Szezon: {selectedZoneDrilldown.seasonAttempts}</div>
                    <div className="text-muted mt-1">A zóna részletes összevetése meccs-szezon kontextusban.</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {postgameReport.shotMap.season && (() => {
            const team = postgameReport.shotMap!.team!;
            const season = postgameReport.shotMap!.season!;

            const zoneRows = [
              {
                label: 'Gyűrű',
                gameRate: team.attempts > 0 ? (team.zones.rim.attempts / team.attempts) * 100 : 0,
                seasonRate: season.attempts > 0 ? (season.zones.rim.attempts / season.attempts) * 100 : 0,
                gamePct: team.zones.rim.pct,
                seasonPct: season.zones.rim.pct,
              },
              {
                label: 'Festék',
                gameRate: team.attempts > 0 ? (team.zones.paint.attempts / team.attempts) * 100 : 0,
                seasonRate: season.attempts > 0 ? (season.zones.paint.attempts / season.attempts) * 100 : 0,
                gamePct: team.zones.paint.pct,
                seasonPct: season.zones.paint.pct,
              },
              {
                label: 'Középtáv',
                gameRate: team.attempts > 0 ? (team.zones.mid.attempts / team.attempts) * 100 : 0,
                seasonRate: season.attempts > 0 ? (season.zones.mid.attempts / season.attempts) * 100 : 0,
                gamePct: team.zones.mid.pct,
                seasonPct: season.zones.mid.pct,
              },
              {
                label: 'Sarok tripla',
                gameRate: team.attempts > 0 ? (team.zones.corner3.attempts / team.attempts) * 100 : 0,
                seasonRate: season.attempts > 0 ? (season.zones.corner3.attempts / season.attempts) * 100 : 0,
                gamePct: team.zones.corner3.pct,
                seasonPct: season.zones.corner3.pct,
              },
              {
                label: 'Egyéb tripla',
                gameRate: team.attempts > 0 ? (team.zones.aboveBreak3.attempts / team.attempts) * 100 : 0,
                seasonRate: season.attempts > 0 ? (season.zones.aboveBreak3.attempts / season.attempts) * 100 : 0,
                gamePct: team.zones.aboveBreak3.pct,
                seasonPct: season.zones.aboveBreak3.pct,
              },
            ];

            const zoneHeatCells = zoneRows.map(row => {
              const rateDelta = round(row.gameRate - row.seasonRate, 1);
              const pctDelta = round(row.gamePct - row.seasonPct, 1);
              // Weighted composite highlights where higher efficiency in meaningful volume matters most.
              const compositeDelta = round(pctDelta * 0.65 + rateDelta * 0.35, 1);

              const tone = compositeDelta >= 4
                ? 'bg-positive/20 border-positive/50 text-positive'
                : compositeDelta >= 1.5
                  ? 'bg-positive/10 border-positive/30 text-positive'
                  : compositeDelta <= -4
                    ? 'bg-negative/20 border-negative/50 text-negative'
                    : compositeDelta <= -1.5
                      ? 'bg-negative/10 border-negative/30 text-negative'
                      : 'bg-surface-1/60 border-border-subtle text-primary';

              const trendLabel = compositeDelta >= 1.5
                ? 'Pozitív zóna-trend'
                : compositeDelta <= -1.5
                  ? 'Negatív zóna-trend'
                  : 'Semleges trend';

              return {
                ...row,
                rateDelta,
                pctDelta,
                compositeDelta,
                tone,
                trendLabel,
              };
            });

            const weakZones = zoneHeatCells
              .filter(item => item.compositeDelta <= -1.5)
              .sort((a, b) => a.compositeDelta - b.compositeDelta)
              .slice(0, 2)
              .map(item => item.label);

            const strongZones = zoneHeatCells
              .filter(item => item.compositeDelta >= 1.5)
              .sort((a, b) => b.compositeDelta - a.compositeDelta)
              .slice(0, 2)
              .map(item => item.label);

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="p-3 bg-surface-2/50 rounded-lg">
                    <div className="text-sm text-secondary font-medium mb-2">Zónaeloszlás (%)</div>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={zoneRows} margin={{ left: 8, right: 8 }}>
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
                        <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                        <Bar dataKey="gameRate" name="Meccs" fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
                        <Bar dataKey="seasonRate" name="Szezon" fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="p-3 bg-surface-2/50 rounded-lg">
                    <div className="text-sm text-secondary font-medium mb-2">Zónahatékonyság (FG%)</div>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={zoneRows} margin={{ left: 8, right: 8 }}>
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
                        <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                        <Line type="monotone" dataKey="gamePct" name="Meccs FG%" stroke={CHART_COLORS.orange} strokeWidth={2.5} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="seasonPct" name="Szezon FG%" stroke={CHART_COLORS.positive} strokeWidth={2.5} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
                  <div className="text-sm text-secondary font-medium">Zóna delta hőtérkép (meccs vs szezon)</div>
                  <PostgameZoneHeatmapChart cells={zoneHeatCells} />
                  <div className="text-xs text-secondary">
                    Erős zónák: {strongZones.length > 0 ? strongZones.join(', ') : 'nincs kiugró pozitív zóna'} •
                    Gyenge zónák: {weakZones.length > 0 ? weakZones.join(', ') : 'nincs kiugró gyenge zóna'}
                  </div>
                </div>
              </div>
            );
          })()}

          {postgameShotScatterData.length > 0 && (
            <div className="p-3 bg-surface-2/40 rounded-lg">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm text-secondary font-medium" title="Pontok: konkrét dobások. Heatmap: területi sűrűség vagy FG% hatékonyság réteg.">Dobástérkép kombó nézet (aktuális meccs, félpálya)</div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={showPostgameShotPoints ? 'default' : 'outline'}
                    className={showPostgameShotPoints
                      ? 'h-7 bg-positive hover:bg-positive/80 text-base'
                      : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
                    onClick={() => {
                      if (showPostgameShotPoints && !showPostgameShotHeatmap) return;
                      setShowPostgameShotPoints(prev => !prev);
                    }}
                  >
                    Pontok
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={showPostgameShotHeatmap ? 'default' : 'outline'}
                    className={showPostgameShotHeatmap
                      ? 'h-7 bg-orange hover:bg-orange/80 text-base'
                      : 'h-7 border-border-subtle text-secondary hover:bg-surface-2'}
                    onClick={() => {
                      if (showPostgameShotHeatmap && !showPostgameShotPoints) return;
                      setShowPostgameShotHeatmap(prev => !prev);
                    }}
                  >
                    Heatmap
                  </Button>
                  {showPostgameShotHeatmap && (
                    <div className="ml-1 flex flex-wrap items-center gap-1 rounded-md border border-border-subtle bg-surface-1/70 p-1">
                      <div className="flex items-center gap-1">
                        {[
                          { key: 'volume', label: 'Volumen' },
                          { key: 'efficiency', label: 'FG%' },
                        ].map(option => (
                          <Button
                            key={`heat-mode-${option.key}`}
                            type="button"
                            size="sm"
                            variant={postgameHeatmapMode === option.key ? 'default' : 'outline'}
                            className={postgameHeatmapMode === option.key
                              ? 'h-6 px-2 bg-warning/30 text-primary hover:bg-warning/40'
                              : 'h-6 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                            onClick={() => setPostgameHeatmapMode(option.key as 'volume' | 'efficiency')}
                            title={option.key === 'volume' ? 'Dobáskísérlet sűrűség alapján színez' : 'FG% alapján színez, minimum mintaszámmal'}
                          >
                            {option.label}
                          </Button>
                        ))}
                      </div>
                      <div className="hidden sm:block h-4 w-px bg-border-subtle mx-1" />
                      {[
                        { key: 'soft', label: 'Lágy' },
                        { key: 'normal', label: 'Normál' },
                        { key: 'sharp', label: 'Éles' },
                      ].map(option => (
                        <Button
                          key={`heat-contrast-${option.key}`}
                          type="button"
                          size="sm"
                          variant={postgameHeatmapContrast === option.key ? 'default' : 'outline'}
                          className={postgameHeatmapContrast === option.key
                            ? 'h-6 px-2 bg-surface-3 text-primary hover:bg-border-subtle'
                            : 'h-6 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                          onClick={() => setPostgameHeatmapContrast(option.key as 'soft' | 'normal' | 'sharp')}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {showPostgameShotHeatmap && filteredPostgameShotScatterData.length < 24 && (
                <div className="mb-2 rounded-md border border-warning/40 bg-warning/10 px-2.5 py-2 text-xs text-warning">
                  Alacsony mintaszám a heatmaphez ({filteredPostgameShotScatterData.length} dobás). A zónák trendje óvatosan értelmezendő.
                </div>
              )}
              <PostgameShotScatterChart
                shots={filteredPostgameShotScatterData}
                showPoints={showPostgameShotPoints}
                showHeatmap={showPostgameShotHeatmap}
                heatmapContrast={postgameHeatmapContrast}
                heatmapMode={postgameHeatmapMode}
              />
              <div className="mt-3 rounded-md border border-border-subtle bg-surface-1/70 p-2.5">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-secondary">Játékos:</span>
                    <Select value={selectedPostgameShotPlayerId} onValueChange={setSelectedPostgameShotPlayerId}>
                      <SelectTrigger className="h-8 w-57.5 text-xs text-primary">
                        <SelectValue placeholder="Minden játékos" />
                      </SelectTrigger>
                      <SelectContent className="">
                        <SelectItem className="" value="all">Minden játékos</SelectItem>
                        {postgameShotPlayerOptions.players.map(player => (
                          <SelectItem className="" key={player.id} value={player.id}>{player.name}</SelectItem>
                        ))}
                        {postgameShotPlayerOptions.unknownShotCount > 0 && (
                          <SelectItem className="" value="__unknown__">Ismeretlen játékos ({postgameShotPlayerOptions.unknownShotCount})</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <span className="text-xs text-secondary">Szűrt dobások: {filteredPostgameShotScatterData.length}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted">
                  {showPostgameShotPoints && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-positive" />Bement</span>}
                  {showPostgameShotPoints && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-negative" />Kimaradt</span>}
                  {showPostgameShotHeatmap && <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-orange/90" />Heatmap ({postgameHeatmapMode === 'volume' ? 'volumen' : 'FG% hatékonyság'})</span>}
                  <span>Kék vonal: hárompontos ív és sarokhatár, fehér vonal: alapvonal/palánk</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

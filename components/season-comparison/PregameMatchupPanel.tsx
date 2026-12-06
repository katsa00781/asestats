'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { PostgameZoneHeatmapChart } from '@/components/PostgameZoneHeatmapChart';
import { Badge } from '@/components/ui/badge';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameMatchupPanelProps = {
  data: PregameReportViewData;
  model: PregameModel;
  pregameReport: NonNullable<PregameModel['pregameReport']>;
};

/**
 * A Pre-game matchup réteg: játékstílus-összevetés (támadás / védekezés), dobástérkép-matchup (zónaarányok,
 * hőtérkép), kulcs-párharcok, sebezhetőségi playbook és a kulcsjátékos-kártyák.
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameMatchupPanel({ data, model, pregameReport }: PregameMatchupPanelProps) {
  const {
    combinedKeyPlayerCards,
    offenseDefenseZoneData,
    opponentDefenseLabels,
    opponentLabel,
    opponentOffenseLabels,
    opponentProfile,
    ownDefenseLabels,
    ownLabel,
    ownOffenseLabels,
    ownProfile,
    riskFlags,
    secondaryFocusPoints,
    shotProfileChartData,
    shotProfileContext,
    shotProfileHeatmapCells,
    topFocusPoints,
    zoneChartLabelMap,
    pregameXAxisProps,
  } = data;
  const {
    pregameKeyMatchups,
    pregameVulnerabilityPlaybook,
  } = model;

  return (
    <>
      {(ownProfile || opponentProfile) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-3 bg-surface-2/50 rounded-lg space-y-3 lg:col-span-2">
            <div className="text-sm text-secondary font-medium">Játékstílus összevetés</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>{ownLabel}</span>
                  <span>Tempó: {ownProfile?.tempo ?? 'n.a.'}</span>
                </div>
                {ownProfile ? (
                  <div className="mt-2 space-y-2 text-sm">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Támadás</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {ownOffenseLabels.map(item => (
                          <Badge
                            key={`own-offense-${item}`}
                            className="bg-cyan/15 text-cyan border border-cyan/40"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Védekezés</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {ownDefenseLabels.map(item => (
                          <Badge
                            key={`own-defense-${item}`}
                            className="bg-positive/15 text-positive border border-positive/30"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-muted">Ehhez a csapathoz még nincs profil adat.</div>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-secondary">
                  <span>{opponentLabel}</span>
                  <span>Tempó: {opponentProfile?.tempo ?? 'n.a.'}</span>
                </div>
                {opponentProfile ? (
                  <div className="mt-2 space-y-2 text-sm">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Támadás</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {opponentOffenseLabels.map(item => (
                          <Badge
                            key={`opp-offense-${item}`}
                            className="bg-orange/15 text-orange border border-orange/40"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted">Védekezés</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {opponentDefenseLabels.map(item => (
                          <Badge
                            key={`opp-defense-${item}`}
                            className="bg-positive/15 text-positive border border-positive/30"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-muted">Ehhez az ellenfélhez nincs profil adat.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {shotProfileContext && (
          <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="text-sm text-secondary font-medium">Dobástérkép matchup</div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Zónaarány összevetés</div>
              <ResponsiveContainer width="100%" height={244}>
                <BarChart data={shotProfileChartData} margin={{ top: 8, right: 8, left: 8, bottom: 22 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                  <XAxis
                    dataKey="label"
                    {...pregameXAxisProps}
                    angle={-28}
                    height={68}
                    tickFormatter={(value: string | number) => zoneChartLabelMap[String(value)] ?? String(value)}
                  />
                  <YAxis stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                      border: `1px solid ${CHART_GRID.stroke}`,
                      borderRadius: '8px',
                      color: CHART_COLORS.primary,
                    }}
                  />
                  <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                  <Bar dataKey="ownRate" name={`${ownLabel} zónaarány`} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="opponentRate" name={`${opponentLabel} zónaarány`} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="text-xs text-muted mt-1">A sávok a szezonos dobásmegoszlást mutatják zónánként.</div>
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Liga-delta heatmap</div>
              <PostgameZoneHeatmapChart
                cells={shotProfileHeatmapCells}
                interpretation="relative"
                perspectiveLabel={ownLabel}
                opponentLabel={opponentLabel}
              />
              <div className="text-xs text-muted mt-1">Pozitív érték: saját liga-delta mínusz ellenfél liga-delta ugyanabban a zónában. Ezért lehet piros akkor is, ha az ellenfél ligaátlag felett dob az adott zónából.</div>
            </div>
          </div>
          <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
            <div className="text-xs uppercase tracking-wide text-muted mb-2">Offense vs defense zóna-matchup</div>
            <ResponsiveContainer width="100%" height={252}>
              <BarChart data={offenseDefenseZoneData} margin={{ top: 8, right: 8, left: 8, bottom: 14 }}>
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
                />
                <Legend wrapperStyle={{ color: CHART_AXIS.stroke }} />
                <Bar dataKey="ownAttackEdge" name={`${ownLabel} támadás vs ${opponentLabel} engedett`} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
                <Bar dataKey="opponentAttackEdge" name={`${opponentLabel} támadás vs ${ownLabel} engedett`} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="text-xs text-muted mt-1">A pozitív érték zónaszinten kedvezőbb támadás-védekezés matchupot jelez az adott oldalon.</div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-sm">
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Saját zónafegyverek</div>
              {shotProfileContext.ownTopZones.length > 0 ? shotProfileContext.ownTopZones.map(zone => (
                <div key={`own-shot-zone-${zone.label}`} className="flex items-center justify-between py-1 border-b border-border-subtle last:border-0">
                  <div>
                    <div className="text-primary">{zone.label}</div>
                    <div className="text-xs text-secondary">Arány: {zone.rate.toFixed(1)}% • Hatékonyság: {zone.pct.toFixed(1)}%</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className={zone.rateDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                      {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp ráta
                    </div>
                    <div className={zone.pctDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                      {zone.pctDeltaVsLeague >= 0 ? '+' : ''}{zone.pctDeltaVsLeague.toFixed(1)} pp liga vs
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted">Nincs elég saját shot-profile minta.</div>}
            </div>
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2">
              <div className="text-xs uppercase tracking-wide text-muted mb-2">Ellenfél zónafegyverek</div>
              {shotProfileContext.opponentTopZones.length > 0 ? shotProfileContext.opponentTopZones.map(zone => (
                <div key={`opp-shot-zone-${zone.label}`} className="flex items-center justify-between py-1 border-b border-border-subtle last:border-0">
                  <div>
                    <div className="text-primary">{zone.label}</div>
                    <div className="text-xs text-secondary">Arány: {zone.rate.toFixed(1)}% • Hatékonyság: {zone.pct.toFixed(1)}%</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className={zone.rateDeltaVsLeague >= 0 ? 'text-orange' : 'text-secondary'}>
                      {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp ráta
                    </div>
                    <div className={zone.pctDeltaVsLeague >= 0 ? 'text-orange' : 'text-secondary'}>
                      {zone.pctDeltaVsLeague >= 0 ? '+' : ''}{zone.pctDeltaVsLeague.toFixed(1)} pp liga vs
                    </div>
                  </div>
                </div>
              )) : <div className="text-muted">Nincs elég ellenfél shot-profile minta.</div>}
            </div>
          </div>
          {(shotProfileContext.notes.length > 0 || shotProfileContext.defenseNotes.length > 0 || shotProfileContext.clashZones.length > 0) && (
            <div className="bg-surface-1/60 border border-border-subtle rounded-md p-2 space-y-1">
              {shotProfileContext.notes.map(note => (
                <div key={note} className="text-xs text-secondary">• {note}</div>
              ))}
              {shotProfileContext.defenseNotes.map(note => (
                <div key={note} className="text-xs text-warning">• {note}</div>
              ))}
              {shotProfileContext.clashZones.length > 0 && (
                <div className="text-xs text-warning">
                  Közös hangsúlyzónák: {shotProfileContext.clashZones.join(', ')}
                </div>
              )}
            </div>
          )}
          </div>
        )}

        <div className="space-y-4">
          <div className="p-3 bg-surface-2/50 rounded-lg">
            <div className="text-sm text-secondary font-medium mb-2">Kulcsjátékosok</div>
            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3 mb-4">
              {[
                {
                  key: 'own',
                  title: ownLabel,
                  accentClass: 'border-positive/30 bg-positive/10',
                  groups: pregameReport.ownKeyPlayers,
                },
                {
                  key: 'opponent',
                  title: opponentLabel,
                  accentClass: 'border-orange/30 bg-orange/10',
                  groups: pregameReport.keyPlayers,
                },
              ].map(section => (
                <div key={section.key} className={`rounded-md border p-3 space-y-2 ${section.accentClass}`}>
                  <div className="text-xs uppercase tracking-wide text-secondary">{section.title}</div>
                  <div className="text-xs text-secondary">Pontfelelősök: <span className="text-primary">{section.groups.primaryScorers.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Szervezők: <span className="text-primary">{section.groups.primaryPlaymakers.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Stretch: <span className="text-primary">{section.groups.stretchThreats.join(', ') || '-'}</span></div>
                  <div className="text-xs text-secondary">Mismatch: <span className="text-primary">{section.groups.mismatchCandidates.join(', ') || '-'}</span></div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
              {combinedKeyPlayerCards.map(item => {
                const player = item.card;
                return (
                  <div key={`${item.teamKey}-${player.playerId}`} className={`rounded-md border p-3 space-y-2 ${item.accentClass}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] uppercase tracking-wide text-muted">{item.teamLabel}</div>
                        <div className="text-sm font-medium text-primary">{player.name}</div>
                        <div className="text-[11px] text-muted">{player.positionLabel} • {player.attempts} kísérlet</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-muted">FG%</div>
                        <div className="text-sm text-warning">{player.fgPct.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {player.topZones.map(zone => (
                        <Badge
                          key={`${item.teamKey}-${player.playerId}-${zone.label}`}
                          variant="secondary"
                          className="border border-border-subtle bg-surface-2/70 text-[11px] text-primary"
                        >
                          {zone.label} {zone.rate.toFixed(0)}%
                        </Badge>
                      ))}
                    </div>
                    <div className="text-[11px] text-secondary">{player.profileNote} • {player.sampleNote}</div>
                    <div className="space-y-2">
                      {player.zones.map(zone => (
                        <div key={`${item.teamKey}-${player.playerId}-${zone.key}`} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-secondary">{zone.label}</span>
                            <span className="text-muted">{zone.attempts} kís.</span>
                          </div>
                          <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                            <div
                              className={`${zone.fillClass} h-full rounded-full`}
                              style={{ width: `${zone.attempts > 0 ? Math.max(zone.rate, 6) : 0}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-muted">Ráta {zone.rate.toFixed(1)}% • FG {zone.pct.toFixed(1)}%</span>
                            <span className={zone.rateDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                              {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp liga
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {pregameKeyMatchups.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="text-sm text-secondary font-medium">Kritikus párosítások</div>
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                  {pregameKeyMatchups.map(item => (
                    <div key={`${item.title}-${item.ownPlayer}-${item.opponentPlayer}`} className="rounded-md border border-border-subtle bg-surface-2/40 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm text-primary font-medium">{item.title}</div>
                        <div className={`text-[11px] px-2 py-1 rounded-full border ${
                          item.edge === 'own'
                            ? 'border-positive/30 bg-positive/15 text-positive'
                            : item.edge === 'opponent'
                              ? 'border-negative/30 bg-negative/15 text-negative'
                              : 'border-border-subtle bg-surface-2 text-secondary'
                        }`}>
                          {item.edge === 'own' ? 'Saját él' : item.edge === 'opponent' ? 'Ellenfél él' : 'Kiegyenlített'}
                        </div>
                      </div>
                      <div className="text-xs text-secondary">{item.ownPlayer} vs {item.opponentPlayer}</div>
                      <div className="text-xs text-secondary">{item.summary}</div>
                      <div className="text-xs text-warning">Taktikai kulcs: {item.tacticalNote}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Fókuszpontok</div>
              {topFocusPoints.length > 0 ? (
                <div className="space-y-2">
                  {topFocusPoints.map(item => <div key={item} className="text-sm text-primary">• {item}</div>)}
                  {secondaryFocusPoints.length > 0 && (
                    <div className="pt-2 border-t border-border-subtle text-xs text-muted">
                      További pontok: {secondaryFocusPoints.join(' • ')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-secondary">Nincs kiemelt fókuszpont.</div>
              )}
            </div>

            <div className="p-3 bg-surface-2/50 rounded-lg">
              <div className="text-sm text-secondary font-medium mb-2">Kockázati térkép</div>
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Fő veszélyek</div>
                  {pregameReport.threats.length > 0 ? (
                    pregameReport.threats.map(item => <div key={item} className="text-primary">• {item}</div>)
                  ) : (
                    <div className="text-secondary">Kiegyensúlyozott fegyvertár, extrém veszély nélkül.</div>
                  )}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Feltételes sebezhetőségek</div>
                  {pregameReport.vulnerabilities.length > 0 ? (
                    <>
                      {pregameReport.vulnerabilities.map(item => <div key={item} className="text-primary">• {item}</div>)}
                      {pregameVulnerabilityPlaybook && (
                        <div className="mt-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning space-y-1">
                          <div>
                            {pregameVulnerabilityPlaybook.title} ({ownLabel} kiharcolt FTA/FGA {pregameVulnerabilityPlaybook.ownFtRatePct.toFixed(1)}% · {opponentLabel} által engedett {pregameVulnerabilityPlaybook.opponentFtRatePct.toFixed(1)}%)
                          </div>
                          {pregameVulnerabilityPlaybook.actions.map(action => (
                            <div key={action}>• {action}</div>
                          ))}
                          <div className="text-warning">Várható hatás: {pregameVulnerabilityPlaybook.expectedImpact}</div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-secondary">Matchupfüggő, rendszerszintű rés nem látszik.</div>
                  )}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted mb-1">Saját kockázati pontok</div>
                  {riskFlags.length > 0 ? (
                    riskFlags.map(item => <div key={item} className="text-primary">• {item}</div>)
                  ) : (
                    <div className="text-secondary">Általános faultterhelés- és lepattanó-kontroll figyelmeztetés, konkrét riasztás nélkül.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

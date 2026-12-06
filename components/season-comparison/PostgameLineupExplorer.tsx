'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LINEUP_MIN_SAMPLE_SECONDS } from '@/lib/postgame-report-builder';

export type PostgameLineupExplorerProps = {
  model: ReturnType<typeof usePostgameModel>;
};

/**
 * A Post-game lineup-böngésző: kezdő ötös, játékpercek és +/-, ötösök poszt- / játékos-szűrővel, párosok és
 * hármasok (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve).
 */
export function PostgameLineupExplorer({
  model,
}: PostgameLineupExplorerProps) {
  const {
    LINEUP_FILTER_ALL,
    activeKosarstatTeamAnalysis,
    comboPlayerOptions,
    filteredFiveManLineups,
    lineupAnyPlayerFilter,
    lineupCFilter,
    lineupPfFilter,
    lineupPgFilter,
    lineupPositionOptions,
    lineupSfFilter,
    lineupSgFilter,
    rankedComboStats,
    selectedComboPlayerA,
    selectedComboPlayerB,
    selectedComboPlayerC,
    selectedComboSize,
    selectedComboStat,
    setLineupAnyPlayerFilter,
    setLineupCFilter,
    setLineupPfFilter,
    setLineupPgFilter,
    setLineupSfFilter,
    setLineupSgFilter,
    setSelectedComboPlayerA,
    setSelectedComboPlayerB,
    setSelectedComboPlayerC,
    setSelectedComboSize,
  } = model;

  return (
    <>
      {activeKosarstatTeamAnalysis && (
        <div className="rounded-lg border border-border-subtle bg-surface-1/80 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-medium text-primary">
              Kosarstat lineup elemzés: {activeKosarstatTeamAnalysis.teamName}
            </div>
            <div className="text-xs text-secondary">
              Assist alapú páros/trió adat jelenleg nem érhető el a Kosarstat lineup exportból.
            </div>
          </div>

          <div>
            <div className="text-xs text-secondary mb-2">Kezdő ötös</div>
            <div className="flex flex-wrap gap-2">
              {activeKosarstatTeamAnalysis.starters.map(player => (
                <Badge key={`starter-${player}`} variant="secondary" className="badge-positive">
                  {player}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-md border border-border-subtle bg-base/60 p-3">
              <div className="text-sm text-secondary font-medium mb-2">Játékpercek és +/-</div>
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {activeKosarstatTeamAnalysis.playerMinutes.map(item => (
                  <div key={`pm-${item.player}`} className="flex items-center justify-between text-xs bg-surface-1/60 rounded px-2 py-1">
                    <span className="text-primary truncate pr-2">{item.player}</span>
                    <span className="text-secondary">{item.minutesLabel}</span>
                    <span className={item.plusMinus !== null && item.plusMinus >= 0 ? 'text-positive' : 'text-negative'}>
                      {item.plusMinus === null ? '-' : `${item.plusMinus > 0 ? '+' : ''}${item.plusMinus.toFixed(1)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-border-subtle bg-base/60 p-3">
              <div className="text-sm text-secondary font-medium mb-2" title={activeKosarstatTeamAnalysis.rotationSource === 'events' ? 'Forrás: a Kosarstat eseménylistája (másodpercre pontos).' : 'Forrás: a Kosarstat percrácsa – percenként egy kódot ad (2 = be, 3 = le); a * jelölésű esemény a rácsból következtetett.'}>
                Csere-események ({activeKosarstatTeamAnalysis.rotationSource === 'events' ? 'eseménylista' : 'percrács'})
              </div>
              {activeKosarstatTeamAnalysis.rotationIssues.length > 0 && (
                <div className="text-xs text-warning mb-2 space-y-1">
                  {activeKosarstatTeamAnalysis.rotationIssues.map(issue => (
                    <div key={`rot-issue-${issue}`}>{issue}</div>
                  ))}
                </div>
              )}
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {activeKosarstatTeamAnalysis.substitutions.length === 0 && (
                  <div className="text-xs text-muted">Nincs használható csereesemény.</div>
                )}
                {activeKosarstatTeamAnalysis.substitutions.map((event, idx) => (
                  <div key={`sub-${idx}-${event.player}-${event.gameSecond}-${event.type}`} className="flex items-center justify-between text-xs bg-surface-1/60 rounded px-2 py-1">
                    <span className="text-secondary">{event.clockLabel}</span>
                    <span className={event.type === 'in' ? 'text-positive' : 'text-warning'}>
                      {event.type === 'in' ? 'be' : 'le'}{event.inferred ? ' *' : ''}
                    </span>
                    <span className="text-primary truncate pl-2">{event.player}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm text-secondary font-medium">Rotáció timeline (1 képre)</div>
              <div className="text-xs text-muted">Színek alapján: pályánlét és cserepillanatok</div>
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] text-secondary">
              <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-surface-2" />Nincs pályán</div>
              <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-positive/70" />Pályán</div>
              <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-positive" />Beállás</div>
              <div className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-warning" />Lecsere</div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border-collapse table-fixed" style={{ minWidth: 1320 }}>
                <thead>
                  <tr className="text-secondary">
                    <th className="text-left px-2 py-1 w-44">Játékos</th>
                    <th className="text-center px-2 py-1 w-16 tabular-nums">Idő</th>
                    <th className="text-center px-2 py-1 w-12 tabular-nums">+/-</th>
                    {Array.from({ length: 40 }, (_, i) => i + 1).map(minute => (
                      <th
                        key={`rot-head-${minute}`}
                        className={`px-1 py-1 text-center border-l border-border-subtle/70 w-5 tabular-nums ${minute % 10 === 1 ? 'border-primary/30' : ''}`}
                      >
                        {minute}
                      </th>
                    ))}
                    <th className="text-right px-2 py-1 w-20">Be</th>
                    <th className="text-right px-2 py-1 w-20">Le</th>
                  </tr>
                </thead>
                <tbody>
                  {activeKosarstatTeamAnalysis.playerTimelines.map(row => (
                    <tr key={`rot-row-${row.player}`} className="border-t border-border-subtle/80">
                      <td className="px-2 py-1 text-primary whitespace-nowrap truncate">{row.player}</td>
                      <td className="px-2 py-1 text-secondary whitespace-nowrap text-center tabular-nums">{row.minutesLabel}</td>
                      <td className={`px-2 py-1 whitespace-nowrap text-center tabular-nums ${row.plusMinus !== null && row.plusMinus >= 0 ? 'text-positive' : 'text-negative'}`}>
                        {row.plusMinus === null ? '-' : `${row.plusMinus > 0 ? '+' : ''}${row.plusMinus.toFixed(0)}`}
                      </td>
                      {row.minuteCodes.map((code, idx) => {
                        const display = code || '0';
                        const cls =
                          display === '1'
                            ? 'bg-positive/55 text-base'
                            : display === '2'
                            ? 'bg-positive/80 text-base font-semibold'
                            : display === '3'
                            ? 'bg-warning/70 text-base font-semibold'
                            : 'bg-surface-2/45 text-secondary';
                        return (
                          <td
                            key={`rot-cell-${row.player}-${idx}`}
                            className={`px-1 py-1 text-center border-l border-border-subtle/70 ${cls} ${idx % 10 === 0 ? 'border-primary/30' : ''}`}
                            title={
                              display === '1'
                                ? 'Pályán'
                                : display === '2'
                                  ? 'Beállás'
                                  : display === '3'
                                    ? 'Lecsere'
                                    : 'Nincs pályán'
                            }
                          >
                            &nbsp;
                          </td>
                        );
                      })}
                      <td className="px-2 py-1 text-secondary whitespace-nowrap text-right tabular-nums">{row.subInMinutes.length > 0 ? row.subInMinutes.join(', ') : '-'}</td>
                      <td className="px-2 py-1 text-secondary whitespace-nowrap text-right tabular-nums">{row.subOutMinutes.length > 0 ? row.subOutMinutes.join(', ') : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm text-secondary font-medium">5-ös felállások (Kosarstat nézet)</div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-8"
                onClick={() => {
                  setLineupAnyPlayerFilter(LINEUP_FILTER_ALL);
                  setLineupPgFilter(LINEUP_FILTER_ALL);
                  setLineupSgFilter(LINEUP_FILTER_ALL);
                  setLineupSfFilter(LINEUP_FILTER_ALL);
                  setLineupPfFilter(LINEUP_FILTER_ALL);
                  setLineupCFilter(LINEUP_FILTER_ALL);
                }}
              >
                Szűrők törlése
              </Button>
            </div>

            <div className="overflow-x-auto">
              <div className="flex items-center gap-2 min-w-max pb-1">
                <Select value={lineupAnyPlayerFilter} onValueChange={setLineupAnyPlayerFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-44"><SelectValue placeholder="Bármely játékos" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>Bármely játékos</SelectItem>
                    {comboPlayerOptions.map(name => (<SelectItem key={`lineup-any-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>

                <Select value={lineupPgFilter} onValueChange={setLineupPgFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="PG" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>PG: mind</SelectItem>
                    {lineupPositionOptions.pg.map(name => (<SelectItem key={`lineup-pg-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>

                <Select value={lineupSgFilter} onValueChange={setLineupSgFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="SG" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>SG: mind</SelectItem>
                    {lineupPositionOptions.sg.map(name => (<SelectItem key={`lineup-sg-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>

                <Select value={lineupSfFilter} onValueChange={setLineupSfFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="SF" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>SF: mind</SelectItem>
                    {lineupPositionOptions.sf.map(name => (<SelectItem key={`lineup-sf-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>

                <Select value={lineupPfFilter} onValueChange={setLineupPfFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="PF" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>PF: mind</SelectItem>
                    {lineupPositionOptions.pf.map(name => (<SelectItem key={`lineup-pf-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>

                <Select value={lineupCFilter} onValueChange={setLineupCFilter}>
                  <SelectTrigger className="h-8 text-xs min-w-36"><SelectValue placeholder="C" /></SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value={LINEUP_FILTER_ALL}>C: mind</SelectItem>
                    {lineupPositionOptions.c.map(name => (<SelectItem key={`lineup-c-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="text-xs text-muted">
              Találatok: <span className="text-secondary font-medium">{filteredFiveManLineups.length}</span>
            </div>

            <div className="overflow-x-auto max-h-112">
              <table className="w-full text-xs border-collapse" style={{ minWidth: 980 }}>
                <thead>
                  <tr className="text-muted border-b border-border-subtle/80">
                    <th className="px-2 py-1 text-left">PG</th>
                    <th className="px-2 py-1 text-left">SG</th>
                    <th className="px-2 py-1 text-left">SF</th>
                    <th className="px-2 py-1 text-left">PF</th>
                    <th className="px-2 py-1 text-left">C</th>
                    <th className="px-2 py-1 text-right">Min</th>
                    <th className="px-2 py-1 text-right">Team PTS</th>
                    <th className="px-2 py-1 text-right">Opp PTS</th>
                    <th className="px-2 py-1 text-right">On +/-</th>
                    <th className="px-2 py-1 text-right" title="40 percre vetített pontkülönbség – csak legalább 5 perc együtt töltött időnél">On40</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiveManLineups.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-2 py-4 text-center text-muted">
                        Nincs találat a megadott szűrőkkel.
                      </td>
                    </tr>
                  )}

                  {filteredFiveManLineups.map((stint, idx) => (
                    <tr key={`lineup-five-${idx}-${stint.players.join('|')}-${stint.seconds}`} className="border-t border-border-subtle/70">
                      <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.pg || '-'}</td>
                      <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.sg || '-'}</td>
                      <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.sf || '-'}</td>
                      <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.pf || '-'}</td>
                      <td className="px-2 py-1 text-primary whitespace-nowrap">{stint.c || '-'}</td>
                      <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.minutesLabel}</td>
                      <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.teamPts}</td>
                      <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">{stint.oppPts}</td>
                      <td className={`px-2 py-1 text-right whitespace-nowrap ${stint.plusMinus >= 0 ? 'text-positive' : 'text-negative'}`}>
                        {stint.plusMinus > 0 ? '+' : ''}{stint.plusMinus}
                      </td>
                      {/* 5 percnél rövidebb mintából nem vetítünk 40 percre – mint az Export MD-ben. */}
                      <td className="px-2 py-1 text-secondary text-right whitespace-nowrap">
                        {stint.on40 === null || stint.seconds < LINEUP_MIN_SAMPLE_SECONDS
                          ? '–'
                          : `${stint.on40 > 0 ? '+' : ''}${stint.on40.toFixed(1)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
            <div className="text-sm text-secondary font-medium">Páros / hármas együttállás elemző</div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={selectedComboSize === 2 ? 'default' : 'secondary'}
                onClick={() => setSelectedComboSize(2)}
              >
                Páros
              </Button>
              <Button
                type="button"
                size="sm"
                variant={selectedComboSize === 3 ? 'default' : 'secondary'}
                onClick={() => setSelectedComboSize(3)}
              >
                Hármas
              </Button>
            </div>

            <div className={`grid gap-2 ${selectedComboSize === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              <Select value={selectedComboPlayerA} onValueChange={setSelectedComboPlayerA}>
                <SelectTrigger className=""><SelectValue placeholder="1. játékos" /></SelectTrigger>
                <SelectContent className="">
                  {comboPlayerOptions.map(name => (<SelectItem key={`combo-a-${name}`} value={name}>{name}</SelectItem>))}
                </SelectContent>
              </Select>

              <Select value={selectedComboPlayerB} onValueChange={setSelectedComboPlayerB}>
                <SelectTrigger className=""><SelectValue placeholder="2. játékos" /></SelectTrigger>
                <SelectContent className="">
                  {comboPlayerOptions.map(name => (<SelectItem key={`combo-b-${name}`} value={name}>{name}</SelectItem>))}
                </SelectContent>
              </Select>

              {selectedComboSize === 3 && (
                <Select value={selectedComboPlayerC} onValueChange={setSelectedComboPlayerC}>
                  <SelectTrigger className=""><SelectValue placeholder="3. játékos" /></SelectTrigger>
                  <SelectContent className="">
                    {comboPlayerOptions.map(name => (<SelectItem key={`combo-c-${name}`} value={name}>{name}</SelectItem>))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedComboStat ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Együtt töltött idő</div><div className="text-primary">{selectedComboStat.minutesLabel}</div></div>
                <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">+/-</div><div className={selectedComboStat.plusMinus >= 0 ? 'text-positive' : 'text-negative'}>{selectedComboStat.plusMinus > 0 ? '+' : ''}{selectedComboStat.plusMinus.toFixed(1)}</div></div>
                <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Off hatékonyság (40p)</div><div className="text-primary">{selectedComboStat.offPer40.toFixed(1)}</div></div>
                <div className="rounded bg-surface-1/70 px-2 py-2"><div className="text-secondary">Def hatékonyság (40p)</div><div className="text-primary">{selectedComboStat.defPer40.toFixed(1)}</div></div>
              </div>
            ) : (
              <div className="text-xs text-muted">Válassz érvényes {selectedComboSize === 2 ? 'párost' : 'hármast'} az aggregált mutatókhoz.</div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-secondary mb-1">Leghatékonyabb együttállások (Net/40, min. 5 perc)</div>
                <div className="space-y-1">
                  {rankedComboStats.byNet.length === 0 && (
                    <div className="text-xs text-muted">Nincs legalább 5 perces együttállás.</div>
                  )}
                  {rankedComboStats.byNet
                    .slice(0, 5)
                    .map(item => (
                      <div key={`best-net-${item.key}`} className="text-xs bg-surface-1/60 rounded px-2 py-1 flex items-center justify-between">
                        <span className="text-primary truncate pr-2">{item.players.join(' + ')} <span className="text-muted">({item.minutesLabel})</span></span>
                        <span className={item.netPer40 >= 0 ? 'text-positive' : 'text-negative'}>{item.netPer40 > 0 ? '+' : ''}{item.netPer40.toFixed(1)}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-secondary mb-1">Legjobb védekező együttállások (legalacsonyabb Def/40, min. 5 perc)</div>
                <div className="space-y-1">
                  {rankedComboStats.byDefense.length === 0 && (
                    <div className="text-xs text-muted">Nincs legalább 5 perces együttállás.</div>
                  )}
                  {rankedComboStats.byDefense
                    .slice(0, 5)
                    .map(item => (
                      <div key={`best-def-${item.key}`} className="text-xs bg-surface-1/60 rounded px-2 py-1 flex items-center justify-between">
                        <span className="text-primary truncate pr-2">{item.players.join(' + ')} <span className="text-muted">({item.minutesLabel})</span></span>
                        <span className="text-cyan">{item.defPer40.toFixed(1)}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

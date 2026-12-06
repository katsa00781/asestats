'use client';

import type { useProjectionModel } from '@/hooks/season-comparison/useProjectionModel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { normalizeTeamKey } from '@/lib/season-comparison-helpers';

export type ProjectionSectionProps = {
  /** A `useProjectionModel` teljes visszatérési objektuma. */
  model: ReturnType<typeof useProjectionModel>;
  /** A `useProjectionInputs` jelzése: a tabella a régi (legacy) forrásból jött. */
  usedLegacyStandingsFallback: boolean;
};

/**
 * Az Előrejelzés fül (H34/F5a – a SeasonComparison JSX-éből változatlanul áthelyezve): várható alapszakasz-
 * végeredmény, forgatókönyv-választó, what-if beállítások, a kiválasztott csapat hátralévő meccsei kézi
 * győztes-felülírással, a rájátszás-ág és a modell magyarázata. Saját állapota nincs; minden a modell-hookból jön.
 */
export function ProjectionSection({ model, usedLegacyStandingsFallback }: ProjectionSectionProps) {
  const {
    activeProjectionTeamKey,
    activeProjectionTeamName,
    applyWhatIfTeamAdjustment,
    playoffProjection,
    playoffSeriesWinnerOverrides,
    projectedStandings,
    projectionContext,
    projectionFinalPlaceForSelectedTeam,
    projectionScenario,
    projectionScenarioSettings,
    projectionWhyForSelectedTeam,
    recentFormByTeamKey,
    remainingProjectionGamesForSelectedTeam,
    removeWhatIfTeamAdjustment,
    resetWhatIfSettings,
    resetWinnerOverrides,
    setFixtureWinnerOverride,
    setPlayoffSeriesWinnerOverride,
    setProjectionScenario,
    setSelectedProjectionTeamKey,
    setWhatIfHomeAdvantageDelta,
    setWhatIfLogisticDelta,
    setWhatIfTeamDeltaInput,
    setWhatIfTeamKey,
    whatIfHomeAdvantageDelta,
    whatIfLogisticDelta,
    whatIfTeamAdjustments,
    whatIfTeamDeltaInput,
    whatIfTeamKey,
    whatIfTeamOptions,
  } = model;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display uppercase tracking-wide text-primary">Várható alapszakasz végeredmény (modell)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {projectedStandings.length === 0 ? (
          <div className="space-y-2">
            <div className="text-sm text-secondary">
              Az előrejelzéshez nincs elérhető tabella snapshot a kiválasztott szezonhoz.
            </div>
            <div className="text-xs text-secondary">
              Importálj tabellát a Tabella fülön a jelenlegi szezonhoz, majd futtasd a menetrend importot az Import fülön.
            </div>
          </div>
        ) : (
          <>
            {usedLegacyStandingsFallback && (
              <div className="rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
                Legacy tabella snapshot került felhasználásra (season_id nélküli rekord). Érdemes a szezonhoz kötött tabellát újraimportálni.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="text-xs uppercase tracking-wide text-secondary">Szcenárió mód</div>
                <Select value={projectionScenario} onValueChange={(value: 'baseline' | 'form' | 'upset') => setProjectionScenario(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Válassz szcenáriót" />
                  </SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value="baseline">Alap</SelectItem>
                    <SelectItem value="form">Forma-követő (utolsó 5 meccs erősebb súly)</SelectItem>
                    <SelectItem value="upset">Upset-figyelő (nagyobb variancia)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="rounded-md border border-border-subtle bg-surface-2/60 px-3 py-2 text-xs text-secondary">
                Aktív profil: <span className="font-semibold text-primary">{projectionScenarioSettings.label}</span>
                <div className="mt-1 text-secondary">
                  A modell csapatstatisztikákból számolt erősségre épül, utolsó 5 meccs súlyozással.
                </div>
              </div>
            </div>

            <div className="rounded-md border border-border-subtle bg-surface-2/50 p-3 space-y-3">
              <div className="text-xs uppercase tracking-wide text-secondary">What-if panel</div>
              <div className="rounded-md border border-border-subtle bg-surface-1/60 px-3 py-2 text-xs text-secondary space-y-1">
                <div className="font-medium text-primary">Használati útmutató</div>
                <div>1. Válassz szcenárió módot (Alap / Forma-követő / Upset-figyelő).</div>
                <div>2. Állítsd a Hazai pálya delta és Variancia delta csúszkákat a kívánt modellérzékenységhez.</div>
                <div>3. Ha egy csapatra külön becslést szeretnél, válaszd ki és adj meg -2 és +2 közötti erősség deltát, majd kattints az Alkalmaz gombra.</div>
                <div>4. Az aktív korrekciók chipként látszanak; kattintással egyesével törölhetők, a Reset mindent nulláz.</div>
                <div className="text-secondary">Pozitív csapat-delta növeli, negatív csökkenti a csapat matchup esélyeit.</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="text-xs text-secondary">
                  Hazai pálya delta: <span className="font-semibold text-primary">{whatIfHomeAdvantageDelta >= 0 ? '+' : ''}{whatIfHomeAdvantageDelta.toFixed(2)}</span>
                  <input
                    type="range"
                    min={-0.3}
                    max={0.3}
                    step={0.01}
                    value={whatIfHomeAdvantageDelta}
                    onChange={(event) => setWhatIfHomeAdvantageDelta(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                </label>
                <label className="text-xs text-secondary">
                  Variancia delta (logistic): <span className="font-semibold text-primary">{whatIfLogisticDelta >= 0 ? '+' : ''}{whatIfLogisticDelta.toFixed(2)}</span>
                  <input
                    type="range"
                    min={-0.25}
                    max={0.25}
                    step={0.01}
                    value={whatIfLogisticDelta}
                    onChange={(event) => setWhatIfLogisticDelta(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_120px_auto_auto] gap-2 items-end">
                <div>
                  <div className="text-xs text-secondary mb-1">Csapat erősség korrekció</div>
                  <Select value={whatIfTeamKey} onValueChange={setWhatIfTeamKey}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Válassz csapatot" />
                    </SelectTrigger>
                    <SelectContent className="">
                      {whatIfTeamOptions.map(option => (
                        <SelectItem key={option.key} value={option.key}>{option.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="text-xs text-secondary mb-1">Delta (-2..+2)</div>
                  <Input
                    value={whatIfTeamDeltaInput}
                    onChange={(event) => setWhatIfTeamDeltaInput(event.target.value)}
                    className=""
                  />
                </div>
                <Button type="button" size="sm" onClick={applyWhatIfTeamAdjustment}>
                  Alkalmaz
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={resetWhatIfSettings} className="border-border-subtle text-secondary hover:bg-surface-2">
                  Reset
                </Button>
              </div>

              {Object.keys(whatIfTeamAdjustments).length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs text-secondary">Aktív csapat-korrekciók</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(whatIfTeamAdjustments).map(([teamKey, delta]) => {
                      const label = whatIfTeamOptions.find(item => item.key === teamKey)?.label ?? teamKey;
                      return (
                        <button
                          key={teamKey}
                          type="button"
                          onClick={() => removeWhatIfTeamAdjustment(teamKey)}
                          className="rounded-full border border-border-subtle px-2 py-1 text-xs text-primary hover:bg-surface-2"
                        >
                          {label}: {delta >= 0 ? '+' : ''}{delta.toFixed(2)} ×
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-md border border-border-subtle bg-surface-2/40 p-3">
              <div className="text-xs uppercase tracking-wide text-secondary mb-2">Forma ellenőrzés (utolsó 5 meccs)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-secondary">
                      <th className="text-left py-1 pr-2">Csapat</th>
                      <th className="text-right py-1 pr-2">Mérleg</th>
                      <th className="text-right py-1 pr-2">Win%</th>
                      <th className="text-right py-1">Net/meccs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from(recentFormByTeamKey.values())
                      .sort((a, b) => b.winRate - a.winRate || b.netPerGame - a.netPerGame)
                      .slice(0, 10)
                      .map(item => (
                        <tr key={item.team} className="border-b border-border-subtle">
                          <td className="py-1 pr-2 text-primary">{item.team}</td>
                          <td className="py-1 pr-2 text-right text-secondary">{item.wins}-{item.losses}</td>
                          <td className="py-1 pr-2 text-right text-secondary">{(item.winRate * 100).toFixed(0)}%</td>
                          <td className={`py-1 text-right ${item.netPerGame >= 0 ? 'text-positive' : 'text-negative'}`}>
                            {item.netPerGame >= 0 ? '+' : ''}{item.netPerGame.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {projectionContext && (
              <div className="rounded-lg border border-cyan/30 bg-cyan/10 px-4 py-3 text-sm text-cyan">
                <div>
                  Várható alapszakasz seed: <span className="font-semibold">{projectionContext.seed}. hely</span>
                  {projectionFinalPlaceForSelectedTeam && (
                    <span className="ml-2 text-cyan">
                      • Várható végső hely: <span className="font-semibold text-cyan">{projectionFinalPlaceForSelectedTeam}. hely</span>
                    </span>
                  )}
                </div>
                <div className="mt-1 text-cyan">
                  Hátralévő meccsek átlagos győzelmi esélye: {(projectionContext.avgWinProbability * 100).toFixed(1)}% •
                  Bizonyosság: {projectionContext.certaintyLabel}
                </div>
                {projectionContext.playoffOpponent && projectionContext.playoffOpponentSeed && (
                  <div className="mt-1 text-cyan">
                    Lehetséges playoff párharc: {projectionContext.seed}. vs {projectionContext.playoffOpponentSeed}. (
                    {projectionContext.playoffOpponent})
                  </div>
                )}
              </div>
            )}

            {projectionWhyForSelectedTeam && (
              <div className="rounded-md border border-cyan/30 bg-cyan/10 px-4 py-3 space-y-2">
                <div className="text-xs uppercase tracking-wide text-cyan">Miért ez a várható végső hely?</div>
                <div className="text-sm text-cyan">
                  {projectionWhyForSelectedTeam.selectedTeamName} erősségi score: {projectionWhyForSelectedTeam.selectedStrength >= 0 ? '+' : ''}
                  {projectionWhyForSelectedTeam.selectedStrength.toFixed(2)}
                </div>
                {projectionWhyForSelectedTeam.selectedForm && (
                  <div className="text-sm text-cyan">
                    Utolsó {projectionWhyForSelectedTeam.selectedForm.games} meccs forma: {projectionWhyForSelectedTeam.selectedForm.wins}-
                    {projectionWhyForSelectedTeam.selectedForm.losses}, nettó {projectionWhyForSelectedTeam.selectedForm.netPerGame >= 0 ? '+' : ''}
                    {projectionWhyForSelectedTeam.selectedForm.netPerGame.toFixed(1)} pont/meccs.
                  </div>
                )}
                {projectionWhyForSelectedTeam.selectedScheduleStrength && (
                  <div className="text-sm text-cyan">
                    Ellenfél-erősség (SOS): szezon {projectionWhyForSelectedTeam.selectedScheduleStrength.season >= 0 ? '+' : ''}
                    {projectionWhyForSelectedTeam.selectedScheduleStrength.season.toFixed(2)} • utolsó 5 {projectionWhyForSelectedTeam.selectedScheduleStrength.recent >= 0 ? '+' : ''}
                    {projectionWhyForSelectedTeam.selectedScheduleStrength.recent.toFixed(2)}.
                  </div>
                )}
                {projectionWhyForSelectedTeam.qfSeries && (
                  <div className="text-sm text-cyan">
                    Negyeddöntő esély: {projectionWhyForSelectedTeam.qfSeries.winner} várható győzelmi esélye{' '}
                    {(Math.max(projectionWhyForSelectedTeam.qfSeries.homeWinProbability, projectionWhyForSelectedTeam.qfSeries.awayWinProbability) * 100).toFixed(1)}%
                    .
                  </div>
                )}
                {projectionWhyForSelectedTeam.h2hLine && (
                  <div className="text-sm text-cyan">{projectionWhyForSelectedTeam.h2hLine}</div>
                )}
              </div>
            )}

            <div className="rounded-md border border-border-subtle bg-surface-2/40 p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs uppercase tracking-wide text-secondary">Hátralévő meccsek (interaktív)</div>
                  <div className="text-sm text-primary">
                    {activeProjectionTeamName
                      ? `${activeProjectionTeamName} hátralévő alapszakasz meccsei`
                      : 'Kattints egy csapatra az előrejelzett tabellában'}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={resetWinnerOverrides}
                  className="border-border-subtle text-secondary hover:bg-surface-2"
                >
                  Győztes-felülírás reset
                </Button>
              </div>

              {remainingProjectionGamesForSelectedTeam.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-secondary">
                        <th className="text-left py-2 pr-2">Dátum</th>
                        <th className="text-left py-2 pr-2">Párharc</th>
                        <th className="text-right py-2 pr-2">Modell W%</th>
                        <th className="text-right py-2 pr-2">Figyelembe vett W%</th>
                        <th className="text-right py-2">Győztes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {remainingProjectionGamesForSelectedTeam.map(item => (
                        <tr key={item.fixtureId} className="border-b border-border-subtle">
                          <td className="py-2 pr-2 text-secondary">{item.gameDate}</td>
                          <td className="py-2 pr-2 text-primary">
                            {item.isHome ? 'H' : 'V'}: {item.ownTeam} vs {item.opponent}
                          </td>
                          <td className="py-2 pr-2 text-right text-secondary">{(item.ownModelWinProbability * 100).toFixed(1)}%</td>
                          <td className={`py-2 pr-2 text-right ${item.overrideWinnerSide ? 'text-cyan font-medium' : 'text-secondary'}`}>
                            {(item.ownAppliedWinProbability * 100).toFixed(1)}%
                          </td>
                          <td className="py-2 text-right">
                            <Select
                              value={item.overrideWinnerSide ?? 'model'}
                              onValueChange={(value) => setFixtureWinnerOverride(item.fixtureId, value as 'model' | 'home' | 'away')}
                            >
                              <SelectTrigger className="ml-auto w-45">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="">
                                <SelectItem value="model">Modell alapján</SelectItem>
                                <SelectItem value="home">{item.homeTeam}</SelectItem>
                                <SelectItem value="away">{item.awayTeam}</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-xs text-secondary">Az adott csapatnál nincs több hátralévő meccs a menetrendben.</div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-secondary">
                    <th className="text-left py-2 pr-2">#</th>
                    <th className="text-left py-2 pr-2">Csapat</th>
                    <th className="text-right py-2 pr-2">Jelenlegi</th>
                    <th className="text-right py-2 pr-2">Proj. W</th>
                    <th className="text-right py-2 pr-2">Proj. L</th>
                    <th className="text-right py-2 pr-2">Átl. W%</th>
                    <th className="text-right py-2">Plusz győz.</th>
                    <th className="text-right py-2">Bizonyosság</th>
                  </tr>
                </thead>
                <tbody>
                  {projectedStandings.slice(0, 14).map((row, index) => {
                    const isTop8 = index < 8;
                    const rowTeamKey = normalizeTeamKey(row.team);
                    const isSelectedTeam = rowTeamKey === activeProjectionTeamKey;

                    return (
                      <tr
                        key={row.team}
                        className={`border-b border-border-subtle ${isSelectedTeam ? 'bg-cyan/10' : ''}`}
                      >
                        <td className="py-2 pr-2 text-primary">
                          <span className={isTop8 ? 'text-positive font-semibold' : 'text-secondary'}>{index + 1}</span>
                        </td>
                        <td className="py-2 pr-2 text-primary">
                          <button
                            type="button"
                            onClick={() => setSelectedProjectionTeamKey(rowTeamKey)}
                            className={`text-left hover:text-cyan ${isSelectedTeam ? 'text-cyan font-medium' : ''}`}
                          >
                            {row.team}
                          </button>
                        </td>
                        <td className="py-2 pr-2 text-right text-secondary">
                          {row.currentWins}-{row.currentLosses}
                        </td>
                        <td className="py-2 pr-2 text-right text-primary">{row.projectedWins.toFixed(1)}</td>
                        <td className="py-2 pr-2 text-right text-primary">{row.projectedLosses.toFixed(1)}</td>
                        <td className="py-2 pr-2 text-right text-secondary">{(row.avgWinProbability * 100).toFixed(1)}%</td>
                        <td className="py-2 text-right text-cyan">+{row.expectedExtraWins.toFixed(1)}</td>
                        <td
                          className={`py-2 text-right ${
                            row.certaintyLabel === 'Magas'
                              ? 'text-positive'
                              : row.certaintyLabel === 'Közepes'
                                ? 'text-warning'
                                : 'text-secondary'
                          }`}
                        >
                          {row.certaintyLabel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {playoffProjection && (
              <div className="space-y-3">
                <div className="rounded-lg border border-positive/30 bg-positive/10px-4 py-3 text-sm text-positive">
                  <div className="font-medium">Rájátszás előrejelzés (modell)</div>
                  <div className="mt-1 text-positive">
                    Bajnok: <span className="font-semibold">{playoffProjection.champion}</span> •
                    Döntős: {playoffProjection.runnerUp} •
                    Bronz: {playoffProjection.third}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-secondary">
                        <th className="text-left py-2 pr-2">Kör</th>
                        <th className="text-left py-2 pr-2">Párharc</th>
                        <th className="text-right py-2 pr-2">Hazai ág esély</th>
                        <th className="text-right py-2 pr-2">Várható eredmény</th>
                        <th className="text-right py-2 pr-2">Győztes</th>
                        <th className="text-right py-2">Bizonyosság</th>
                      </tr>
                    </thead>
                    <tbody>
                      {playoffProjection.series.map(item => (
                        <tr key={`${item.round}-${item.homeTeam}-${item.awayTeam}`} className="border-b border-border-subtle">
                          <td className="py-2 pr-2 text-secondary">{item.round}</td>
                          <td className="py-2 pr-2 text-primary">
                            ({item.homeSeed}) {item.homeTeam} vs ({item.awaySeed}) {item.awayTeam}
                          </td>
                          <td className="py-2 pr-2 text-right text-primary">{(item.homeWinProbability * 100).toFixed(1)}%</td>
                          <td className="py-2 pr-2 text-right text-cyan">
                            {item.winner} ({item.mostLikelyScore})
                          </td>
                          <td className="py-2 pr-2 text-right">
                            <Select
                              value={playoffSeriesWinnerOverrides[item.seriesKey] ?? 'model'}
                              onValueChange={(value) => setPlayoffSeriesWinnerOverride(item.seriesKey, value as 'model' | 'home' | 'away')}
                            >
                              <SelectTrigger className="ml-auto w-45">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="">
                                <SelectItem value="model">Modell alapján</SelectItem>
                                <SelectItem value="home">{item.homeTeam}</SelectItem>
                                <SelectItem value="away">{item.awayTeam}</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td
                            className={`py-2 text-right ${
                              item.certaintyLabel === 'Magas'
                                ? 'text-positive'
                                : item.certaintyLabel === 'Közepes'
                                  ? 'text-warning'
                                  : 'text-secondary'
                            }`}
                          >
                            {item.manualOverride ? 'Manuális' : item.certaintyLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-secondary">
                        <th className="text-left py-2 pr-2">Várható végső hely</th>
                        <th className="text-left py-2 pr-2">Csapat</th>
                        <th className="text-left py-2">Megjegyzés</th>
                      </tr>
                    </thead>
                    <tbody>
                      {playoffProjection.finalRanking.map(row => (
                        <tr key={`${row.position}-${row.team}`} className="border-b border-border-subtle">
                          <td className="py-2 pr-2 text-primary font-mono tabular-nums font-medium">{row.position}.</td>
                          <td className="py-2 pr-2 text-primary">{row.team}</td>
                          <td className="py-2 text-secondary">{row.note || ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="text-xs text-secondary">
              A modell a jelenlegi tabellaállásból indul, és a hátralévő meccsekre várható győzelmi valószínűséget számol
              csapat-erősség (szezon + utolsó 5 meccs súlyozott statisztika), valamint hazai pálya alapján.
              A becslés korrigál ellenfél-erősséggel (SOS) is, szezonos és utolsó 5 meccses bontásban.
              A várható alapszakasz seed és a várható végső hely eltérhet, mert a playoff ág upseteket is tartalmazhat.
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

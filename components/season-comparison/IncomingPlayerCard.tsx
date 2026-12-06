'use client';

import type { usePlayerSeasonModel } from '@/hooks/season-comparison/usePlayerSeasonModel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { INCOMING_PLAYER_PLACEHOLDER, SKILL_LABELS_HU, getConfidenceTone, getPositionLabel } from '@/components/season-comparison/ui-helpers';
import type { LeagueBenchmarks, Position } from '@/lib/player-analysis';
import { round } from '@/lib/season-comparison-helpers';
import Image from 'next/image';

export type IncomingPlayerCardProps = {
  /** A `usePlayerSeasonModel` teljes visszatérési objektuma (az érkező játékos állapota és handlerei). */
  model: ReturnType<typeof usePlayerSeasonModel>;
  benchmarks: LeagueBenchmarks | null;
};

/**
 * Az érkező játékos előzetes elemzése (H34/F5c – a SeasonComparison JSX-éből változatlanul áthelyezve): Eurobasket-
 * import, jelöltek, kézi statisztika-bevitel, jogosultság, előzetes elemzés és készség-indexek. Saját állapota nincs;
 * minden a `usePlayerSeasonModel`-ből jön.
 */
export function IncomingPlayerCard({ model, benchmarks }: IncomingPlayerCardProps) {
  const {
    incomingPlayer,
    setIncomingPlayer,
    setFocusedIncomingField,
    setIncomingPhotoLoadFailed,
    isImportingIncomingPlayer,
    incomingImportError,
    incomingImportInfo,
    incomingImportSource,
    incomingImportCareer,
    incomingCandidates,
    incomingRaw,
    incomingAnalysis,
    incomingEligibility,
    displayIncomingValue,
    handleIncomingNumberChange,
    importIncomingPlayerFromEurobasket,
    getCandidatePhotoSrc,
  } = model;

  return (
    <details className="rounded-lg border border-border-subtle bg-surface-1 px-4 py-3" open>
      <summary className="cursor-pointer text-primary font-medium">Érkező játékos előzetes elemzése</summary>
      <div className="mt-3 space-y-4">
        {!benchmarks && (
          <div className="text-sm text-secondary">Válassz szezont az előzetes elemzéshez.</div>
        )}

        {benchmarks && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted mb-1 block">Név</label>
                <Input
                  value={incomingPlayer.name}
                  onChange={(e) => setIncomingPlayer(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Játékos neve"
                  className=""
                />
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="bg-surface-2 text-primary hover:bg-surface-3"
                    onClick={() => importIncomingPlayerFromEurobasket()}
                    disabled={isImportingIncomingPlayer || !incomingPlayer.name.trim()}
                  >
                    {isImportingIncomingPlayer ? 'Eurobasket import...' : 'Eurobasket auto import'}
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Poszt</label>
                <Select
                  value={incomingPlayer.position}
                  onValueChange={(value) => setIncomingPlayer(prev => ({ ...prev, position: value as Position }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Válassz posztot" />
                  </SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value="PG">Irányító</SelectItem>
                    <SelectItem value="SG">Dobóhátvéd</SelectItem>
                    <SelectItem value="SF">Bedobó</SelectItem>
                    <SelectItem value="PF">Erőcsatár</SelectItem>
                    <SelectItem value="C">Center</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Meccsek</label>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  value={displayIncomingValue('games', incomingPlayer.games)}
                  onFocus={() => setFocusedIncomingField('games')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('games', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Perc/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('minutesPerGame', incomingPlayer.minutesPerGame)}
                  onFocus={() => setFocusedIncomingField('minutesPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('minutesPerGame', e.target.value)}
                  className=""
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted mb-1 block">Pont/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('pointsPerGame', incomingPlayer.pointsPerGame)}
                  onFocus={() => setFocusedIncomingField('pointsPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('pointsPerGame', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Assziszt/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('assistsPerGame', incomingPlayer.assistsPerGame)}
                  onFocus={() => setFocusedIncomingField('assistsPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('assistsPerGame', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Lepatt./meccs (T)</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('rebTotal', incomingPlayer.orebPerGame + incomingPlayer.drebPerGame)}
                  onFocus={() => setFocusedIncomingField('rebTotal')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => {
                    const total = Number(e.target.value) || 0;
                    const ratio = incomingPlayer.orebPerGame + incomingPlayer.drebPerGame > 0
                      ? incomingPlayer.orebPerGame / (incomingPlayer.orebPerGame + incomingPlayer.drebPerGame)
                      : 0.3;
                    const oreb = total * ratio;
                    const dreb = total - oreb;
                    setIncomingPlayer(prev => ({ ...prev, orebPerGame: round(oreb, 1), drebPerGame: round(dreb, 1) }));
                  }}
                  className=""
                />
                <div className="text-[10px] text-muted">OREB/DREB arány automatikusan megtartva.</div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">VAL/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('valuationPerGame', incomingPlayer.valuationPerGame)}
                  onFocus={() => setFocusedIncomingField('valuationPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('valuationPerGame', e.target.value)}
                  className=""
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted mb-1 block">2FGP (%), 2FGA/meccs</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('twoPct', incomingPlayer.twoPct)}
                    onFocus={() => setFocusedIncomingField('twoPct')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('twoPct', e.target.value)}
                    className=""
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('twoAttemptedPerGame', incomingPlayer.twoAttemptedPerGame)}
                    onFocus={() => setFocusedIncomingField('twoAttemptedPerGame')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('twoAttemptedPerGame', e.target.value)}
                    className=""
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">3FGP (%), 3FGA/meccs</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('threePct', incomingPlayer.threePct)}
                    onFocus={() => setFocusedIncomingField('threePct')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('threePct', e.target.value)}
                    className=""
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('threeAttemptedPerGame', incomingPlayer.threeAttemptedPerGame)}
                    onFocus={() => setFocusedIncomingField('threeAttemptedPerGame')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('threeAttemptedPerGame', e.target.value)}
                    className=""
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">FT% és FTA/meccs</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('ftPct', incomingPlayer.ftPct)}
                    onFocus={() => setFocusedIncomingField('ftPct')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('ftPct', e.target.value)}
                    className=""
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('ftAttemptedPerGame', incomingPlayer.ftAttemptedPerGame)}
                    onFocus={() => setFocusedIncomingField('ftAttemptedPerGame')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('ftAttemptedPerGame', e.target.value)}
                    className=""
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-muted mb-1 block">Labdaeladás/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('turnoversPerGame', incomingPlayer.turnoversPerGame)}
                  onFocus={() => setFocusedIncomingField('turnoversPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('turnoversPerGame', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Lopás/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('stealsPerGame', incomingPlayer.stealsPerGame)}
                  onFocus={() => setFocusedIncomingField('stealsPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('stealsPerGame', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Blokk/meccs</label>
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={displayIncomingValue('blocksPerGame', incomingPlayer.blocksPerGame)}
                  onFocus={() => setFocusedIncomingField('blocksPerGame')}
                  onBlur={() => setFocusedIncomingField(null)}
                  onChange={(e) => handleIncomingNumberChange('blocksPerGame', e.target.value)}
                  className=""
                />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Faultok (elköv/kap)</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('foulsCommittedPerGame', incomingPlayer.foulsCommittedPerGame)}
                    onFocus={() => setFocusedIncomingField('foulsCommittedPerGame')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('foulsCommittedPerGame', e.target.value)}
                    className=""
                  />
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={displayIncomingValue('foulsReceivedPerGame', incomingPlayer.foulsReceivedPerGame)}
                    onFocus={() => setFocusedIncomingField('foulsReceivedPerGame')}
                    onBlur={() => setFocusedIncomingField(null)}
                    onChange={(e) => handleIncomingNumberChange('foulsReceivedPerGame', e.target.value)}
                    className=""
                  />
                </div>
              </div>
            </div>

            {incomingImportError && (
              <div className="text-xs text-negative bg-negative/15 border border-negative/40 rounded-md px-3 py-2">
                {incomingImportError}
              </div>
            )}

            {incomingImportInfo && (
              <div className="text-xs text-positive bg-positive/10 border border-positive/30 rounded-md px-3 py-2 space-y-1">
                <div>{incomingImportInfo}</div>
                {incomingImportCareer && (
                  <div className="text-positive/90 space-y-1">
                    <div>
                      Jelenlegi: {incomingImportCareer.currentTeam || '-'}
                      {incomingImportCareer.currentCountry ? (
                        <span className="inline-flex items-center gap-1 ml-1">
                          {incomingImportCareer.currentCountryFlagUrl && (
                            <Image
                              src={incomingImportCareer.currentCountryFlagUrl}
                              alt={incomingImportCareer.currentCountry}
                              width={14}
                              height={10}
                              className="h-2.5 w-3.5 rounded-[2px] object-cover"
                              unoptimized
                            />
                          )}
                          <span>({incomingImportCareer.currentCountry})</span>
                        </span>
                      ) : ''}
                    </div>
                    <div>
                      Elozo: {incomingImportCareer.previousTeam || '-'}
                      {incomingImportCareer.previousCountry ? (
                        <span className="inline-flex items-center gap-1 ml-1">
                          {incomingImportCareer.previousCountryFlagUrl && (
                            <Image
                              src={incomingImportCareer.previousCountryFlagUrl}
                              alt={incomingImportCareer.previousCountry}
                              width={14}
                              height={10}
                              className="h-2.5 w-3.5 rounded-[2px] object-cover"
                              unoptimized
                            />
                          )}
                          <span>({incomingImportCareer.previousCountry})</span>
                        </span>
                      ) : ''}
                    </div>
                  </div>
                )}
                {incomingImportSource && (
                  <a
                    href={incomingImportSource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-positive"
                  >
                    Forras profil ({incomingImportSource.seasonYear})
                  </a>
                )}
              </div>
            )}

            {incomingCandidates.length > 1 && (
              <div className="rounded-md border border-border-subtle bg-base/60 p-3 space-y-3">
                <div className="text-xs text-secondary">Valaszd ki a megfelelo jatekost:</div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {incomingCandidates.map(candidate => (
                    <div
                      key={candidate.profileUrl}
                      className="rounded-md border border-border-subtle bg-surface-1/70 p-3 space-y-2"
                    >
                      <div className="flex items-start gap-3">
                        <Image
                          src={getCandidatePhotoSrc(candidate)}
                          alt={candidate.name}
                          width={64}
                          height={64}
                          className="h-16 w-16 rounded object-cover border border-border-subtle bg-surface-2"
                          loading="lazy"
                          unoptimized
                          onError={() => {
                            setIncomingPhotoLoadFailed(prev => {
                              if (prev[candidate.profileUrl]) return prev;
                              return { ...prev, [candidate.profileUrl]: true };
                            });
                          }}
                        />
                        <div className="text-xs text-primary space-y-1">
                          <div className="font-semibold text-primary">{candidate.name}</div>
                          <div>{candidate.position || '-'} {candidate.height ? `• ${candidate.height} cm` : ''}</div>
                          <div>Szuletett: {candidate.born || '-'}</div>
                          <div className="text-secondary">{candidate.nationality || '-'}</div>
                          <div className="text-secondary">Jelenlegi: {candidate.currentTeam || candidate.team || '-'}</div>
                          <div className="text-muted inline-flex items-center gap-1">
                            <span>Orszag:</span>
                            {(candidate.currentCountryFlagUrl || candidate.flagUrl) && (
                              <Image
                                src={candidate.currentCountryFlagUrl || candidate.flagUrl || INCOMING_PLAYER_PLACEHOLDER}
                                alt={candidate.currentCountry || candidate.nationality || 'Orszag zaszlo'}
                                width={14}
                                height={10}
                                className="h-2.5 w-3.5 rounded-[2px] object-cover"
                                unoptimized
                              />
                            )}
                            <span>{candidate.currentCountry || candidate.nationality || '-'}</span>
                          </div>
                          <div className="text-muted">
                            Elozo: {candidate.previousTeam || '-'}
                            {candidate.previousCountry ? (
                              <span className="inline-flex items-center gap-1 ml-1">
                                {candidate.previousCountryFlagUrl && (
                                  <Image
                                    src={candidate.previousCountryFlagUrl}
                                    alt={candidate.previousCountry}
                                    width={14}
                                    height={10}
                                    className="h-2.5 w-3.5 rounded-[2px] object-cover"
                                    unoptimized
                                  />
                                )}
                                <span>({candidate.previousCountry})</span>
                              </span>
                            ) : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="bg-surface-2 text-primary hover:bg-surface-3"
                          onClick={() => importIncomingPlayerFromEurobasket(candidate.profileUrl)}
                          disabled={isImportingIncomingPlayer}
                        >
                          Ezt importalom
                        </Button>
                        <a
                          href={candidate.profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-secondary underline"
                        >
                          Profil
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!incomingEligibility && (
              <div className="text-xs text-secondary">
                Az elemzéshez legalább 8 meccs és 15 perc/meccs szükséges.
              </div>
            )}

            {incomingAnalysis && (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-display uppercase tracking-wide text-primary">
                        {incomingRaw?.name ?? 'Érkező játékos'} • {getPositionLabel(incomingAnalysis.position)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {incomingAnalysis.roles.map(role => (
                          <Badge key={role} className="bg-orange/15 text-orange border border-orange/40">
                            {role}
                          </Badge>
                        ))}
                        {incomingAnalysis.roles.length === 0 && (
                          <Badge variant="secondary" className="badge-neutral">
                            Nincs egyértelmű szerepkör
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-primary leading-relaxed">{incomingAnalysis.summary}</div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className={`font-semibold ${getConfidenceTone(incomingAnalysis.confidence)}`}>
                          Bizonyosság: {incomingAnalysis.confidence}
                        </span>
                        <span className="text-secondary">Szerep biztonság: {(incomingAnalysis.roleConfidence * 100).toFixed(0)}%</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-display uppercase tracking-wide text-primary">Képesség pontszámok</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {Object.entries(incomingAnalysis.skillScores).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between text-sm">
                          <span className="text-secondary">{SKILL_LABELS_HU[key] ?? key}</span>
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-32 bg-surface-2 rounded-full overflow-hidden">
                              <div className="h-full bg-positive/80" style={{ width: `${value}%` }} />
                            </div>
                            <span className="text-primary font-semibold w-10 text-right">{value}</span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-display uppercase tracking-wide text-primary">Erősségek</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-primary">
                      {incomingAnalysis.strengths.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                          {incomingAnalysis.strengths.map(item => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-secondary">Nincs kiemelt erősség.</div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-display uppercase tracking-wide text-primary">Limitációk</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-primary">
                      {incomingAnalysis.limitations.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                          {incomingAnalysis.limitations.map(item => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-secondary">Nincs kiemelt limitáció.</div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-display uppercase tracking-wide text-primary">Javítandó pontok</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-primary">
                      {incomingAnalysis.improvements.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                          {incomingAnalysis.improvements.map(item => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-secondary">Nincs kiemelt javítandó pont.</div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </details>
  );
}

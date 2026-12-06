'use client';

import type { usePlayerSeasonModel } from '@/hooks/season-comparison/usePlayerSeasonModel';
import type { usePlayerTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { PlayerAdvancedInsightsPanel } from '@/components/season-comparison/PlayerAdvancedInsightsPanel';
import { SKILL_LABELS_HU, formatShotPct, getConfidenceTone, getPositionLabel } from '@/components/season-comparison/ui-helpers';
import { playerSeasonToMd } from '@/lib/export-to-md';
import { buildCoachSummary, type PlayerAnalysis } from '@/lib/player-analysis';
import { formatNullableNumber } from '@/lib/season-comparison-helpers';
import { ClipboardList, Download, Loader2, Save } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';

const SKILL_SCORE_HELPERS_HU: Record<string, string> = {
  scoring: 'Pozíciós benchmark-index, nem nyers PPG vagy usage%.',
  shooting: 'Dobóhatékonyság és shot profile alapú index.',
  playmaking: 'AST/36 és AST/TO alapú, nem klasszikus irányító-terhelés.',
  rebounding: 'Lepattanótermelés a saját poszt benchmarkjaihoz mérve.',
  defense: 'Boxscore-alapú védőindex: blokk, labdaszerzés, védőlepattanó.',
  efficiency: 'VAL/36 és eFG összesített mutató.',
};

export type PlayerSectionProps = {
  /** A `usePlayerSeasonModel` teljes visszatérési objektuma. */
  model: ReturnType<typeof usePlayerSeasonModel>;
  playerNarratives: ReturnType<typeof usePlayerTextReports>['playerNarratives'];
  savedManualPlayer: ReturnType<typeof usePlayerTextReports>['savedManualPlayer'];
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  isReportStale: ReturnType<typeof useTextReports>['isReportStale'];
  handleGeneratePlayerSeasonNarrative: ReturnType<typeof useTextReports>['handleGeneratePlayerSeasonNarrative'];
  handleSavePlayerSeasonNarrative: ReturnType<typeof useTextReports>['handleSavePlayerSeasonNarrative'];
  isGeneratingPlayerSeasonText: ReturnType<typeof useTextReports>['isGeneratingPlayerSeasonText'];
  isSavingPlayerSeasonText: ReturnType<typeof useTextReports>['isSavingPlayerSeasonText'];
  playerSeasonSaveStatus: ReturnType<typeof useTextReports>['playerSeasonSaveStatus'];
  manualPlayerText: ReturnType<typeof useTextReports>['manualPlayerText'];
  setManualPlayerText: ReturnType<typeof useTextReports>['setManualPlayerText'];
  savingManualPlayer: ReturnType<typeof useTextReports>['savingManualPlayer'];
  handleSaveManualPlayer: ReturnType<typeof useTextReports>['handleSaveManualPlayer'];
};

/**
 * A Játékos fül elemzés-része (H34/F5c – a SeasonComparison JSX-éből változatlanul áthelyezve): a mintaszűrés
 * üzenete, a kiválasztott játékos áttekintése, AI-narratívája, kézi riportja, készség-indexei, utolsó meccsei,
 * dobásprofilja, a haladó blokkok alpanelje és a hasonló játékosok. Saját állapota nincs.
 */
export function PlayerSection({
  model,
  playerNarratives,
  savedManualPlayer,
  formatGeneratedAt,
  isReportStale,
  handleGeneratePlayerSeasonNarrative,
  handleSavePlayerSeasonNarrative,
  isGeneratingPlayerSeasonText,
  isSavingPlayerSeasonText,
  playerSeasonSaveStatus,
  manualPlayerText,
  setManualPlayerText,
  savingManualPlayer,
  handleSaveManualPlayer,
}: PlayerSectionProps) {
  const {
    selectedPlayer,
    analysis,
    playerSeasonOverview,
    selectedPlayerRecentGames,
    lastFiveGames,
    lastFiveChartData,
    playerSeasonShotSummary,
    playerShotZoneRows,
    similarityList,
    playerAdvancedInsights,
    advancedBlocks,
  } = model;

  return (
    <>
      {selectedPlayer && !analysis && (
        <Card>
          <CardContent className="p-6 text-sm text-secondary">
            A kiválasztott játékos nem felel meg a minimum mintaszűrésnek.
          </CardContent>
        </Card>
      )}

      {analysis && selectedPlayer && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="font-display uppercase tracking-wide text-primary">
                    {selectedPlayer.name} • {getPositionLabel(analysis.position)}
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0"
                    onClick={() => {
                      const md = playerSeasonToMd(selectedPlayer, selectedPlayerRecentGames);
                      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `jatekos-${selectedPlayer.name.replace(/\s+/g, '-')}.md`;
                      a.click();
                      URL.revokeObjectURL(url);
                      navigator.clipboard.writeText(md).catch(() => null);
                      toast.success('MD exportálva – vágólapra másolva és letöltve');
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export MD
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">

                  {analysis.roles.map(role => (
                    <Badge key={role} className="badge-orange">
                      {role}
                    </Badge>
                  ))}
                  {analysis.roles.length === 0 && (
                    <Badge className="badge-neutral">
                      Nincs egyértelmű szerepkör
                    </Badge>
                  )}
                </div>

                <div className="text-sm text-primary leading-relaxed">{analysis.summary}</div>
                <div className="text-sm text-secondary">{buildCoachSummary(analysis)}</div>

                <div className="rounded-lg border border-border-subtle bg-surface-2/40 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm text-secondary font-medium">GPT szezonértékelés</div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleGeneratePlayerSeasonNarrative}
                        disabled={isGeneratingPlayerSeasonText}
                      >
                        {isGeneratingPlayerSeasonText ? 'Generálás...' : 'Komplex játékos elemzés'}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleSavePlayerSeasonNarrative}
                        disabled={
                          isSavingPlayerSeasonText
                          || !playerNarratives[selectedPlayer.id]?.text
                        }
                        className="border-border-subtle text-secondary hover:bg-surface-2"
                      >
                        {isSavingPlayerSeasonText ? 'Mentés...' : 'Mentés'}
                      </Button>
                    </div>
                  </div>

                  {playerSeasonSaveStatus && (
                    <div className={`text-xs ${playerSeasonSaveStatus.type === 'success' ? 'text-positive' : 'text-negative'}`}>
                      {playerSeasonSaveStatus.message}
                    </div>
                  )}

                  {playerNarratives[selectedPlayer.id]?.status === 'loading' && (
                    <div className="text-sm text-secondary">Játékos szezonértékelés generálása folyamatban...</div>
                  )}

                  {playerNarratives[selectedPlayer.id]?.status === 'error' && (
                    <div className="text-sm text-negative">{playerNarratives[selectedPlayer.id]?.error ?? 'Hiba történt.'}</div>
                  )}

                  {playerNarratives[selectedPlayer.id]?.status === 'success' && playerNarratives[selectedPlayer.id]?.text && (
                    <>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span>
                          {playerNarratives[selectedPlayer.id]?.generatedAt
                            ? `Mentve: ${formatGeneratedAt(playerNarratives[selectedPlayer.id]?.generatedAt) ?? 'ismeretlen'}${playerNarratives[selectedPlayer.id]?.generatedBy ? ` • Forrás: ${playerNarratives[selectedPlayer.id]?.generatedBy}` : ''}`
                            : 'Mentett játékos szezonértékelés'}
                        </span>
                        {isReportStale(playerNarratives[selectedPlayer.id]?.generatedAt) && (
                          <Badge className="badge-warning">Elavult</Badge>
                        )}
                      </div>
                      <div className="text-sm text-primary whitespace-pre-line break-words leading-relaxed">
                        {playerNarratives[selectedPlayer.id]?.text}
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className={`font-semibold ${getConfidenceTone(analysis.confidence)}`}>
                    Bizonyosság: {analysis.confidence}
                  </span>
                  <span className="text-secondary">Szerep biztonság: {(analysis.roleConfidence * 100).toFixed(0)}%</span>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-panel">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ClipboardList className="h-4 w-4 text-cyan" strokeWidth={1.6} />
                  Manuális szezonértékelés beillesztése
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0 ml-auto"
                    onClick={() => {
                      const md = playerSeasonToMd(selectedPlayer, selectedPlayerRecentGames);
                      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `jatekos-${selectedPlayer.name.replace(/\s+/g, '-')}.md`;
                      a.click();
                      URL.revokeObjectURL(url);
                      navigator.clipboard.writeText(md).catch(() => null);
                      toast.success('MD exportálva – vágólapra másolva és letöltve');
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" strokeWidth={1.6} />
                    Export MD
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-secondary">
                  Exportáld a statokat MD-be, add át Claude-nak, majd illeszd be az elemzés szövegét és mentsd el.
                </p>
                {savedManualPlayer && (
                  <div className="ai-marker border border-border-subtle rounded-lg p-3 space-y-1">
                    <div className="text-xs text-muted">Manuális értékelés • Mentve: {formatGeneratedAt(savedManualPlayer.savedAt) ?? 'ismeretlen'}</div>
                    <div className="text-sm text-secondary whitespace-pre-wrap break-words leading-relaxed">{savedManualPlayer.text}</div>
                  </div>
                )}
                <Textarea
                  placeholder="Illeszd be a Claude-elemzés szövegét..."
                  value={manualPlayerText}
                  onChange={(e) => setManualPlayerText(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button
                  onClick={handleSaveManualPlayer}
                  disabled={!manualPlayerText.trim() || savingManualPlayer}
                  size="sm"
                >
                  {savingManualPlayer ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" strokeWidth={1.6} />
                  )}
                  {savingManualPlayer ? 'Mentés...' : 'Mentés'}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Szezonos alapkontextus</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {playerSeasonOverview ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">Meccs</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonOverview.games}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">MPG</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonOverview.minutesPerGame.toFixed(1)}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">PPG</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonOverview.pointsPerGame.toFixed(1)}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">RPG</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonOverview.reboundsPerGame.toFixed(1)}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="text-secondary">AST: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.assistsPerGame.toFixed(1)}</span></div>
                      <div className="text-secondary">BLK: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.blocksPerGame.toFixed(1)}</span></div>
                      <div className="text-secondary">STL: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.stealsPerGame.toFixed(1)}</span></div>
                      <div className="text-secondary">Fault/meccs: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.foulsPerGame.toFixed(1)}</span></div>
                      <div className="text-secondary">FG%: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.fgPct, 1, '%')}</span></div>
                      <div className="text-secondary">2P%: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.twoPct, 1, '%')}</span></div>
                      <div className="text-secondary">3P%: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.threePct, 1, '%')}</span></div>
                      <div className="text-secondary">FT%: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.ftPct, 1, '%')}</span></div>
                      <div className="text-secondary">TS%: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.tsPct, 1, '%')}</span></div>
                      <div className="text-secondary">VAL/36: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.valPer36.toFixed(1)}</span></div>
                      <div className="text-secondary">Usage proxy/36: <span className="text-primary font-mono tabular-nums">{playerSeasonOverview.usageProxyPer36.toFixed(1)}</span></div>
                      <div className="text-secondary">Fault/36: <span className="text-primary font-mono tabular-nums">{formatNullableNumber(playerSeasonOverview.foulsPer36, 1)}</span></div>
                    </div>
                    <div className="text-xs text-muted">
                      Ezek nyers szezonos alapmutatók. A képesség pontszámok ettől külön, 0–100-as posztos percentilisek (100 = a poszt legjobbja), nem nyers PPG/usage mutatók.
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-secondary">Nincs elég szezonos adat az összesített kontextushoz.</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Képesség pontszámok</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(analysis.skillScores).map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-secondary">{SKILL_LABELS_HU[key] ?? key}</span>
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-32 bg-surface-2 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-positive/80"
                            style={{ width: `${value}%` }}
                          />
                        </div>
                        <span className="text-primary font-mono tabular-nums font-semibold w-10 text-right">{value}</span>
                      </div>
                    </div>
                    <div className="text-[11px] text-muted">{SKILL_SCORE_HELPERS_HU[key] ?? 'Pozíciós benchmark-index.'}</div>
                    {analysis.skillBasis?.[key as keyof PlayerAnalysis['skillScores']] && (
                      <div className="text-[11px] text-secondary">
                        Nyers érték: <span className="font-mono tabular-nums text-primary">
                          {analysis.skillBasis[key as keyof PlayerAnalysis['skillScores']]
                            .map(item => `${item.value.toFixed(item.digits)}${item.unit ?? ''} ${item.label}`)
                            .join(' · ')}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
                <div className="text-[11px] text-muted">
                  A pontszám posztos percentilis: a liga azonos posztú játékosai közti helyezés, 100 = a poszt legjobbja. A legjobbakat ezért a nyers érték különbözteti meg.
                </div>
                <div className="text-[11px] text-muted">
                  A magas pontszám önmagában nem jelent elsődleges scorer vagy playmaker szerepet; a szezonos volumen- és usage-kontextust mindig az alapkártyával együtt kell olvasni.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Last 5 Trend (VAL / perc)</CardTitle>
              </CardHeader>
              <CardContent>
                {lastFiveChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={lastFiveChartData} margin={{ left: 8, right: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                      <XAxis dataKey="label" stroke="var(--text-secondary)" />
                      <YAxis stroke="var(--text-secondary)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface-2)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Line type="monotone" dataKey="val" stroke="var(--positive)" strokeWidth={2} dot={{ r: 3 }} name="VAL" />
                      <Line type="monotone" dataKey="minutes" stroke="var(--accent-cyan)" strokeWidth={2} dot={{ r: 3 }} name="Perc" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-sm text-secondary">Nincs elérhető meccs adat.</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Személyes dobásprofil (szezon)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {playerSeasonShotSummary ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">Kísérlet</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonShotSummary.attempts}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">Bedobott</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{playerSeasonShotSummary.made}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">FG%</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">{formatShotPct(playerSeasonShotSummary.fgPct)}</div>
                      </div>
                      <div className="p-3 bg-surface-2 rounded-lg">
                        <div className="text-xs text-muted">Mintanagyság</div>
                        <div className="text-primary font-mono tabular-nums text-lg font-medium">Hunbasket</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      <div className="p-3 bg-surface-2/40 rounded-lg">
                        <div className="text-sm text-secondary font-medium mb-2">Zónavolumen (kísérlet)</div>
                        <ResponsiveContainer width="100%" height={220}>
                          <BarChart data={playerShotZoneRows} margin={{ left: 8, right: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                            <XAxis
                              dataKey="label"
                              stroke="var(--text-secondary)"
                              tick={{ fontSize: 10 }}
                              interval={0}
                              angle={-18}
                              textAnchor="end"
                              tickMargin={10}
                              height={52}

                            />
                            <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 10 }} allowDecimals={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'var(--bg-surface-2)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                              }}
                              labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                              itemStyle={{ color: 'var(--text-primary)' }}
                            />
                            <Bar dataKey="attempts" name="Kísérlet" fill="var(--accent-cyan)" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="p-3 bg-surface-2/40 rounded-lg">
                        <div className="text-sm text-secondary font-medium mb-2">Zónahatékonyság (FG%)</div>
                        <ResponsiveContainer width="100%" height={220}>
                          <BarChart data={playerShotZoneRows} margin={{ left: 8, right: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                            <XAxis
                              dataKey="label"
                              stroke="var(--text-secondary)"
                              tick={{ fontSize: 10 }}
                              interval={0}
                              angle={-18}
                              textAnchor="end"
                              tickMargin={10}
                              height={52}
                            />
                            <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 10 }} domain={[0, 100]} />
                            <Tooltip
                              formatter={(value: number | string | undefined) => `${Number(value ?? 0).toFixed(1)}%`}
                              contentStyle={{
                                backgroundColor: 'var(--bg-surface-2)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                              }}
                              labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                              itemStyle={{ color: 'var(--text-primary)' }}
                            />
                            <Bar dataKey="pct" name="FG%" fill="var(--positive)" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-secondary">Ehhez a játékoshoz még nincs elég Hunbasket dobástérkép adat.</div>
                )}
              </CardContent>
            </Card>

            <PlayerAdvancedInsightsPanel analysis={analysis} playerAdvancedInsights={playerAdvancedInsights} advancedBlocks={advancedBlocks} />

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Összegzett értékelés</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2 text-primary">
                  <div className="text-secondary font-medium">Erősségek</div>
                  {analysis.strengths.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                      {analysis.strengths.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-secondary">Nincs kiemelt erősség.</div>
                  )}
                </div>
                <div className="space-y-2 text-primary">
                  <div className="text-secondary font-medium">Limitációk</div>
                  {analysis.limitations.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                      {analysis.limitations.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-secondary">Nincs kiemelt limitáció.</div>
                  )}
                </div>
                <div className="space-y-2 text-primary">
                  <div className="text-secondary font-medium">Javítandó pontok</div>
                  {analysis.improvements.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-pretty leading-relaxed">
                      {analysis.improvements.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-secondary">Nincs kiemelt javítandó pont.</div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Last 5 Games Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {lastFiveGames.length > 0 ? (
                  lastFiveGames.map(game => (
                    <div key={game.id} className="rounded-lg border border-border-subtle bg-surface-2/40 p-3">
                      <div className="flex items-center justify-between text-primary">
                        <span>{game.games?.opponent ?? 'Ismeretlen ellenfél'}</span>
                        <span className="text-xs text-secondary">
                          {game.games?.date ? new Date(game.games.date).toLocaleDateString('hu-HU') : 'Ismeretlen dátum'}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-secondary">
                        <div>PTS: {game.points}</div>
                        <div>MIN: {game.minutes}</div>
                        <div>VAL: {game.valuation}</div>
                        <div>REB: {game.total_rebounds}</div>
                        <div>AST: {game.assists}</div>
                        <div>TO: {game.turnovers}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-secondary">Nincs elérhető meccs adat az utolsó 5 mérkőzéshez.</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display uppercase tracking-wide text-primary">Hasonló profilok</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {similarityList.length > 0 ? (
                  similarityList.map(item => (
                    <div key={item.playerId} className="flex items-center justify-between text-primary">
                      <span>{item.name}</span>
                      <span className="text-secondary">{(item.similarity * 100).toFixed(0)}% – {item.reason}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-secondary">Nincs elég összehasonlítható minta.</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

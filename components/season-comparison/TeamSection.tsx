'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import type { useTeamTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TeamFormPanels } from '@/components/season-comparison/TeamFormPanels';
import { TeamInsightProfiles } from '@/components/season-comparison/TeamInsightProfiles';
import { TeamShotZonesPanel } from '@/components/season-comparison/TeamShotZonesPanel';
import { getPositionLabel } from '@/components/season-comparison/ui-helpers';
import { CHART_AXIS, CHART_GRID } from '@/lib/chart-theme';
import type { Position } from '@/lib/player-analysis';
import type { ShotProfileSummary } from '@/lib/shot-profile';
import { ClipboardList, Download, Loader2, Save } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const getPercentileColor = (value: number) => {
  if (value >= 80) return 'var(--positive)';
  if (value >= 60) return 'var(--accent-cyan)';
  if (value >= 40) return 'var(--warning)';
  if (value >= 20) return 'var(--accent-orange)';
  return 'var(--negative)';
};

const formatLeagueValue = (key: string, value: number) => {
  if (!Number.isFinite(value)) return 'N/A';
  if (key === 'pace') return value.toFixed(2);
  if (key === 'three_pct') return `${value.toFixed(1)}%`;
  if (['two_rate', 'three_rate', 'ft_rate', 'assist_rate', 'usage_concentration', 'frontcourt_presence'].includes(key)) {
    return `${(value * 100).toFixed(1)}%`;
  }
  return value.toFixed(2);
};

export type TeamSectionProps = {
  /** A `useTeamAnalysisModel` teljes visszatérési objektuma. */
  model: ReturnType<typeof useTeamAnalysisModel>;
  resolvedTeamId: string;
  teamSeasonShotSummary: ShotProfileSummary | null;
  teamNarrative: ReturnType<typeof useTeamTextReports>['teamNarrative'];
  savedManualTeam: ReturnType<typeof useTeamTextReports>['savedManualTeam'];
  teamNarrativeStyle: 'fan' | 'coach' | 'scouting';
  setTeamNarrativeStyle: (style: 'fan' | 'coach' | 'scouting') => void;
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  isReportStale: ReturnType<typeof useTextReports>['isReportStale'];
  handleGenerateTeamNarrative: ReturnType<typeof useTextReports>['handleGenerateTeamNarrative'];
  isGeneratingTeamNarrative: ReturnType<typeof useTextReports>['isGeneratingTeamNarrative'];
  manualTeamText: ReturnType<typeof useTextReports>['manualTeamText'];
  setManualTeamText: ReturnType<typeof useTextReports>['setManualTeamText'];
  savingManualTeam: ReturnType<typeof useTextReports>['savingManualTeam'];
  handleSaveManualTeam: ReturnType<typeof useTextReports>['handleSaveManualTeam'];
};

/**
 * A Csapat fül (H34/F5b – a SeasonComparison JSX-éből változatlanul áthelyezve): a csapatelemzés kártyája
 * (összegzés, AI-narratíva és stílusválasztó, export, erősségek / gyengeségek, benchmarkok, szerepkörök, kockázatok)
 * a forma- / dobászóna- / profil-alpanelekkel, valamint a kézi csapat-riport kártyája. Saját állapota nincs.
 */
export function TeamSection({
  model,
  resolvedTeamId,
  teamSeasonShotSummary,
  teamNarrative,
  savedManualTeam,
  teamNarrativeStyle,
  setTeamNarrativeStyle,
  formatGeneratedAt,
  isReportStale,
  handleGenerateTeamNarrative,
  isGeneratingTeamNarrative,
  manualTeamText,
  setManualTeamText,
  savingManualTeam,
  handleSaveManualTeam,
}: TeamSectionProps) {
  const {
    effectiveTeamAnalysis,
    exportTeamSeasonMd,
    isExportingTeamSeason,
    rolePlayersByRole,
    teamFormChartData,
    teamFormPhaseSummary,
    teamFormSummary,
    teamFormVolatilityData,
    teamLeagueRelativeZoneRows,
    teamSeasonHeatmapRows,
    teamSeasonShotZoneRows,
    teamTacticalWeaknesses,
  } = model;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="font-display uppercase tracking-wide text-primary">Csapat elemzés</CardTitle>
            <Button
              variant="outline"
              size="sm"
              className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0"
              disabled={isExportingTeamSeason}
              onClick={() => {
                void exportTeamSeasonMd();
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Export MD
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {resolvedTeamId === 'all' && (
            <div className="text-sm text-secondary">
              Válassz csapatot a csapat elemzéshez.
            </div>
          )}

          {resolvedTeamId !== 'all' && !effectiveTeamAnalysis && (
            <div className="text-sm text-secondary">
              Nincs elég adat a csapat elemzéséhez.
            </div>
          )}

          {resolvedTeamId !== 'all' && effectiveTeamAnalysis && (
            <div className="space-y-4 text-sm">
              <div className="text-sm text-primary leading-relaxed">{effectiveTeamAnalysis.summary}</div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm text-secondary font-medium">LLM csapatértékelés (gyenge pontok és matchup következmény)</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border border-border-subtle bg-surface-1/80 p-1">
                      {[
                        { key: 'fan', label: 'Szurkolóbarát' },
                        { key: 'coach', label: 'Edzői' },
                        { key: 'scouting', label: 'Scouting' },
                      ].map(option => (
                        <Button
                          key={`team-style-${option.key}`}
                          type="button"
                          size="sm"
                          variant={teamNarrativeStyle === option.key ? 'default' : 'outline'}
                          className={teamNarrativeStyle === option.key
                            ? 'h-7 px-2 bg-cyan text-base hover:bg-cyan/80'
                            : 'h-7 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                          onClick={() => setTeamNarrativeStyle(option.key as 'fan' | 'coach' | 'scouting')}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleGenerateTeamNarrative}
                      disabled={isGeneratingTeamNarrative || !effectiveTeamAnalysis}
                      className="bg-ai text-white hover:opacity-90 disabled:opacity-60"
                    >
                      {isGeneratingTeamNarrative ? 'LLM értékelés készül…' : teamNarrative.status === 'success' ? 'LLM értékelés frissítése' : 'LLM értékelés generálása'}
                    </Button>
                  </div>
                </div>
                {teamNarrative.status === 'error' && (
                  <div className="text-xs text-negative">{teamNarrative.error}</div>
                )}
                {teamNarrative.status === 'success' && teamNarrative.text && (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                      <span>
                        Generálva: {formatGeneratedAt(teamNarrative.generatedAt) ?? 'ismeretlen'}
                        {teamNarrative.generatedBy ? ` • Forrás: ${teamNarrative.generatedBy}` : ''}
                      </span>
                      {isReportStale(teamNarrative.generatedAt) && (
                        <Badge className="badge-warning">Elavult</Badge>
                      )}
                    </div>
                    <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 text-sm text-primary whitespace-pre-line break-words">
                      {teamNarrative.text}
                    </div>
                  </div>
                )}
                {teamNarrative.status === 'idle' && (
                  <div className="text-xs text-secondary">
                    Aktív stílus: {teamNarrativeStyle === 'fan' ? 'szurkolóbarát' : teamNarrativeStyle === 'coach' ? 'edzői' : 'scouting'}.
                    A gomb a meglévő csapat metrikákból és dobásprofilból készít szöveges taktikai értékelést.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {effectiveTeamAnalysis.style.offense.map(style => (
                  <Badge key={style} className="badge-cyan">
                    {style}
                  </Badge>
                ))}
                {effectiveTeamAnalysis.style.defense.map(style => (
                  <Badge key={style} className="badge-positive">
                    {style}
                  </Badge>
                ))}
                {effectiveTeamAnalysis.style.offense.length === 0 && effectiveTeamAnalysis.style.defense.length === 0 && (
                  <Badge variant="secondary" className="badge-neutral">
                    Nincs egyértelmű stílusprofil
                  </Badge>
                )}
              </div>

              <TeamFormPanels teamFormSummary={teamFormSummary} teamFormChartData={teamFormChartData} teamFormVolatilityData={teamFormVolatilityData} teamFormPhaseSummary={teamFormPhaseSummary} />

              <TeamShotZonesPanel teamSeasonShotSummary={teamSeasonShotSummary} teamSeasonShotZoneRows={teamSeasonShotZoneRows} teamLeagueRelativeZoneRows={teamLeagueRelativeZoneRows} teamSeasonHeatmapRows={teamSeasonHeatmapRows} />

              <TeamInsightProfiles effectiveTeamAnalysis={effectiveTeamAnalysis} teamTacticalWeaknesses={teamTacticalWeaknesses} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Erősségek</div>
                  {effectiveTeamAnalysis.strengths.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-sm text-primary text-pretty leading-relaxed">
                      {effectiveTeamAnalysis.strengths.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-sm text-secondary">Nincs kiemelt erősség.</div>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Limitációk</div>
                  {effectiveTeamAnalysis.limitations.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1 text-sm text-primary text-pretty leading-relaxed">
                      {effectiveTeamAnalysis.limitations.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-sm text-secondary">Nincs kiemelt limitáció.</div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm text-secondary font-medium">Liga összevetés (percentilis)</div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="h-72 rounded-lg border border-border-subtle bg-surface-1/60 p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={effectiveTeamAnalysis.leagueProfile.entries}
                        layout="vertical"
                        margin={{ left: 12, right: 12 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID.stroke} />
                        <XAxis type="number" domain={[0, 100]} stroke={CHART_AXIS.stroke} tick={{ fontSize: 11 }} />
                        <YAxis dataKey="label" type="category" width={110} stroke={CHART_AXIS.stroke} tick={{ fontSize: 11 }} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const data = payload[0]?.payload as {
                              key: string;
                              label: string;
                              percentile: number;
                              value: number;
                              tier: string;
                            };
                            if (!data) return null;
                            return (
                              <div className="rounded-md border border-border-subtle bg-surface-1 px-3 py-2 text-xs text-primary">
                                <div className="text-sm font-semibold text-primary">{data.label}</div>
                                <div className="text-secondary">Percentilis: {data.percentile}</div>
                                <div className="text-secondary">Nyers érték: {formatLeagueValue(data.key, data.value)}</div>
                                <div className="text-secondary">{data.tier}</div>
                              </div>
                            );
                          }}
                        />
                        <Bar dataKey="percentile" radius={[4, 4, 4, 4]}>
                          {effectiveTeamAnalysis.leagueProfile.entries.map(entry => (
                            <Cell key={entry.key} fill={getPercentileColor(entry.percentile)} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 text-sm">
                    {effectiveTeamAnalysis.leagueProfile.entries.map(entry => (
                      <div key={entry.key} className="flex items-center justify-between text-primary">
                        <span>{entry.label}</span>
                        <span className="text-secondary">
                          {entry.tier} • {entry.percentile}. percentilis
                        </span>
                      </div>
                    ))}
                    <div className="text-xs text-secondary">
                      Liga-klaszter: {effectiveTeamAnalysis.leagueProfile.clusterLabel}
                      {effectiveTeamAnalysis.leagueProfile.clusterCount && effectiveTeamAnalysis.leagueProfile.teamCount
                        ? ` (${effectiveTeamAnalysis.leagueProfile.clusterCount}/${effectiveTeamAnalysis.leagueProfile.teamCount} csapat)`
                        : ''}
                    </div>
                    {!effectiveTeamAnalysis.leagueProfile.opponentStatsComplete && (
                      <div className="text-xs text-warning">
                        Opponent statisztikák hiányosak, védekezési profil korlátozott.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Posztmegoszlás</div>
                  {(Object.entries(effectiveTeamAnalysis.rosterSummary.positionMinutesShare) as Array<[Position, number]>)
                    .map(([pos, share]) => ({
                      pos,
                      share,
                      label: getPositionLabel(pos),
                      players: effectiveTeamAnalysis.rosterSummary.positionPlayers[pos] ?? [],
                    }))
                    .map(({ pos, share, label, players }) => (
                      <div key={pos} className="text-sm text-primary space-y-0.5">
                        <div>
                          {label}: {share.toFixed(1)}%
                        </div>
                        {players.length > 0 && (
                          <div className="text-xs text-secondary">
                            {players.slice(0, 4).join(', ')}
                            {players.length > 4 ? '…' : ''}
                          </div>
                        )}
                      </div>
                    ))}
                  {effectiveTeamAnalysis.rosterSummary.avgHeightOverall && (
                    <div className="text-xs text-secondary">
                      Átlagmagasság: {effectiveTeamAnalysis.rosterSummary.avgHeightOverall.toFixed(1)} cm
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Role-megoszlás</div>
                  {Object.keys(effectiveTeamAnalysis.rosterSummary.roleCounts).length > 0 ? (
                    Object.entries(effectiveTeamAnalysis.rosterSummary.roleCounts).map(([role, count]) => (
                      <div key={role} className="text-sm text-primary space-y-0.5">
                        <div>
                          {count >= 3
                            ? `${role}: redundáns (${count}) – rotációs előny, de szerepütközés lehetséges`
                            : count === 0
                              ? `${role}: hiány – taktikai opció nem elérhető`
                              : `${role}: ${count}`}
                        </div>
                        {(() => {
                          const playerNames = effectiveTeamAnalysis.rosterSummary.rolePlayers[role] ?? [];
                          if (playerNames.length === 0 && (rolePlayersByRole.get(role)?.length ?? 0) === 0) return null;
                          const inferredNames = playerNames.length > 0
                            ? playerNames
                            : rolePlayersByRole.get(role) ?? [];
                          if (inferredNames.length === 0) return null;
                          return (
                            <div className="text-xs text-secondary">
                              {inferredNames.slice(0, 4).join(', ')}
                              {inferredNames.length > 4 ? '…' : ''}
                            </div>
                          );
                        })()}
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-secondary">Nincs szerepkör adat.</div>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Usage koncentráció</div>
                  <div className="text-sm text-primary">
                    Top2 usage arány: {(effectiveTeamAnalysis.rosterSummary.top2UsageShare * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-secondary">
                    {effectiveTeamAnalysis.rosterSummary.flags.scorerDependency && '• Túlzott scorer-függőség'}
                    {effectiveTeamAnalysis.rosterSummary.flags.lowPlaymakingDepth && ' • Alacsony playmaking depth'}
                    {effectiveTeamAnalysis.rosterSummary.flags.weakReboundingPresence && ' • Lepattanó hiány posztonként'}
                  </div>
                </div>
              </div>

              {effectiveTeamAnalysis.rosterInsights.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Roster értelmezés</div>
                  {effectiveTeamAnalysis.rosterInsights.map(item => (
                    <div key={item} className="text-sm text-primary">• {item}</div>
                  ))}
                </div>
              )}

              {effectiveTeamAnalysis.riskPriorities.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm text-secondary font-medium">Kockázatok</div>
                  {effectiveTeamAnalysis.riskPriorities.map(item => (
                    <div key={item} className="text-sm text-primary">• {item}</div>
                  ))}
                </div>
              )}

            </div>
          )}
        </CardContent>
      </Card>

      {resolvedTeamId && resolvedTeamId !== 'all' && <Card className="shadow-panel">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4 text-cyan" strokeWidth={1.6} />
            Manuális csapatelemzés beillesztése
            <Button
              variant="outline"
              size="sm"
              className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0 ml-auto"
              disabled={isExportingTeamSeason}
              onClick={() => {
                void exportTeamSeasonMd();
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
          {savedManualTeam && (
            <div className="ai-marker border border-border-subtle rounded-lg p-3 space-y-1">
              <div className="text-xs text-muted">Manuális csapatelemzés • Mentve: {formatGeneratedAt(savedManualTeam.savedAt) ?? 'ismeretlen'}</div>
              <div className="text-sm text-secondary whitespace-pre-wrap break-words leading-relaxed">{savedManualTeam.text}</div>
            </div>
          )}
          <Textarea
            placeholder="Illeszd be a Claude-elemzés szövegét..."
            value={manualTeamText}
            onChange={(e) => setManualTeamText(e.target.value)}
            className="min-h-[100px]"
          />
          <Button
            onClick={handleSaveManualTeam}
            disabled={!manualTeamText.trim() || savingManualTeam}
            size="sm"
          >
            {savingManualTeam ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" strokeWidth={1.6} />
            )}
            {savingManualTeam ? 'Mentés...' : 'Mentés'}
          </Button>
        </CardContent>
      </Card>}
    </>
  );
}

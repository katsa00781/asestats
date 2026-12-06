'use client';

import type { usePostgameModel } from '@/hooks/season-comparison/usePostgameModel';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import type { useGameTextReports, usePlayerTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useKosarstatPostgame } from '@/hooks/season-comparison/useKosarstatPostgame';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { TeamGame } from '@/lib/dashboard-types';
import type { Dispatch, ReactElement, SetStateAction } from 'react';
import type { Props as RechartsLabelProps } from 'recharts/types/component/Label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { postgameReportToMd } from '@/lib/export-to-md';
import { ClipboardList, Download, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { PostgameReportView } from '@/components/season-comparison/PostgameReportView';

export type PostgameSectionProps = {
  model: ReturnType<typeof usePostgameModel>;
  canGenerateTextReport: ReturnType<typeof useTextReports>['canGenerateTextReport'];
  expandedPlayerImpactId: ReturnType<typeof useTextReports>['expandedPlayerImpactId'];
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  games: TeamGame[];
  handleGenerateAllPlayerNarratives: ReturnType<typeof useTextReports>['handleGenerateAllPlayerNarratives'];
  handleGeneratePlayerNarrative: ReturnType<typeof useTextReports>['handleGeneratePlayerNarrative'];
  handleGenerateTextReport: ReturnType<typeof useTextReports>['handleGenerateTextReport'];
  handleSaveManualPostgame: ReturnType<typeof useTextReports>['handleSaveManualPostgame'];
  handleTogglePlayerDetail: ReturnType<typeof useTextReports>['handleTogglePlayerDetail'];
  isGeneratingAllPlayerNarratives: ReturnType<typeof useTextReports>['isGeneratingAllPlayerNarratives'];
  isGeneratingTextReport: ReturnType<typeof useTextReports>['isGeneratingTextReport'];
  isLoadingKosarstatPostgame: ReturnType<typeof useKosarstatPostgame>['isLoadingKosarstatPostgame'];
  isLoadingTextReport: ReturnType<typeof useGameTextReports>['isLoadingTextReport'];
  kosarstatQuarterBox: ReturnType<typeof useKosarstatPostgame>['kosarstatQuarterBox'];
  manualPostgameText: ReturnType<typeof useTextReports>['manualPostgameText'];
  playerNarratives: ReturnType<typeof usePlayerTextReports>['playerNarratives'];
  pregameReport: ReturnType<typeof usePregameModel>['pregameReport'];
  renderUsageTsBubbleLabel: (props: RechartsLabelProps) => ReactElement | null;
  resolvedSeasonName: string | undefined;
  savedManualPostgame: ReturnType<typeof useGameTextReports>['savedManualPostgame'];
  savingManualPostgame: ReturnType<typeof useTextReports>['savingManualPostgame'];
  selectedGame: TeamGame | null;
  selectedGameId: string;
  setManualPostgameText: ReturnType<typeof useTextReports>['setManualPostgameText'];
  setSelectedGameId: Dispatch<SetStateAction<string>>;
  setTextReportStyle: ReturnType<typeof useTextReports>['setTextReportStyle'];
  textReport: ReturnType<typeof useGameTextReports>['textReport'];
  textReportError: ReturnType<typeof useGameTextReports>['textReportError'];
  textReportMeta: ReturnType<typeof useGameTextReports>['textReportMeta'];
  textReportStyle: ReturnType<typeof useTextReports>['textReportStyle'];
};

/**
 * A Post-game fül (H34/F5e – a SeasonComparison JSX-éből változatlanul áthelyezve): meccsválasztó, export, a riport
 * nézete (`PostgameReportView`), a szöveges mérkőzés-elemzés és a kézi post-game riport kártyája. Saját állapota nincs.
 */
export function PostgameSection({
  model,
  canGenerateTextReport,
  expandedPlayerImpactId,
  formatGeneratedAt,
  games,
  handleGenerateAllPlayerNarratives,
  handleGeneratePlayerNarrative,
  handleGenerateTextReport,
  handleSaveManualPostgame,
  handleTogglePlayerDetail,
  isGeneratingAllPlayerNarratives,
  isGeneratingTextReport,
  isLoadingKosarstatPostgame,
  isLoadingTextReport,
  kosarstatQuarterBox,
  manualPostgameText,
  playerNarratives,
  pregameReport,
  renderUsageTsBubbleLabel,
  resolvedSeasonName,
  savedManualPostgame,
  savingManualPostgame,
  selectedGame,
  selectedGameId,
  setManualPostgameText,
  setSelectedGameId,
  setTextReportStyle,
  textReport,
  textReportError,
  textReportMeta,
  textReportStyle,
}: PostgameSectionProps) {
  const {
    postgameExportExtras,
    postgameLineupExport,
    postgameReport,
  } = model;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="font-display uppercase tracking-wide text-primary">Post-game jelentés</CardTitle>
            {postgameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0"
                onClick={() => {
                  const md = postgameReportToMd(postgameReport, resolvedSeasonName, postgameLineupExport, postgameExportExtras);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `postgame-${postgameReport.teamName.replace(/\s+/g, '-')}-vs-${postgameReport.opponentName.replace(/\s+/g, '-')}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                  navigator.clipboard.writeText(md).catch(() => null);
                  toast.success('MD exportálva – vágólapra másolva és letöltve');
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Export MD
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-secondary mb-2 block">Mérkőzés</label>
              <Select value={selectedGameId} onValueChange={setSelectedGameId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz meccset..." className="truncate" />
                </SelectTrigger>
                <SelectContent className="">
                  {games.map(game => (
                    <SelectItem key={game.id} value={game.id}>
                      {game.date} • {game.opponent}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!selectedGameId && (
            <div className="text-sm text-secondary">Válassz meccset a post-game jelentéshez.</div>
          )}

          {selectedGameId && !postgameReport && (
            <div className="text-sm text-secondary">
              Nincs elég adat a post-game jelentéshez.
            </div>
          )}

          {selectedGameId && isLoadingKosarstatPostgame && (
            <div className="flex items-center gap-2 text-xs text-secondary">
              <Loader2 size={14} className="animate-spin" />
              Kosarstat lineup adatok csatolása folyamatban...
            </div>
          )}

          {postgameReport && <PostgameReportView model={model} postgameReport={postgameReport} expandedPlayerImpactId={expandedPlayerImpactId} formatGeneratedAt={formatGeneratedAt} handleGenerateAllPlayerNarratives={handleGenerateAllPlayerNarratives} handleGeneratePlayerNarrative={handleGeneratePlayerNarrative} handleTogglePlayerDetail={handleTogglePlayerDetail} isGeneratingAllPlayerNarratives={isGeneratingAllPlayerNarratives} kosarstatQuarterBox={kosarstatQuarterBox} playerNarratives={playerNarratives} renderUsageTsBubbleLabel={renderUsageTsBubbleLabel} selectedGame={selectedGame} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display uppercase tracking-wide text-primary">Szöveges mérkőzés-elemzés (GPT)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-md border border-border-subtle bg-surface-1/80 p-1">
              {[
                { key: 'fan', label: 'Szurkolóbarát' },
                { key: 'balanced', label: 'Balanced' },
                { key: 'coach', label: 'Edzői' },
              ].map(option => (
                <Button
                  key={`postgame-style-${option.key}`}
                  type="button"
                  size="sm"
                  variant={textReportStyle === option.key ? 'default' : 'outline'}
                  className={textReportStyle === option.key
                    ? 'h-7 px-2 bg-cyan text-base hover:bg-cyan/80'
                    : 'h-7 px-2 border-border-subtle text-secondary hover:bg-surface-2'}
                  onClick={() => setTextReportStyle(option.key as 'fan' | 'balanced' | 'coach')}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              onClick={handleGenerateTextReport}
              disabled={!canGenerateTextReport || isGeneratingTextReport}
              className="bg-ai text-white hover:opacity-90 disabled:opacity-60"
            >
              {isGeneratingTextReport
                ? 'Elemzés készítése...'
                : textReport
                  ? 'Elemzés újragenerálása'
                  : 'Szöveges elemzés generálása'}
            </Button>
            <div className="text-xs text-secondary">
              {(() => {
                if (!selectedGameId) return 'Válassz mérkőzést a gomb aktiválásához.';
                if (!pregameReport) return 'A pre-game elemzés szükséges a generáláshoz.';
                if (!postgameReport) return 'A post-game jelentés nélkül nem generálható.';
                if (isLoadingTextReport) return 'Korábbi jelentés betöltése folyamatban…';
                if (textReportMeta.generatedAt) {
                  return `Utolsó mentés: ${formatGeneratedAt(textReportMeta.generatedAt) ?? 'ismeretlen időpont'}`;
                }
                return `Aktív stílus: ${textReportStyle === 'fan' ? 'szurkolóbarát' : textReportStyle === 'coach' ? 'edzői' : 'kiegyensúlyozott'}. Generálj egy szöveges összefoglalót, amit automatikusan el is mentünk.`;
              })()}
            </div>
          </div>

          {textReportError && (
            <div className="text-sm text-negative bg-negative/15 border border-negative/40 rounded-md px-3 py-2">
              {textReportError}
            </div>
          )}

          {isLoadingTextReport && !textReport && (
            <div className="text-sm text-secondary">Korábbi jelentés betöltése…</div>
          )}

          {textReport && (
            <div className="space-y-2">
              <div className="text-xs text-secondary">
                Mentve: {formatGeneratedAt(textReportMeta.generatedAt) ?? 'ismeretlen időpont'} • Forrás:{' '}
                {textReportMeta.generatedBy ?? 'gpt-automata'}
              </div>
              <div className="text-sm text-primary whitespace-pre-line break-words bg-surface-2/60 border border-border-subtle rounded-lg px-4 py-3">
                {textReport}
              </div>
            </div>
          )}

          {!textReport && !isLoadingTextReport && !textReportError && (
            <div className="text-sm text-secondary">
              Még nincs elmentett szöveges elemzés ehhez a meccshez.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-panel">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4 text-cyan" strokeWidth={1.6} />
            Manuális postgame elemzés beillesztése
            {postgameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0 ml-auto"
                onClick={() => {
                  const md = postgameReportToMd(postgameReport, resolvedSeasonName, postgameLineupExport, postgameExportExtras);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `postgame-${postgameReport.teamName.replace(/\s+/g, '-')}-vs-${postgameReport.opponentName.replace(/\s+/g, '-')}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                  navigator.clipboard.writeText(md).catch(() => null);
                  toast.success('MD exportálva – vágólapra másolva és letöltve');
                }}
              >
                <Download className="w-4 h-4 mr-2" strokeWidth={1.6} />
                Export MD
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {!selectedGameId && (
            <p className="text-xs text-secondary">Válassz meccset a mentéshez.</p>
          )}
          {selectedGameId && (
            <>
              <p className="text-xs text-secondary">
                Exportáld a statokat MD-be, add át Claude-nak, majd illeszd be az elemzés szövegét és mentsd el.
              </p>
              {savedManualPostgame && (
                <div className="ai-marker border border-border-subtle rounded-lg p-3 space-y-1">
                  <div className="text-xs text-muted">Manuális postgame • Mentve: {formatGeneratedAt(savedManualPostgame.savedAt) ?? 'ismeretlen'}</div>
                  <div className="text-sm text-secondary whitespace-pre-wrap break-words leading-relaxed">{savedManualPostgame.text}</div>
                </div>
              )}
              <Textarea
                placeholder="Illeszd be a Claude postgame elemzés szövegét..."
                value={manualPostgameText}
                onChange={(e) => setManualPostgameText(e.target.value)}
                className="min-h-[100px]"
              />
              <Button
                onClick={handleSaveManualPostgame}
                disabled={!manualPostgameText.trim() || savingManualPostgame}
                size="sm"
              >
                {savingManualPostgame ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" strokeWidth={1.6} />
                )}
                {savingManualPostgame ? 'Mentés...' : 'Mentés'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}

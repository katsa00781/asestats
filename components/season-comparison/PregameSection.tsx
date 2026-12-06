'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import type { useGameTextReports } from '@/hooks/season-comparison/useTextReportLoaders';
import type { useTextReports } from '@/hooks/season-comparison/useTextReports';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PregameReportView } from '@/components/season-comparison/PregameReportView';
import { POSITION_LABELS } from '@/components/season-comparison/ui-helpers';
import { pregameReportToMd } from '@/lib/export-to-md';
import { ClipboardList, Download, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

export type PregameSectionProps = {
  /** A `usePregameModel` teljes visszatérési objektuma. */
  model: ReturnType<typeof usePregameModel>;
  allTeams: Array<{ id: string; name: string }>;
  resolvedSeasonName: string | undefined;
  resolvedTeamId: string;
  selectedGameId: string;
  selectedOpponentTeamId: string;
  setSelectedOpponentTeamId: Dispatch<SetStateAction<string>>;
  pregameText: ReturnType<typeof useGameTextReports>['pregameText'];
  pregameTextError: ReturnType<typeof useGameTextReports>['pregameTextError'];
  pregameTextMeta: ReturnType<typeof useGameTextReports>['pregameTextMeta'];
  savedManualPregame: ReturnType<typeof useGameTextReports>['savedManualPregame'];
  formatGeneratedAt: ReturnType<typeof useTextReports>['formatGeneratedAt'];
  hasPregameLookupTarget: ReturnType<typeof useTextReports>['hasPregameLookupTarget'];
  manualPregameText: ReturnType<typeof useTextReports>['manualPregameText'];
  setManualPregameText: ReturnType<typeof useTextReports>['setManualPregameText'];
  savingManualPregame: ReturnType<typeof useTextReports>['savingManualPregame'];
  handleSaveManualPregame: ReturnType<typeof useTextReports>['handleSaveManualPregame'];
  effectiveTeamAnalysis: ReturnType<typeof useTeamAnalysisModel>['effectiveTeamAnalysis'];
  canGeneratePregameText: ReturnType<typeof useTextReports>['canGeneratePregameText'];
  handleGeneratePregameText: ReturnType<typeof useTextReports>['handleGeneratePregameText'];
  isGeneratingPregameText: ReturnType<typeof useTextReports>['isGeneratingPregameText'];
  pregameSaveStatus: ReturnType<typeof useGameTextReports>['pregameSaveStatus'];
};

/**
 * A Pre-game fül (H34/F5d – a SeasonComparison JSX-éből változatlanul áthelyezve): ellenfél- és forma-választó,
 * hiányzók, export, a riport nézete (`PregameReportView`), az AI-szöveg, valamint a kézi pre-game riport kártyája.
 * Saját állapota nincs.
 */
export function PregameSection({
  model,
  allTeams,
  resolvedSeasonName,
  resolvedTeamId,
  selectedGameId,
  selectedOpponentTeamId,
  setSelectedOpponentTeamId,
  pregameText,
  pregameTextError,
  pregameTextMeta,
  savedManualPregame,
  formatGeneratedAt,
  hasPregameLookupTarget,
  manualPregameText,
  setManualPregameText,
  savingManualPregame,
  handleSaveManualPregame,
  effectiveTeamAnalysis,
  canGeneratePregameText,
  handleGeneratePregameText,
  isGeneratingPregameText,
  pregameSaveStatus,
}: PregameSectionProps) {
  const {
    useRecentFormPregame,
    setUseRecentFormPregame,
    pregameOwnInjuries,
    pregameOpponentInjuries,
    pregameOwnRosterChecked,
    setPregameOwnRosterChecked,
    pregameOpponentRosterChecked,
    setPregameOpponentRosterChecked,
    showOwnInjuryPicker,
    setShowOwnInjuryPicker,
    showOpponentInjuryPicker,
    setShowOpponentInjuryPicker,
    pregameOwnRosterOptions,
    pregameOpponentRosterOptions,
    pregameOwnInjuryNames,
    pregameOpponentInjuryNames,
    handleToggleOwnInjury,
    handleToggleOpponentInjury,
    pregameReport,
  } = model;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="font-display uppercase tracking-wide text-primary">Pre-game elemzés</CardTitle>
            {pregameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0"
                onClick={() => {
                  const md = pregameReportToMd(pregameReport, resolvedSeasonName);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `pregame-${pregameReport.ownTeamName.replace(/\s+/g, '-')}-vs-${pregameReport.opponentTeamName.replace(/\s+/g, '-')}.md`;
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
              <label className="text-sm text-secondary mb-2 block">Ellenfél</label>
              <Select value={selectedOpponentTeamId} onValueChange={setSelectedOpponentTeamId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz ellenfelet..." className="truncate" />
                </SelectTrigger>
                <SelectContent className="">
                  {allTeams
                    .filter(team => team.id !== resolvedTeamId)
                    .map(team => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                size="sm"
                variant={useRecentFormPregame ? 'default' : 'outline'}
                onClick={() => setUseRecentFormPregame(value => !value)}
                className={useRecentFormPregame
                  ? ''
                  : 'border-border-subtle text-secondary hover:bg-surface-2'}
              >
                Utolsó 5 meccs súlyozása
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm text-secondary">Saját sérültek / kihagyók</label>
                <Button
                  type="button"
                  size="sm"
                  variant={showOwnInjuryPicker ? 'default' : 'outline'}
                  disabled={pregameOwnRosterOptions.length === 0}
                  onClick={() => setShowOwnInjuryPicker(value => !value)}
                  className={showOwnInjuryPicker
                    ? 'bg-negative hover:bg-negative/80 text-white'
                    : 'border-border-subtle text-secondary hover:bg-surface-2'}
                >
                  {showOwnInjuryPicker ? 'Kész' : 'Sérültlista szerkesztése'}
                </Button>
              </div>
              <div className="text-xs text-secondary mt-1">
                {pregameOwnRosterOptions.length === 0
                  ? 'Válaszd ki a csapatot a lista betöltéséhez.'
                  : pregameOwnInjuryNames.length > 0
                    ? `Megjelölve: ${pregameOwnInjuryNames.join(', ')}`
                    : 'Jelöld ki a hiányzókat (nem számítjuk őket az elemzésben).'}
              </div>
              {pregameOwnRosterOptions.length > 0 && (
                <label className="mt-1 flex items-center gap-2 text-xs text-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 accent-cyan"
                    checked={pregameOwnRosterChecked}
                    onChange={event => setPregameOwnRosterChecked(event.target.checked)}
                  />
                  Keret ellenőrizve{pregameOwnInjuryNames.length === 0 ? (' – ' + (pregameOwnRosterChecked ? 'nincs ismert hiányzó' : 'nincs adat')) : ''}
                </label>
              )}
              {showOwnInjuryPicker && pregameOwnRosterOptions.length > 0 && (
                <>
                  <div className="max-h-32 overflow-y-auto rounded-md border border-border-subtle bg-surface-2/70 p-2 flex flex-wrap gap-2 mt-2">
                    {pregameOwnRosterOptions.map(player => {
                      const isSelected = pregameOwnInjuries.includes(player.id);
                      return (
                        <button
                          type="button"
                          key={player.id}
                          onClick={() => handleToggleOwnInjury(player.id)}
                          className={`text-xs px-2 py-1 rounded-md border transition focus:outline-none focus:ring-2 focus:ring-cyan/50 ${
                            isSelected
                              ? 'bg-negative/15 border-negative/50 text-negative'
                              : 'bg-surface-1/60 border-border-subtle text-primary hover:border-border-active'
                          }`}
                          aria-pressed={isSelected}
                        >
                          {player.name}
                          <span className="text-[10px] text-muted ml-1">
                            ({POSITION_LABELS[player.position] ?? player.position})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Válassz ki minden hiányzót, majd zárd a panelt a &quot;Kész&quot; gombbal.
                  </div>
                </>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm text-secondary">Ellenfél sérültek</label>
                <Button
                  type="button"
                  size="sm"
                  variant={showOpponentInjuryPicker ? 'default' : 'outline'}
                  disabled={pregameOpponentRosterOptions.length === 0}
                  onClick={() => setShowOpponentInjuryPicker(value => !value)}
                  className={showOpponentInjuryPicker
                    ? 'bg-negative hover:bg-negative/80 text-white'
                    : 'border-border-subtle text-secondary hover:bg-surface-2'}
                >
                  {showOpponentInjuryPicker ? 'Kész' : 'Sérültlista szerkesztése'}
                </Button>
              </div>
              <div className="text-xs text-secondary mt-1">
                {pregameOpponentRosterOptions.length === 0
                  ? 'Válassz ellenfelet a lista szerkesztéséhez.'
                  : pregameOpponentInjuryNames.length > 0
                    ? `Megjelölve: ${pregameOpponentInjuryNames.join(', ')}`
                    : 'Add meg, kik hiányozhatnak az ellenféltől.'}
              </div>
              {pregameOpponentRosterOptions.length > 0 && (
                <label className="mt-1 flex items-center gap-2 text-xs text-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 accent-cyan"
                    checked={pregameOpponentRosterChecked}
                    onChange={event => setPregameOpponentRosterChecked(event.target.checked)}
                  />
                  Keret ellenőrizve{pregameOpponentInjuryNames.length === 0 ? (' – ' + (pregameOpponentRosterChecked ? 'nincs ismert hiányzó' : 'nincs adat')) : ''}
                </label>
              )}
              {showOpponentInjuryPicker && pregameOpponentRosterOptions.length > 0 && (
                <>
                  <div className="max-h-32 overflow-y-auto rounded-md border border-border-subtle bg-surface-2/70 p-2 flex flex-wrap gap-2 mt-2">
                    {pregameOpponentRosterOptions.map(player => {
                      const isSelected = pregameOpponentInjuries.includes(player.id);
                      return (
                        <button
                          type="button"
                          key={player.id}
                          onClick={() => handleToggleOpponentInjury(player.id)}
                          className={`text-xs px-2 py-1 rounded-md border transition focus:outline-none focus:ring-2 focus:ring-cyan/50 ${
                            isSelected
                              ? 'bg-negative/15 border-negative/50 text-negative'
                              : 'bg-surface-1/60 border-border-subtle text-primary hover:border-border-active'
                          }`}
                          aria-pressed={isSelected}
                        >
                          {player.name}
                          <span className="text-[10px] text-muted ml-1">
                            ({POSITION_LABELS[player.position] ?? player.position})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    A jelöltek nem kerülnek bele a matchup elemzésbe és a GPT jelentésbe; zárd vissza a panelt a &quot;Kész&quot; gombbal.
                  </div>
                </>
              )}
            </div>
          </div>

          {!selectedOpponentTeamId && (
            <div className="text-sm text-secondary">Válassz ellenfelet a pre-game jelentéshez.</div>
          )}

          {selectedOpponentTeamId && !pregameReport && (
            <div className="text-sm text-secondary">Nincs elég adat a pre-game scoutinghoz.</div>
          )}

          {pregameReport && <PregameReportView model={model} pregameReport={pregameReport} effectiveTeamAnalysis={effectiveTeamAnalysis} canGeneratePregameText={canGeneratePregameText} handleGeneratePregameText={handleGeneratePregameText} isGeneratingPregameText={isGeneratingPregameText} pregameSaveStatus={pregameSaveStatus} />}

          <div className="border-t border-border-subtle pt-4 space-y-3">
            <div className="text-sm text-secondary font-medium">Mentett pre-game jelentés</div>

            {!hasPregameLookupTarget && (
              <div className="text-sm text-secondary">
                Válassz meccset vagy ellenfelet a mentett pre-game szöveg megjelenítéséhez.
              </div>
            )}

            {hasPregameLookupTarget && pregameTextError && (
              <div className="text-sm text-negative bg-negative/15 border border-negative/40 rounded-md px-3 py-2">
                {pregameTextError}
              </div>
            )}

            {hasPregameLookupTarget && !pregameTextError && !pregameText && (
              <div className="text-sm text-secondary">
                Nincs mentett pre-game szöveges értékelés a kiválasztott meccshez vagy ellenfélhez.
              </div>
            )}

            {hasPregameLookupTarget && pregameText && (
              <div className="space-y-1">
                <div className="text-xs text-secondary">
                  {pregameTextMeta.generatedAt ? (
                    <>
                      Mentve: {formatGeneratedAt(pregameTextMeta.generatedAt) ?? 'ismeretlen időpont'} • Forrás:{' '}
                      {pregameTextMeta.generatedBy ?? 'gpt-automata'}
                    </>
                  ) : (
                    'Ez a szöveg még nincs adatbázisban mentve.'
                  )}
                </div>
                <div className="text-sm text-primary whitespace-pre-line break-words bg-surface-2/60 border border-border-subtle rounded-lg px-4 py-3">
                  {pregameText}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-panel">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4 text-cyan" strokeWidth={1.6} />
            Manuális pregame elemzés beillesztése
            {pregameReport && (
              <Button
                variant="outline"
                size="sm"
                className="border-border-subtle hover:bg-surface-2 text-cyan shrink-0 ml-auto"
                onClick={() => {
                  const md = pregameReportToMd(pregameReport, resolvedSeasonName);
                  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `pregame-${(pregameReport.opponentTeamName ?? 'ellenfél').replace(/\s+/g, '-')}.md`;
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
            <p className="text-xs text-secondary">Válassz meccset a mentéshez (a pregame szekció Game selectorából).</p>
          )}
          {selectedGameId && (
            <>
              <p className="text-xs text-secondary">
                Exportáld a statokat MD-be, add át Claude-nak, majd illeszd be az elemzés szövegét és mentsd el.
              </p>
              {savedManualPregame && (
                <div className="ai-marker border border-border-subtle rounded-lg p-3 space-y-1">
                  <div className="text-xs text-muted">Manuális pregame • Mentve: {formatGeneratedAt(savedManualPregame.savedAt) ?? 'ismeretlen'}</div>
                  <div className="text-sm text-secondary whitespace-pre-wrap break-words leading-relaxed">{savedManualPregame.text}</div>
                </div>
              )}
              <Textarea
                placeholder="Illeszd be a Claude pregame elemzés szövegét..."
                value={manualPregameText}
                onChange={(e) => setManualPregameText(e.target.value)}
                className="min-h-[100px]"
              />
              <Button
                onClick={handleSaveManualPregame}
                disabled={!manualPregameText.trim() || savingManualPregame}
                size="sm"
              >
                {savingManualPregame ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" strokeWidth={1.6} />
                )}
                {savingManualPregame ? 'Mentés...' : 'Mentés'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}

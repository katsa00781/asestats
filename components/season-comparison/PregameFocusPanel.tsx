'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { CHART_AXIS, CHART_COLORS, CHART_GRID, RECHARTS_TOOLTIP_STYLE } from '@/lib/chart-theme';
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameFocusPanelProps = {
  data: PregameReportViewData;
  model: PregameModel;
};

/**
 * A Pre-game interaktív modellezés: támadó-védő profil mutatók és a fókusz-prioritás súlyai (labdanyomás, perem,
 * festék) az ajánlott beállítással és a kontrollált / nagy szórású forgatókönyvvel.
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameFocusPanel({ data, model }: PregameFocusPanelProps) {
  const {
    controlledScenario,
    focusWeightBars,
    highVarianceScenario,
    opponentLabel,
    ownLabel,
    paintWeight,
    perimeterWeight,
    pressureWeight,
    recommendedFocusPreset,
    pregameXAxisProps,
  } = data;
  const {
    pregameStyleMetricChartData,
    setPregamePerimeterWeight,
    setPregamePressureWeight,
  } = model;

  return (
    <>
      <div className="text-xs uppercase tracking-[0.18em] text-muted px-1">Interaktív modellezés</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 bg-surface-2/50 rounded-lg">
          <div className="text-sm text-secondary font-medium mb-2">Támadó-védő profil mutatók</div>
          <ResponsiveContainer width="100%" height={248}>
            <BarChart data={pregameStyleMetricChartData} margin={{ top: 8, right: 8, left: 8, bottom: 12 }}>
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
              <Bar dataKey="own" name={ownLabel} fill={CHART_COLORS.positive} radius={[6, 6, 0, 0]} />
              <Bar dataKey="opponent" name={opponentLabel} fill={CHART_COLORS.orange} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="text-xs text-muted mt-1">
            Tempó, tripla-, TO- és FT-mutatók összevetése gyors meccsképhez.
          </div>
        </div>

        <div className="p-3 bg-surface-2/50 rounded-lg space-y-3">
          <div className="text-sm text-secondary font-medium">Interaktív fókusz prioritás</div>
          <div className="text-xs text-secondary">Súlyozd a meccsterv hangsúlyait; a kontrollált és a magas varianciás forgatókönyv azonnal újraszámolódik.</div>
          <div className="space-y-2 text-xs text-secondary">
            <label className="block">
              <div className="flex justify-between mb-1"><span>Labdanyomás</span><span>{pressureWeight}%</span></div>
              <input
                type="range"
                min={0}
                max={100 - perimeterWeight}
                step={1}
                value={pressureWeight}
                onChange={event => setPregamePressureWeight(Math.min(Number(event.target.value), 100 - perimeterWeight))}
                className="w-full accent-warning"
              />
            </label>
            <label className="block">
              <div className="flex justify-between mb-1"><span>Periméter kontroll</span><span>{perimeterWeight}%</span></div>
              <input
                type="range"
                min={0}
                max={100 - pressureWeight}
                step={1}
                value={perimeterWeight}
                onChange={event => setPregamePerimeterWeight(Math.min(Number(event.target.value), 100 - pressureWeight))}
                className="w-full accent-cyan"
              />
            </label>
            <div className="flex justify-between"><span>Festék kontroll (auto)</span><span>{paintWeight}%</span></div>
          </div>
          <div className="rounded-md border border-border-subtle bg-surface-2/40 px-3 py-2 text-xs text-secondary space-y-1">
            <div>Slider-hatás: labdanyomás emelése a press, visszazárás és TO-kontroll hangsúlyát növeli.</div>
            <div>Periméter kontroll emelése a closeout-fegyelmet és a tiszta triplahelyzetek elvételét priorizálja.</div>
            <div>Festék kontroll emelése a help-rotációt, rim protectiont és belső segítséget tolja előtérbe.</div>
            {recommendedFocusPreset && (
              <div className="text-warning">
                Ajánlott preset ehhez a matchuphoz: {recommendedFocusPreset.label} ({recommendedFocusPreset.pressure}-{recommendedFocusPreset.perimeter}-{recommendedFocusPreset.paint}).
              </div>
            )}
            {(controlledScenario || highVarianceScenario) && (
              <div className="text-secondary">
                Aktuális hatás: kontrollált forgatókönyv {controlledScenario ? `${controlledScenario.deltaVsBase >= 0 ? '+' : ''}${controlledScenario.deltaVsBase.toFixed(1)} pp` : 'n.a.'}, magas variancia {highVarianceScenario ? `${highVarianceScenario.deltaVsBase >= 0 ? '+' : ''}${highVarianceScenario.deltaVsBase.toFixed(1)} pp` : 'n.a.'} az alapmodellhez képest.
              </div>
            )}
          </div>

          <ResponsiveContainer width="100%" height={128}>
            <BarChart data={focusWeightBars} layout="vertical" margin={{ top: 6, right: 10, left: 18, bottom: 6 }}>
              <XAxis type="number" domain={[0, 100]} stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} />
              <YAxis dataKey="label" type="category" stroke={CHART_AXIS.stroke} tick={{ fontSize: 10 }} width={108} />
              <Tooltip
                contentStyle={{
                  backgroundColor: RECHARTS_TOOLTIP_STYLE.backgroundColor,
                  border: `1px solid ${CHART_GRID.stroke}`,
                  borderRadius: '8px',
                  color: CHART_COLORS.primary,
                }}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {focusWeightBars.map(item => (
                  <Cell key={`priority-${item.label}`} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

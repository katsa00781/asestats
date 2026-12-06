'use client';

import type { usePregameModel } from '@/hooks/season-comparison/usePregameModel';
import { Button } from '@/components/ui/button';
import { clampPercent } from '@/lib/season-comparison-helpers';
import type { PregameReportViewData } from '@/components/season-comparison/pregame-report-view-data';

type PregameModel = ReturnType<typeof usePregameModel>;

export type PregameEfficiencySandboxProps = {
  data: PregameReportViewData;
  model: PregameModel;
};

/**
 * A Pre-game hatékonysági sandbox: a saját / ellenfél hatékonysági mutatóinak what-if állítása és a várható nettó
 * pontkülönbség.
 * (H34/F5d2 – a `PregameReportView`-ból változatlanul áthelyezve.)
 */
export function PregameEfficiencySandbox({ data, model }: PregameEfficiencySandboxProps) {
  const {
    efficiencyBaseline,
    efficiencyModel,
    opponentLabel,
    ownLabel,
  } = data;
  const {
    pregameEfficiencyInputs,
    setPregameEfficiencyInputs,
  } = model;

  return (
    <>
      {efficiencyBaseline && efficiencyModel && (
        <div className="p-3 bg-surface-2/50 rounded-lg space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-sm text-secondary font-medium">Hatékonysági sandbox</div>
              <div className="text-xs text-muted mt-1">
                Szezonos 2PA, 3PA és FTA volumen mellett modellezi, mennyit mozdít a ponttermelésen a dobáshatékonyság változása.
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-8 border-border-subtle bg-surface-1/60 text-primary"
              onClick={() => setPregameEfficiencyInputs({
                ownPossessions: efficiencyBaseline.own.possessions,
                ownThreeSharePct: efficiencyBaseline.own.threeSharePct,
                ownFtRatePct: efficiencyBaseline.own.ftRatePct,
                ownTovRatePct: efficiencyBaseline.own.tovRatePct,
                ownOrebBonusPct: efficiencyBaseline.own.orebBonusPct,
                ownTwoPct: efficiencyBaseline.own.twoPct,
                ownThreePct: efficiencyBaseline.own.threePct,
                ownFtPct: efficiencyBaseline.own.ftPct,
                opponentPossessions: efficiencyBaseline.opponent.possessions,
                opponentThreeSharePct: efficiencyBaseline.opponent.threeSharePct,
                opponentFtRatePct: efficiencyBaseline.opponent.ftRatePct,
                opponentTovRatePct: efficiencyBaseline.opponent.tovRatePct,
                opponentOrebBonusPct: efficiencyBaseline.opponent.orebBonusPct,
                opponentTwoPct: efficiencyBaseline.opponent.twoPct,
                opponentThreePct: efficiencyBaseline.opponent.threePct,
                opponentFtPct: efficiencyBaseline.opponent.ftPct,
              })}
            >
              Alaphelyzet visszaállítása
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Várható nettó pontkülönbség</div>
              <div className={`mt-1 text-lg font-semibold ${efficiencyModel.netExpectedPoints >= 0 ? 'text-positive' : 'text-negative'}`}>
                {efficiencyModel.netExpectedPoints >= 0 ? '+' : ''}{efficiencyModel.netExpectedPoints.toFixed(1)}
              </div>
              <div className="text-muted">fix volumen, állított hatékonyság</div>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Ellenfél pontcsökkentés</div>
              <div className="mt-1 text-lg font-semibold text-cyan">{efficiencyModel.opponentSuppression.toFixed(1)}</div>
              <div className="text-muted">pont/meccs a bázishoz képest</div>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-2/40 px-3 py-2">
              <div className="text-muted uppercase tracking-wide">Nettó eltolás</div>
              <div className={`mt-1 text-lg font-semibold ${efficiencyModel.netDeltaVsBaseline >= 0 ? 'text-positive' : 'text-negative'}`}>
                {efficiencyModel.netDeltaVsBaseline >= 0 ? '+' : ''}{efficiencyModel.netDeltaVsBaseline.toFixed(1)}
              </div>
              <div className="text-muted">pont/meccs a bázis sandboxhoz képest</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {
                label: ownLabel,
                toneClass: 'accent-positive',
                baseline: efficiencyBaseline.own,
                projection: efficiencyModel.own,
                values: {
                  possessions: pregameEfficiencyInputs.ownPossessions,
                  threeSharePct: pregameEfficiencyInputs.ownThreeSharePct,
                  ftRatePct: pregameEfficiencyInputs.ownFtRatePct,
                  tovRatePct: pregameEfficiencyInputs.ownTovRatePct,
                  orebBonusPct: pregameEfficiencyInputs.ownOrebBonusPct,
                  twoPct: pregameEfficiencyInputs.ownTwoPct,
                  threePct: pregameEfficiencyInputs.ownThreePct,
                  ftPct: pregameEfficiencyInputs.ownFtPct,
                },
                onPossessions: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownPossessions: value })),
                onThreeSharePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownThreeSharePct: value })),
                onFtRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownFtRatePct: value })),
                onTovRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownTovRatePct: value })),
                onOrebBonusPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownOrebBonusPct: value })),
                onTwoPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownTwoPct: value })),
                onThreePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownThreePct: value })),
                onFtPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, ownFtPct: value })),
              },
              {
                label: opponentLabel,
                toneClass: 'accent-orange',
                baseline: efficiencyBaseline.opponent,
                projection: efficiencyModel.opponent,
                values: {
                  possessions: pregameEfficiencyInputs.opponentPossessions,
                  threeSharePct: pregameEfficiencyInputs.opponentThreeSharePct,
                  ftRatePct: pregameEfficiencyInputs.opponentFtRatePct,
                  tovRatePct: pregameEfficiencyInputs.opponentTovRatePct,
                  orebBonusPct: pregameEfficiencyInputs.opponentOrebBonusPct,
                  twoPct: pregameEfficiencyInputs.opponentTwoPct,
                  threePct: pregameEfficiencyInputs.opponentThreePct,
                  ftPct: pregameEfficiencyInputs.opponentFtPct,
                },
                onPossessions: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentPossessions: value })),
                onThreeSharePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentThreeSharePct: value })),
                onFtRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentFtRatePct: value })),
                onTovRatePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentTovRatePct: value })),
                onOrebBonusPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentOrebBonusPct: value })),
                onTwoPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentTwoPct: value })),
                onThreePct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentThreePct: value })),
                onFtPct: (value: number) => setPregameEfficiencyInputs(current => ({ ...current, opponentFtPct: value })),
              },
            ].map(teamSandbox => (
              <div key={teamSandbox.label} className="rounded-lg border border-border-subtle bg-surface-2/40 p-3 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-primary">{teamSandbox.label}</div>
                    <div className="text-xs text-muted mt-1">
                        Bázis: {teamSandbox.baseline.possessions.toFixed(1)} poss • {teamSandbox.baseline.twoPA.toFixed(1)} 2PA • {teamSandbox.baseline.threePA.toFixed(1)} 3PA • {teamSandbox.baseline.fta.toFixed(1)} FTA
                    </div>
                  </div>
                  <div className="text-right text-xs text-secondary">
                    <div>Valós PPG: {teamSandbox.baseline.actualPointsPerGame.toFixed(1)}</div>
                      <div>Bázis PPP: {teamSandbox.baseline.ppp.toFixed(3)}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-secondary">
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>Possz./meccs</span><span>{teamSandbox.values.possessions.toFixed(1)}</span></div>
                      <input
                        type="range"
                        min={55}
                        max={85}
                        step={0.5}
                        value={teamSandbox.values.possessions}
                        onChange={event => teamSandbox.onPossessions(Number(event.target.value))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>3PA arány</span><span>{teamSandbox.values.threeSharePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={15}
                        max={65}
                        step={0.5}
                        value={teamSandbox.values.threeSharePct}
                        onChange={event => teamSandbox.onThreeSharePct(clampPercent(Number(event.target.value), 15, 65))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                      <div className="mt-1 text-[11px] text-muted">
                        2PA arány automatikusan: {(100 - teamSandbox.values.threeSharePct).toFixed(1)}%
                      </div>
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>FT rate</span><span>{teamSandbox.values.ftRatePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={10}
                        max={55}
                        step={0.5}
                        value={teamSandbox.values.ftRatePct}
                        onChange={event => teamSandbox.onFtRatePct(clampPercent(Number(event.target.value), 10, 55))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>TO%</span><span>{teamSandbox.values.tovRatePct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={7}
                        max={25}
                        step={0.5}
                        value={teamSandbox.values.tovRatePct}
                        onChange={event => teamSandbox.onTovRatePct(clampPercent(Number(event.target.value), 7, 25))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between mb-1"><span>OREB bónusz</span><span>{teamSandbox.values.orebBonusPct.toFixed(1)}%</span></div>
                      <input
                        type="range"
                        min={0}
                        max={15}
                        step={0.5}
                        value={teamSandbox.values.orebBonusPct}
                        onChange={event => teamSandbox.onOrebBonusPct(clampPercent(Number(event.target.value), 0, 15))}
                        className={`w-full ${teamSandbox.toneClass}`}
                      />
                    </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>2P%</span><span>{teamSandbox.values.twoPct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={35}
                      max={75}
                      step={0.5}
                      value={teamSandbox.values.twoPct}
                      onChange={event => teamSandbox.onTwoPct(clampPercent(Number(event.target.value), 35, 75))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>3P%</span><span>{teamSandbox.values.threePct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={20}
                      max={50}
                      step={0.5}
                      value={teamSandbox.values.threePct}
                      onChange={event => teamSandbox.onThreePct(clampPercent(Number(event.target.value), 20, 50))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between mb-1"><span>FT%</span><span>{teamSandbox.values.ftPct.toFixed(1)}%</span></div>
                    <input
                      type="range"
                      min={55}
                      max={90}
                      step={0.5}
                      value={teamSandbox.values.ftPct}
                      onChange={event => teamSandbox.onFtPct(clampPercent(Number(event.target.value), 55, 90))}
                      className={`w-full ${teamSandbox.toneClass}`}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Várható pont</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.expectedPoints.toFixed(1)}</div>
                    <div className={teamSandbox.projection.deltaPoints >= 0 ? 'text-positive' : 'text-negative'}>
                      {teamSandbox.projection.deltaPoints >= 0 ? '+' : ''}{teamSandbox.projection.deltaPoints.toFixed(1)} vs bázis
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Származtatott eFG%</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.efg.toFixed(1)}%</div>
                    <div className={teamSandbox.projection.deltaEfg >= 0 ? 'text-positive' : 'text-negative'}>
                      {teamSandbox.projection.deltaEfg >= 0 ? '+' : ''}{teamSandbox.projection.deltaEfg.toFixed(1)} pp vs bázis
                    </div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">PPP</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.ppp.toFixed(3)}</div>
                    <div className="text-muted">{teamSandbox.projection.possessions.toFixed(1)} poss alapján</div>
                  </div>
                  <div className="rounded-md border border-border-subtle bg-base/50 px-3 py-2">
                    <div className="text-muted">Kísérletmix</div>
                    <div className="mt-1 text-primary font-medium">{teamSandbox.projection.twoPA.toFixed(1)} / {teamSandbox.projection.threePA.toFixed(1)}</div>
                    <div className="text-muted">
                      2PA / 3PA • {(100 - teamSandbox.projection.threeSharePct).toFixed(1)}% / {teamSandbox.projection.threeSharePct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-muted leading-relaxed">
            Ez a blokk továbbra sem teljes meccs-előrejelzés, hanem expected possessions sandbox. A ponttermelés a possz./meccs, a 3PA arány, a FT rate, a TO% és az OREB bónusz alapján számolt várható dobásvolumenből épül fel, így már a lehetőségek és a hatékonyság együtt mozgatják a kimenetet.
          </div>
        </div>
      )}
    </>
  );
}

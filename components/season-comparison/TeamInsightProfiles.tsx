'use client';

import type { useTeamAnalysisModel } from '@/hooks/season-comparison/useTeamAnalysisModel';
import { formatNullableNumber } from '@/lib/season-comparison-helpers';

export type TeamInsightProfilesProps = {
  effectiveTeamAnalysis: NonNullable<ReturnType<typeof useTeamAnalysisModel>['effectiveTeamAnalysis']>;
  teamTacticalWeaknesses: ReturnType<typeof useTeamAnalysisModel>['teamTacticalWeaknesses'];
};

/**
 * A Csapat fül profil-alpanelje (H34/F5b – változatlanul áthelyezve): taktikai gyengeségek, lineup / clutch / impact,
 * dobástérkép-, akció-fókusz, forma- és védekezési profil.
 */
export function TeamInsightProfiles({ effectiveTeamAnalysis, teamTacticalWeaknesses }: TeamInsightProfilesProps) {
  return (
    <>
      {teamTacticalWeaknesses.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-secondary font-medium">Adatalapú taktikai gyenge pontok</div>
          {teamTacticalWeaknesses.map(item => (
            <div key={item} className="text-sm text-warning rounded-md border border-warning/30 bg-warning/10 px-3 py-2">• {item}</div>
          ))}
        </div>
      )}

      {(effectiveTeamAnalysis.lineupProfile || effectiveTeamAnalysis.clutchProfile || effectiveTeamAnalysis.impactProfile) && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3 space-y-2">
            <div className="text-sm text-secondary font-medium">Lineup stabilitás és döntéstámogatás</div>
            {effectiveTeamAnalysis.lineupProfile?.topLineup && (
              <div className="text-xs text-primary">
                Legjobb 5-ös: <span className="text-positive">{effectiveTeamAnalysis.lineupProfile.topLineup.netPer40.toFixed(1)} net/40</span>
                {' '}• {effectiveTeamAnalysis.lineupProfile.topLineup.players.join(', ')}
                {' '}<span className="text-muted">({effectiveTeamAnalysis.lineupProfile.topLineup.minutes.toFixed(1)} perc, minta: {effectiveTeamAnalysis.lineupProfile.topLineup.sampleLabel})</span>
              </div>
            )}
            {effectiveTeamAnalysis.lineupProfile?.bottomLineup && (
              <div className="text-xs text-primary">
                Legrosszabb 5-ös: <span className="text-negative">{effectiveTeamAnalysis.lineupProfile.bottomLineup.netPer40.toFixed(1)} net/40</span>
                {' '}• {effectiveTeamAnalysis.lineupProfile.bottomLineup.players.join(', ')}
                {' '}<span className="text-muted">({effectiveTeamAnalysis.lineupProfile.bottomLineup.minutes.toFixed(1)} perc, minta: {effectiveTeamAnalysis.lineupProfile.bottomLineup.sampleLabel})</span>
              </div>
            )}
            {effectiveTeamAnalysis.lineupProfile?.topPair && (
              <div className="text-xs text-secondary">
                Legjobb páros: {effectiveTeamAnalysis.lineupProfile.topPair.players.join(' + ')}
                {' '}<span className="text-positive">({effectiveTeamAnalysis.lineupProfile.topPair.netPer40.toFixed(1)} net/40)</span>
              </div>
            )}
            {effectiveTeamAnalysis.lineupProfile?.bottomPair && (
              <div className="text-xs text-secondary">
                Legrosszabb páros: {effectiveTeamAnalysis.lineupProfile.bottomPair.players.join(' + ')}
                {' '}<span className="text-negative">({effectiveTeamAnalysis.lineupProfile.bottomPair.netPer40.toFixed(1)} net/40)</span>
              </div>
            )}
            {effectiveTeamAnalysis.lineupProfile?.rotationBreakpoint && (
              <div className="text-xs text-warning rounded-md border border-warning/30 bg-warning/10px-2 py-1.5">
                Rotációs töréspont: {effectiveTeamAnalysis.lineupProfile.rotationBreakpoint.minute?.toFixed(1) ?? '-'} perc
                {' '}• {effectiveTeamAnalysis.lineupProfile.rotationBreakpoint.trigger}
                {' '}• -{effectiveTeamAnalysis.lineupProfile.rotationBreakpoint.netDropPer40.toFixed(1)} net/40
                {' '}({effectiveTeamAnalysis.lineupProfile.rotationBreakpoint.confidence})
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3 space-y-2">
            <div className="text-sm text-secondary font-medium">Clutch identitás blokk</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">ORtg: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.ortg, 1)}</div>
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">DRtg: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.drtg, 1)}</div>
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">Net: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.net, 1)}</div>
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">TO%: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.tovPct, 1, '%')}</div>
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">REB%: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.rebPct, 1, '%')}</div>
              <div className="rounded-md border border-border-subtle bg-surface-2 px-2 py-1.5 text-primary">FT-rate: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.ftRate, 1)}</div>
            </div>
            <div className="text-xs text-secondary">
              Lezáró profil: {effectiveTeamAnalysis.clutchProfile?.topUsageClosers.length
                ? effectiveTeamAnalysis.clutchProfile.topUsageClosers.map(item => `${item.player} (${(item.usageShare * 100).toFixed(1)}%)`).join(', ')
                : 'nincs elegendő minta'}
            </div>
            <div className="text-xs text-secondary">
              Assist/TO: {formatNullableNumber(effectiveTeamAnalysis.clutchProfile?.assistToTurnover, 2)} •
              {' '}minta: {effectiveTeamAnalysis.clutchProfile?.sampleLabel ?? 'n/a'}
            </div>
          </div>

          <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3 space-y-2">
            <div className="text-sm text-secondary font-medium">Impact (+/-) kontextus</div>
            <div className="text-xs text-primary">Best net/40: {formatNullableNumber(effectiveTeamAnalysis.impactProfile?.bestNetPer40, 1)}</div>
            <div className="text-xs text-primary">Worst net/40: {formatNullableNumber(effectiveTeamAnalysis.impactProfile?.worstNetPer40, 1)}</div>
            <div className="text-xs text-primary">Adjusted net/40: {formatNullableNumber(effectiveTeamAnalysis.impactProfile?.adjustedNetPer40, 1)}</div>
            <div className="text-xs text-secondary">
              SOS súly: {formatNullableNumber(effectiveTeamAnalysis.impactProfile?.sosWeight, 3)}
              {' '}• Garbage-time szűrve: {effectiveTeamAnalysis.impactProfile?.garbageTimeFiltered ? 'igen' : 'nem'}
              {' '}• Minta: {formatNullableNumber(effectiveTeamAnalysis.impactProfile?.sampleMinutes, 1)} perc
            </div>
          </div>
        </div>
      )}

      {effectiveTeamAnalysis.shotMapProfile?.available && (
        <div className="space-y-2">
          <div className="text-sm text-secondary font-medium">Shot-quality profil</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">
            {effectiveTeamAnalysis.shotMapProfile.zones.map(zone => (
              <div key={`sq-${zone.key}`} className="rounded-md border border-border-subtle bg-surface-2 px-2.5 py-2 text-xs">
                <div className="text-primary font-mono tabular-nums font-medium">{zone.label}</div>
                <div className="text-secondary">Vol: {zone.rate.toFixed(1)}%</div>
                <div className="text-secondary">FG%: {zone.pct.toFixed(1)}%</div>
                <div className={zone.rateDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                  Liga vol delta: {zone.rateDeltaVsLeague >= 0 ? '+' : ''}{zone.rateDeltaVsLeague.toFixed(1)} pp
                </div>
                <div className={zone.pctDeltaVsLeague >= 0 ? 'text-positive' : 'text-negative'}>
                  Liga FG delta: {zone.pctDeltaVsLeague >= 0 ? '+' : ''}{zone.pctDeltaVsLeague.toFixed(1)} pp
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-secondary">
            Minőség-index (támadás): {formatNullableNumber(effectiveTeamAnalysis.shotMapProfile.offenseQualityIndex, 1)}
            {' '}• Minőség-index (engedett): {formatNullableNumber(effectiveTeamAnalysis.shotMapProfile.allowedQualityIndex, 1)}
          </div>
        </div>
      )}

      {effectiveTeamAnalysis.actionableFocus && effectiveTeamAnalysis.actionableFocus.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-secondary font-medium">Actionable fókusz (edzői)</div>
          {effectiveTeamAnalysis.actionableFocus.map(item => (
            <div key={item} className="text-sm text-cyan rounded-md border border-cyan/30 bg-cyan/10 px-3 py-2">• {item}</div>
          ))}
        </div>
      )}

      {(effectiveTeamAnalysis.formProfile || effectiveTeamAnalysis.defensiveProfile) && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {effectiveTeamAnalysis.formProfile && (
            <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3 space-y-2">
              <div className="text-sm text-secondary font-medium">Forma és volatilitás olvasat</div>
              <div className="text-xs text-primary">
                Trend: {effectiveTeamAnalysis.formProfile.trendLabel}
                {effectiveTeamAnalysis.formProfile.volatilityLabel ? ` • ${effectiveTeamAnalysis.formProfile.volatilityLabel}` : ''}
              </div>
              {effectiveTeamAnalysis.formProfile.volatilityIndex !== null && (
                <div className="text-xs text-secondary">
                  Volatilitás-index: {effectiveTeamAnalysis.formProfile.volatilityIndex.toFixed(1)} / 100
                </div>
              )}
              {effectiveTeamAnalysis.formProfile.notes.map(note => (
                <div key={note} className="text-xs text-secondary">• {note}</div>
              ))}
            </div>
          )}

          {effectiveTeamAnalysis.defensiveProfile && (
            <div className="rounded-lg border border-border-subtle bg-surface-1/60 p-3 space-y-2">
              <div className="text-sm text-secondary font-medium">Defensive profile</div>
              <div className="text-xs text-secondary">Adatbiztonság: {effectiveTeamAnalysis.defensiveProfile.availability}</div>
              <div className="text-xs text-primary">Gyűrűvédekezés: {effectiveTeamAnalysis.defensiveProfile.rimProtection}</div>
              <div className="text-xs text-primary">Periméter: {effectiveTeamAnalysis.defensiveProfile.perimeterDefense}</div>
              <div className="text-xs text-primary">Lepattanózás: {effectiveTeamAnalysis.defensiveProfile.rebounding}</div>
              <div className="text-xs text-primary">Fault-discipline: {effectiveTeamAnalysis.defensiveProfile.foulDiscipline}</div>
              {effectiveTeamAnalysis.defensiveProfile.notes.map(note => (
                <div key={note} className="text-xs text-secondary">• {note}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

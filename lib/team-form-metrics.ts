// Csapatforma: meccsenkénti csapatmutatók (tempó, 3P%, TOV-arány, eFG%, TS%, PPP) és a formaablakok küszöbei –
// a Csapat nézet formakártyáinak alapja. A SeasonComparison-ből kiszervezve (H34/F4f), viselkedésváltozás nélkül.
// Nem @core modul.
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';

export const RECENT_GAMES_WINDOW = 5;
export const TEAM_FORM_WINDOW = 5;
export const TEAM_FORM_CHART_POINTS = 8;
export const TEAM_FORM_ROLLING_WINDOW = 3;
export const TEAM_FORM_EFG_THRESHOLD = 3;
export const TEAM_FORM_MARGIN_THRESHOLD = 4;

export const buildTeamGameMetrics = (rows: GamePlayerStatRow[]) => {
  const totals = rows.reduce(
    (acc, row) => {
      acc.fga2 += (row.close_attempted || 0) + (row.mid_attempted || 0);
      acc.fgm2 += (row.close_made || 0) + (row.mid_made || 0);
      acc.fga3 += row.three_attempted || 0;
      acc.fgm3 += row.three_made || 0;
      acc.fta += row.free_throw_attempted || 0;
      acc.tov += row.turnovers || 0;
      acc.points += row.points || 0;
      return acc;
    },
    { fga2: 0, fgm2: 0, fga3: 0, fgm3: 0, fta: 0, tov: 0, points: 0 }
  );

  const fga = totals.fga2 + totals.fga3;
  const fgm = totals.fgm2 + totals.fgm3;
  const pace = fga + 0.44 * totals.fta + totals.tov;
  const threePct = totals.fga3 > 0 ? (totals.fgm3 / totals.fga3) * 100 : 0;
  const turnoverRate = pace > 0 ? totals.tov / pace : 0;
  const efg = fga > 0 ? ((fgm + 0.5 * totals.fgm3) / fga) * 100 : 0;
  const tsDenominator = 2 * (fga + 0.44 * totals.fta);
  const tsPct = tsDenominator > 0 ? (totals.points / tsDenominator) * 100 : 0;
  const ppp = pace > 0 ? totals.points / pace : 0;

  return {
    pace,
    threePct,
    turnoverRate,
    efg,
    tsPct,
    ppp,
    points: totals.points,
  };
};

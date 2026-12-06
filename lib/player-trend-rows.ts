// Játékos meccsenkénti trendsorai (TS% / USG% / VAL/36) – a játékos-trend kártya és a post-game export
// „Játékos trendek” blokkja közös forrása. A SeasonComparison-ből kiszervezve (H34/F4c), viselkedésváltozás
// nélkül. Nem @core modul.
import { computeUsgRate } from '@/lib/player-postgame';
import type { GamePlayerStatRow } from '@/lib/season-comparison-helpers';
import { roundValue } from '@/lib/season-comparison-helpers';

/** `tsPct === null`: a meccsen nem volt dobáskísérlet, a TS% nem értelmezhető. */
export type PlayerTrendRow = { gameId: string; dateValue: number; label: string; tsPct: number | null; usagePct: number; valPer36: number };

/**
 * Egy játékos meccsenkénti TS% / USG% / VAL/36 sora időrendben (a legfrissebb
 * az utolsó). `untilTime`: csak az eddig az időpontig játszott meccsek;
 * `playedOnly`: a 0 perces box score sorok kimaradnak.
 */
export const buildPlayerTrendRows = (
  gamesByTeam: Map<string, GamePlayerStatRow[]>,
  playerId: string,
  options: { limit: number; untilTime?: number; playedOnly?: boolean }
): PlayerTrendRow[] =>
  Array.from(gamesByTeam.entries())
    .map(([gameId, players]) => {
      const target = players.find(item => item.player_id === playerId);
      if (!target) return null;
      if (options.playedOnly && !((target.minutes || 0) > 0)) return null;

      const rowUsage = (row: GamePlayerStatRow) =>
        (row.close_attempted || 0) + (row.mid_attempted || 0) + (row.three_attempted || 0) + 0.44 * (row.free_throw_attempted || 0) + (row.turnovers || 0);
      // Standard, perc-normalizált USG% – ugyanaz a képlet, mint a post-game játékosbontásban.
      const team = players.reduce(
        (acc, row) => ({ usage: acc.usage + rowUsage(row), minutes: acc.minutes + (row.minutes || 0) }),
        { usage: 0, minutes: 0 }
      );
      const usgRate = computeUsgRate({ usage: rowUsage(target), minutes: target.minutes || 0 }, team);
      const fga = (target.close_attempted || 0) + (target.mid_attempted || 0) + (target.three_attempted || 0);
      const tsDenominator = 2 * (fga + 0.44 * (target.free_throw_attempted || 0));
      const tsPct = tsDenominator > 0 ? (target.points || 0) / tsDenominator * 100 : null;
      const valPer36 = (target.minutes || 0) > 0 ? ((target.valuation || 0) / (target.minutes || 1)) * 36 : 0;
      const dateValue = target.games?.date ? new Date(target.games.date).getTime() : 0;

      return {
        gameId,
        dateValue,
        label: target.games?.date
          ? new Date(target.games.date).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })
          : 'Ismeretlen',
        tsPct: tsPct === null ? null : roundValue(tsPct, 1),
        usagePct: roundValue(usgRate * 100, 1),
        valPer36: roundValue(valPer36, 1),
      };
    })
    .filter((item): item is PlayerTrendRow => item !== null)
    .filter(item => options.untilTime === undefined || item.dateValue <= options.untilTime)
    .sort((a, b) => b.dateValue - a.dateValue)
    .slice(0, options.limit)
    .reverse();
/** A játékostrend ennyi meccs alatt nem értelmezhető. */
export const PLAYER_TREND_MIN_GAMES = 3;

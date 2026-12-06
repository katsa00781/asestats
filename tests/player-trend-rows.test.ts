import { PLAYER_TREND_MIN_GAMES, buildPlayerTrendRows } from '../lib/player-trend-rows';
import type { GamePlayerStatRow } from '../lib/season-comparison-helpers';
import assert from 'node:assert/strict';
import { test } from 'node:test';

// Kétfős „csapat” meccsenként, hogy a USG% kézzel követhető legyen:
// USG = (játékos usage × csapatperc / 5) / (játékosperc × csapat usage),
// usage = 2P kísérlet + 3P kísérlet + 0,44 × FTA + eladott labda.
const row = (gameId: string, playerId: string, date: string | null, overrides: Partial<GamePlayerStatRow> = {}): GamePlayerStatRow => ({
  id: `${gameId}-${playerId}`,
  player_id: playerId,
  game_id: gameId,
  games: date ? { date } : null,
  ...overrides,
});

const gamesByTeam = new Map<string, GamePlayerStatRow[]>([
  // A: usage 4 + 2 + 4 + 0,44×5 + 2 = 14,2; B: 6 + 6 + 3 = 15 → csapat 29,2 usage, 50 perc.
  // USG(A) = 14,2 × 10 / (20 × 29,2) = 24,3%; TS(A) = 15 / (2 × (10 + 2,2)) = 61,5%; VAL/36 = 12 / 20 × 36 = 21,6.
  ['g1', [
    row('g1', 'A', '2026-10-01', { close_attempted: 4, mid_attempted: 2, three_attempted: 4, free_throw_attempted: 5, turnovers: 2, minutes: 20, points: 15, valuation: 12 }),
    row('g1', 'B', '2026-10-01', { close_attempted: 6, three_attempted: 6, turnovers: 3, minutes: 30 }),
  ]],
  // A pályán sem volt: 0 perc, nincs kísérlet → TS% nem értelmezhető, USG 0, VAL/36 0.
  ['g2', [
    row('g2', 'A', '2026-10-08', { minutes: 0 }),
    row('g2', 'B', '2026-10-08', { close_attempted: 5, minutes: 40 }),
  ]],
  // A nem szerepel a box score-ban → kimarad.
  ['g3', [row('g3', 'B', '2026-10-15', { close_attempted: 3, minutes: 35 })]],
  // A: usage 2, B: usage 2 → csapat 4 usage, 40 perc. USG(A) = 2 × 8 / (10 × 4) = 40%; TS = 3 / 4 = 75%; VAL/36 = 7,2.
  ['g4', [
    row('g4', 'A', '2026-10-22', { three_attempted: 2, minutes: 10, points: 3, valuation: 2 }),
    row('g4', 'B', '2026-10-22', { close_attempted: 2, minutes: 30 }),
  ]],
]);

test('a sorok időrendben (a legfrissebb az utolsó), kézzel számolt TS% / USG% / VAL/36 értékekkel', () => {
  const rows = buildPlayerTrendRows(gamesByTeam, 'A', { limit: 10 });
  assert.deepEqual(rows.map(item => item.gameId), ['g1', 'g2', 'g4']);
  assert.deepEqual(
    rows.map(({ tsPct, usagePct, valPer36 }) => ({ tsPct, usagePct, valPer36 })),
    [
      { tsPct: 61.5, usagePct: 24.3, valPer36: 21.6 },
      { tsPct: null, usagePct: 0, valPer36: 0 },
      { tsPct: 75, usagePct: 40, valPer36: 7.2 },
    ]
  );
  assert.equal(rows[0].dateValue, new Date('2026-10-01').getTime());
  assert.notEqual(rows[0].label, 'Ismeretlen');
});

test('playedOnly: a 0 perces box score sor kimarad', () => {
  const rows = buildPlayerTrendRows(gamesByTeam, 'A', { limit: 10, playedOnly: true });
  assert.deepEqual(rows.map(item => item.gameId), ['g1', 'g4']);
});

test('limit: a legfrissebb N meccs, időrendben', () => {
  const rows = buildPlayerTrendRows(gamesByTeam, 'A', { limit: 2 });
  assert.deepEqual(rows.map(item => item.gameId), ['g2', 'g4']);
});

test('untilTime: csak az adott időpontig játszott meccsek (az időpont napja még benne van)', () => {
  const rows = buildPlayerTrendRows(gamesByTeam, 'A', { limit: 10, untilTime: new Date('2026-10-08').getTime() });
  assert.deepEqual(rows.map(item => item.gameId), ['g1', 'g2']);
});

test('dátum nélküli meccs: „Ismeretlen” címke, 0 időbélyeg (így a legrégebbinek számít)', () => {
  const rows = buildPlayerTrendRows(
    new Map([
      ['x1', [row('x1', 'A', null, { minutes: 10, points: 2, close_attempted: 1 })]],
      ['x2', [row('x2', 'A', '2026-10-01', { minutes: 10, points: 2, close_attempted: 1 })]],
    ]),
    'A',
    { limit: 10 }
  );
  assert.deepEqual(rows.map(item => [item.gameId, item.label === 'Ismeretlen', item.dateValue]), [
    ['x1', true, 0],
    ['x2', false, new Date('2026-10-01').getTime()],
  ]);
});

test('a trend 3 meccs alatt nem értelmezhető', () => {
  assert.equal(PLAYER_TREND_MIN_GAMES, 3);
});

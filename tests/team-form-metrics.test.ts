import {
  RECENT_GAMES_WINDOW,
  TEAM_FORM_CHART_POINTS,
  TEAM_FORM_EFG_THRESHOLD,
  TEAM_FORM_MARGIN_THRESHOLD,
  TEAM_FORM_ROLLING_WINDOW,
  TEAM_FORM_WINDOW,
  buildTeamGameMetrics,
} from '../lib/team-form-metrics';
import type { GamePlayerStatRow } from '../lib/season-comparison-helpers';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const row = (playerId: string, overrides: Partial<GamePlayerStatRow> = {}): GamePlayerStatRow => ({
  id: `g1-${playerId}`,
  player_id: playerId,
  game_id: 'g1',
  ...overrides,
});

const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

test('kétfős meccs: kézzel számolt tempó, 3P%, TOV-arány, eFG%, TS%, PPP', () => {
  // Összesen: 2P 6/12, 3P 2/6, FTA 5, TOV 3, 21 pont → FGA 18, FGM 8, tempó = 18 + 0,44 × 5 + 3 = 23,2.
  const metrics = buildTeamGameMetrics([
    row('A', { close_attempted: 4, close_made: 2, mid_attempted: 2, mid_made: 1, three_attempted: 4, three_made: 2, free_throw_attempted: 5, turnovers: 2, points: 15 }),
    row('B', { close_attempted: 6, close_made: 3, three_attempted: 2, three_made: 0, turnovers: 1, points: 6 }),
  ]);
  close(metrics.pace, 23.2);
  close(metrics.threePct, (2 / 6) * 100);
  close(metrics.turnoverRate, 3 / 23.2);
  close(metrics.efg, ((8 + 0.5 * 2) / 18) * 100); // 50
  close(metrics.tsPct, (21 / (2 * (18 + 0.44 * 5))) * 100);
  close(metrics.ppp, 21 / 23.2);
  assert.equal(metrics.points, 21);
});

test('üres / hiányzó mezők: minden mutató 0, nincs NaN', () => {
  assert.deepEqual(buildTeamGameMetrics([]), { pace: 0, threePct: 0, turnoverRate: 0, efg: 0, tsPct: 0, ppp: 0, points: 0 });
  assert.deepEqual(buildTeamGameMetrics([row('A', { minutes: 12, points: null })]), { pace: 0, threePct: 0, turnoverRate: 0, efg: 0, tsPct: 0, ppp: 0, points: 0 });
});

test('csak büntető: tempó és TS% van, a mezőnymutatók 0', () => {
  const metrics = buildTeamGameMetrics([row('A', { free_throw_attempted: 4, points: 3 })]);
  close(metrics.pace, 1.76);
  assert.equal(metrics.efg, 0);
  assert.equal(metrics.threePct, 0);
  close(metrics.tsPct, (3 / (2 * 1.76)) * 100);
});

test('a formaablakok küszöbei változatlanok', () => {
  assert.deepEqual(
    [RECENT_GAMES_WINDOW, TEAM_FORM_WINDOW, TEAM_FORM_CHART_POINTS, TEAM_FORM_ROLLING_WINDOW, TEAM_FORM_EFG_THRESHOLD, TEAM_FORM_MARGIN_THRESHOLD],
    [5, 5, 8, 3, 3, 4]
  );
});

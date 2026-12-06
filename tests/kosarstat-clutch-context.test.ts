import {
  buildAggregatedKosarstatClutchContext,
  buildAggregatedKosarstatPlayerClutchContext,
  buildPostgamePbpContextFromKosarstatClutch,
  parseKosarstatClutchGame,
} from '../lib/kosarstat-clutch-context';
import { buildNormalizedNameProfile } from '../lib/season-comparison-helpers';
import { CLUTCH_AWAY_TEAM, CLUTCH_HOME_TEAM, CLUTCH_TABLES_RAW } from './fixtures/kosarstat-deac-ase-clutch';
import assert from 'node:assert/strict';
import { test } from 'node:test';

// Valós adat: DEAC – Atomerőmű SE 74–83 (2026-11-11), az ASE vendég. A H34/F1b-ben a
// SeasonComparison-ből bájtra azonosan kiszervezett clutch-parser jellemző tesztjei.
const TABLES = CLUTCH_TABLES_RAW.map(table => ({ headers: table.headers, rows: table.rows, sourceTableDomId: table.source_table_dom_id }));
const META = { homeTeamName: CLUTCH_HOME_TEAM, awayTeamName: CLUTCH_AWAY_TEAM };
const GAME = parseKosarstatClutchGame(TABLES, META, 'away', 'Atomerőmű SE');

test('Oldalválasztás: az ASE a saját csapat vendégként, a DEAC az ellenfél', () => {
  assert.ok(GAME);
  assert.equal(GAME.ownTeam.teamName, 'Atomerőmű SE');
  assert.equal(GAME.oppTeam.teamName, 'DEAC');
  // Csapatnév nélkül is az oldal dönt.
  assert.equal(parseKosarstatClutchGame(TABLES, META, 'away')?.ownTeam.teamName, 'Atomerőmű SE');
  assert.equal(parseKosarstatClutchGame(TABLES.slice(0, 6), META, 'away'), null);
});

test('Játékossor: Benke clutch-sora a táblából, usage-bázis = 2PA + 3PA + 0,44·FTA + TOV', () => {
  assert.ok(GAME);
  const benke = GAME.ownTeam.players.find(player => player.player === 'BENKE Szilárd');
  assert.deepEqual(benke, {
    player: 'BENKE Szilárd',
    seconds: 300,
    points: 5,
    assists: 1,
    turnovers: 0,
    drb: 2,
    orb: 0,
    trb: 2,
    ftMade: 0,
    ftAtt: 0,
    fgAtt: 3,
    fga2: 2,
    fga3: 1,
    usageBase: 3,
  });
});

test('Arány-mutatók: ORtg / DRtg / TOV% / FT-ráta a birtoklásbecslésből', () => {
  assert.ok(GAME);
  // ASE: 13 pont, 8 FGA + 2 TOV − 0 OREB = 10 birtoklás → 130; DEAC: 8 pont, 11 FGA + 0,44·5 FTA − 3 OREB = 10,2 → 78,4.
  assert.equal(GAME.clutch.ortg, 130);
  assert.equal(GAME.clutch.drtg, 78.4);
  assert.equal(GAME.clutch.net, 51.6);
  assert.equal(GAME.clutch.tovPct, 20);
  assert.equal(GAME.clutch.ftRate, 0);
  assert.equal(GAME.clutch.assistToTurnover, 1.5);
  assert.equal(GAME.clutch.rebPct, 0);
  assert.equal(GAME.clutch.available, true);
});

// H35: a tábla záró `CSAPAT` sora csapatösszeg, nem játékos – a javítás előtt duplázta a darabszámokat és a
// mintát (26 – 16, 25:00), és a „CSAPAT” 0,5-del a top usage lista élére került.
test('CSAPAT összegsor: nem játékos, a darabszámok és a minta a valós utolsó 5 perc', () => {
  assert.ok(GAME);
  assert.ok(!GAME.ownTeam.players.some(player => player.player === 'CSAPAT'));
  assert.ok(!GAME.oppTeam.players.some(player => player.player === 'CSAPAT'));
  assert.equal(GAME.clutch.ownPoints, 13);
  assert.equal(GAME.clutch.oppPoints, 8);
  assert.equal(GAME.clutch.diff, 5);
  assert.equal(GAME.clutch.ownTurnovers, 2);
  assert.equal(GAME.clutch.oppTurnovers, 0);
  assert.equal(GAME.clutch.sampleSize, 300);
  assert.equal(GAME.clutch.sampleLabel, '05:00');
  // ASE usage-bázis: Benke 3, Chandler 2, Young 2, Halmai 1 + 2 TOV = 3 → összesen 10.
  assert.deepEqual(GAME.clutch.topUsageClosers, [
    { player: 'BENKE Szilárd', usageShare: 0.3 },
    { player: 'HALMAI Dániel', usageShare: 0.3 },
    { player: 'Jay Jay CHANDLER', usageShare: 0.2 },
  ]);
});

test('CSAPAT összegsor: a játékosok összege egyezik a tábla CSAPAT sorával', () => {
  assert.ok(GAME);
  // A fixture CSAPAT sorai: ASE PTS 13, FGA 8, AST 3, TOV 2, DRB 5, ORB 0; DEAC PTS 8, FGA 11, FTA 5, DRB 2, ORB 3.
  const own = GAME.ownTeam.totals;
  assert.deepEqual(
    [own.points, own.fgAtt, own.ftAtt, own.assists, own.turnovers, own.drb, own.orb, own.trb],
    [13, 8, 0, 3, 2, 5, 0, 5]
  );
  const opp = GAME.oppTeam.totals;
  assert.deepEqual(
    [opp.points, opp.fgAtt, opp.ftAtt, opp.assists, opp.turnovers, opp.drb, opp.orb, opp.trb],
    [8, 11, 5, 0, 0, 2, 3, 5]
  );
});

test('Összegsor-változatok: „Összesen” és „Total” sem játékos', () => {
  const ownTable = TABLES[7];
  const variants = ['Összesen', 'Total'].map(label => ({
    ...ownTable,
    rows: ownTable.rows.map(row => (Array.isArray(row) && row[0] === 'CSAPAT' ? [label, ...row.slice(1)] : row)),
  }));
  variants.forEach(table => {
    const game = parseKosarstatClutchGame([...TABLES.slice(0, 7), table], META, 'away', 'Atomerőmű SE');
    assert.ok(game);
    assert.equal(game.clutch.ownPoints, 13);
    assert.equal(game.ownTeam.players.length, 6);
  });
});

test('Post-game PBP kontextus: a clutch rész a meccs-parserből', () => {
  const context = buildPostgamePbpContextFromKosarstatClutch(TABLES, META, 'away', 'Atomerőmű SE');
  assert.ok(context && GAME);
  assert.deepEqual(context.clutch, GAME.clutch);
  assert.deepEqual(context.turnoverTypes, []);
  assert.equal(context.ownTurnovers, GAME.ownTeam.totals.turnovers);
});

test('Szezonos csapat-aggregálás: egy meccsből a meccs-értékek, a top usage az aktív keretre szűrve', () => {
  assert.ok(GAME);
  assert.equal(buildAggregatedKosarstatClutchContext([]), null);
  const roster = ['BENKE Szilárd', 'HALMAI Dániel', 'Kalif YOUNG'].map(buildNormalizedNameProfile);
  const season = buildAggregatedKosarstatClutchContext([GAME], roster);
  assert.ok(season);
  assert.equal(season.ortg, 130);
  assert.equal(season.drtg, 78.4);
  assert.equal(season.sampleLabel, GAME.clutch.sampleLabel);
  assert.deepEqual(season.topUsageClosers.map(item => item.player), ['BENKE Szilárd', 'HALMAI Dániel', 'Kalif YOUNG']);
});

test('Játékos clutch-kontextus: illesztés névprofillal, kevés meccsnél nincs szerep-verdikt', () => {
  assert.ok(GAME);
  const benke = buildAggregatedKosarstatPlayerClutchContext([GAME], [buildNormalizedNameProfile('Benke Szilárd')]);
  assert.equal(benke.games, 1);
  assert.equal(benke.sampleLabel, '05:00');
  assert.equal(benke.tsPct, 83.3);
  assert.equal(benke.ppp, 1.667);
  assert.equal(benke.confidence, 'alacsony');
  assert.equal(benke.roleNote, null);
  assert.match(benke.sampleWarning ?? '', /^Kevés adat: 1 clutch meccs/);
  // A usage% nevezője a csapat-bázis a CSAPAT összegsor nélkül: 3 / 10 (a H35 előtt duplázva 3 / 20 = 15%).
  assert.equal(benke.usagePct, 30);

  const nobody = buildAggregatedKosarstatPlayerClutchContext([GAME], [buildNormalizedNameProfile('Nem Létező')]);
  assert.equal(nobody.games, 0);
  assert.equal(nobody.sampleWarning, 'Nincs Kosarstat clutch minta ehhez a játékoshoz.');
});

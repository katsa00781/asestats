# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Aktív fejlesztés – meglévő funkcionalitás optimalizálása és bővítése

## Current Goal

- **Bajnokság-szintű játékosmozgás nyomonkövetés** – a fennmaradó scraper-validáció, classification view, import API/UI és dashboard befejezése.

## Completed

- Next.js 16 + React 19 + TypeScript 5 alap projekt beállítva
- Supabase integráció: kliens, auth, teljes Database típus definíció (`lib/supabase.ts`)
- Supabase Auth: AuthProvider context, bejelentkezés/kijelentkezés (LoginForm)
- Adatbázis séma: games, players, player_game_stats, seasons, teams, league_fixtures, standings, play_by_play_events, shotchart_events, game_text_reports táblák
- `player_season_stats_by_season` view aggregált statisztikákhoz
- Hunbasket.hu scraping: teljes szezon, roster, fixtures, shot chart, play-by-play (Playwright)
- Kosarstat.hu scraping: play-by-play import
- Főoldal dashboard szezon/csapat szűrőkkel
- Tab rendszer: Áttekintés, Játékosok, Elemzések, Tabella, Meccsek, Meccs Log, Szituációk, Frissítések, Kezelés, Játékos Import, Törlés, Import
- TeamStatistics komponens csapatszintű átlagokkal
- PlayersList és PlayerDetails komponensek fejlett metrikákkal (TS%, EFG%, OrtG, DrtG, VAL)
- PlayerComparison, TeamComparison, SeasonComparison összehasonlítók
- GamesList közelgő meccsekkel (league_fixtures)
- GameLog meccs előzmények
- SituationalAnalysis szituációs elemzés
- StandingsView + StandingsImport tabella
- Import komponensek: KosarstatPbpImport, FixturesImport, RosterImport, RoundImport, GameQuickImport, JsonImport
- PlayersManagement, GameManagement admin felületek
- PostgameShotScatterChart, PostgameZoneHeatmapChart vizualizációk
- Pregame scouting és postgame riport logika (`lib/pregame-scouting.ts`, `lib/postgame-report.ts`)
- Szezontámogatás migrációk (múlt szezonok, `season_id` a games/players táblákban)
- Csapattámogatás migrációk (teams tábla, `team_id` a games/players táblákban)
- Ellenfél meccsek lekérdezése és opponentGameId mapping
- Duplikált játékosok javítása (több SQL migráció)
- Kosarstat PBP page metadata backfill

## In Progress

- **H34 – `SeasonComparison.tsx` szétdarabolása (2026-11-17, belső refaktor):**
  jóváhagyott fázisterv (F0–F5) szerint, viselkedésváltozás nélkül. Kész: F1a –
  nézet-típusok és UI-segédek a `components/season-comparison/` alá
  (`types.ts`, `ui-helpers.tsx`, `ThresholdTooltip`); F1b – Kosarstat clutch /
  lineup parser a `lib/kosarstat-clutch-context.ts` és
  `lib/kosarstat-lineup-analysis.ts` fájlba, közös segédek a
  `lib/season-comparison-helpers.ts`-be, unit tesztekkel (valós fixture-ök);
  F1c – pregame hatékonyság (`lib/pregame-efficiency.ts`), bajnoki /
  rájátszás-projekció (`lib/playoff-projection.ts`) és pregame keverés /
  meccs-kivonás (`lib/pregame-blend.ts`), unit tesztekkel; F1d – dobásprofil
  (`lib/shot-profile.ts`) és nyers szezon-stat konverzió
  (`lib/season-raw-stats.ts`), unit tesztekkel – az F1 fázis lezárva; F0 – Export
  MD alapvonal a `d1f5080`-ból: a 7 export (2 játékos, csapat, 2 pre-game, 2
  post-game) bájtra azonos a `8a1e7ac`-vel; összevető eszköz:
  `scripts/h34-export-snapshot.mjs`; F2a (2026-11-18) – a bajnoki előrejelzés
  csapat-erőssége és a rájátszás-szimuláció a `lib/playoff-projection.ts`-be
  (`buildProjectionStrengthByTeamKey`, `buildPlayoffProjection`), unit tesztekkel;
  az exportok és az Előrejelzés tab azonosak a `d1f5080`-nal; F2b (2026-11-18) –
  a pre-game optimális kezdőötös a `lib/pregame-optimal-lineup.ts`-be
  (`buildPregameOptimalLineup`), unit tesztekkel; az exportok és a Pre-game tab
  azonosak; F2c (2026-11-18) – a post-game riport összeállítása a
  `lib/postgame-report-builder.ts`-be (`buildPostgameReport`), unit tesztekkel
  (valós ASE – Sopron fixture); az exportok és a Post-game tab azonosak.
  F2d (2026-11-18) – a Csapat nézet elemzés-kiegészítése a
  `lib/team-analysis-enrichment.ts`-be (`buildEnrichedTeamAnalysis`), unit
  tesztekkel; az exportok és a Csapat tab azonosak. Lelet: a szezonos rotációs
  töréspont „perce” halmozott (pl. ~257.7.), a H34 után külön döntés.
  F2e (2026-11-18) – a játékos haladó blokkjai a
  `lib/player-advanced-insights.ts`-be (`buildPlayerAdvancedInsights`), unit
  tesztekkel; az exportok és a Játékos tab azonosak – az F2 fázis lezárva
  (16 134 → 13 895 sor). F3a (2026-12-06) – a post-game Kosarstat betöltő
  effekt és 10 state a `hooks/season-comparison/useKosarstatPostgame.ts` hookba,
  bájtra azonosan; az exportok és a Post-game tab azonosak (13 895 → 13 058
  sor). F3b (2026-12-06) – a szezonos Kosarstat clutch- és lineup-betöltő a
  `hooks/season-comparison/useSeasonKosarstatContext.ts` hookba, bájtra
  azonosan; az exportok és a 4 érintett tab azonosak (13 058 → 12 618 sor).
  F3c (2026-12-06) – a szezonos dobássorok és a post-game dobáskontextus
  betöltői a `hooks/season-comparison/useSeasonShots.ts` 4 hookjába, bájtra
  azonosan; az exportok és a 4 érintett tab azonosak (12 618 → 12 329 sor).
  F3d (2026-12-06) – a bajnoki előrejelzés bemeneteinek betöltője a
  `hooks/season-comparison/useProjectionInputs.ts` hookba, bájtra azonosan; az
  exportok, a 4 tab és az Előrejelzés tab azonosak (12 329 → 12 224 sor).
  F3e (2026-12-06) – a narratíva- és kézi riport-betöltők a
  `hooks/season-comparison/useTextReportLoaders.ts` 3 hookjába (a setterekkel
  együtt, felhasználói döntés), bájtra azonosan; az exportok, a tabok és egy
  2025/26-os, AI-szövegekkel bíró minta azonos (12 224 → 11 902 sor). Az F3
  lezárva.
  F4a (2026-12-06) – a bajnoki előrejelzés modellje (forgatókönyv, what-if és
  kézi győztes-felülírás state, 2 reset-effekt, 21 memo, 7 handler) a
  `hooks/season-comparison/useProjectionModel.ts` hookba, bájtra azonosan; az
  exportok, a 4 tab és az Előrejelzés tab 3 forgatókönyve azonos (11 902 → 11 286
  sor).
  F4b (2026-12-06) – a Pre-game modell (a fül state-jei, 2 reset-effekt, keret-
  opciók, H2H / történeti snapshot, a teljes pregame blokk) a
  `hooks/season-comparison/usePregameModel.ts` hookba, bájtra azonosan; az
  exportok, a tabok és egy pre-game interakciós export azonos (11 286 → 9 764
  sor).
  F4c (2026-12-06) – a Post-game modell (a fül state-jei, lineup-reset, meccs-
  dobáspontok, a teljes post-game blokk) a `hooks/season-comparison/usePostgameModel.ts`
  hookba, a közös játékos-trendsorok az új `lib/player-trend-rows.ts`-be (unit
  teszttel), bájtra azonosan; az exportok, a tabok és pre-/post-game interakciós
  állapotok azonosak (9 764 → 9 180 sor).
  F4d (2026-12-06) – a Játékos nézet modellje (lista, kiválasztott játékos
  elemzése, érkező játékos, hasonlók, haladó betekintések) a
  `hooks/season-comparison/usePlayerSeasonModel.ts` hookba, bájtra azonosan; a
  `round` a `lib/season-comparison-helpers.ts`-be (teszttel), a `SKILL_LABELS_HU`
  a `ui-helpers.tsx`-be; az exportok, a tabok, az interakciós és az érkező-
  játékos állapot azonos (9 180 → 8 670 sor).
  F4e (2026-12-06) – a szöveges riportok generálása és mentése (állapotok, 4 kézi
  mentés, időbélyeg / ELAVULT segédek, 2 reset-effekt, generáló handlerek) a
  `hooks/season-comparison/useTextReports.ts` hookba, bájtra azonosan; a fő
  összevetés és a 2025/26-os, AI-szövegekkel bíró minta azonos (8 670 → 8 167
  sor).
  F4f (2026-12-06) – a Csapat nézet modellje (csapat-export, dobászónák,
  hőtérkép, taktikai gyengeségek, csapatelemzés és -forma, szerepkörök,
  kiegészített elemzés) a `hooks/season-comparison/useTeamAnalysisModel.ts`
  hookba, a Post-game játékos-trendkártya a `usePostgameModel`-be, a
  `buildTeamGameMetrics` az új `lib/team-form-metrics.ts`-be (unit teszttel),
  bájtra azonosan; a 25 fő kimenet azonos (8 167 → 7 538 sor). Az F4 lezárva.
  F5a (2026-12-06) – az Előrejelzés fül JSX-e a
  `components/season-comparison/ProjectionSection.tsx` komponensbe (a modell-hook
  objektumát kapja), bájtra azonosan; a fő kimenet és egy what-if interakció
  azonos (7 538 → 7 060 sor).
  F5b (2026-12-06) – a Csapat fül a `TeamSection.tsx`-be és 3 alpanelbe
  (`TeamFormPanels`, `TeamShotZonesPanel`, `TeamInsightProfiles`), bájtra
  azonosan; a fő kimenet és a Csapat tab 3 narratíva-stílusa azonos
  (7 060 → 6 167 sor).
  F5c (2026-12-06) – a Játékos fül a `PlayerSection.tsx`-be (+ a haladó blokkok
  `PlayerAdvancedInsightsPanel`-je), az érkező játékos az `IncomingPlayerCard.tsx`-be,
  bájtra azonosan; a fő kimenet és a narratíva-minta azonos (6 167 → 4 744 sor).
  F5d1 (2026-12-06) – a Pre-game fül héja a `PregameSection.tsx`-be, a riport-
  nézet (a JSX-beli IIFE) a `PregameReportView.tsx`-be, bájtra azonosan; a fő
  kimenet és a narratíva-minta azonos (4 744 → 2 775 sor).
  F5d2 (2026-12-06) – a `PregameReportView` 6 alpanelre (összkép, matchup,
  fókusz, hatékonysági sandbox, forgatókönyvek, kockázatok / játékosok), a helyi
  kivonatok a `pregame-report-view-data.ts`-be, bájtra azonosan; a nézet 1 691 →
  80 sor.
  F5e (2026-12-06) – a Post-game fül a `PostgameSection.tsx`-be, a riport-nézet
  a `PostgameReportView.tsx`-be és 4 alpanelbe (Kosarstat-flow, lineup-böngésző,
  dobástérkép, játékos-elemzés), bájtra azonosan; a fő kimenet és a post-game
  narratíva-minta azonos (2 775 → 916 sor). Az F5 lezárva. A `usePregameModel.ts`
  (1 739 sor) nem bomlik tovább (felhasználói döntés, 2026-12-06) – a H34 KÉSZ.
  Részletek: `BACKLOG.md` H34.
- **H34 utóélet – hiányzó memo-függőség (2026-12-06):** a
  `hooks/season-comparison/usePlayerSeasonModel.ts` `playerAdvancedInsights`
  memoja a `seasonKosarstatLineupTeam` változására is újraszámol (eddig a
  szezonos lineup késői megérkezésekor elavult on/off és páros blokk maradt).
  Mobilt nem érint. Hátravan (külön döntés): rotációs töréspont szezonos
  perce, dobás-típusduplikáció a @core-ral.
- **H35 – KÉSZ (2026-12-06):** a `lib/kosarstat-clutch-context.ts` clutch-parsere
  kiszűri a tábla `CSAPAT` / „Összesen” / „Total” összegsorát (a @core
  `kosarstat-clutch-parse.ts`-ével azonos szűrés). Korábban a clutch pontok /
  labdaeladások / minta duplán számítottak, a „CSAPAT” a top usage listán állt,
  a játékos clutch USG% a felére esett. DEAC – ASE mintán most 13 – 8, 05:00,
  Benke USG 30%. A mobil a helyes @core parsert használja – jegyzet nem kell.
  Nyitva: böngészős ellenőrzés. Részletek: `BACKLOG.md` H35.
- **H33 – Post-game negyedenkénti bontás (2026-11-16):** új „Negyedenkénti
  bontás” kártya a Post-game jelentésben – periódusonként (N1–N4, H1…) csapat-
  és játékos-box score a Kosarstat eseménylistából (`lib/kosarstat-quarter-box.ts`,
  `components/PostgameQuarterBreakdown.tsx`), periódusválasztó, MD export.
  44 ASE meccsen összevetve a box score-ral (pont / dobások / blokk / fault
  pontos). Sémaváltozás nincs. Nyitva: böngészős ellenőrzés. Részletek:
  `BACKLOG.md` H33.
- **H32 – Játékoselemzés javításai (2026-11-15):** a haladó blokkok arányai
  összegből (`lib/player-game-aggregate.ts`), verdikt csak elég mintánál
  (Clutch ≥ 3 meccs, szerepkör-csoport ≥ 3 meccs, lineup ≥ 80% lefedettség,
  ±5 net/40 zajszint), lefedettség kiírva; 1,5 alatti AST/TO limitáció; MD
  export (VAL, utolsó meccsek, képlettel kiírt indexek); posztfüggő
  szerepcímke, cirill betűk; képesség-pontszám mellett nyers érték. Nyitva:
  böngészős ellenőrzés. Részletek: `BACKLOG.md` H32.
- **H31 – Post-game riport javítások (2026-11-15):** a „Fő ok” a pontkülönbség
  volumen / hatékonyság bontásából (nem mond ellent a „Mi döntötte el”-nek), a
  Net szezonátlagtól való eltérésének oka külön sorban; „ellensúlyozta”;
  ORtg / DRtg / Net liga medián a Kulcs mutatókban; a gyenge páros mellett
  Impact-helyezés és a kulcsjátékosok nélküli idő; a fókusz sorrendje a becsült
  pontköltség szerint, új belső védekezési (ellenfél 2P%) céllal; eFG egy
  sorban; a Reflexió és a pre-game realizáció a Pre-game fültől függetlenül, a
  meccs előtti állapotból számolt pre-game kontextusból (felhasználói döntés).
  Nyitva: böngészős ellenőrzés. Részletek: `BACKLOG.md` H31.
- **H30 – Játékosok nézet kontraszt (2026-11-15):** a kártyák `text-muted`
  címkéi/alsorai `text-secondary`-re, a statisztikai értékek `text-ai` színe
  `text-primary`-re váltott (`PlayerDetails`, `PlayersList`, `PlayerComparison`);
  új token nélkül, viselkedés változatlan. Nyitva: böngészős ellenőrzés.
  Részletek: `BACKLOG.md` H30.
- **H29 – Egységes kapott pont (2026-11-15):** minden elemzés (csapatelemzés,
  post-game, pregame, projekció) a csapat saját `games.opp_score`-ját használja
  (`buildTeamScoreTotals`, box score-os meccseken); a `game_id`-alapú, mindig 0-t
  adó összegzés megszűnt. Nyitva: böngészős ellenőrzés; külön vizsgálandó a
  `gameTeamPoints` csapat-azonosító felhasználása (H2H, ellenfél felismerése).
- **H28 – Post-game riport adatminőség (2026-11-15):** második esély erősség
  csak ≥ +4 pont második esély előnnyel (kisebbnél adatmegjegyzés), a szezonhoz
  mért OREB-sorok új címkével; DRtg liga medián nélkül Oliver-súlyozott négy
  faktor dönt; rate-különbségek pp-ben, egységes kerekítés (`ppGap`); a
  leggyengébb páros mellett a top 2 Impact-játékos és a fő center jelenléte.
  Nyitva: böngészős ellenőrzés. A lelet (hiányzó DRtg referencia) a H29-ben
  javítva. Részletek: `BACKLOG.md` H28.
- **H27 – Ütemezett import CI javítás (2026-11-15):** az `ubuntu-latest`
  runner Ubuntu 26.04-re váltott, amit a Playwright 1.58 nem támogat, így a
  `scrape.yml` a Chromium telepítésénél elszállt. A runner `ubuntu-24.04`-re
  rögzítve. Helyben mind az 5 import lépés hibátlan, az éles adat a 10.
  fordulóig frissítve. Nyitva: CI újrafuttatás zöldre. Részletek: `BACKLOG.md`.
- **Idei vs. tavalyi csapat összehasonlítás (2026-11-01):** kész – új
  `TeamSeasonCompare` nézet az Áttekintés fülön (`lib/team-season-compare.ts`,
  `lib/team-season-roster.ts`, `hooks/useTeamSeasonModel.ts`), a tavalyi
  alapszakasz első N meccsét veti össze az idei alapszakasszal a
  `buildTeamSeasonExport` modellre építve, keretváltozással együtt. Számok az
  ASE valós adatán kézi összegzéssel ellenőrizve; **böngészős ellenőrzés
  nyitva**. Részletek: `BACKLOG.md`.
- **Játékosmozgás import API/UI (2026-09-21):** új admin-only route és
  `LeaguePlayerMovementsImport` az Import tabon; 3/4 szezonos időtáv,
  opcionális csapatszűrő, futászár, időkorlát, hiba esetén is látható napló.
  Az alaptáblák létezését olvasással ellenőriztük, a szezonos import feltöltötte.
  A felhasználó jóváhagyta a szezonos `boxstats` forrást: az archívum
  első–utolsó éve nem folytonos stint, így a régi kibontás téves adatot adna.
  A teljes buildet egy korábban meglévő Deno/Next TypeScript ütközés
  (`supabase/functions/live-scan/index.ts`, `npm:` import) blokkolja;
  a sidebar korábbi effect-hibája javítva; a lintben 0 error és 7 meglévő warning maradt.

- **Játékosmozgás scraper ✓ (2026-09-21)** – a jóváhagyott szezonos
  `boxstats` forrásból importál, nem az archívum első–utolsó éve közötti
  tartományból. Legújabb menetrend alapján 14 csapat, pontos klub-aliasok,
  teljes táblakiolvasás, írás előtti forrásvalidáció, dry-run, helyes hibakód.
  Éles import: 473 játékos, 847 tagság, 2023/24–2026/27. Négy parser-teszt
  és célzott lint sikeres. A Database típus tartalmazza az alaptáblákat.
  Classification view elkészült, PostgreSQL READ ONLY tesztekkel ellenőrizve
  (szintetikus szélső esetek + valódi Joseph/Chandler ASE-példa).
  A dashboard elkészült: Igazolások nav item, öt KPI, két iránytábla,
  liganézet, szűrés/lapozás, hibakezelés és újrapróbálás. Böngészőben
  ellenőrizve: olvasói elérés, ASE 4 érkező/9 távozó, 14 csapatos liganézet,
  késői válasz eldobása, üres és hiányzó-view állapot, mobil overflow,
  sidebar perzisztencia. Valódi SELECT-eredményt helyettesítő HTTP-válaszok,
  0 böngészős kivétel. Hátra: kézi view-migráció és éles view/RLS ellenőrzés.
  Az alaptáblák RLS-e külön READ ONLY szerepkörteszten megfelelt:
  `authenticated` alatt a besorolás SELECT-je 726 mozgást ad, `anon` alatt
  0 tagság látható. (2026-11-01 ellenőrzés: a nézet már létezik az
  adatbázisban, service role olvasással 726 sor – a korábbi „nem létezik” elavult.)
  A buildhez a Deno-mappa tsconfig-kizárásának jóváhagyása függőben.
  A felhasználó kérésére `npm install` és újabb production build lefutott:
  a függőségek naprakészek, verzióváltozás nincs; a fordítás sikeres,
  a TypeScript továbbra is a `live-scan/index.ts:36` Deno-importjánál hibázik.
- **Élő meccs – csapatszintű meccsstatisztika (2026-09-26)** – az élő
  gyűjtő eddig csak játékos sorokat és negyedeket írt. Új `live_team_stats`
  tábla (`migrations/add-live-team-stats-table.sql`, felhasználói döntés: külön
  tábla, a netcasting „Statisztikák" panel tartalma) és `live-scan`
  `aggregateTeamStats()`/`upsertTeamStats()`, a csapatszintű (2xxx) eseményekkel
  együtt. Valós meccsen ellenőrizve. **Kézi lépések: migráció, majd deploy**
  (ebben a sorrendben). Mobil jegyzet: `mobile-sync/2026-09-26-live-team-stats.md`.
- **Kosarstat metaadat-parser hotfix ✓ (2026-09-26, BACKLOG H8)** – a
  Kosarstat CMP dialógusa és en dash fejléce miatt a 09-25-i meccsek nem
  linkelődtek. A `parseRawPageMetadata()` már csak a tabos fejlécsorokat
  fogadja el; a force reimport a nyers metaadatot is frissíti. A 3 meccs
  élesben javítva, 6/6 `games` link. Mobil jegyzet:
  `mobile-sync/2026-09-26-kosarstat-cmp-link-fix.md`.
- **Élő mérkőzés-gyűjtő (2026-09-04)** – a mobil app (`asestatmobile`) élő
  meccs nézetéhez a backend fele: `migrations/add-live-match-tables.sql`
  (`live_games`/`live_player_lines`/`live_quarter_scores` + RLS) és
  `supabase/functions/live-scan/` Edge Function (MKOSZ netcasting JSON
  forrás, play-by-play eseményekből épített box score – a pontos kód→stat
  leképezés a forrás saját `js/1.n6.js`-éből bizonyítva, nem feltételezés).
  **Edge Function deployolva (2026-09-04, `--use-api`); séma és `pg_cron`
  még NEM éles** – lásd `HOWTO-live-scan.md` és a „Manuális teendők" lenti
  új pontja.
- **Mobil (iOS) Expo alkalmazás – S1 tervdokumentáció ✓ (2026-08-30)**. Négy új context fájl a `context/mobile/` alatt: `mobile-overview.md` (scope + iOS információs architektúra), `mobile-architecture.md` (repo alak + megosztott mag + adatréteg), `mobile-ui-context.md` (design token híd), `mobile-design-prompts.md` (15 vizuális design prompt). **Nincs kódváltozás** – a webes app érintetlen. Következő: S2 vizuális validáció (felhasználói lépés a design eszközben), majd S3 Expo váz.
- **`context/ui-context.md` teljes újraírása ✓ (2026-08-30)** – a fájl elavult volt (Geist fontok, OKLCH shadcn változók, `--radius: 0.625rem`, megszűnt `container mx-auto` header minta). Az új verzió soronként a `globals.css`-ből ellenőrizve dokumentálja a teljes design rendszert, plusz egy „Ami NEM létezik" szakaszt a gyakori félreértésekről.
- **`CLAUDE.md` javítása ✓ (2026-09-01)** – hat eltérés a valós kódhoz igazítva: 2 szín-token (`--text-secondary`, `--text-muted`), a nemlétező `tailwind.config.ts` és a `3xl`/`4xl` breakpointok, a `.card` osztályt és tiltott `as any`-t használó animációs példa, a téves `requireAuth()` állítás (valójában mind a 14 route `requireAdmin`-t futtat, a `requireAuth` holt kód), és 2 hiányzó API route a fastruktúrában.
- (A javítási sprint kódmunkája kész; a 3 migráció kézi futtatására és a GitHub Actions secretek beállítására vár – lásd „Manuális teendők")

## Manuális teendők (a sprint lezárásához)

- **Játékosmozgás:** `migrations/add-league-player-movements-view.sql`
  futtatása a Supabase SQL Editorban. Az alaptáblák és a teljes adatimport
  már készen vannak. Részletes sorrend: `HOWTO-player-movements.md`.

1. **Supabase SQL Editorban futtatandó (ebben a sorrendben!):**
   - `migrations/add-player-game-stats-2026-2027.sql` (2026/27 szezon tábla – a többi migráció hivatkozik rá; 2026-07-18-án javítva: érvénytelen `ADD CONSTRAINT IF NOT EXISTS` szintaxis → DO blokk, policy-k idempotensek)
   - `migrations/add-games-unique-constraint.sql` (games dedup + unique index)
   - `migrations/add-players-unique-index.sql` (players dedup + unique index)
   - `migrations/fix-season-view-games-played.sql` (view: DNP + átigazolás fix – felülírja az előző lépésben létrejött view-definíciót, ez szándékos)
   - A fájlok végén ellenőrző SELECT-ek vannak.
2. **FONTOS**: a games-írók (scraper, GameQuickImport) már `onConflict: 'season_id,our_team_id,date'` upsertet használnak – az első migráció futtatásáig az importok hibát dobnak (szándékos: kikényszeríti a migrációt).
3. **GitHub Actions**: repo Settings → Secrets: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; utána a `scrape.yml` workflow_dispatch-csel tesztelhető.
4. **Egyszeri backfill**: `npm run kosarstat:backfill-links` – a meglévő kosarstat meccsek games-linkjeinek pótlása.
5. **Élő mérkőzés-gyűjtő élesítése** (lásd `HOWTO-live-scan.md` részletesen):
   `migrations/add-live-match-tables.sql` futtatása SQL Editorban → `pg_cron`
   + `pg_net` extension ellenőrzése → ~~`supabase functions deploy live-scan`~~
   (kész: 2026-09-04, `--use-api`) → `cron.schedule(...)` a HOWTO 3. pontjából.
   Éles validáció csak a 2026/27 szezon indulása (2026-09-25) után lehetséges.
6. **H22 – 2024/25-ös dobástérképek átkötése** (2026-11-08):
   `migrations/fix-move-2024-25-shotcharts-from-2025-26-season.sql` – előbb az
   1. lépés (előnézet, várt értékek a fájlban), majd a 2. lépés egyben, végül a 3.
   (ellenőrzés). ✓ Lefuttatva 2026-11-08, ellenőrizve. Részletek: `BACKLOG.md` H22.
7. **H22 utómunka – 2024/25-ös maradvány játékos- és link-sorok törlése** (2026-11-08):
   `migrations/fix-delete-2024-25-leftover-players-from-2025-26-season.sql` – a) a 0. és
   az 1. lépés együtt (előnézet, egy táblázat: érték | várt), b) a 0., 2. és 3. lépés együtt.
   74 `players` + 78 `hunbasket_player_links` sor. Még NEM futott. Részletek: `BACKLOG.md` H22.

## Completed (legutóbbi)

- **H26 / P3 – pregame dobástérkép-lefedettség (`@core` + UI)** (2026-11-13): meccs- és FGA-lefedettség oldalanként, hiányos (< 90% vagy kevesebb meccs) dobástérképnél figyelmeztetés a summaryben és az exportban. Nyitva: a Falco–Alba (2026-11-11) dobástérkép újraimportja, böngészős ellenőrzés.
- **H26 / P2 – pregame pozíciós slot (`@core`)** (2026-11-13): 40 perc/meccs alatti slotot a csapat VAL/36-ja tölt fel; perc/meccs és nyers érték az exportban, „kevés perc” jelzés 24 perc alatt.
- **H26 / P1 – pregame szöveg-konzisztencia (`@core`)** (2026-11-13): döntő tengely fókusza a nagyobb |él| oldaláról, veszély-címkék matchup-él szerint szűrve, egyetlen bizonyosság-címke (`CONFIDENCE_LABELS`), javított hiányzó-sor.
- **H25 / P5 – pregame Módszertan-függelék** (2026-11-12): az MD export képletei és definíciói a riport végi „Módszertan” szakaszban. A H25 kész, a böngészős ellenőrzés nyitva.
- **H25 / P4 – pregame dobástérkép (`@core`)** (2026-11-12): szigorú zónaütközés (Δ arány ≥ +2 pp és pps ≥ liga mindkét oldalon), védekezési jegyzet csak a zárd/help-forrás párból (< 0,95 pps), engedett zónatáblák az exportban.
- **H25 / P3 – pregame forgatókönyv-inputok (`@core`)** (2026-11-12): kockázati swing és forgatókönyv egy függvényből (realizált pp), új `scenarioDiagnostics` + export-tábla + fejlesztői debug-log.
- **H25 / P2 – pregame hiányzók és WS* (`@core`)** (2026-11-12): a pozíciós matchup a teljes kerettel számol, a hiányzó-lépés nettó (pótlással) és meccsarány-súlyos; WS* a teljes keretre normalizálva (Σ = győzelmek).
- **H25 / P1 – pregame matchup-párok (`@core`)** (2026-11-12): a döntő tengely, az OREB-fókusz és a támadó fókuszpontok a saját támadás vs. ellenfél engedett mutatóiból (nem azonos oldalakból); a tengely az első fókuszpont és az elsődleges X-faktor.
- **H24 / P3 – pregame finomhangolás (`@core`)** (2026-11-12): engedett FT arány sor és 70. percentilis küszöb, forgatókönyv-képletek lábjegyzetben, OREB-előny elsődleges fókusz z ≥ 1-nél, PER* lepattanósúllyal. A H24 kész.
- **H24 / P2 – pregame taktikai tartalom (`@core`)** (2026-11-12): zóna-FG% shrinkage (K = 20), zárd/engedd dobástérkép-védekezés, döntő tengely a legnagyobb standardizált különbségből.
- **H24 / P1 – pregame log-odds esély, hiányzók, WS* (`@core`)** (2026-11-12): a győzelmi esély logit-láncban (alap → matchup → hazai → hiányzók), puha 3–97%-os sávval, bontással; hiányzók meccsátlagban, „Keret ellenőrizve” jelölővel; WS* a tényleges győzelmekből.
- **H23 utómunka – post-game ellenfél-összesítő** (2026-11-12): a `postgameOpponentTotalsByTeam` a `teamSeasonStats` ellenfél-box-ából számol (eddig `game_id`-nként két csapatot várt, így mindig üres volt); a post-game OREB% referencia és a közös birtoklás most a valódi definíciót követi.
- **H23 / 5 – PER*/WS* skála (`@core`)** (2026-11-12): a PER* és WS* képlete és a liga percekkel súlyozott PER*-átlaga (2026/27: 6,1) a UI-ban és az exportban. A H23 mind az 5 fázisa kész.
- **H23 / 4 – pregame mérkőzés-kontextus (`@core`)** (2026-11-12): `buildPregameMatchContext` (pályaválasztó, mérleg, forma, H2H a fixture-ökből), ligaadatból számolt hazai módosító (±6 pp, zsugorítva) a győzelmi valószínűségen, hiányzók kieső VAL/36-ja a riportban és az exportban.
- **H23 / 3 – pregame szövegminőség (`@core`)** (2026-11-12): eltérő másodlagos X-faktor, egy X-faktor mondat, a/az névelő, „Félpályás támadás támadást” javítva, dupla pont eltávolítva.
- **H23 / 2 – pregame modell-konzisztencia (`@core`)** (2026-11-12): a kontrollált forgatókönyv egy forrásból (`xFactorImpact.controlledScenarioDeltaPct`), trigger nélküli alapsor swing nélkül; a variancia-forrás kockázati trigger; tempó-sáv percentilis-ranggal + 1,5 birtoklásos pár-toleranciával; „Kevés büntető” → „Sokat faultoló védekezés” (engedett FTA/FGA); zóna-matchup pont/dobás alapon; export Δ arány / Δ FG% külön.
- **H23 / 1 – pregame ellenfél-box: OREB%, tempó, DRtg (`@core`)** (2026-11-12): a `teamSeasonStats.opponent` sosem töltődött (OREB% 100%, tempó ~39). Új `hooks/useLeagueTeamBoxTotals.ts` + `lib/team-analysis.ts` `buildOpponentBoxTotals` (tükörpár: dátum + `opponent_team_id`, csak mindkét oldali box score-os meccs); mindkét `normalizeTeamStats` a párosított mintán számol, ellenfél nélkül a saját tempóbecslés. A Csapatelemzés OREB%/DRtg is helyes lett. Mobil jegyzet: `2026-11-12-pregame-riport-h23.md`.
- **H22 – 2024/25-ös dobástérképek átkötő SQL-je (adattartalom)** (2026-11-08): 138 `hunbasket_shotchart_raw` sor (`x2425`) és 17 202 dobás a 2025/26-os `season_id`-n volt, a dobások `player_id`-je a 2025/26-os játékos-sorokon. A felhasználó az SQL-es átkötést választotta. Az új kézi migráció a `player_id`-t is átköti (csapat + név: 17 076; a hibásan Hawkinshoz kötött 7 dobás Josephé), majd a `season_id`-t; minden darabszám őrzött, eltérésnél semmi nem íródik. A felhasználó lefuttatta (2026-11-08); utóellenőrzés: szezon ↔ slug egyezik, szezonon kívüli meccs 0, meccs- és játékos-szezon eltérés 0 / 0. Érintett: `migrations/fix-move-2024-25-shotcharts-from-2025-26-season.sql`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-08-dobasterkep-zonak-h21.md` (összesítő).

- **H21 – dobástérkép zónák valós méretarányú geometriával (`@core`)** (2026-11-08): a `classifyShotZone` nyers egységekben mért távolságot, holott az x 28 m-es, az y 15 m-es tengely; a „festék” egy gyűrű volt, nem a festett téglalap (ASE–Kecskemét: festék 0/2 a valós 5/7 helyett). Új FIBA-geometria méterben: tripla 6,75 m / sarokszakasz, gyűrű 1,25 m (felhasználói döntés), festék 4,9 × 5,8 m. A térkép 3PA-ja a 2026/27-es 108 csapat-meccsből 104-ben egyezik a box score-ral (korábban 11-ben). Minden zónatábla és a dobáshely-mix index változik. Érintett: `lib/postgame-report.ts`, `tests/shot-zone-geometry.test.ts`, fixture-ök. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-08-dobasterkep-zonak-h21.md`. Nyitott lelet: 138 db 2024/25-ös dobástérkép a 2025/26-os `season_id`-n (`BACKLOG.md` H22).

- **H19 / I – saroktripla zóna-besorolás (`@core`)** (2026-10-18): a post-game riport `classifyShotZone`-ja fordítva sorolt (`x ≥ 25`: a szárny-triplát számolta saroknak), ezért a valódi saroktriplák „nem sarok” triplaként jelentek meg (ASE–Honvéd: sarok 0/0 a valós 4/9 helyett). Javítva `x ≤ 14`-re; a függvény exportálva, a `SeasonComparison` saját (helyes) példánya helyett ezt használja. Minden post-game zónatábla és a dobáshely-mix index változik. Érintett: `lib/postgame-report.ts`, `components/SeasonComparison.tsx`, tesztek és fixture-ök. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / H – lineup az összefoglalóban** (2026-10-18): on/off-figyelmeztetés a pozitív / vezető címkéjű játékosnál, ha legalább 10 perc mellett a csapat nélküle legalább 25 ponttal jobban állt (Halmai on −1 / off +32, Géringer on 0 / off +31) – a címke nem változik (felhasználói döntés); új „Kezdő ötös vs többi perc” sor az összefoglalóban. Új `report.lineupSummary` (opcionális), `describeOnOffConflicts`, `describeStarterSplit`; a `mergeKosarstatPostgameContext` `starterSplit` / `onOff` opcióval. Érintett: `lib/postgame-report.ts`, `lib/postgame-lineup-export.ts`, `components/SeasonComparison.tsx`, tesztek. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / G – maradék anomáliák: FTM rate, ellenfél profil, duplikáció (`@core`)** (2026-10-18): magas triplaaránynál a saját alacsony FTM rate csak akkor probléma, ha a gyűrű-arány is ≥ 5 pp-tel a szezon felett van (felhasználói döntés); az ellenfél-profil minden romlást „kisebb elmaradásként” ír ki (a ▼-jelöléssel összhangban); a második esély pontforrás-fölénye és az ORB%-különbség egy erősség-sor. Érintett: `lib/postgame-report.ts`, `tests/postgame-report-h19.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / F – „Mi döntötte el?” bontás (`@core`)** (2026-10-18): új `report.metrics.marginBreakdown` – a pontkülönbség pontos felbontása volumenre (pontot hozó befejezések, FGA + 0,44·FTA) és hatékonyságra (pont / befejezés); ASE–Honvéd: +20,6 / +10,4. Megjelenik az összefoglalóban és az Export MD „Mi döntötte el? (becslés)” táblájában. A H19 hat egysége kész; nyitott a böngészős ellenőrzés és a küszöbök jóváhagyása (`BACKLOG.md` H19). Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`, `tests/postgame-report-h19.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / E – dobástérkép 3P-besorolási eltérés (`@core`)** (2026-10-18): ha a térképen kevesebb a hármas és több a kétpontos, mint a box score-ban, a riport legalább ennyi félrebesorolt hármast jelez (`coverage.misclassifiedThrees`, ASE–Honvéd: 2, mindkettő jó); legalább 2-nél adatminőségi sor és MD-figyelmeztetés, és a szabályok nem ítélnek a középtáv / tripla zónákból és a dobáshely-mix indexből (a gyűrű / festék állítások maradnak). Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`, `tests/postgame-report-h19.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / D – gyűrű-befejezés, büntetők, faultfegyelem (`@core`)** (2026-10-18): önálló probléma és fókusz a gyűrű körüli befejezésre (≥ 10 kísérlet, ≥ 10 pp elmaradás a szezontól); magas (liga medián +5 pp feletti) triplaaránynál az alacsony FTM rate magyarázó sor, „kontaktkeresés” fókusz nélkül; új faultfegyelem-probléma és -fókusz az ellenfél liga feletti FTM rate-jére; az „Ellenfél-specifikus” tipp nem duplikál meglévő fókusztémát. Érintett: `lib/postgame-report.ts`, `tests/postgame-report-h19.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / C – védekezési verdikt (`@core`)** (2026-10-18): a verdiktet a DRtg adja a liga mediánhoz mérve (±4); a mondat a négy védekezési faktorból (ellenfél eFG, kikényszerített TO, ellenfél OREB%, ellenfél FTM rate) nevezi meg a hajtóerőt és ami ellene szólt (`buildDefenseFactors`). Az ASE–Honvéd 102,7-es DRtg-je így „jobb”, a védőlepattanózás indoklásával; a Sopron-meccs (106,2) „ligaszintű” lett. `context.defense` új opcionális mezői: `opponentOrebRate`, `leagueOrebRate`, `opponentFtRate`, `leagueFtRate`. Érintett: `lib/postgame-report.ts`, tesztek. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / B – játékoscímkék (`@core`)** (2026-10-18): a „Kiugró teljesítmény” a játékostábla Impact score-jából jön (`selectOverperformers`: ≥ 12 perc, `mvp` vagy Impact ≥ 60) – eddig egy külön VAL-pontszám a meccs legjobbját (Chandler, 17 perc, 71,1) kihagyta; a „Limitált hatás (magas usage)” legalább 8 percet kér (Nagy Dániel 3 perc). Új valós tesztadat: `tests/fixtures/postgame-ase-honved.ts`, `tests/postgame-report-h19.test.ts`. Érintett: `lib/postgame-report.ts`, `tests/postgame-report-rules.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.
- **H19 / A – Kosarstat link: a post-game nézet nem nulláz** (2026-10-18): az ASE–Honvéd (2026-10-17) post-game nézete a böngészőből nullázta az ASE meccs `kosarstat_game_id`-jét, mert a link validálása mindkét csapatnevet kereste a Kosarstat szövegében („Endo Plus Service-Honvéd” ≠ „Budapesti Honvéd Sportegyesület”), így a Kosarstat-kiegészítés (pontforrások, ötösök, cserék) kimaradt. A nézet többé nem ír a linkre; dátum + pontos eredménypár mellett egy csapatnév egyezése is elég (`teamsMatch`). A link visszaírva (`npm run kosarstat:backfill-links`). Érintett: `components/SeasonComparison.tsx`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`. Folytatás: `BACKLOG.md` H19 (B–F egység).
- **H18 / E – a post-game összefoglaló olvasható nézete** (2026-10-11, felhasználói kérés): az összefoglaló a webes nézetben egyetlen bekezdésként, `**` jelekkel jelent meg. Új `parsePostgameSummary` (`lib/postgame-report.ts`, `@core`) szakaszokra bontja a szöveget, az új `components/PostgameSummary.tsx` szakaszonként kártyát rajzol (cím + pontok, a fókusz narancs kiemeléssel, két oszlop széles nézetben); a Reflexió saját szakaszt kapott (eddig a fókuszblokk utolsó pontja volt); az adatminőségi megjegyzések listaként jelennek meg. Érintett: `lib/postgame-report.ts`, `components/PostgameSummary.tsx`, `components/SeasonComparison.tsx`, `tests/postgame-report-rules.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md` (14. pont).

- **H18 / D – post-game Export MD: box score, trendtábla, irányjelölés** (2026-10-11): a Box score tábla 2P / 3P bontást és AST / LV / St / Bl sort kap (`PostgameBoxScoreLine` új, opcionális mezői); a „Játékos trend” táblában az egy meccses játékos is szerepel (Eilingsfeld), dobáskísérlet nélkül a TS% „–” (`tsPct: null`); a Kulcs mutatók delta-oszlopai ▲ / ▼ jelölést kapnak (a TO rate-nél és a DRtg-nél az alacsonyabb a jobb); lábjegyzet a Kosarstat-különbség kerekítéséről; a „shot quality index” megnevezése „Dobáshely-mix index” (csak a dobások helyét méri); „az 5 legalacsonyabb”. Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`, `tests/postgame-export-md.test.ts`. A H18 négy egysége kész; nyitott a böngészős ellenőrzés és három saját döntés jóváhagyása (`BACKLOG.md` H18).

- **H18 / C – post-game riportszabályok (`@core`)** (2026-10-11): pontforrás-alapú döntő tényező (≥ 10 pont különbség: labdaeladásból 32–16, gyors befejezésből 19–4) és összevont erősség-sor; a második esély diagnózisa a box score-ból (védőlepattanó-gond vs. saját befejezés), kétoldalú fókusszal; „liga felett / alatt” sor csak ≥ 2 pp eltérésnél, számokkal; az eFG egy sorban, a félidős trend nem ismétli a negyedet; a védekezés verdiktje eFG + kikényszerített TO + DRtg szavazata (`context.defense` új mezői); a védekezési döntő tényezők az erősségek / problémák között is; lineup-alapú probléma (`findWeakestLineupCore`, `extraProblems`); a dobástérképről hiányzó dobás típusa (`coverage.missingDetail`). Érintett: `lib/postgame-report.ts`, `lib/postgame-lineup-export.ts`, `components/SeasonComparison.tsx`, `tests/postgame-report-rules.test.ts`, `tests/postgame-lineup-export.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`.

- **H18 / B – post-game rotáció: cserék az eseménylistából** (2026-10-11): a Kosarstat percrácsa percenként egy kódot ad, ezért az azonos percben történt be- és lecserélés (Q4 4:49: Chandler, Révész, Daniels) egyik eseménye hiányzott; a webes csere-lista ráadásul 40 eseménynél le volt vágva. Új `lib/kosarstat-substitutions.ts` (`parseKosarstatSubstitutions` – eseménylista, másodpercre pontos; `rotationFromMinuteCodes` – percrács tartalék, a hiányzó esemény következtetésével; `validateRotation` – be / le párosítás és meccs végi állapot). A webes lista és az Export MD rotációs táblája innen dolgozik, hibánál figyelmeztet. Érintett: `lib/kosarstat-substitutions.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`, `tests/kosarstat-substitutions.test.ts`, `tests/fixtures/kosarstat-ase-sopron-rotation.ts`. Mobil jegyzet nem kell (nem `@core`, a mobil nem mutat rotációt).

- **H18 / A – post-game összefoglaló egy objektumból (`@core`)** (2026-10-11): az ASE–Sopron második hibalistájának első egysége. A `report.summary` a Kosarstat-összefűzés előtti állapotból készült (1 fókuszpont a 3 helyett) – új `report.summaryParts` és `composePostgameSummary`, amelyet az összefűzés és az Export MD is a megjelenített fókuszlistával hív; az adatminőségi megjegyzés kikerült az összefoglalóból; az ellenfél-profil számokkal nevezi meg a referencia alatti mutatókat (TO rate is); új „Hatékony szerepjátékos” szabály (alacsony usage melletti hatékony termelés nem „Limitált hatás”) és `reconcilePlayerImpact` a címke ↔ kiemelés ellentmondás ellen. Érintett: `lib/postgame-report.ts`, `lib/player-postgame.ts`, `lib/export-to-md.ts`, `tests/postgame-report-rules.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`. Folytatás: `BACKLOG.md` H18 (B–D egység).

- **H17 / E – webes ötös-tábla: On40 csak 5 perc fölött** (2026-10-10, felhasználói döntés): a post-game lineup tábla a rövid ötösökre a forrás extrém vetített értékeit mutatta; `LINEUP_MIN_SAMPLE_SECONDS` alatt „–” jelenik meg, mint az Export MD-ben. Érintett: `components/SeasonComparison.tsx`. A H17 öt egysége kész; nyitott a böngészős ellenőrzés (`BACKLOG.md` H17).

- **H17 / C–D – a webes nézet 12 hiányzó blokkja az Export MD-ben** (2026-10-10): a `postgameReportToMd` új `extras` paramétere (`PostgameExportExtras`) – fejléc (dátum, hazai / vendég, forduló, game ID), liga medián oszlop, negyedek kumulált különbséggel, Kosarstat csapatmutatók, dobásprofil, dobástérkép zónatábla (benne a festék és a „gyűrű + festék együtt” sor, a hiányzó dobás jelzésével), kategóriák szerinti döntő tényezők, hivatalos +/- a játékostáblában, játékos trend (utolsó 3 meccs), Off/40 és Def/40 a párosoknál / hármasoknál és védekező lista, rotáció és cserék, assist-megjegyzés. Érintett: `lib/export-to-md.ts`, `components/SeasonComparison.tsx` (`postgameExportExtras`, `buildPlayerTrendRows`), `tests/postgame-export-md.test.ts`, `tests/fixtures/postgame-ase-sopron.ts`. Mobil jegyzet nem kell (csak webes export).

- **H17 / B – post-game riportlogika (`@core`)** (2026-10-10): a megjelenített fókuszlista a `lib/postgame-report.ts`-be került (`buildPostgameAutoFocus`), a web és az Export MD ugyanazt hívja – a hiányzó 3. fókuszpont (periméter-kockázat) megjelenik; a festék jellegű állítások a dobástérkép gyűrű + festék zónájának együttes arányára épülnek (`interiorRateDelta`), dobástérkép nélkül a sor „2P-kísérletek aránya”; ellentmondás-ellenőrzés: ORB%-előny nem erősség, ha a második esélyből szerzett pont nem pozitív (`reconcileSecondChance`, `expectedPoints`); az Impact címke rangja az osztályt követi („Stabil alappillér (padról)”, „Rotációs hozzájárulás (rövid percben)”); `shotMap.coverage` és megjegyzés a dobástérkép bármilyen hiányánál. Érintett: `lib/postgame-report.ts`, `lib/player-postgame.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`, `tests/postgame-report-rules.test.ts`. Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-10-postgame-riport-javitasok.md`.

- **H17 / A – post-game Export MD: lineup-hibák** (2026-10-10): az ASE–Sopron 109–80 hibalista első egysége. Az „ellenfél ötösei” blokk a saját csapat adatát mutatta (objektum-azonosságú keresés egy másolaton) – új `KosarstatLineupAnalysis.selectedSide` és `buildPostgameLineupSides`; a Kosarstat 0:00 idejű, pontot tartalmazó ötös-sorát (csere közben dobott büntető) a parser eldobta, ezért az on/off 1-gyel elmaradt a box +/- értéktől – a sor megmarad (`isScoringLineupStint`), az összeg 109–80; új „Hivatalos +/-” oszlop a Kosarstat játékostáblájából; a lineup blokk box score névírást használ (`resolvePlayerNames`); a „+/- tartomány” megjegyzés csak a saját csapat sorait olvassa. Érintett: `lib/postgame-lineup-export.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`, `tests/postgame-lineup-export.test.ts`. Mobil jegyzet nem kell (`@core` nem változott). Folytatás: `BACKLOG.md` H17 (B–E egység).

- **H16 / Kosarstat import – kapcsolat-időtúllépés újrapróbálása** (2026-10-10): a `scrape.yml` Kosarstat lépése a szezonlista oldalon `net::ERR_CONNECTION_TIMED_OUT` hibával a 4 próbából a 3.-nál feladta, mert az `isRetryableNavigationError` ezt a kódot nem ismerte fel. A segéd a `scrape-utils.ts`-be került, bővített listával; teszt: `tests/navigation-retry.test.ts`. A kiváltó ok külső (a `kosarstat.hu` a runnerről percekig nem volt elérhető), az éles újrafuttatás a felhasználónál van. Mobil jegyzet nem kell.

- **H15 / Kosarstat ötösök a post-game Export MD-ben** (2026-10-04, felhasználói döntés: az exportot bővítjük, a saját AI-kérés változatlan): új `lib/postgame-lineup-export.ts` (`buildPostgameLineupExport`) és `postgameLineupsToMd` – a post-game Export MD „Ötösök és on/off (Kosarstat lineup)” szakasza: saját ötösök poszt szerinti beosztással, on/off, párosok, hármasok, plusz az ellenfél ötösei és on/off táblája; Net/40 csak 5 perc fölött; pontösszeg-eltérés és hiányzó lineup jelölve. Valós adaton tesztelve (Körmend–ASE 2026-10-03: 16 ötös, 95–84, on/off egyezik a Kosarstat játékostáblájával). Érintett: `lib/postgame-lineup-export.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`, `tests/postgame-lineup-export.test.ts`. Mobil jegyzet nem kell (csak webes MD export, `@core` nem változott). Nyitott: böngészős próba (`BACKLOG.md` H15).

- **H14 / csapat export – negyedprofil, ötösök / on-off, liga-összehasonlítás** (2026-10-04): a három hiányzó szakasz bekerült az exportba. Negyedprofil a `kosarstat_game_quarter_stats`-ból; ötösök és on/off az Elemzések meglévő szezonszintű Kosarstat lineup-összevonásából (csak az Elemzések exportjában); liga-összehasonlítás minden csapat alapszakaszára ugyanazzal a számítással, gombnyomásra töltve (új `lib/team-season-export-data.ts`: `loadTeamSeasonExportExtras`, `buildTeamSeasonMd`). A szakasz-besorolás a tükörmeccs Kosarstat-linkjét és a fordulószámot is figyelembe veszi. Valós adaton ellenőrizve: negyedprofil 32/39 meccs, liga-tábla 14 csapat; az ötös / on-off szakasz csak szintetikus adattal tesztelt. Érintett: `lib/team-season-export.ts`, `lib/team-season-export-data.ts`, `lib/export-to-md.ts`, `hooks/useGameData.ts`, `components/TeamStatistics.tsx`, `components/SeasonComparison.tsx`, `tests/team-season-export.test.ts`. Mobil jegyzet: `mobile-sync/2026-10-04-game-phase-classification-rule.md`. Nyitott: `BACKLOG.md` H14.

- **H14 / szezon-dátum védelem az importokban** (2026-10-04): közös `scrape-utils.ts` `assertDatesMatchSeason()` a box-score (`scrape-hunbasket.ts`) és a dobástérkép (`scrape-hunbasket-shotchart.ts`) importban – a teljes menetrend dátumait a szezon határaihoz méri, rossz slug/szezon párosításnál írás előtt leáll. Valós menetrend-oldalakon csak olvasva ellenőrizve (x2425 → 2025/2026 leáll; x2526 és x2627 a saját szezonjával átmegy). Teszt: `tests/season-date-guard.test.ts`. Mobil jegyzet nem kell (adatforma nem változik).

- **H14 / csapat szezon export – egységes meccshalmaz** (2026-10-04): az Elemzések „Csapat elemzés” exportja nullákat és két szezon keverékét mutatta. Gyökérok: 276 db 2024/25-ös meccs a 2025/2026 szezonban (hibás slug/szezon párosítású import 2026-02-07 és 2026-04-20), plusz a riport két külön forrásból (végeredmény vs. aktív játékosok view-ja) számolt. Új `lib/team-season-export.ts` (`buildTeamSeasonExport`): minden csapatszintű szám a meccs-sorokból, szezonon kívüli meccsek és hibás pontösszegű box score-ok kiszűrve és jelölve; `teamStatsToMd` átírva (saját + ellenfél mutatók, ORtg/DRtg/tempó, hazai/vendég és szakasz bontás, USG% + per-36 100 perces küszöbbel, elérhetőség, meccsenkénti tábla, FTM és FTA rate külön). `TeamGame` új opcionális mezői: `opponentTeamId`, `round`, `competitionPhase` (Kosarstat `competition_phase`). Érintett: `lib/team-season-export.ts`, `lib/export-to-md.ts`, `lib/dashboard-types.ts`, `hooks/useGameData.ts`, `components/TeamStatistics.tsx`, `components/SeasonComparison.tsx`, `app/page.tsx`, `tests/team-season-export.test.ts`. A takarító SQL (`migrations/fix-remove-2024-25-games-from-2025-26-season.sql`) **lefutott 2026-10-04-én** (276 meccs, 2738 stat sor törölve; ASE 39 meccs). Mobil jegyzetek: `mobile-sync/2026-10-04-team-game-phase-opponent-fields.md`, `mobile-sync/2026-10-04-season-2025-26-stray-games-cleanup.md`. Nyitott pontok: `BACKLOG.md` H14.

- **H13 / AI szöveggenerálás – adathű prompt** (2026-10-04): új `lib/game-text-report-prompt.ts` (prompt, adatkivonat, `findUngroundedNumbers`); a modell megkapja a `metrics` blokkot (`boxScore`, `pointSources`, kulcsmutatók referenciával), a `baseline`-t és a döntő tényezők `tone` irányát; javítva a régi prompt irányhibája (a `pregame.vulnerabilities` az ellenfél gyengeségei, nem a sajátunk); 16 pontos adathűségi szabálysor; a route `unverifiedNumbers`-t ad vissza, a felület figyelmeztet. `maxDuration` 60 → 120 (a generálás mérten 65–73 mp), hőmérséklet 0,2–0,3. Érintett: `lib/game-text-report-prompt.ts`, `app/api/generate-game-text-report/route.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet nem kell (a mobil nem hívja a route-ot). Nyitott: a többi generáló route promptja (`BACKLOG.md` H13).

- **H13 / pontforrások a Kosarstat eseménylistából** (2026-10-04, felhasználói döntés: 1. lépés, 6 mp-es küszöb): új `lib/kosarstat-pbp-parse.ts` a tárolt `game_events` eseménytáblából birtoklás-követéssel számolja a második esélyből és a labdaeladásból szerzett pontot, valamint a gyors befejezést (labdaszerzés / védőlepattanó után ≤ 6 mp; nem jegyzőkönyvi fast break). A riportba (`metrics.pointSources`) csak akkor kerül, ha az események pontösszege egyezik a végeredménnyel. Megjelenik a post-game Kosarstat blokkban és az exportban. Séma- és scraping-változás nincs. 246 / 246 értékelhető meccsen pontos pontösszeg. Érintett: `lib/kosarstat-pbp-parse.ts`, `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-10-04-postgame-point-sources.md`. Nyitott: importkori előszámítás a liga-referenciához (`BACKLOG.md` H13).

- **Hotfix H13 – post-game export adat-anomáliák** (2026-10-04, ASE–Körmend): a kétértelmű „Kevesebb büntetőpont az ellenfélnél” címke helyett „Büntető-előny / -hátrány az ellenféllel szemben”; az export döntő tényezői `(+)` / `(−)` előjelet kapnak; az „Ellenfél profil” az ellenfél mért mutatóit adja, a saját, referencia alatti támadómutatókat pedig nem tulajdonítja az ellenfélnek (külön „Értelmezés” sor); új `metrics.boxScore` (FG, FT, lepattanó) és „Box score alapmutatók” tábla. A TO-ból / második esélyből / fast breakből szerzett pont nincs az importált adatok között – az export ezt jelzi. Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`. Mobil jegyzet: `mobile-sync/2026-10-04-postgame-ft-label-opponent-profile.md`. Részletek: `BACKLOG.md` H13.

- **H12 lezárás – Kosarstat reimport + tükörsor-linkelés** (2026-09-28, jóváhagyva): a 3 CMP-metaadatú 09-26-i meccs force reimportja lefutott (27 oldal, 0 hiba); `scrape-utils.ts` `withMirrorGames()` az importerben és a backfillben – szponzornév-driftnél a meccs másik `games` sora is linket kap. 2026/27: 14/14 sor linkelt. Az ASE–Pécs nyers metaadata is javítva (force reimport). Mobil összesítő: `mobile-sync/2026-09-28-mobil-teendok-osszesito.md`. Mobil jegyzet: `mobile-sync/2026-09-28-kosarstat-reimport-mirror-links.md`.

- **Hotfix H12 / E – post-game szövegek és üres blokkok** (2026-09-28): lineup-rangsor ≥ 5 perces mintából; „győzött / vereséget szenvedett … ellen”; védekezési mondat liga-medián referenciával (`report.context.defense`); adatvezérelt tartalék-fókusz és ellentmondásmentes ellenfélprofil; üres clutch / 1 meccses trend / üres chart rejtve; állapotfüggő „Kosarstat only” leírás. Érintett: `lib/postgame-report.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-texts-empty-blocks.md`. A H12 18 pontja kész.

- **Hotfix H12 / D – post-game adatvalidáció** (2026-09-28): új `lib/player-name-match.ts` vezetéknév-alapú box score ↔ Kosarstat illesztéssel és kódbeli aliasokkal (a régi illesztő két „Dániel”-t összepárosított); nem párosítható nevek a riport megjegyzéseiben; dobástérkép vs. box score FGA ellenőrzés a `@core`-ban; a post-game pozíció a meccsbeli Kosarstat lineup-slot. Érintett: `lib/player-name-match.ts`, `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-data-validation.md`. Új nyitott: 3 Kosarstat meccs force reimportja (CMP-metaadat, `BACKLOG.md` H12).

- **Hotfix H12 / C2 – standard USG%** (2026-09-28): a post-game `usageShare` perc-normalizált USG% (csapatrészesedés helyett), küszöbök ≤ 15% / ≥ 25%, újraskálázott Impact usage-komponens; a webes játékostrend is ezt használja. Érintett: `lib/player-postgame.ts`, `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-usg-rate.md`.

- **Hotfix H12 / C1 – post-game metrika-definíciók** (2026-09-28): közös birtoklásszám `(saját + ellenfél) / 2` a tempóhoz és mindkét ratinghez (meccs, szezon, liga-benchmark; `TeamSeasonStat.oppPossessions`); FT-mutató FTM / FGA a riportban és a benchmarkban; egyetlen TO-definíció (Oliver), a Kosarstat TO% csak a nyers blokkban. Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-metric-definitions.md`.

- **Hotfix H12 / B – post-game döntő tényezők** (2026-09-28): a faktorok elsődleges forrása a meccs-párharc (saját vs. ellenfél négy faktor), a referencia-delta másodlagos; a védekezés az ellenfél értékét a liga mediánhoz méri (a hibás „Tripla-volumen kockázat kontroll alatt” ág megszűnt); explicit `tone` / `source` a `decisiveFactorMeta`-ban, a web ezt használja. Érintett: `lib/postgame-report.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-decisive-factors.md`. Részletek: `BACKLOG.md` H12.

- **Hotfix H12 / A – post-game referencialogika** (2026-09-28): a felhasználói 18 pontos hibalista első egysége (1, 7, 11). A szezon- és liga-OREB% mostantól az ellenfél V-lepével számol, mint a meccsérték (`TeamSeasonStat.oppDreb`, `SeasonComparison` `postgameOppDrebByTeam`); a célérték sávos, lépéskorláttal (`GOAL_MAX_STEP_PP`); kis minta + liga benchmark nélkül `baseline.comparable = false`, a riport nem hivatkozik referenciára. Az 1. pont fő része már a H10-ben javult (valós adaton ellenőrizve). Érintett: `lib/postgame-report.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx`. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-reference-logic.md`. A B egység külön bejegyzésben.

- **Hotfix H11 – hiányzó `opponent_team_id` a 2026/27-es `games` sorokon** (2026-09-27): a C/2-es importkód (`fa0a719`) nem volt pusholva, a GitHub Actions scrape a régi kóddal írta a 14 új sort. Push megtörtént (`03e7ddd..64c732d`). A `migrations/add-games-opponent-team-id.sql` újrafuttatva (0 NULL / 1100). Mellékkár: a régi kódú futás az ASE–Pécs meccs 125 dobáseseményét elvesztette (H9 regresszió), `hunbasket:shotchart:assign`-nal helyreállítva (902 esemény). Mobil jegyzet: `mobile-sync/2026-09-27-games-opponent-team-id-2026-2027-backfill.md`. Részletek: `BACKLOG.md` H11.

- **Hotfix H10 – post-game riport-generátor** (2026-09-27): kis szezonmintánál (< 3 meccs) liga medián referencia „kis minta” jelzéssel (`report.baseline`); célértékek a jobbik referenciából, önmagukra mutató cél nélkül; a soha nem illeszkedő fókusz-szabályok (`includes` pontos egyezés) javítva; „Visszaesés” → „Gyenge meccs”; ORtg/DRtg/Net + „Fő ok” sor; ellenfél dobás szekció és számokkal alátámasztott védekezési tényezők; impact-score oszlop, 10%-os társvezető-sáv. Érintett: `lib/postgame-report.ts`, `lib/player-postgame.ts`, `lib/export-to-md.ts`, `components/SeasonComparison.tsx` (csak címkék). Utólag (2026-09-27): a pregame/postgame MD fejléc a szezon nevét mutatja UUID helyett. Az ASE ismét alapcsapat (`is_primary`, `migrations/fix-set-ase-primary-team.sql` lefuttatva). A Hunbasket ASCII-nagybetűsített vezetéknevei javítva: `scrape-utils.ts` `cleanPlayerName` / `fixAsciiUppercasedName`, 124 `players` sor (`migrations/fix-hunbasket-uppercased-player-names.sql` lefuttatva). Mobil jegyzet: `mobile-sync/2026-09-27-postgame-baseline-ratings.md`. Részletek: `BACKLOG.md` H10.

- **Hotfix H9 – hiányzó dobástérkép az ASE–Pécs post-game elemzésében** (2026-09-26): a Hunbasket a `hun_134749` meccsre minden dobást 2–3-szor adott vissza (309 elem / 125 egyedi), a `hunbasket_shot_events` UNIQUE kulcsa miatt a teljes insert elbukott. Új `scrape-utils.ts` `dedupeShotEvents()`, bekötve a `scrape-hunbasket.ts` és a `process-hunbasket-shotchart-events.ts` fájlba; a 2026/27-es események újraépítve (902 esemény, 0 hiba). Nyitott döntés: a dobástérkép-hiba ne csak warning legyen a GitHub futásban. Mobil jegyzet: `mobile-sync/2026-09-26-shotchart-dedup-fix.md`. Részletek: `BACKLOG.md` H9.

- **Hotfix H7 – keret frissítés `teams_short_name_key` ütközés** (2026-09-26): a 2026/2027-es szponzornév-drift miatt a roster scraper új csapatot próbált felvenni (`OSE Lions` → `short_name` ütközés `MVM-OSE Lions`-szal). `scrape-utils.ts` `TEAM_NAME_ALIASES` +3 bejegyzés (OSE Lions, Délút-SZTE-Szedeák, Falco KC Szombathely → meglévő `teams` sorok); a tabella mind a 14 csapata feloldódik, DB-írás nem történt. Nyitott: `teams.name` átírása az új nevekre (döntés), roster scraper átállítása a H3-as névdrift-szabályra. Részletek: `BACKLOG.md` H7.
  - **C/1 (2026-09-26)**: `migrations/add-games-opponent-team-id.sql` – `games.opponent_team_id` (FK) + backfill; az átnevezés a régi meccsek ellenfél-párosítását ne törhesse el. **Kézzel futtatandó** az SQL Editorban; utána C/2 (írók) és C/3 (olvasók). Mobil jegyzet: `mobile-sync/2026-09-26-games-opponent-team-id.md`.
  - **C/1 lefuttatva + C/2 (2026-09-26)**: backfill ellenőrizve (1086/1086); az importok (`scrape-hunbasket.ts`, `GameQuickImport`, `JsonImport`) írják az `opponent_team_id`-t. Következő: C/3 (olvasók).
  - **C/3 (2026-09-26)**: `useGameData`, `TeamComparison`, `JsonImport` az `opponent_team_id`-n párosít (név fallback); ellenfél-meccs párosítás 24/25 314→366, 25/26 634→720. A C/2 ellenőrző importja a 25/26 1. fordulóban duplikált Szolnok meccssort írt a duplikált `Szolnoki Olajbányász` csapatsor alá.
  - **Szolnok összevonás (2026-09-26)**: `migrations/fix-merge-duplicate-szolnok-team.sql` lefuttatva – a duplikált teams sor (2026-04-19, playoff import) az `NHSZ-Szolnoki Olajbányász`-ba olvasztva, az incidens visszaállítva; alias `szolnoki olajbanyasz → nhsz-szolnoki olajbanyasz`. Ellenfél-párosítás 24/25 366/366, 25/26 720/720. Nyitott H7-tétel: `teams.name` átnevezése az új szponzornevekre.
  - **Alias névcsoportok + keret import védelme (2026-09-26)**: a matcher az aliasokat egyenértékű névcsoportként kezeli (átnevezés előtt/után is ugyanaz a sor); a `scrape-hunbasket-rosters.ts` fuzzy matchinggel, írás előtti névfeloldással és auto-létrehozás nélkül fut (`HUNBASKET_ALLOW_NEW_TEAMS=1` kell új csapathoz).

- **Javítási sprint Fázis 2–5** (2026-07-18):
  - **Adat-dedup**: 3 új migráció (games unique, players unique, szezon-view fix); mindhárom games-író közös kulcsra upsertel; JsonImport `.single()` hibája javítva; kosarstat scraper írja a `games.kosarstat_game_id`-t (+ backfill script); ensureTeam névdrift-védelem (`HUNBASKET_ALLOW_NEW_TEAMS=1` kapcsoló)
  - **Kód-dedup**: `lib/supabase-admin.ts` (9 route admin-bootstrapje), `lib/player-stat-mapping.ts` (a 2 hook 85 soros duplikált mappingje – a useFilterData hibás TS/eFG súlyozása is javítva: összegzett dobásokból számol), `lib/stat-formulas.ts` (TS%/eFG%/VAL 6 másolat helyett + egységes formatPercent 1 tizedessel), `scrape-utils.ts` (4× duplikált normalizeName/findTeamInCache/kliens-bootstrap), `lib/run-script.ts` (spawn wrapper 3 route-ból)
  - **Auth**: `lib/api-auth.ts` requireAuth guard mind a 14 API route-on; `lib/api-fetch.ts` authFetch a 23 kliens-hívási helyen; kijelentkezve minden import/cleanup/generate endpoint 401-et ad
  - **Automatizálás**: `.github/workflows/scrape.yml` – hétvége esti cron + workflow_dispatch, a CLI szkripteket futtatja (fixtures → standings → import → kosarstat:pbp)
  - **npm scriptek**: deprecated `hunbasket:pbp` stub archive-ba; új `hunbasket:standings` és `kosarstat:backfill-links`
  - **Dokumentáció**: CLAUDE.md (valós táblanevek, lib lista, scraping/auth/automatizálás), context/architecture.md (dedup kulcsok, koordináta-konvenció, auth, új invariánsok), BACKLOG.md
  - Verifikáció minden unit után: `npm run build` + `tsc --noEmit` + `lint` zöld (7 korábbról meglévő lint warning, 0 error)

- **Javítási sprint Fázis 1 – statisztikát torzító hibák** (2026-07-18):
  - `lib/fetch-all-rows.ts`: lapozó helper a PostgREST 1000 soros limit ellen
  - `hooks/useFilterData.ts`: minden nagy lekérdezés lapozva + determinisztikus rendezés (a PlayerComparison liga-átlagai eddig 1000 sorra csonkolt adatból számolódtak)
  - `components/SeasonComparison.tsx`: 6 shot-event lekérdezés lapozva; fordított corner-3 zóna-besorolás javítva; koordináta-konvenció dokumentálva (kosár x≈6, 0–100 skála)
  - `components/PostgameShotScatterChart.tsx`: pályán kívüli dobások clampelve az eldobás helyett
  - `components/PlayersList.tsx`: forma-sparkline a legutóbbi 5 meccs (volt: legrégebbi 5), időrendi sorrendben
  - `lib/situational-analysis.ts`: eFG hazai/vendég split szűrés-konzisztencia; `lib/team-analysis.ts`: netRtg guard birtoklás-alapú
  - Verifikáció: `npm run build` + `tsc --noEmit` + `lint` zöld (7 korábbról meglévő lint warning, 0 error)

- **MD export szekció felülre mozgatva** (2026-05-24):
  - `components/GameDetails.tsx`: AI riportok + Manuális elemzés beillesztése → fejléc alá, statisztikák elé
  - `components/PlayerDetails.tsx`: Manuális szezonértékelés beillesztése → játékos kártya alá, statisztikák elé
  - `components/TeamStatistics.tsx`: Manuális csapatelemzés beillesztése → cím alá, KPI kártyák elé

- **MD export + manuális elemzés mentése** (2026-05-22):
  - `lib/export-to-md.ts`: `gameStatsToMd`, `playerSeasonToMd`, `teamStatsToMd` – MD generálás statokból
  - `migrations/add-manual-report-type.sql`: 'manual' report_type hozzáadva – **kézzel kell futtatni Supabase SQL Editorban**
  - `app/api/save-manual-report/route.ts`: manuális riport mentése 3 táblába (game_text_reports, team_text_reports, player_text_reports)
  - `lib/supabase.ts`: 'manual' hozzáadva a game_text_reports és team_text_reports report_type union típushoz
  - `components/GameDetails.tsx`: "Export MD" gomb (letölt + vágólapra másol) + paste-and-save textarea
  - `components/PlayerDetails.tsx`: "Export MD" gomb + paste-and-save textarea szezonértékeléshez
  - `components/TeamStatistics.tsx`: 'use client' hozzáadva, új props (seasonId, teamId, seasonName), "Export MD" gomb + paste-and-save textarea
  - `app/page.tsx`: seasonId, teamId, seasonName props átadva TeamStatistics-nak

### Korábbi

- **Per-játékos AI értékelések a GameDetails-ban + DB perzisztencia** (2026-05-22):
  - Migráció: `migrations/add-player-game-text-reports.sql` – kézzel futtatandó Supabase SQL Editorban
  - `lib/supabase.ts`: `player_game_text_reports` tábla típus hozzáadva
  - `app/api/generate-player-postgame-text/route.ts`: upsert `player_game_text_reports`-ba (service role)
  - `components/GameDetails.tsx`: mountkor betölti a meglévő értékeléseket; "Újragenerálás" felirat ha már van adat
  - Breakdown JSON is tárolódik – megnyitáskor azonnal megjelennek a badge-ek és szövegek

- **player_game_stats szezonos szétválasztás** (2026-05-21):
  - Létrehozva: `player_game_stats_2023_2024`, `player_game_stats_2024_2025`, `player_game_stats_2025_2026` táblák
  - Migráció SQL: `migrations/split-player-game-stats-by-season.sql` (Supabase SQL Editorban futtatandó)
  - Visszafelé kompatibilis UNION view `player_game_stats` névvel + INSTEAD OF trigger routing
  - Új helper: `lib/season-tables.ts` (táblanév mapping, `getSeasonStatsTable`, `ALL_SEASON_STATS_TABLES`)
  - `app/page.tsx`: szűretlen cross-season lekérdezés → szezonspecifikus táblákra bontva (1000 soros limit elkerülése)
  - `player_season_stats_by_season` view újraírva, közvetlenül a szezon-specifikus táblákból aggregál

## Next Up

- **S2 – Mobil vizuális validáció** (felhasználói lépés): a `mobile-design-prompts.md` P0 promptja, majd P2 és P8 lefuttatása a választott design eszközben. Ha a design nyelv nem áll össze, a `mobile-ui-context.md` módosul, és csak utána megy a maradék 11 prompt.
- **S3 – Expo váz**: `mobile/` létrehozása. **Első feladat egy `@core/stat-formulas` import füstteszt** a szimulátorban – ha a Metro alias nem működik, a fallback az npm workspace-re promotálás. Ezt az első órában kell tudni, nem a tizedik képernyőnél.
- **Új npm csomagok jóváhagyása S3 előtt**, pontos verziókkal (expo, expo-router, nativewind, victory-native, react-native-skia, async-storage, url-polyfill, safe-area-context, reanimated, gesture-handler, lucide-react-native).

## Open Questions

- Szükséges-e a `game_text_reports` tábla UI-ban is megjeleníteni (pregame/postgame riport megtekintő)?
- Tervezett-e role-alapú hozzáférés-vezérlés (admin vs. olvasó felhasználók)?
- A `fouls_drawn` mező miért 0 mindig? (az `app/page.tsx` kommentje: "Nincs a view-ban") – szükséges-e hozzáadni a view-hoz?
- Az `offensiveRating` és `defensiveRating` a `PlayerStats` típusban kiszámolt értékek (scoring efficiency / defensive index), nem az NBA-féle metrikák – dokumentálni kellene a definíciót
- Szükséges-e az alkalmazásban megjeleníteni a Eurobasket.com játékos fotókat? (nextConfig-ban engedélyezve, de komponensben nincs használva)

## Architecture Decisions

- **Supabase view használata aggregált statisztikákhoz** (`player_season_stats_by_season`): elkerüli a komplex aggregáció kliens oldali elvégzését; migrációs fájlban frissítendő, ha új statisztikai mező kerül a rendszerbe
- **`app/page.tsx` monolitikus megközelítés**: az összes fő state és adatlekérés egy helyen van, mert az alkalmazás egyoldalas dashboard; ha tovább bővül, érdemes lehet Context-be vagy Zustand-ba kiszervezni
- **Két chart könyvtár egymás mellett** (Chart.js és Recharts): Chart.js a shot chart vizualizációhoz (canvas-alapú, flexibilisebb), Recharts az összehasonlítókhoz és trendekhez (deklaratív React komponensek)
- **Scraping CLI és API route kettősség**: az npm szkriptek CLI-ből futnak produkciós adatfrissítéshez, az API route-ok az in-app import gombokhoz; ugyanaz a logika, különböző belépési pontok
- **`dynamic = 'force-dynamic'` minden import API route-on**: a Vercel edge caching megakadályozná az adatfrissítést; minden ilyen route mindig friss adatot kér
- **Magyar terminológia a UI-ban**: az alkalmazás célközönsége magyar edzői stáb; minden label, üzenet és komment magyarul
- **Mobil: külön Expo alkalmazás, nem reszponzív web** (2026-08-30): a webes mobilkezelés egyetlen media query, ami csak a navigációt oldja meg – a DataTable (`white-space: nowrap`), a StatCard (fix `text-[2.5rem]` + `min-h-35`) és az 5 prefixeletlen `grid-cols-3/4` érdemi újratervezést igényelne. Ha úgyis újratervezzük, natív platformon tesszük.
- **Mobil: izolált `mobile/` mappa, npm workspace nélkül** (2026-08-30): a workspace root átalakítása hoisting-ütközést hozna a web React 19 és az Expo pinnelt React-je között, és 30+ fájl mozgatását igényelné a működő webes appban. Az izolált forma nulla webes változtatást igényel és azonnal visszavonható; a megosztás Metro `extraNodeModules` `@core` aliasszal megy a gyökér `lib/`-re. Promotálható valódi workspace-re, ha a megosztás a UI-ra is kiterjed.
- **Mobil: a `lib/` elemző mag megosztott, a `components/` nem** (2026-08-30): import-audit igazolta, hogy 15 modul (~9 500 sor) nulla külső importot tartalmaz – se React, se Next, se DOM, se Supabase. A 31 583 sornyi `components/` viszont teljes RN újraírás.

- **Post-game metrika-definíciók** (2026-09-28, felhasználói döntés, H12): a post-game riportban a TO rate az Oliver-féle `LV / (FGA + 0,44·FTA + LV)`, az FT-mutató FTM / FGA (a benchmark is), a birtoklás a két csapat becslésének átlaga, a USG% a standard perc-normalizált képlet (alacsony ≤ 15%, magas ≥ 25%). A Kosarstat saját definíciói (TO% = LV / birtoklás) csak a Kosarstat nyers blokkban jelennek meg, jelölten. Box score ↔ Kosarstat névillesztés kódbeli aliasszal, sémaváltozás nélkül.

- **Liga-szintű csapat-box kliens-hookkal** (2026-11-12, felhasználói döntés, H23): az ellenfél-összesítőhöz (OREB%, közös tempó, DRtg) a `hooks/useLeagueTeamBoxTotals.ts` szezononként egyszer betölti a liga `games` sorait és a szezon stat-tábla box oszlopait; a párosítás `lib/team-analysis.ts` `buildOpponentBoxTotals` (dátum + `opponent_team_id`). DB view helyett, sémaváltozás nélkül.

## Session Notes

- A kontextus fájlok 2026-05-11-én készültek el a meglévő CLAUDE.md és projekt vizsgálata alapján
- A projekt repository: <https://github.com/katsa00781/asestats> (privát)
- Folytatáshoz: olvasd el az összes kontextus fájlt sorban, majd kérdezd meg a felhasználót, mi a következő fejlesztési egység

# BACKLOG.md – ASEStats Projekt

_Utoljára frissítve: 2026-12-06 (H34 utáni döntés: a játékos haladó blokkjainak memoja a `seasonKosarstatLineupTeam` változására is újraszámol (`usePlayerSeasonModel`, hiányzó függőség pótolva); előtte H35 kész – a webes clutch-parser (`lib/kosarstat-clutch-context.ts`) kiszűri a `CSAPAT` / „Összesen” / „Total” összegsort, a @core parserrel azonosan; a clutch pontok, labdaeladás, minta és a játékos clutch USG% már nem duplázódik / feleződik (DEAC – ASE: 13 – 8, `05:00`, Benke USG 30%); mobil nem érintett; böngészős ellenőrzés nyitva; előtte H34 lezárva – a `usePregameModel.ts` nem bomlik tovább (felhasználói döntés); előtte H34/F5e kész, az F5 fázis lezárva – a Post-game fül a `components/season-comparison/PostgameSection.tsx`-be, a riport-nézet a `PostgameReportView.tsx`-be és 4 alpanelbe (`PostgameKosarstatFlowPanel`, `PostgameLineupExplorer`, `PostgameShotMapPanel`, `PostgamePlayerReportPanel`); bájtra azonosan; a 25 fő kimenet és a post-game narratíva-minta azonos a `d1f5080`-nal; a `SeasonComparison.tsx` 2 775 → 916 sor (a refaktor előtt ~16 100); egyetlen ~1 000 sor fölötti fájl maradt: a `usePregameModel.ts` (1 739) – bontása felhasználói döntés; előtte H34/F5d2 kész – a `PregameReportView` (1 691 → 80 sor) 6 alpanelre bontva (`PregameOverviewPanel`, `PregameMatchupPanel`, `PregameFocusPanel`, `PregameEfficiencySandbox`, `PregameScenarioPanels`, `PregameRiskPlayersPanel`), a helyi kivonatok a `components/season-comparison/pregame-report-view-data.ts` `buildPregameReportViewData()` tiszta függvényébe; bájtra azonosan; a 25 fő kimenet és a narratíva-minta azonos a `d1f5080`-nal; előtte H34/F5d1 kész – a Pre-game fül héja a `components/season-comparison/PregameSection.tsx`-be, a riport-nézet (a JSX-beli azonnal meghívott függvény) a `PregameReportView.tsx` komponensbe; bájtra azonosan; a 25 fő kimenet és a narratíva-minta azonos a `d1f5080`-nal; a komponens 4 744 → 2 775 sor; a `PregameReportView` 1 691 sora az F5d2-ben bomlik alpanelekre; előtte H34/F5c kész – a Játékos fül JSX-e a `components/season-comparison/PlayerSection.tsx`-be (+ `PlayerAdvancedInsightsPanel`) és az érkező játékos kártyája az `IncomingPlayerCard.tsx`-be; bájtra azonosan; a 25 fő kimenet és a 2025/26-os narratíva-minta azonos a `d1f5080`-nal; a komponens 6 167 → 4 744 sor; előtte H34/F5b kész – a Csapat fül JSX-e a `components/season-comparison/TeamSection.tsx`-be és 3 alpanelbe (`TeamFormPanels`, `TeamShotZonesPanel`, `TeamInsightProfiles`), a `POSITION_LABELS` / `getPositionLabel` / `formatShotPct` a `ui-helpers.tsx`-be; bájtra azonosan; a 25 fő kimenet és a Csapat tab 3 narratíva-stílusa azonos a `d1f5080`-nal; a komponens 7 060 → 6 167 sor; előtte H34/F5a kész – az Előrejelzés fül JSX-e (449 sor) a `components/season-comparison/ProjectionSection.tsx` komponensbe, a `useProjectionModel` objektumát kapja propként; a JSX 2 szóközös behúzás-eltolással bájtra azonos; a 25 fő kimenet és egy what-if interakció (hazai / variancia delta, csapat-korrekció, Reset) azonos a `d1f5080`-nal; a komponens 7 538 → 7 060 sor; előtte H34/F4f kész – a Csapat nézet modellje (csapat-export, dobászónák, liga-relatív zónák, hőtérkép, taktikai gyengeségek, csapatelemzés, csapatforma, szerepkörök, kiegészített elemzés) a `hooks/season-comparison/useTeamAnalysisModel.ts` hookba, a Post-game játékos-trendkártya a `usePostgameModel`-be, a `buildTeamGameMetrics` és a formaablak-konstansok az új `lib/team-form-metrics.ts`-be unit teszttel, bájtra azonosan; a 25 fő kimenet azonos a `d1f5080`-nal; a komponens 8 167 → 7 538 sor; következik az F5; előtte H34/F4e kész, az F4 fázis lezárva – a szöveges riportok generálása és mentése (13 állapot, a 4 kézi riport szövege és mentése, a riport-időbélyeg / ELAVULT segédek, a generálhatósági jelzők, 2 reset-effekt, 8 generáló handler) a `hooks/season-comparison/useTextReports.ts` hookba, bájtra azonosan; a 25 fő kimenet és a 2025/26-os, mentett AI-szövegekkel bíró minta azonos a `d1f5080`-nal; a komponens 8 670 → 8 167 sor; előtte H34/F4d kész – a Játékos nézet modellje (lista-szűrés, a kiválasztott játékos meccssorai / áttekintése / elemzése / dobásprofilja, az érkező játékos 10 state-je, handlerei és elemzése, hasonló játékosok, haladó betekintések, AI-kontextus) a `hooks/season-comparison/usePlayerSeasonModel.ts` hookba, bájtra azonosan; a `round` a `lib/season-comparison-helpers.ts`-be (teszttel), a `SKILL_LABELS_HU` a `components/season-comparison/ui-helpers.tsx`-be, a `buildSimilarityReason` a hookba; az exportok, a tabok, az interakciós és egy új érkező-játékos állapot azonos a `d1f5080`-nal; a komponens 9 180 → 8 670 sor; előtte H34/F4c kész – a Post-game modell (a fül 18 state-je, a lineup-reset effekt, a meccs dobáspontjai és szűrő-effektje, a teljes post-game blokk 1 effekttel) a `hooks/season-comparison/usePostgameModel.ts` hookba, a játékos-trendsorok (`buildPlayerTrendRows`, `PLAYER_TREND_MIN_GAMES`) az új `lib/player-trend-rows.ts`-be unit teszttel, bájtra azonosan; a 7 Export MD, a tabok, az Előrejelzés és a pre-/post-game interakciós állapotok azonosak a `d1f5080`-nal; a komponens 9 764 → 9 180 sor; előtte H34/F4b kész – a Pre-game modell (a fül 11 state-je, a 2 reset-effekt, a 2 hiányzó-kapcsoló, keret-opciók, hiányzó-nevek, legutóbbi H2H és történeti snapshot, valamint a teljes pregame blokk 2 effekttel) a `hooks/season-comparison/usePregameModel.ts` hookba, bájtra azonosan; a 7 Export MD, a 4 tab, az Előrejelzés tab és egy új pre-game interakciós export azonos a `d1f5080`-nal; a komponens 11 286 → 9 764 sor; előtte H34/F4a kész – a bajnoki előrejelzés modellje (forgatókönyv, what-if és kézi győztes-felülírás state, a 2 reset-effekt, 21 memo, 7 handler) a `hooks/season-comparison/useProjectionModel.ts` hookba, bájtra azonosan; a 7 Export MD, a 4 tab és az Előrejelzés tab mindhárom forgatókönyve azonos a `d1f5080`-nal; a komponens 11 902 → 11 286 sor; előtte H34/F3e kész, az F3 fázis lezárva – a szöveges riport-betöltők (AI-narratívák és kézi riportok játékosra, csapatra, meccsre; 6 effekt, 16 state) a `hooks/season-comparison/useTextReportLoaders.ts` 3 hookjába, bájtra azonosan; a hookok a settereket is visszaadják (felhasználói döntés), mert a generáló / mentő handlerek is írják őket; a 7 Export MD, a 4 tab, az Előrejelzés tab, valamint egy 2025/26-os, mentett AI-szövegekkel rendelkező minta azonos a `d1f5080`-nal; a komponens 12 224 → 11 902 sor; előtte H34/F3d kész – a bajnoki előrejelzés bemeneteinek betöltője (tabella + legacy tartalék, hátralévő és lejátszott menetrend, 2 perces frissítés) és 4 state-je a `hooks/season-comparison/useProjectionInputs.ts` hookba, bájtra azonosan; a 7 Export MD, a 4 érintett tab és az Előrejelzés tab mindhárom forgatókönyve azonos a `d1f5080`-nal; a komponens 12 329 → 12 224 sor; előtte H34/F3c kész – a szezonos dobássorok (csapat / ellenfél / engedett / liga / játékos) és a post-game dobáskontextus 6 betöltő effektje és 6 state-je a `hooks/season-comparison/useSeasonShots.ts` 4 hookjába, bájtra azonosan; a 7 Export MD és a 4 érintett tab szövege azonos a `d1f5080`-nal; a komponens 12 618 → 12 329 sor; előtte H34/F3b kész – a szezonos Kosarstat clutch- és lineup-betöltő (2 effekt, 5 state) a `hooks/season-comparison/useSeasonKosarstatContext.ts` hookba, bájtra azonosan; a 7 Export MD és a 4 érintett tab szövege azonos a `d1f5080`-nal; a komponens 13 058 → 12 618 sor; előtte H34/F3a kész – a post-game Kosarstat betöltő effekt és 10 state a `hooks/season-comparison/useKosarstatPostgame.ts` hookba, bájtra azonosan; a 7 Export MD és a Post-game tab azonos a `d1f5080`-nal; a komponens 13 895 → 13 058 sor; előtte H34/F2e kész, az F2 fázis lezárva – a játékos haladó blokkjai a `lib/player-advanced-insights.ts`-be, unit tesztekkel; az exportok és a Játékos tab azonosak a `d1f5080`-nal; a komponens 16 134 → 13 895 sor; előtte H34/F2d kész – a Csapat nézet elemzés-kiegészítése a `lib/team-analysis-enrichment.ts`-be, unit tesztekkel; az exportok és a Csapat tab azonosak a `d1f5080`-nal; előtte H34/F2c kész – a post-game riport összeállítása a `lib/postgame-report-builder.ts`-be, unit tesztekkel; az exportok és a Post-game tab azonosak a `d1f5080`-nal; előtte H34/F2b kész – a pre-game optimális kezdőötös a `lib/pregame-optimal-lineup.ts`-be, unit tesztekkel; az exportok és a Pre-game tab azonosak a `d1f5080`-nal; előtte H34/F2a kész – a bajnoki előrejelzés csapat-erőssége és a rájátszás-szimuláció a `lib/playoff-projection.ts`-be, unit tesztekkel; a 7 Export MD és az Előrejelzés tab szövege bájtra azonos a `d1f5080`-nal; előtte H34/F0 kész – Export MD alapvonal a `d1f5080`-ból, a 7 export bájtra azonos az F1 utáni verzióval, összevető szkript: `scripts/h34-export-snapshot.mjs`; előtte 2026-11-17: H34/F1d kész – dobásprofil és nyers szezon-stat konverzió a `lib/`-be, unit tesztekkel; az F1 fázis lezárva; előtte H34/F1c kész – pregame hatékonyság, bajnoki / rájátszás-projekció és pregame keverés matek a `lib/`-be, unit tesztekkel; a H35 javítása a H34 lezárása után következik (felhasználói döntés); előtte H34/F1b kész – Kosarstat clutch / lineup parser és közös segédek a `lib/`-be, unit tesztekkel; új lelet: H35 – a clutch-parser a `CSAPAT` sort játékosként számolja; előtte H34/F1a – nézet-típusok és UI-segédek a `components/season-comparison/` alá; előtte 2026-11-16: H34 terve felvéve, jóváhagyott döntésekkel; előtte H33 – post-game negyedenkénti bontás: csapat- és játékos-box score periódusonként a Kosarstat eseménylistából, periódusválasztó, MD export; előtte H32 – játékoselemzés: arányok összegből (közös `aggregatePlayerGames`), verdikt csak elég mintánál, lineup- és dobástérkép-lefedettség, AST/TO-limitáció, MD export VAL / meccstábla / indexek, posztfüggő szerepcímke, cirill betűk, percentilis + nyers érték; előtte H31 – post-game riport: a „Fő ok” a volumen / hatékonyság bontásból, a Net-eltérés oka külön sorban, „ellensúlyozta”, ratingek liga mediánja, a fókusz sorrendje a becsült pontköltség szerint belső védekezési céllal, eFG egy sorban, a Reflexió a Pre-game fültől függetlenül; előtte H30 – Játékosok nézet: alacsony kontrasztú kártyaszövegek (`text-muted` → `text-secondary`, stat-értékeken `text-ai` → `text-primary`); előtte H29 – a kapott pont minden elemzésben a `games.opp_score`-ból: csapatelemzés DRtg / Net, post-game DRtg referencia, pregame meccs-kivonás és projekció; előtte H28 – post-game riport adatminőség: második esély küszöb, Oliver-súlyozott védekezési verdikt, pp-mértékegység és egységes kerekítés, a leggyengébb páros mellett a kulcsjátékosok; lelet: a liga DRtg medián a kapott pont hibás összegzése miatt hiányzik; előtte H27 – az ütemezett import Playwright-telepítése elszállt az ubuntu-latest → 26.04 váltás miatt, a runner `ubuntu-24.04`-re rögzítve; előtte 2026-11-08: H22 – a 138 db 2024/25-ös dobástérkép átkötve a helyes szezonra, ellenőrizve; H21 – a dobástérkép zónái valós méretarányú FIBA-geometriával: a festék / tripla besorolás javítva; előtte H20 – a hunbasket menetrend-oldal átalakulása miatt leállt `hunbasket:fixtures` javítva, éles újrafuttatás nyitva; előtte 2026-11-01: idei vs. tavalyi csapat összehasonlítás: csapatstat és keretváltozás kész, böngészős ellenőrzés nyitva; előtte 2026-10-18: H19 – post-game riport harmadik hibalista, A–I egység kész)_

---

## Munkafolyamat – Web → mobil szinkron jegyzetek

- [x] **CLAUDE.md „Mobil app szinkron” szakasz (2026-09-23)** – ha egy művelet funkcionálisan, adatbázis-szinten, `@core` modulon, auth/API-n vagy scrapingen keresztül a mobil appot (`asestatmobile`) is érinti, kötelező egy `mobile-sync/YYYY-MM-DD-<slug>.md` követő jegyzet (sablon a CLAUDE.md-ben, `NYITOTT` → `ÁTVEZETVE` állapottal), ugyanabban a commitban.
- [x] **Post-game elemzés specifikáció a mobilnak (2026-09-26)** – `mobile-sync/2026-09-26-postgame-analysis-spec.md`: a számított post-game nézet (`analyzePostGameReport`) bemenetei (box score → `TeamGameStat`/`PlayerGameStat`, ellenfél-meccs párosítás, liga-benchmark, Hunbasket shot-context, opcionális pregame X-faktor), szekciónkénti megjelenítés v1/v2 bontásban, formázási szabályok. Webes kódváltozás nincs, a `@core` már szinkronban.
- [ ] **Mobil átvezetés** – post-game elemzés nézet a mobilban (a jegyzet szerint)
- [x] **Post-game kosarstat-kiegészítés a `@core`-ban (2026-09-26)** – a `SeasonComparison.tsx` negyed-trend / kosarstat eFG·TO%·ORB% / clutch / TO-típus szabályai és a `mergeUnique` összefűzés átkerült a `lib/postgame-report.ts`-be (`buildKosarstatPostgameContext`, `mergeKosarstatPostgameContext`, `KosarstatQuarterStatRow`, `KosarstatTeamMetricRow`, `PostgameClutchInput`). Webes viselkedés változatlan; a lineup-elemzés webes maradt. Mobil jegyzet: `mobile-sync/2026-09-26-postgame-kosarstat-core.md`
- [ ] **Mobil átvezetés** – `npm run sync:core` + kosarstat-kontextus a mobil post-game hookban (`mobile-sync/2026-09-26-postgame-kosarstat-core.md`)
- [x] **Nyitott jegyzetek átadása a mobil repónak (2026-10-04)** – a 9 `NYITOTT` jegyzet (5 db 2026-10-04-i H14: pontforrások, büntető-címke / ellenfélprofil, `TeamGame` szakasz-mezők, szakasz-besorolás, 2025/2026 takarítás; 4 db korábbi: játékosnév-javítás, `is_primary`, dobástérkép dedup, Kosarstat link) egyetlen önálló munkalistában: `asestatmobile/docs/mobile-sync/2026-10-04-mobil-teendok-osszesito.md` (végrehajtási sorrend, lekérdezés-minták, ellenőrző számok, a mobil kód mostani állapotával összevetve). A webes jegyzetek nem változtak, külön fájlonkénti másolat nem készült.
- [ ] **Mobil átvezetés** – a fenti összesítő feldolgozása a mobil repóban; utána a 9 jegyzet `Állapot` sora `ÁTVEZETVE`, és a `CLAUDE.md` `@core` listájába felvenni a `kosarstat-pbp-parse` modult
- [x] **Szabályváltozás: a mobil-szinkron jegyzetek a mobil repóba kerülnek (2026-10-04, felhasználói döntés)** – `CLAUDE.md` „Mobil app szinkron” szakasz átírva: új jegyzet helye `asestatmobile/docs/mobile-sync/`, munkamenetenként egyetlen önállóan feldolgozható fájl (több változásnál összesítő, nem műveletenkénti fájl), a webes commit hash a commit után kerül a jegyzetbe, a mobil repóban nem commitolunk. A webes `mobile-sync/` lezárt archívum (`README.md` frissítve). A mai összesítő átkerült az új mappába.
- [x] **`CLAUDE.md` `@core` lista javítva (2026-10-04)** – hiányzott a mobilban már tükrözött `player-movements`; a mérvadó lista a mobil `scripts/sync-core.ts` `MODULES` tömbje.
- [x] **NUL bájt a `lib/postgame-report.ts`-ben (2026-10-04)** – az `interpretNextFocus` és az `interpretExecutiveSummary` regexében 2026-02-02 óta nyers `0x00` bájt állt (`/<NUL>/g`), ezért a `grep` / `diff` binárisnak látta a fájlt (és a mobil `core/` másolatát). Csere `\0` escape-re – a két regex kimenete bizonyítottan azonos, a fájl a két bájton kívül változatlan; `tsc` és `eslint` tiszta. Viselkedésváltozás nincs, a mobil a következő `npm run sync:core`-ral kapja meg (az összesítő 1. pontja említi).

---

## Aktív sprint – Mobil (iOS) Expo alkalmazás

**S1 – Tervdokumentáció ✓ (2026-08-30)**

Felhasználói döntések: **Expo / React Native** (nem PWA, nem Capacitor, nem natív Swift) · **fogyasztói nézetek** scope (az import/admin tabok desktop-only maradnak) · **vizuális AI design promptok** · **NativeWind v4** styling · **victory-native XL (Skia)** chartok · az Elemzés tabon **riportok + számított elemzések**.

- [x] **`context/mobile/mobile-overview.md`** – termékdefiníció, miért nem elég a reszponzív web (7 konkrét blokkoló felsorolva), a 8 fogyasztói nézet scope-ja, az „Elemzés" tab pontos határa, iOS információs architektúra: **8 web tab → 5 iOS tab** (Ma / Játékosok / Meccsek / Tabella / Elemzés), tudatos funkcionális eltérések a webtől.
- [x] **`context/mobile/mobile-architecture.md`** – izolált `mobile/` Expo projekt npm workspace **nélkül** (indoklással: hoisting-ütközés a web React 19 és az Expo pinnelt React-je között + 30+ fájl mozgatása); Metro `watchFolders` + `extraNodeModules` `@core` alias a gyökér `lib/`-re; RN Supabase kliens AsyncStorage adapterrel; lusta betöltési stratégia.
- [x] **`context/mobile/mobile-ui-context.md`** – teljes token-híd a `globals.css`-ből szó szerint; **új mobil tokenek** (44pt tap target, pt-alapú típusskála, 4pt spacing rács); glow **rétegzéssel**, nem shadow-val (RN korlát); hover → pressed leképezés; StatCard → **StatTile**, DataTable → **StackedRow + StatMatrix** (fagyasztott első oszlop).
- [x] **`context/mobile/mobile-design-prompts.md`** – **16 prompt** (P0 style tile + P1–P15 képernyők), közös `DS-BLOKK` kontextussal, valós magyar mintaadattal, lefedettség-ellenőrző táblázattal és elfogadási checklistával.
- [x] **P15 · Igazolások (2026-09-22)** – a webes Igazolások feature mobil design promptja. Felhasználói IA-döntés: a **Tabella tab második szegmense** (TABELLA · IGAZOLÁSOK), mert mindkét nézet liga-szintű és ez az egyetlen egy-mélységű tab; a tab bar címkéje marad „Tabella", a nagy cím az aktív szegmenst követi. A prompt mintaadata a `league_player_team_seasons` valós 2025/26 → 2026/27 keretkülönbségéből számolt (ASE: 4 érkező / 9 távozó · liga: 95 érkező / 140 távozó, 14 csapat). A `mobile-overview.md` scope- és IA-táblája ezzel együtt frissült: 9 fogyasztói nézet. **Átemelve az `asestatmobile` repóba** (2026-09-22): `docs/design-prompts.md` (P15 + DS-BLOKK) és `docs/feature-tasks.md` (S9 feladatszakasz, munkanapló, D-110 döntés) – kizárólag kiegészítésként, törlés nélkül.

**Felderítési leletek, amikre a terv épül:**

- **A `lib/` elemző mag bizonyítottan tiszta** – 15 modul (~9 500 sor: `stat-formulas`, `positions`, `terminology`, `style-vocabulary`, `dashboard-types`, `player-stat-mapping`, `season-tables`, `fetch-all-rows`, `situational-analysis`, `kosarstat-clutch-parse`, `postgame-report`, `player-analysis`, `player-postgame`, `pregame-scouting`, `team-analysis`) **nulla külső importtal** – se React, se Next, se DOM, se Supabase. Módosítás nélkül futtatható RN alatt. (A `situational-analysis.ts` naiv DOM-grepen fals pozitívot ad: a 260. sorban `window` nevű **lokális** változó van.)
- **Az AI riportok olvasása nem igényel API route-ot** – a kliens közvetlen `supabase.from('game_text_reports' | 'team_text_reports' | 'player_text_reports')` SELECT-tel olvas. Mind a 14 `app/api/*` route `requireAdmin`-t futtat és mutáló → a fogyasztói scope-on kívül.

> **ELAVULT SZAKASZ (2026-09-22).** Az alábbi „még nem indult" lista a 2026-08-30-i
> állapotot tükrözi. A mobil implementáció azóta **külön repóban fut**:
> `/Users/kacsorzsolt/Developer/Projektek/asestatmobile` (S3–S8 kész, élő
> mérkőzés-követésig; saját `docs/feature-tasks.md` munkanaplóval és
> döntésnaplóval). Ez a szakasz historikus, a mobil aktuális állapotát a másik
> repo backlogja mondja meg.

**Következő lépések (a 2026-08-30-i terv szerint):**

- [ ] **S2 – Vizuális validáció (felhasználói lépés)**: P0, majd P2 és P8 lefuttatása a választott eszközben. Ha a design nyelv nem áll össze, a `mobile-ui-context.md` módosul, és csak utána megy a maradék 11 prompt.
- [ ] **S3 – Expo váz**: `mobile/` létrehozása, Metro/tsconfig alias, NativeWind config a tokenekkel, `expo-font`, Supabase kliens, auth + login. **Első feladat: `@core/stat-formulas` import füstteszt** – ha a Metro alias nem működik, fallback az npm workspace-re promotálás.
- [ ] **S4 – Adatréteg**: `useFilterData`/`useGameData` port lusta betöltéssel, szűrő perzisztálás AsyncStorage-ban.
- [ ] **S5+ – Képernyők** prioritási sorrendben: Ma → Meccsek → Játékosok → Tabella → Elemzés.
- [ ] **Új npm csomagok jóváhagyása S3 előtt** (pontos verziókkal): `expo`, `expo-router`, `expo-font`, `nativewind`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `react-native-url-polyfill`, `victory-native`, `@shopify/react-native-skia`, `react-native-reanimated`, `react-native-gesture-handler`, `lucide-react-native`.

---

## Aktív sprint – Élő mérkőzés-gyűjtő (backend a mobil app "élő meccs" nézetéhez)

A mobil app (`asestatmobile`, külön repó) kapott egy "élő mérkőzés" funkciót:
a Ma képernyőn egy élő kártya + egy teljes élő nézet (állás, negyedek, box
score), ha a kiválasztott csapatnak éppen fut a meccse. A mobil oldali kód
(típusok, polling hook, UI) kész és commitolva a mobil repóban. Ez a
sprint a **backend** felét fedi: séma + gyűjtő, ami az adatot betölti.

**Felderítési lelet, amire a terv épül:** az MKOSZ `hunbasket.hu/elo` oldala
minden élő mérkőzéshez linkeli a `netcasting*.webpont.com` élő jegyzőkönyvet
(`class="live-game"` link). A netcasting kliens **JSON-t** ad
(`storage/full<kód>.html`, három string-cserével dekódolható, nem kell
Playwright/DOM-parse). A kliens saját `js/1.n6.js` fájljában (letöltve és
átvizsgálva) megtaláltuk a **pontos** esemény-kód → statisztika leképezést
(`filmCode2Text.hun` szótár + `addEvent()` switch + `alkodok` pontérték-térkép
+ `getTimeStrFromGT()` óra-képlet) – ez alapján valódi box score építhető a
play-by-play eseményekből, nem csak állás. Részletek: `HOWTO-live-scan.md`.

- [x] `migrations/add-live-match-tables.sql` – `live_games` (egy sor/meccs, nem
  csapatperspektíva), `live_player_lines` (box score), `live_quarter_scores`
  (negyedbontás); RLS: authenticated SELECT, írás csak service_role
- [x] `supabase/functions/live-scan/index.ts` – Deno Edge Function: `/elo`
  parse → netcasting JSON fetch+decode → csapat-feloldás (`teams`, névdrift-
  védelemmel, nem hoz létre új sort) → box score + negyedek aggregálása a
  play-by-play eseményekből → upsert; lezárt/eltűnt meccsek `final`-ra
  váltása; 6 órás retention törlés
- [x] `supabase/functions/_shared/stat-formulas.ts`,
  `supabase/functions/_shared/team-match.ts` – Deno-kompatibilis másolatok
  (`lib/stat-formulas.ts` valuation képlete, `scrape-utils.ts` szigorú
  csapatnév-egyezés) – a Deno futásidő nem tudja közvetlenül importálni a
  Next.js `lib/`-et
- [x] `HOWTO-live-scan.md` – deploy, `pg_cron`+`pg_net` ütemezés, a forrásból
  bizonyítottan tudott vs. élő meccsen validálandó pontok listája
- [x] **Migráció lefuttatása ✓ (ellenőrizve 2026-09-21)** – a `live_games`,
  `live_player_lines` és `live_quarter_scores` tábla mind létezik az éles
  adatbázisban (jelenleg 0 sor, a szezon még nem indult).
- [x] **`pg_cron`/`pg_net` extension ✓ (ellenőrizve 2026-09-21)** – mindkettő
  telepítve: `pg_cron` 1.6 (`pg_catalog`), `pg_net` 0.14.0 (`extensions`).
  Nem blokkolja az ütemezést.
- [x] **Edge Function deploy** – 2026-09-04, `supabase functions deploy
  live-scan --use-api` (Management API bundle, **nem** Docker; a `--use-api`
  megkerüli a lokális Docker-igényt a régi CLI-n is). Projekt linkelve:
  `iipcpjczjjkwwifwzmut`. Verify_jwt = true (alapértelmezett).
- [ ] **`pg_cron` job létrehozása** a Supabase SQL Editorban (HOWTO 3. pont)
  – **2026-09-21: a `cron.job` tábla ÜRES, egyetlen ütemezés sincs.** Az Edge
  Function deployolva és aktív (`live-scan`, v4), az extensionök megvannak, a
  táblák megvannak – ez az egyetlen hiányzó láncszem az élő gyűjtéshez. Az első
  bajnoki 2026-09-25, tehát ezt addig létre kell hozni.
- [ ] **Éles validáció** az első 2026/27-es bajnokin (2026-09-25, a szezon
  ekkor indul) – lásd `HOWTO-live-scan.md` 5. pontja: `/elo` szerkezet, óra
  viselkedése, csapatnév-egyezés

- [x] **Csapatszintű meccsstatisztika – kód (2026-09-26)** – a gyűjtő eddig
  csak játékos sorokat és negyedeket írt, a meccs (csapat) statisztikát nem.
  Felhasználói döntés: új `live_team_stats` tábla (egy sor/meccs/oldal), a
  netcasting „Statisztikák" panel tartalmával (dobások, támadó/védő
  lepattanó, assist, szerzett/eladott labda, blokk, fault, kiharcolt fault,
  időkérés, VAL). A csapatszintű eseményeket (2002–2007, 2020, 2011) is
  számolja, amiket a játékos sorok nem tartalmaznak. `migrations/add-live-team-stats-table.sql`
  + `live-scan/index.ts` `aggregateTeamStats()`/`upsertTeamStats()`. A
  2026-09-25-i Alba–Körmend meccsen ellenőrizve (96–77 egyezik).
- [ ] **`live_team_stats` migráció futtatása** az SQL Editorban (kézi lépés)
- [ ] **`live-scan` újradeployolása** (`supabase functions deploy live-scan --use-api`)
  – CSAK a migráció után, különben a futó meccsek `final`-ra ugranak
- [ ] **Mobil átvezetés** – `mobile-sync/2026-09-26-live-team-stats.md`

**Tudatosan v1-en kívül hagyva** (dokumentálva a HOWTO-ban, nem elfelejtve):
percek (`minutes`) számítása csereesemény-párosításból (v1: mindig 0),
`'halftime'` státusz explicit felismerése (v1: csak `'live'`/`'final'`),
`player_id` feloldás a `players` táblára (v1: mindig `NULL`, a forrás
névalakja túl bizonytalan az automatikus párosításhoz).

---

## Aktív sprint – Bajnokság-szintű játékosmozgás nyomonkövetés

Új feature (nem a stílus sprint része): az egész NB I/A bajnokság
játékosmozgásának vizuális nyomonkövetése csapatonként – ki érkezett, ki
távozott, hazai csapatváltás vagy külföld irányába/onnan. Felhasználói
scope-döntések: utolsó 3-4 szezon, csak a jelenlegi élvonal (~14 csapat, a
meglévő `teams` tábla), önálló 13. nav item az `AppSidebar.tsx`-ben.

**Jóváhagyott adatforrás:** a Kosarstat szezonos csapatoldalai
(`teams/team/boxstats/?team=<ID>&season=<kód>`), stabil opak player-ID-vel.
A 2026-09-21-i élő ellenőrzés bizonyította, hogy a csapatarchívum első/utolsó
éve nem folytonos stint; a felhasználó ezért jóváhagyta a pontos szezonos
névsorra váltást. A külföldi célklubot/országot a forrás nem bizonyítja.
Használat és élesítés: `HOWTO-player-movements.md`.

- [x] `migrations/add-league-player-movements-tables.sql` – `kosarstat_team_map`
  (kosarstat csapat-ID → `teams.id`, önjavító fuzzy match-csel töltve),
  `league_players` (stabil kosarstat player-ID törzsadat), `league_player_team_seasons`
  (játékos–csapat–szezon tényadat); RLS: authenticated SELECT, írás csak service_role
- [x] **Alaptáblák és RLS ellenőrizve (2026-09-21)** – a három tábla elérhető; a szezonos import feltöltötte. READ ONLY tranzakcióban az `authenticated` szerep a besorolás SELECT-jével 726 mozgást lát, az `anon` szerep 0 tagságot. Ebben a munkamenetben éles migrációt nem futtattunk.
- [x] **Szezonos scraper és éles import ✓ (2026-09-21)** – `scrape-kosarstat-team-players.ts`
  + `lib/kosarstat-movement-source.ts`: pontos `boxstats` keretek; teljes
  DataTables-adat; a legújabb menetrend 14 csapata; forrásból olvasott
  klubnév-aliasok (DEAC=119, OSE=155), kézi map elsőbbséggel. A teljes
  forrásellenőrzés írás előtt történik, hiba nem ad sikeres kilépési kódot.
  Éles eredmény: **14 csapat, 473 játékos, 847 játékos-szezon sor**, 2023/24–2026/27.
  Négy parser-regresszióteszt sikeres. Az U23 nem bizonyít hazai/légiós státuszt,
  ezért NULL; születési évet a pontatlan szezonos életkorból nem számolunk.
  Írás nélküli ellenőrzés: `KOSARSTAT_MOVEMENT_DRY_RUN=1 npm run kosarstat:team-players`.
- [x] `migrations/add-league-player-movements-view.sql` – `league_player_movements`
  VIEW (`LAG`/`LEAD` ablakfüggvények szezononként/játékosonként: érkezett/távozott,
  hazai célcsapat vagy ismeretlen, kihagyás utáni visszatérés). READ ONLY PostgreSQL-teszttel ellenőrizve:
  hazai váltás, visszatérés, több csapat/szezon, folyamatos tagság, időablakhatárok.
  Valós ASE-példák: Yasiin Joseph Alba → ASE; Jay Jay Chandler egy kihagyott
  szezon után visszatér. `security_invoker` + authenticated SELECT.
- [ ] **View-migráció kézi futtatása** a Supabase SQL Editorban:
  `migrations/add-league-player-movements-view.sql`. A teszt csak a SELECT-et
  futtatta, a view-t nem hozta létre.
- [x] `app/api/kosarstat-team-players-import/route.ts` (npm script már kész:
  `kosarstat:team-players`) + `components/LeaguePlayerMovementsImport.tsx`
  az admin Import tabba

- [x] `hooks/usePlayerMovements.ts` + `components/LeaguePlayerMovements.tsx`
  – öt StatCard, csapatonkénti érkező/távozó DataTable, profil-linkek;
  szezon/csapat szerint szűrt és lapozott olvasás, válaszvalidáció, késői
  válaszok eldobása, loading/error/empty állapot és újrapróbálás.
  Új **Igazolások** nav item; ezen a tabon a globális csapatszűrőben
  **Összes követett csapat** opció is elérhető.
- [x] **Lokális ellenőrzések** – parser- és válaszvalidációs tesztek;
  SQL READ ONLY tesztek valós és szintetikus adatokkal; böngészőben valódi
  SELECT-eredményt helyettesítő HTTP-válaszokkal: ASE 4 érkező/9 távozó,
  14 csapatos liganézet, szűrőváltási verseny, hibás/üres adatforrás,
  olvasói jogosultság, mobil overflow és sidebar perzisztencia. Konzolkivétel: 0.
  Lint: 0 error, 7 korábbi warning. A Deno–Next tsconfig-ütközés javítva
  (lásd Hotfixek / H4): `npm run build` végigfut, `npm run lint` 0 error.
- [ ] **Éles view/RLS és dashboard ellenőrzés** a kézi view-migráció után.
  **2026-09-21: megerősítve, hogy a migráció még NEM futott le** – a
  `league_player_movements` view nem létezik az éles adatbázisban
  (`relation "public.league_player_movements" does not exist`), így az
  Igazolások tab jelenleg hibára fut. Az előfeltételek megvannak: a
  `league_player_team_seasons` mind a 6 szükséges oszlopot tartalmazza, és
  4 egymást követő szezonra van keretadat (2023/24: 222, 2024/25: 204,
  2025/26: 233, 2026/27: 188 tagság). Teendő: a
  `migrations/add-league-player-movements-view.sql` lefuttatása a Supabase
  SQL Editorban. **2026-09-22: újra ellenőrizve, változatlan** – az adatimport
  sikeres (473 `league_players`, 847 `league_player_team_seasons` sor), de a
  view sem service role, sem anon kulccsal nem érhető el (42P01), tehát a
  migráció továbbra is futtatásra vár.

**Tudatosan v1-en kívül hagyva** (döntés dokumentálva, nem hiányosság):
egyedi kosarstat player-profil oldalak bejárása (a szezonos csapatoldalakat
használjuk, a `profile_url` mezőben mentjük a linket
kézi ellenőrzéshez); szezonon belüli (mid-season) átigazolás tiszta
elkülönítése a `LAG`/`LEAD` modellben; automatikus cron-be kötés
(`.github/workflows/scrape.yml`) – külön döntés, nem automatikus.

---

## Aktív sprint – Idei vs. tavalyi csapat összehasonlítás (2026-11-01)

Cél: ugyanazon csapat két szezonja közti különbségek és „melyik csapat mennyivel jobb”. Felhasználói döntések: az alap a **tavalyi alapszakasz első N meccse** (N = az idei alapszakasz-meccsek száma; váltható a teljes alapszakaszra), a számítás a **meglévő `buildTeamSeasonExport` modellre** épül, és a nézet a csapatstatok mellett a **keretváltozást** is mutatja.

- [x] **1. lépés – csapatstat összevetés (2026-11-01).** Új: `lib/team-season-compare.ts` (mintaválasztás: csak `phase === 'regular'`, időrendben az első N; 27 mutató 4 csoportban – eredmény / támadás / védekezés / csapatjáték – irányított „jobb” oldallal; pontkülönbség-változás megbízhatósága a meccsek közti szórásból, kb. 2×SE; szabály alapú összegző mondatok), `hooks/useTeamSeasonModel.ts` (csapat-szezon modell, elavult válasz eldobásával), `components/TeamSeasonCompare.tsx` (csapat/szezon választó, mintaméret-jelzés, `StatCard` sor, `DataTable` csoportonként, adatminőségi megjegyzések). `lib/team-season-export-data.ts`: új `loadTeamSeasonModelInput` – csak a csapat meccseit és a tükörmeccsek játékos-sorait kéri le (nem az egész ligát). Meglévő segédek exportálva, viselkedés nélküli változtatással: `aggregateGames` (`team-season-export.ts`), `teamRates` / `orebPct` / `aggregateRatings` (`export-to-md.ts`) – a képletek így nem duplikálódnak (architecture.md 10. invariáns). Belépés: Áttekintés fül, „Idei vs. tavalyi csapat” gomb (`app/page.tsx`).
  - Ellenőrzés: `tsc --noEmit`, `eslint`, `npm run build` tiszta. Az ASE 2026/27 (7 meccs) ↔ 2025/26 első 7 alapszakasz-meccs számai (pont, kapott pont, pontkülönbség, eFG%) egyeznek a nyers sorokból, a modultól függetlenül számolt értékekkel. A tavalyi 39 meccs besorolása: 26 alapszakasz + 2 nem azonosítható (feltehetően kupa) + 11 rájátszás.
  - **Böngészős ellenőrzés nyitva** (bejelentkezés nélkül nem futtatható): szezon-/csapatváltás, üres szezon, mobil szélesség.
  - Mobil jegyzet **nem kell**: a módosított modulok nincsenek a mobil `sync-core` `MODULES` listáján, az exportok viselkedést nem változtatnak.
- [x] **2. lépés – keretváltozás szakasz (2026-11-01).** Új: `lib/team-season-roster.ts` (`buildRosterLines`, `buildRosterChange`: maradók / érkezők / távozók, az idei percek folytonossága, a tavalyi pontokból a távozók és az idei pontokból az érkezők részaránya), `components/TeamSeasonRoster.tsx` (három `DataTable`). A `useTeamSeasonModel` a játékos-sorokat is kiadja; a `loadTeamSeasonModelInput` a játékosnevet join-nal kéri (`STAT_COLUMNS_WITH_NAME`, a `loadLeague` oszloplistája változatlan).
  - **Eltérés a tervtől:** a terv a `usePlayerMovements` / `league_player_movements` nézetet jelölte forrásnak. Helyette a vizsgált meccsek box score-ja szolgál, mert a nézet csak az egyetlen előző szezonhoz képest ad mozgást (tetszőleges szezonpárra nem), más játékosazonosítót (Kosarstat) használ, és nem ugyanarra a meccshalmazra (első N) vonatkozik, mint a mutatók. Az „hova távozott / honnan jött” kiegészítés a nézetből később ráépíthető.
  - Ellenőrzés: `tsc`, `eslint`, `build` tiszta. ASE 2026/27 ↔ 2025/26 első 7: a sorok pontösszege egyezik a jegyzőkönyvi eredményekkel (719 / 632), minden sorhoz van játékosnév; 7 maradó, 5 érkező, 6 távozó. Ismert jelenség: aki tavaly csak az első N meccs után lépett pályára (pl. J. Yousef), érkezőként látszik – a nézet láblécben jelzi.
- [ ] Opcionális: meccsenkénti kumulált pontkülönbség-grafikon a két szezonról (a `lib/chart-theme.ts` konstansaival).

---

## Hotfixek

**H1 – „Invalid Refresh Token: Refresh Token Not Found" auth konzolhiba ✓ (2026-09-02)**

Tünet: a dashboard betöltésekor `AuthApiError: Invalid Refresh Token: Refresh Token Not Found` jelent meg a konzolban / a Next.js dev overlay-en. A hibát a `@supabase/auth-js` `_recoverAndRefresh()` logolja induláskor, amikor a localStorage-ban tárolt refresh token már nem érvényes a szerveren (lejárt, rotálódott, vagy két kliens-példány versenyzett érte). A könyvtár ilyenkor magától eldobja a sessiont, de az alkalmazás nem kezelte a hibaágat.

- [x] **`lib/supabase.ts`** – a kliens `globalThis`-en cache-elt singleton lett dev módban (a Fast Refresh modul-újraértékelése eddig több `GoTrueClient` példányt hozhatott létre, amelyek ugyanazt a rotálódó refresh tokent használták → verseny → „Refresh Token Not Found"). Explicit `auth` opciók: `persistSession`, `autoRefreshToken`, `detectSessionInUrl: false` (csak email/jelszó flow van). A `storageKey` **nem** változott, így a meglévő sessionök érvényben maradnak.
- [x] **`lib/auth-context.tsx`** – a `getSession()` hibaága kezelve: érvénytelen tokennél `signOut({ scope: 'local' })` üríti a beragadt localStorage bejegyzést, a UI pedig tisztán a bejelentkező képernyőre esik vissza. Az effect kapott `active` flaget (unmount utáni `setState` ellen), a `signOut()` pedig lokális fallbacket, ha a szerver már nem ismeri a sessiont.
- [x] **`lib/api-fetch.ts`** – az `authFetch` eddig csendben eldobta a `getSession()` hibáját; mostantól figyelmeztet és lokálisan kijelentkeztet, így a felület nem marad „bejelentkezve" állapotban érvénytelen tokennel.
- [x] `npx tsc --noEmit` + `npx eslint` tiszta.

**Megjegyzés a felhasználónak:** a már beragadt tokent a böngészőben egyszer ki kell söpörni (kijelentkezés vagy a site adatainak törlése) – utána a hiba nem jön vissza. Funkcionális változás nincs, az auth flow ugyanaz.

**H2 – Menetrend import „1 kóddal állt le" ✓ (2026-09-02)**

Tünet: a Menetrend import gomb hibára futott, a felületen csak az `Az importáló script (scrape-hunbasket-fixtures.ts) 1 kóddal állt le.` üzenet látszott, ok nélkül.

Valódi ok: **nem kódhiba** – a Playwright böngésző-binárisok hiányoztak a gépről (`~/Library/Caches/ms-playwright/` üres volt). A `playwright ^1.58.0` frissítés után a `chromium_headless_shell-1208` build kellene, de nem volt letöltve, így a `chromium.launch()` azonnal dobott, a szkript pedig `process.exit(1)`-gyel állt le. Ugyanez az összes többi scraping szkriptet is érintette (közös `chromium.launch()` út).

- [x] **`npx playwright install chromium`** lefuttatva – Chrome Headless Shell 145.0.7632.6 (v1208) + ffmpeg letöltve. Nem kódváltozás, gép-szintű környezetjavítás; Playwright-frissítés után újra szükséges lehet.
- [x] **Ellenőrzés**: `npx tsx scrape-hunbasket-fixtures.ts` → `Parsed fixtures: 182 · Upserted: 182 · Played: 182 · Scheduled: 0 · Fixture import completed.` – az import hibátlanul lefut.
- [x] **`components/FixturesImport.tsx`** – hiba esetén is megjelenik a script `stdout`/`stderr` kimenete (eddig a `throw` előbb futott le, mint a `setStdout`/`setStderr`, így a valódi hibaüzenetet a UI eldobta és csak a generikus exit-kód üzenet maradt). Ez tette feleslegesen nehézzé a hiba beazonosítását. Funkcionális változás nincs, csak diagnosztika.
- [x] **`components/RosterImport.tsx`, `components/RoundImport.tsx`** – ugyanaz a javítás átvezetve (a `setStdout`/`setStderr` a `throw` elé került). Mindkét route (`hunbasket-roster-import`, `hunbasket-round-import`) küldi a `stdout`/`stderr` mezőt a hibaválaszban, tehát eddig is volt mit megjeleníteni, csak a kliens dobta el.
- [x] **`components/KosarstatPbpImport.tsx` – nem igényelt változtatást.** Eltérő architektúra: a POST fire-and-forget (csak 400/409 validációs hibát adhat vissza, script-kimenet nélkül), a futás állapotát a `refreshImportStatus()` polling olvassa a GET endpointról, és az a `stdoutTail`/`stderrTail` értékeket a hibaágon (`lastError` / nem nulla `exitCode`) is beállítja. A kimenet tehát itt már eddig is látszott hiba esetén.
- [x] `npx tsc --noEmit` + `npx eslint` tiszta.

**H3 – Menetrend import: csapat-névdrift és szezon-illeszkedés ✓ (2026-09-02)**

A H2 (hiányzó Playwright böngésző) után az import a **2026/2027-es** menetrenden újra elszállt, ezúttal a DB-írás közben:
`Failed to create team OSE Lions: duplicate key value violates unique constraint "teams_short_name_key"`.

Ok: a `scrape-hunbasket-fixtures.ts` **szigorú** névegyeztetést használt (`findTeamByNameStrict`) és ismeretlen névnél **automatikusan új csapatot hozott létre** – szemben a `scrape-hunbasket.ts` box-score importtal, ahol a névdrift-védelem már megvolt. A 26/27-es szezonban több klub szponzorneve megváltozott, így a szigorú match elbukott, az automatikus insert pedig a `short_name` UNIQUE megszorításba ütközött (`"OSE Lions"` → `short_name: "OSE"`, ami már a `"MVM-OSE Lions"`-é volt).

Felderítés – a 26/27-es menetrend 15 egyedi csapatneve: 11 pontos találat, 2 szponzornév-drift (`"OSE Lions"`, `"Falco KC Szombathely"`), 2 ismeretlen (`"Budapesti Honvéd Sportegyesület"`, `"PHOENIX Fóti Tigrisek"`).

- [x] **`scrape-hunbasket-fixtures.ts` – névdrift-védelem** a box-score importtal azonos szabály szerint: `findTeamByNameFuzzy` (feloldja a szponzornév-driftet), alapból **nincs** automatikus csapat-létrehozás (`HUNBASKET_ALLOW_NEW_TEAMS=1` kell hozzá), `short_name` ütközésnél cache-frissítés → újrapróbálás → `short_name: null` fallback.
- [x] **Előellenőrzés (`resolveTeams`)** – minden csapatnév feloldása **bármilyen DB-írás előtt** megtörténik, és egyszerre jelenti az ÖSSZES ismeretlen nevet. Korábban az import a közepén szállt el, félig megírt állapotot hagyva, és csak az első hibás nevet mutatta.
- [x] **Csapatdöntések (felhasználói jóváhagyással)**: a `"Budapesti Honvéd Sportegyesület"` az `"Endo Plus Service-Honvéd"` **átnevezése** – a `teams` sor `name` mezője módosult, a `team_id` (`e2a2ab1c-…`) és a hozzá kötött 46 játékos változatlan, a klubtörténet folytonos. A `"PHOENIX Fóti Tigrisek"` **új klubként** felvéve.
- [x] **`scrape-utils.ts` – `TEAM_NAME_ALIASES` klub-átnevezési térkép.** Az átnevezés regressziót okozott: a 24/25 és 25/26 menetrend-oldalak még a régi nevet írják, amit a fuzzy matching nem tud kitalálni (1 közös token a szükséges 2-ből) – a régebbi szezonok újraimportálása duplikált `teams` sort termelt volna. Az alias a `findTeamByNameStrict`/`findTeamByNameFuzzy` közös belépési pontján old fel, így **mind a 4 scraper** örökli. Sémamódosítás nem történt. Klub átnevezésekor ide kell felvenni a régi nevet.
- [x] **Szezon-illeszkedés kapu (`assertFixturesMatchSeason`)** – a menetrend URL slugja és a kiválasztott szezon egymástól függetlenül állítható; ha elcsúsznak, egy másik évad teljes menetrendje kerül be rossz `season_id` alá. A szkript mostantól a `seasons.start_date`/`end_date` ellen ellenőrzi a beolvasott dátumokat: >10% kilógásnál **abortál írás előtt**, ≤10%-nál (elhalasztott meccs) csak figyelmeztet.
- [x] **Üres eredmény = hiba** – 0 kiolvasott mérkőzés eddig „sikeres" importként futott le. Rossz URL-nél / megváltozott tábla-szerkezetnél mostantól explicit hiba.
- [x] **Ellenőrzés**: mindhárom szezon hibátlanul importál (24/25, 25/26, 26/27: 182–182–182 fixture), a `teams` tábla 17 soros duplikátum nélkül, a szezon-kapu a valós hibát elfogja (x2425 menetrend a 2025/2026 szezonra → abort írás előtt), rossz URL → abort. `npx tsc --noEmit` + `npx eslint` tiszta.

- [x] **Visszamenőleges adattisztítás ✓ (felhasználói jóváhagyással)** – a szezon-kapu 182 hibás sort talált: a `league_fixtures` 2025/2026-os szezonjában 417 sor volt, ebből **182 valójában a 2024/2025-ös menetrend** (`source_url: …/x2425/hun`, 2024-09-27 – 2025-04-12 dátumokkal), egy korábbi, 2026-04-20-i elcsúszott importból. Törlés előtt: a 182 sor JSON mentése, ellenőrzés hogy mind a szezonhatáron kívül van, és hogy **mind a 182 meccs megvan a helyes 2024/2025-ös szezon alatt** (hiányzó: 0 → adatvesztés nincs). Törölve: 182 sor.

**Végállapot** (`league_fixtures`, szezonhatáron kívüli sor mindenhol 0):

| Szezon | Összesen | Lejátszott | Következő |
|--------|----------|-----------|-----------|
| 2024/2025 | 182 | 182 | 0 |
| 2025/2026 | 235 | 221 | 14 |
| 2026/2027 | 182 | 0 | 182 |

A 25/26-os 235 = 182 alapszakasz + 53 playoff; a 14 „következő" mind a `hun_ply` playoff oldalról jön, kiírt de le nem játszott párharc-meccsek (rövidebben eldőlt sorozatok) – nem hiba.

---

**H4 – `npm run build` elszáll a Supabase Edge Function Deno-importján ✓ (2026-09-21)**

Tünet: a fordítás sikeres, de a `Running TypeScript` lépés megáll:
`./supabase/functions/live-scan/index.ts:36 – Cannot find module 'npm:@supabase/supabase-js@2' or its corresponding type declarations.`

Ok: a `supabase/functions/` alatti kód **Deno** runtime-ra készült (`npm:` és `.ts`
kiterjesztésű importok), a `tsconfig.json` `include` viszont `**/*.ts`-sel a teljes
repót behúzta, így a Next.js build a Deno-fájlokat Node-modulfeloldással
típusellenőrizte. Csomagtelepítéssel nem oldható meg: az Edge Function nem is a
Next.js bundle része.

- [x] **`tsconfig.json` – `exclude` bővítve `"supabase/functions"`-nel.** Csak az
  `exclude` tömb változott; a `compilerOptions` (köztük a `strict: true`) érintetlen,
  az app- és scraper-kód típusellenőrzése változatlan szigorúságú.
- [x] **Ellenőrzés**: `npm run build` végigfut (Compiled successfully + TypeScript
  check + 16 route), `npm run lint` 0 error / 7 korábbi warning.

---

**H5 – Az import scriptek működőképességének ellenőrzése + tabella-duplikáció ✓ (2026-09-21)**

Teljes körű teszt mind a 9 CLI import scriptre és a hozzájuk tartozó API
route-okra, három rétegben: statikus ellenőrzés → élő forrásproba írás nélkül →
szűkített hatókörű éles futtatás előtte/utána sorszám-diffel.

- [x] **Statikus réteg** – `npx tsc --noEmit` 0 hiba, `npx eslint` 0 error
  (7 korábbi warning). A 6 route-ból hivatkozott script mind létezik; a
  `lib/run-script.ts` spawn wrapper és a `hunbasket-round-import` env-átadása
  (12 `HUNBASKET_*` változó) helyes.
- [x] **Olvasó forrásproba (12/12 OK)** – a scriptek pontos szelektoraival, éles
  oldalakon, DB-írás nélkül: hunbasket menetrend x2526 és x2627 (182–182 sor),
  box-score meccslinkek + játékostábla (2 tábla, 23 sor, >=32 oszlop), tabella,
  `ajax/film.php` dobástérkép (118 esemény), kosarstat `season_games` és a meccs
  aloldalai, valamint a valós `parseSeasonPlayers` egy szezonos kereten.
  **Mind a 14 csapatnév feloldható** a `teams` tábla ellen mindkét szezonban –
  a H3-ban bevezetett `TEAM_NAME_ALIASES` élesben is működik
  (`"Endo Plus Service-Honvéd" -> "Budapesti Honvéd Sportegyesület"`).
- [x] **Éles futtatás szűkített hatókörrel** – `hunbasket:fixtures` (182 upsert),
  `hunbasket:standings`, `hunbasket:import` (`HUNBASKET_ROUND_FILTER=1`, 7 meccs),
  `hunbasket:rosters` (1 csapat, 13 frissítve), `kosarstat:pbp`
  (`KOSARSTAT_GAME_LIMIT=1`, 9 oldal), `kosarstat:team-players` (1 csapat, dry-run
  és élesben is), `hunbasket:shotchart:assign` (359 meccs, 45 168 esemény, 0 hiba),
  `kosarstat:backfill-links` (**353 új linkelés**, 24 nem párosítható, 0 ütközés).
  A `hunbasket:shotchart` teljes futása maradt el (nincs benne limit opció), de az
  írási útvonala a box-score importon keresztül lefedett
  (`Dobasterkep mentve: 133–147 event` meccsenként).
- [x] **Sorszám-diff** – 16 táblából 14 változatlan. `players` +2 (két új
  játékossor a 2025/26-os 1. fordulóból; névsorrend-független duplikátum-ellenőrzés
  a szezon 412 játékosán: **0 találat**). `player_game_stats_2025_2026` −14: a
  parser szándékosan kihagyja a 0 perces (DNP) sorokat
  (`scrape-hunbasket.ts`: `minutes === 0` → `continue`), az újraimport tehát
  eldobta az 1. forduló 14 legacy DNP sorát. Nem adatvesztés, de a szezonban
  **maradt 48 ilyen legacy 0 perces sor 21 meccsen** – ezek egy korábbi import
  útvonalról származnak, és csak újraimportáláskor tűnnek el.

**A talált valódi hiba – tabella-duplikáció:**

A hunbasket tabella oldal ugyanazt a 14 csapatsort **kétszer** rendereli egyetlen
`<table>`-ben (asztali + mobil változat), így a `table tbody tr` szelektor 28 sort
ad. A `scrape-hunbasket-standings.ts` dedup nélkül mentette mind a 28-at a
`standings.data` JSON tömbbe, a `StandingsView` pedig nem deduplikál
(`getRowId={(r) => r.position}`), tehát a tabella nézet duplán listázta a csapatokat.

- [x] **`scrape-hunbasket-standings.ts` – `dedupeByPosition()`** a parse után:
  pozíció szerint deduplikál, az első előfordulás nyer, és logolja az eldobott
  sorokat. Ha ugyanaz a pozíció **más** csapattal jön elő, az nem a kétszeres
  renderelés, hanem szerkezetváltozás → **írás előtt kivételt dob** (a H3-ban
  bevezetett „üres/hibás forrás = hiba" elv folytatása).
- [x] **`archive/fix-standings-duplicates.ts`** – egyszeri adattisztító a korábban
  mentett rekordokhoz, alapból dry-run (`STANDINGS_FIX_APPLY=1` az íráshoz).
  Lefuttatva: a 16 `standings` rekordból 2 volt duplikált (28 sor), javítva.
  Ellenőrzés után mind a 16 rekord 14 soros.
- [x] **Ellenőrzés**: a javított script újrafuttatva →
  `Duplikált tabellasorok eldobva: 28 → 14`, `Tabella import kész: 14 csapat`.
  `npm run build` és `npx eslint` tiszta.

**A megfigyelésekből elvégzett munka ✓ (2026-09-21):**

1. [x] **`hunbasket:shotchart` szűrők** – a menetrend-szűrés (forduló / dátum /
   csapat) a negyedik duplikálás helyett a `scrape-utils.ts`-be került
   (`parseRoundFilter`, `matchesRound`, `matchesStage`, `matchesDateRange`,
   `parseTeamFilter`, `matchesTeamFilter`), a `scrape-hunbasket.ts` a lokális
   másolatai helyett ezeket használja, a dobástérkép-import pedig megkapta
   ugyanazt a szintaxist + `HUNBASKET_SHOT_GAME_LIMIT`-et. 19 helper-teszt zöld,
   szűrt futás: 182 → 7 → 2 meccs. A szöveges kör illesztése most mindkét oldalon
   `normalizeName`-mel megy, így a többszörös szóköz sem akadály.
2. [x] **`kosarstat:backfill-links` a rendszeres futásban** – `scrape.yml` 10.
   lépése, a pbp után, `--season` szűkítéssel. Idempotens (újrafuttatva 0 új
   link, 384 már linkelt).
3. [x] **Legacy adatminőség rendbe téve** – lásd a következő szakaszt.

### Legacy adattisztítás ✓ (2026-09-21)

A „kevert csapat-hozzárendelésű" sorokat **nem lehetett kitörölni**: a vizsgálat
kimutatta, hogy a 19 érintett meccsből csak **1** volt valódi duplikátum, 17-nél
részleges az átfedés, 1-nél pedig az adat **csak ott volt meg**. A tömeges törlés
valós box-score adatot semmisített volna meg.

Helyette a **validált box-score script újrafuttatása** végezte el a javítást: az
per meccs töröl+beszúr, tehát a hibás sorokat kiseperi és a helyeseket újraírja.

- [x] **24 érintett dátum újraimportálva** (`HUNBASKET_DATE_FROM/TO` szűkítéssel,
  2025-10-03 – 2026-02-22): 168 meccs-sor újraírva, **0 hiba**.
  Eredmény 2025/2026-ban: kevert csapat-hozzárendelés **26 meccs → 0**,
  üres DNP sorok **48 → 9**.
- [x] **`archive/fix-misdated-duplicate-games.ts`** – az újraimport után 3 olyan
  `games` sor maradt, amelynek **dátuma nem szerepel a menetrendben**, ezért a
  szűrt import el sem érte; a stat soraik teljes egészében az ELLENFÉL keretéhez
  tartoztak. Keletkezés: a menetrendben azóta javított dátum miatt az újraimport
  a `games` UNIQUE (season_id, our_team_id, date) kulcs mellett új sort hozott
  létre, a régi ottmaradt. Mindhárom mérkőzés helyes dátum alatt, helyes kerettel
  megvan (2025-10-04 és 2025-11-13). A szkript 4 feltételt ellenőriz törlés előtt:
  idegen keret, **azonos eredményű** helyes megfelelő megléte (a dátum épp a
  hibás mező, ezért az eredmény azonosítja a meccset), nincs `kosarstat_game_id`
  link, és nincs AI riport. Lefuttatva: **3 sor törölve**, 0 kihagyva;
  újrafuttatva 0 törlendő.

**Nem hiba, ezért nem nyúltunk hozzá:** a 2024/2025-ös szezonban maradt 16 olyan
stat sor, ahol a játékos `players.team_id`-ja más csapatra mutat, mint a meccs
`our_team_id`-ja. Mind a 16 a **2025-01-31 / 2025-02-01** kétnapos ablakban van,
12–40 perces, pontszerző teljesítményekkel (pl. BIGELOW 34 perc / 29 pont) – ezek
**szezon közbeni átigazolások**: a `players` tábla a (season_id, team_id, név)
kulcsa miatt egy játékost szezononként egy csapathoz köt, így a váltást nem tudja
ábrázolni. Ugyanez a 2025/2026-os „Avery Jr" eset is. Ez a már **tudatosan
elhalasztott** mid-season átigazolás-modellezés kérdése (lásd az Igazolások
sprint „Tudatosan v1-en kívül hagyva" pontját), nem adathiba – a sorok törlése
valós teljesítményeket semmisítene meg.

- [ ] **`archive/fix-empty-dnp-stat-rows.ts` lefuttatása** – a maradék **9 üres
  DNP sor** (4 Magyar Kupa meccsen, amelyek nincsenek a bajnoki menetrenden,
  ezért a box-score import nem éri el őket). A szkript kész és dry-run
  ellenőrzött; csak teljesen üres sort töröl (0 perc ÉS 0 pont ÉS 0 valuation),
  bármi mást meghagy és jelez. A végrehajtást a Claude Code auto mode
  „mass delete" védelme blokkolta, ezért **kézzel futtatandó**:
  `DNP_FIX_APPLY=1 npx tsx archive/fix-empty-dnp-stat-rows.ts`

**H6 – Vercel import: `npm error ENOENT ... mkdir '/home/sbx_user…'` ✓ (2026-09-22)**

Tünet: a Vercel projekt importálásakor az `npm install` már az első csomag
(`tsx`) letöltésénél elhasalt `ENOENT: no such file or directory, mkdir
'/home/sbx_user1051'` hibával, és még a hibalogot sem tudta kiírni. Ok: az npm
a `$HOME/.npm` alá tenné a cache-t és a logot, a build-sandbox home könyvtára
viszont nem létezik / nem írható. Nem kódhiba – a `tsx` csak az ábécé szerinti
első letöltés volt, nem a kiváltó ok.

- [x] **`vercel.json`** (új) – `installCommand` a `/tmp/.npm` cache-re
  (`npm install --cache /tmp/.npm --prefer-offline --no-audit --no-fund`), a
  `/tmp` a build sandboxban mindig írható. A `buildCommand` pedig
  `NEXT_TELEMETRY_DISABLED=1 next build`, mert a Next telemetria ugyanígy a
  home könyvtárba írna. `framework: "nextjs"` explicitté téve.
- [x] **`HOWTO-vercel-deploy.md`** (új) – a hiba magyarázata, a repó oldali
  javítás, a Vercel dashboardon ellenőrizendő 4 pont (saját `HOME` /
  `NPM_CONFIG_CACHE` env változó, kézi Install Command override, build cache
  nélküli redeploy, Node 22), a kötelező env változók listája, és ami
  serverlessben eleve nem működik (a 4 spawn-alapú import route).
- [x] Ellenőrizve: az install parancs `--dry-run`-ja átmegy (lockfile szinkron),
  a `NEXT_TELEMETRY_DISABLED=1 next build` lokálisan zöld.

**Funkcionális változás nincs** – csak build/deploy konfiguráció.

---

**H7 – Keret frissítés: `duplicate key value violates unique constraint "teams_short_name_key"` ✓ (2026-09-26)**

Tünet: a `hunbasket:rosters` (2026/2027, `x2627`) a 4. csapatnál elszállt:
`Csapat létrehozási hiba (OSE Lions)`. Ok: a H3-ban a menetrend importot
fuzzy matchingre és „nincs auto-létrehozás" szabályra állítottuk, a
`scrape-hunbasket-rosters.ts` viszont maradt a szigorú
`findTeamByNameStrict` + automatikus `teams` insert kombinációnál. A 26/27-es
szponzornév-drift így új csapatot próbált felvenni, a `short_name: "OSE"` pedig
a `"MVM-OSE Lions"` sorral ütközött.

Felderítés (a tabella 14 csapata a szigorú matcher ellen): 11 találat, **3
drift** – `"OSE Lions"`, `"Falco KC Szombathely"` (ez is `short_name`
ütközésre futott volna) és `"Délút-SZTE-Szedeák"`. Utóbbi a veszélyesebb: a
`"Délút-SZTE-Szedeák"` short_name nem ütközik semmivel, így **csendben
duplikált `teams` sort** hozott volna létre, a keret egy üres új csapat alá
került volna.

- [x] **`scrape-utils.ts` – `TEAM_NAME_ALIASES` +3 bejegyzés** a meglévő
  `teams` sorokra: `ose lions → mvm-ose lions`, `delut-szte-szedeak →
  szte-szedeak`, `falco kc szombathely → falco-vulcano energia kc szombathely`.
  A közös belépési ponton old fel, így mind a 4 scraper örökli. DB-írás,
  sémamódosítás nem történt; a `teams` sorok neve változatlan.
- [x] **Ellenőrzés**: a 26/27-es tabella mind a 14 csapatneve feloldódik
  strict és fuzzy matcherrel is; duplikált `teams` sor nem keletkezett (a
  megszakadt futás az OSE-nél, írás előtt állt meg). `npx tsc --noEmit` tiszta.
- [x] **Előkészítés – alias névcsoportok (2026-09-26)**: `scrape-utils.ts`
  `findTeamByNameStrict`/`Fuzzy` az aliasokat egyenértékű névcsoportként
  kezeli (saját név elsőbbséggel, lépésenként), a párok `régi → mai` irányba
  írva. Így a matcher a `teams.name` átnevezése előtt és után is ugyanarra a
  sorra talál – nincs olyan ablak, amikor az import elszállna. Ellenőrzés: a
  régi és új matcher 28 név × 2 módon 0 eltérés; szimulált átnevezés után 0
  eltérés; `tsc` + `eslint` tiszta.
- [x] **Átnevező SQL (2026-09-26)**: `migrations/rename-teams-2026-2027-sponsor-names.sql`
  – `MVM-OSE Lions → OSE Lions`, `SZTE-Szedeák → Délút-SZTE-Szedeák`,
  `Falco-Vulcano Energia KC Szombathely → Falco KC Szombathely`; id és
  short_name marad, `games.opponent` szándékosan nem változik; egy tranzakció,
  régi-név és foglalt-név ellenőrzéssel. Mobil jegyzet:
  `mobile-sync/2026-09-26-teams-sponsor-rename.md`.
- [ ] **Kézi lépés: az átnevező SQL futtatása a Supabase SQL Editorban.**
- [x] **Döntés: igen (2026-09-26)** – a `teams.name` átírása az új szponzornevekre (mint a
  Honvédnál a H3-ban) – ez adattartalom-változás, a mobil is megjelenítené,
  ezért csak felhasználói jóváhagyással. Ha megtörténik, az aliasok iránya
  megfordul (régi név → új név). **Hatáselemzés (2026-09-26):** az igazolások
  (`league_player_movements`), a `league_fixtures` és a `players` `team_id`-vel
  kötnek, azokat nem rontja el (a régi szezonok igazolásai is az új nevet
  mutatnák). A `standings.data` a scrapelt név pillanatképe, érintetlen.
  **Törne viszont** a `hooks/useGameData.ts:151/296`: a `games.opponent`
  szöveget pontos névegyezéssel keresi a `teams`-ben (ellenfél box score
  párosítás, `opponentGameId`) – az átnevezés után a régi meccseknél nincs
  találat. Ezért az átnevezés előfeltétele a lenti hiba javítása.
- [ ] **Talált meglévő hiba (a H3-as Honvéd átnevezés mellékhatása)**:
  **69 meccs** (`games.opponent = 'Endo Plus Service-Honvéd'`, 24/25: 26,
  25/26: 43) opponent-szövegéhez nincs `teams` sor, így ezeknél az ellenfél
  meccs-párosítás (`opponentGameId`) üres. A 25/26-on belül vegyes a név
  (43 régi + 11 új). Javítási opciók, döntésre vár: (a) a hook névfeloldása
  aliasokkal, (b) a `games.opponent` adatjavítása az aktuális névre,
  (c) hosszú távon `games.opponent_team_id` oszlop (séma). Mindhárom a mobilt is
  érinti → `mobile-sync/` jegyzet kell. **Döntés (2026-09-26): (c).**
- [x] **C/1 – migráció**: `migrations/add-games-opponent-team-id.sql` – új
  nullable `games.opponent_team_id` (FK → `teams`, `ON DELETE SET NULL`) +
  index `(season_id, opponent_team_id)` + idempotens backfill (pontos név +
  a régi Honvéd név aliasa). Előzetes elemzés: mind az **1086** meccs
  feloldható (1017 pontos név + 69 alias). Mobil jegyzet:
  `mobile-sync/2026-09-26-games-opponent-team-id.md`.
- [x] **C/1 kézi lépés – migráció lefuttatva (2026-09-26)**, ellenőrizve:
  1086/1086 sor kitöltve, 0 NULL, 0 önmagára mutató; a 69 régi nevű Honvéd
  meccs a `Budapesti Honvéd Sportegyesület` sorra került.
- [x] **C/2 – írók**: `scrape-hunbasket.ts` (`opponent.id` az `ensureTeam`-ből),
  `GameQuickImport.tsx`, `JsonImport.tsx` (mindkét insert ág) tölti az
  `opponent_team_id`-t; `lib/supabase.ts` `games` típus frissítve. A
  `GamesList` szerkesztője csak a megjelenítési nevet írja (az ID marad); a
  `scripts/migrate-json-to-supabase.ts` szezon/csapat nélküli legacy szkript,
  nem módosítva. Ellenőrzés: `tsc` + `eslint` tiszta; éles
  `hunbasket:import` a 25/26-os 1. fordulón (`HUNBASKET_ROUND_FILTER=1`) –
  14 upsert, mind a 14 sor `opponent_team_id`-je egyezik a névvel. Mobil
  jegyzet: `mobile-sync/2026-09-26-games-opponent-team-id-writers.md`.
- [x] **C/3 – olvasók**: `hooks/useGameData.ts` (ellenfél-ID feloldás +
  ellenfél-meccs lekérdezés `opponent_team_id`-re), `components/TeamComparison.tsx`
  (head-to-head szűrés, mindkét `games` select), `components/JsonImport.tsx`
  (meglévő meccs kiválasztása) – név csak ID nélküli sorra fallback.
  `context/architecture.md` 11. invariáns. Ellenőrzés: `tsc` + `eslint` tiszta;
  a hook párosítási logikájának szimulációja az összes meccsen: párosított
  ellenfél-meccs 24/25 **314 → 366/366**, 25/26 **634 → 720/721**. Mobil
  jegyzet: `mobile-sync/2026-09-26-games-opponent-team-id-readers.md`.
- [x] **Szolnok duplikátum – összevonva ✓ (2026-09-26).** A `teams`-ben két sor:
  `NHSZ-Szolnoki Olajbányász` (72 saját meccs, 49 játékos) és a 2026-04-19-i
  playoff importból keletkezett `Szolnoki Olajbányász` (11 saját meccs, 13
  játékos, a 2026. ápr–máj. playoff meccsek). A 25/26 egyetlen párosítatlan
  meccse is ebből fakad.
  **Incidens (2026-09-26, a C/2 ellenőrző importja okozta):** a hunbasket a
  25/26-os 1. fordulót ma már `Szolnoki Olajbányász` néven mutatja, ez pontosan
  a duplikátum sorra illeszkedik, így a `HUNBASKET_ROUND_FILTER=1` futás a
  2025-09-27-i Szolnok–Kaposvár meccsre **duplikált `games` sort** írt a
  duplikátum csapat alá (`d32cd3d5…`, 9 stat sor), a kaposvári sor ellenfelét
  átírta rá, 1 új játékossort hozott létre (Vrabac Adin #77), és a
  `hun_122719` dobástérkép 74 szolnoki eseményét a duplikátum csapatra kötötte.
  Az eredeti NHSZ meccssor és 9 stat sora érintetlen. Javítás felhasználói
  jóváhagyásra vár (csak a mai kár visszaállítása, vagy a két csapatsor teljes
  összevonása). **Addig a 25/26 box-score újraimportja kerülendő** (a 26/27-es
  hétvégi import nem érintett: ott a tabella `NHSZ-Szolnoki Olajbányász`-t mutat).
  **Döntés (2026-09-26): teljes összevonás.** Előkészítve:
  - [x] `scrape-utils.ts` alias `szolnoki olajbanyasz → nhsz-szolnoki olajbanyasz`
    – mostantól minden import az NHSZ-sort használja (strict + fuzzy
    ellenőrizve); összevonás után ez akadályozza meg a DUP újra-létrehozását.
  - [x] Feltérképezés: DUP hivatkozások – `games` 11 saját + 11 ellenfél,
    `players` 13 (mind 1:1 névpár az NHSZ alatt, ugyanabban a szezonban),
    stat 25/26 105 + legacy 78, `hunbasket_player_links` 13 (mind ütközik NHSZ
    kóddal → törlendő), `hunbasket_shotchart_raw` 11, `hunbasket_shot_events`
    672, `game_text_reports` 1; minden más tábla 0. Egyetlen `games` ütközés:
    2025-09-27 (az incidens sora).
  - [x] Mentés: `archive/backups/2026-09-26-szolnok-team-merge.json` (lokális,
    nincs commitolva).
  - [x] Összevonó SQL: `migrations/fix-merge-duplicate-szolnok-team.sql` –
    egy tranzakciós DO blokk; előfeltétel-ellenőrzés (csapatnevek, az ütköző
    meccs állapota, 13/13 egyértelmű játékospár, minden link KEEP megfelelője),
    a végén maradék-DUP-hivatkozás = 0 nélkül nem töröl; bármely hibánál teljes
    visszagörgetés. Mobil jegyzet: `mobile-sync/2026-09-26-szolnok-team-merge.md`.
  - [x] **SQL lefuttatva (2026-09-26), ellenőrizve:** DUP `teams` sor törölve,
    0 maradék hivatkozás; NHSZ alatt 82 saját meccs, 49 játékos (0 név-duplikátum),
    3509 dobás (2837 + 672), dobástérkép home 29 / away 27; a kaposvári sor
    ellenfele visszaállt, az incidens meccssora törölve. `teams`: 16 sor,
    `games`: 1086, 0 NULL `opponent_team_id`. Ellenfél-párosítás:
    **24/25 366/366, 25/26 720/720**. Az incidens ezzel lezárva.
- [x] **Keret import a H3-as szabályon ✓ (2026-09-26)**:
  `scrape-hunbasket-rosters.ts` – `findTeamByNameFuzzy`, új csapat csak
  `HUNBASKET_ALLOW_NEW_TEAMS=1`-gyel, `resolveTeams` előellenőrzés a keretek
  letöltése és bármilyen írás előtt (az összes ismeretlen nevet egyszerre
  jelenti). Ellenőrzés: `tsc` + `eslint` tiszta; olvasó próba a 26/27-es
  tabellán – 14/14 feloldva, egy kitalált új klubnévnél leállna. Éles
  keretfrissítés nem futott (a felhasználó indítja). CLAUDE.md scraping
  konvenció frissítve.

**H8 – Kosarstat link: „nincs párosítható games sor (…, KosarStat.hu vs Do Not Process My Personal Information)” ✓ (2026-09-26)**

Tünet: a `kosarstat:pbp` a 2026-09-25-i három meccsnél (`20260925101140`,
`20260925163119`, `20260925169155`) nem találta a `games` sort. Ok: a
Kosarstat oldalszerkezete változott – a `body` elejére CMP adatvédelmi
dialógus került (`KosarStat.hu - Do Not Process My Personal Information`),
új breadcrumb jelent meg (`Sopron-DEAC - 2026.09.25`), a fejlécben pedig en
dash (`–`) áll kötőjel helyett. A `parseRawPageMetadata()` az első ` - `
sort vette csapatpárnak, az eredményt pedig a `Mérleg: 1-0` sorból olvasta.
Következmény: hibás nyers metaadat, `team_side = unknown` a negyed- és
csapatmetrika sorokon, 6 `games` sor link nélkül.

- [x] **`scrape-kosarstat-playbyplay.ts` – `parseRawPageMetadata()`**: csak a
  táblacellás, **tabulátorral tagolt** fejlécsorokat fogadja el
  (`Hazai\t–\tVendég`, `100\t–\t82`), `-` és `–` elválasztóval is; a szezon |
  szakasz | dátum sor en dash-t is kezel. Ha nincs ilyen sor, `null`
  (önjavító), nem szemét.
- [x] **`KOSARSTAT_FORCE_REIMPORT=true`** mostantól a nyers oldal metaadatát is
  felülírja (eddig a hibás, de kitöltött metaadat „kész” volt, és nem frissült).
- [x] **Regresszió** mind az 1428 tárolt nyers oldalon: 0 eltérő nem-null
  érték; ahol a régi parse más volt, ott a régi érték szemét volt (`ON | OFF
  STAT.`, `Clutch statisztikák`, `2025 | 2026…`), vagy a csonka oldal
  donor-backfillből kapta.
- [x] **Javítás élesben**: force reimport a 3 meccsre – helyes metaadat,
  `team_side` home/away, mind a 6 `games.kosarstat_game_id` beállítva.
  `tsc` (a meglévő Deno-hibán kívül) és `eslint` tiszta.
  Mobil jegyzet: `mobile-sync/2026-09-26-kosarstat-cmp-link-fix.md`.
- Megjegyzés: a `game_quarters` nyers sor metaadata régóta `null`: a
  `/game_quarters/` URL üres oldal, a negyedstatisztika a `/game_qrts/`-ből
  jön. Ez nem hiba, és nem is változott.

**H9 – Hiányzó dobástérkép az ASE–Pécs (2026-09-26) post-game elemzésében ✓ (2026-09-26)**

Tünet: a GitHub scrape lefutott, de a meccs post-game elemzésében nem jelent
meg a dobástérkép. Ok: a Hunbasket `getShootchart` válasza erre a meccsre
(`hun_134749`) **309 elemet** adott, ebből csak **125 egyedi**: minden dobás
bájtra azonosan 2–3-szor szerepelt. A `hunbasket_shot_events` UNIQUE kulcsa
(period, event_order, játékoskód, x, y, is_successful) miatt a teljes batch
insert elbukott. A box-score import ezt csak `console.warn`-nal jelzi, így a
meccs 0 eseménnyel maradt, a `report.shotMap.available` pedig `false` lett.
Érintett meccs: csak ez az egy (a 2025/26-os 359 és a 2026/27-es többi 6 meccs
nyers/esemény száma egyezik).

- [x] **`scrape-utils.ts` – `dedupeShotEvents()`**: a UNIQUE kulccsal azonos
  mezőkön szűri az ismétlődő eseményeket, az első előfordulás marad.
- [x] **`scrape-hunbasket.ts` (`importShotChartForGame`) és
  `process-hunbasket-shotchart-events.ts`** beszúrás előtt deduplikál. A
  nyers tábla (`hunbasket_shotchart_raw.shotchart_data`) továbbra is a teljes
  választ őrzi.
- [x] **Javítás élesben**: `HUNBASKET_SEASON_NAME=2026/2027 npm run
  hunbasket:shotchart:assign` (7 meccs, 902 esemény, 0 hiba, 0 feloldatlan
  játékos). A `hun_134749` meccsnek most 125 eseménye van, az ASE-nak 73 dobása
  (36 sikeres). A webes post-game lekérdezési útvonalon ellenőrizve.
  `tsc` és `eslint` tiszta. Mobil jegyzet:
  `mobile-sync/2026-09-26-shotchart-dedup-fix.md`.
- [ ] **Nyitott (döntés)**: a box-score importban a dobástérkép-hiba csak
  figyelmeztetés, ezért a GitHub Actions futás zöld marad akkor is, ha egy
  meccs dobástérképe nem mentődik. Megfontolandó a futás végi összesítő vagy
  hibakód.


**H10 – Post-game riport-generátor hibái (Pécs–ASE 77–102, 2026-09-26) ✓ (2026-09-27)**

Felhasználói hibalista a Pécs-nézőpontú MD riportra. Ellenőrzés a DB-ben: ASE
nyert 102–77 hazai pályán; mindkét csapatnak van `games` sora, a riport a
kiválasztott csapat (Pécs) szemszögéből készült. Ez szándékos: az elemzésnek
**bármelyik csapatra generálhatónak kell lennie** (felhasználói megerősítés) –
a nézőpont nem hiba.

- [x] **Kis minta referencia** – `MIN_SEASON_BASELINE_GAMES = 3`; alatta a
  `resolveBaseline()` a liga mediánt (P50) használja referenciának a
  szezonátlag (= maga a meccs, minden delta 0) helyett. Új `report.baseline`
  (`kind`, `seasonGames`, `smallSample`, `label`, `noun`); az MD fejléc
  „Kis minta” jelzést és referencia-oszlopcímet kap, a webes kulcsmutató-kártya
  és a hatékonyság-chart címkéje is a referenciát követi. Liga-referenciánál a
  szezon-delta alapú („visszaesett”) erősség/probléma sorok kimaradnak, a
  liga-percentilis sorok maradnak.
- [x] **Célértékek** – a következő fókusz célja a referencia és a liga medián
  közül a jobbik; ha egyik sem jobb a meccsértéknél, nincs önmagára mutató cél
  („22,5% → 22,5%”), csak irány.
- [x] **Rejtett hiba**: a fókusz-szabályok `problems.includes('…')` pontos
  egyezést kerestek zárójeles számot tartalmazó sorokra → az eFG / assist /
  3P / festék / OREB-erősség fókusz **soha nem aktiválódott**. Előtag-alapú
  illesztésre javítva (`hasItemStartingWith`), a liga-alapú problémasorokra is.
- [x] **„Visszaesés” → „Gyenge meccs”** – az underperformer szabály abszolút
  meccsérték (VAL ≤ 3, TS ≤ 47%), játékos-bázis nélkül; a címke minden
  kimenetben (MD, összefoglaló, interpretáció) átnevezve.
- [x] **Címke/rangsor** – a sorrend és címke az impact score (VAL/36 45%, TS%
  25%, usage 20%, St+Bl 10%) szerint megy; Moors 61,0 vs Punter 57,7 → a 0,95-ös
  sáv és a 60-as küszöb miatt eltérő címke. Új: a 60-as küszöb a meccs
  legjobbjára vonatkozik, a tőle ≤10%-ra lévők ugyanazt a vezető címkét kapják
  (`TOP_PERFORMER_BAND = 0.9`). Az MD játékostábla VAL/36, Usage% és Impact
  oszlopot + magyarázó sort kap.
- [x] **ORtg / DRtg / Net** a kulcsmutatók közt és az összefoglalóban, „Fő ok”
  sorral (támadás / védekezés / együtt). A ligabenchmark `ortg`/`drtg` kulccsal
  bővült (0 = nincs adat, kiszűrve).
- [x] **TO% vs pace** – a képlet marad (Oliver-féle TO% = LV / (FGA + 0,44·FTA
  + LV), ugyanez a pregame/csapatelemzésben és a benchmarkokban); a riport
  képlet-magyarázatot kap. A ratingek ugyanazt a saját birtoklásbecslést
  használják, mint a tempó.
- [x] **Ellenfél-bizonyíték** – új „Ellenfél dobás és kontroll” MD szekció
  (`report.metrics.opponent`); a „Perimétervédekezési probléma” és a
  „Lepattanózás gyenge” tényező zárójelben hozza a számot (pl. ellenfél 3P
  10/26, 38,5%).
- [x] Mellékjavítás: az X-faktor alapértelmezett mechanizmusa a szezon
  **összes** pontját vetette össze a meccs pontjaival → meccsátlagra javítva.
- Valós adaton ellenőrizve (Pécs és ASE nézőpont, 14 csapatos 2026/27
  benchmark); `tsc`, `eslint` (csak korábbi figyelmeztetések), `npm run build`
  tiszta. Mobil jegyzet: `mobile-sync/2026-09-27-postgame-baseline-ratings.md`.
- [x] **Névformázás – scraping + adatjavítás (2026-09-27, jóváhagyva)**: a
  Hunbasket box-score / keret táblája 2026 januárja óta ASCII-only
  nagybetűsítéssel adja a vezetéknevet („RéVéSZ”, „BUGLYó”); a dobástérkép
  nyers adataiban a nevek helyesek. `scrape-utils.ts`
  `fixAsciiUppercasedName()` + közös `cleanPlayerName()` (a box-score és a
  keret scraper duplikált példánya helyett). Formátum: a Hunbasket nagybetűs
  vezetékneve marad, csak magyar locale-lal („RÉVÉSZ Ádám”) – a legkisebb
  beavatkozás. `migrations/fix-hunbasket-uppercased-player-names.sql`
  lefuttatva: 124 `players` sor (25/26: 69, 26/27: 55), 0 kulcsütközés, 0 hibás
  maradt; idempotens. Más tábla nem érintett. Mobil jegyzet:
  `mobile-sync/2026-09-27-hunbasket-player-name-casing.md`. A korábbi AI
  szöveges riportok régi névalakja nem javított (historikus szöveg).
- [x] **ASE alapcsapat (2026-09-27, jóváhagyva)**: a `teams` táblában egyetlen
  `is_primary = true` sor sem volt (az ASE sor 2026-01-29-én `false`-szal
  jött létre), ezért a `TeamSelector` alapcsapata az „Alba Fehérvár” lett.
  `migrations/fix-set-ase-primary-team.sql` lefuttatva (`scripts/run-sql.sh`,
  `UPDATE 0` + `UPDATE 1`); az `is_primary`-t a scraperek csak olvassák, a
  logikájuk nem függ tőle. Mobil jegyzet:
  `mobile-sync/2026-09-27-ase-primary-team.md`.
- [x] **MD fejléc szezon mező (2026-09-27)**: a „Szezon” a szezon UUID-ját,
  a „Liga” a szezon nevét mutatta (a `SeasonComparison` `league` értéke a
  szezonnév). A `postgameReportToMd` / `pregameReportToMd` opcionális
  `seasonName` paramétert kap, a fejléc közös `seasonLeagueLine()` segéddel
  „Szezon: 2026/2027” – a Liga csak akkor jelenik meg, ha különbözik. Csak
  webes MD export, mobil jegyzet nem kell.

**H21 – Dobástérkép: a festékből leadott dobások nem a festékbe kerültek (ASE–Kecskemét 112–66, 2026-11-07) ✓ (2026-11-08)** – kész, böngészős ellenőrzés nyitva

Tünet (felhasználói jelzés): a Kecskemét elleni meccsen a dobástérkép alig
számolt festékből leadott dobást (ASE festék 0/2).

Ok: a `classifyShotZone` (`lib/postgame-report.ts`) a nyers Hunbasket-egységekben
számolt távolságot, holott az x a pályahossz (0–100 = 28 m), az y a pályaszélesség
(0–100 = 15 m) – oldalirányban ~1,9-szer messzebbre „látott”. A „festék” egy
9–18 egységes gyűrű volt, nem a festett téglalap. Következmény: a festék oldalsó
részéből leadott dobások középtávként, a tetőn leadott triplák egy része
középtávként, az alapvonal melletti kétpontosok triplaként jelentek meg.

- [x] **Új besorolás valós FIBA-geometriával (méterben)** – tripla: 6,75 m-es ív,
  ill. az egyenes sarokszakasz (0,9 m-re az oldalvonaltól, 2,99 m-ig); gyűrű:
  no-charge félkör, **1,25 m** (felhasználói döntés, 2026-11-08); festék: a 4,9 × 5,8 m-es
  téglalap a gyűrűn kívül; minden más kétpontos középtáv. A saroktripla-sáv
  (`x ≤ 14`, `y ≤ 14 / ≥ 86`, H19 / I) változatlan, de csak hármasra érvényes.
- [x] **Ellenőrzés a box score-ral** (csapat-meccsenként a térkép 3PA-ja vs box 3PA):
  2026/27: **104 / 108** pontos egyezés (régi besoroló: 11 / 108);
  2025/26: 423 / 440 (régi: 70 / 440). ASE–Kecskemét: ASE 3P 12/32 (box 12/32,
  régi térkép 11/30), festék **5/7** (régi 0/2); Kecskemét 3P 5/20 (box 5/20,
  régi 7/23). ASE–Honvéd (H19 / E esete): 3P 18/36 = box (régi 14/31) – a
  „3P-besorolási eltérés” figyelmeztetés ennél a meccsnél megszűnik.
- [x] **Tesztek** – új `tests/shot-zone-geometry.test.ts` (a Kecskemét-meccs valós
  koordinátái); a fixture-ök „középtáv” reprezentatív pontja [30, 50] → [22, 50]
  (az előbbi 6,8 m – tripla); a Honvéd-fixture megjegyzése pontosítva. 97 / 97 teszt,
  `tsc --noEmit`, `eslint` tiszta.
- **Hatás:** minden zónatábla (post-game, szezon-dobásprofil, pregame / csapatelemzés
  zónái), a dobáshely-mix index és a zónákra épülő riportszabályok számai változnak.
  A korábban mentett AI-szövegek (`game_text_reports`) a régi zónákkal készültek –
  újragenerálásuk opcionális. A H19 / E védőháló (`misclassifiedThrees`) marad.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-08-dobasterkep-zonak-h21.md` (`@core`).
- [ ] **Böngészős ellenőrzés** – az ASE–Kecskemét post-game dobástérkép-zónái.
- Külön lelet: 2024/25-ös dobástérképek a 2025/26-os szezonon → **H22**.

**H22 – 2024/25-ös dobástérképek a 2025/26-os szezonhoz kötve (adathiba) ✓ (2026-11-08)** – átkötve; a 2024/25 második fele és az utómunka nyitva

Lelet a H21 ellenőrzése közben. Javítás nem történt; adatjavításról és a
megoldás módjáról felhasználói döntés kell.

Tény (service role olvasással, 2026-11-08):
- `hunbasket_shotchart_raw`: **138 sor** `season_slug = x2425`, meccsdátum
  2024-09-27 – 2025-02-28, de `season_id` = **2025/2026**
  (`d80abb1c-e7b7-4290-88bd-62c9df93bf6f`) a 2024/2025 (`f1e3c96f-b260-4691-8f92-012c27f24369`) helyett.
- A hozzájuk tartozó `hunbasket_shot_events`: **17 202 dobás**, szintén a 2025/26-os `season_id`-val.
- A 2024/25-ös szezonhoz egyetlen dobástérkép-sor sincs; a 2025/26 (`x2526`, 221 sor)
  és a 2026/27 (`x2627`, 54 sor) helyesen van kötve.
- Import ideje: 2026-04-20 22:20–22:49 – valószínűleg `HUNBASKET_SEASON_SLUG=x2425`
  mellett a szezonnév 2025/2026 maradt (`scrape-hunbasket-shotchart.ts` a
  `HUNBASKET_SEASON_NAME` alapján keresi a `season_id`-t). A dátum-ellenőrzés
  (`assertDatesMatchSeason`) azóta ezt írás előtt megállítaná.
- A 2024/25-ös adat 2025-02-28-án véget ér – a szezon második fele valószínűleg nem importálódott.

Hatás: minden 2025/26-os szezon-szintű dobáskép (szezon-zónák, szezonátlag a
post-game összevetésben, ellenfél- és engedett dobásprofil, pregame / csapatelemzés)
két szezon dobásait keveri; pl. a 2024-11-29-i Kecskemét–ASE meccs a 2025/26-os
egymás elleni meccsek közt jelenik meg. A 2024/25-ös szezonnézetben nincs dobástérkép.

- [x] **Döntés (felhasználó, 2026-11-08):** SQL-lel átkötni a 2024/25-ös szezonra, ha biztonságosan elvégezhető.
- [x] **Biztonsági felmérés (csak olvasás, 2026-11-08):** a 2024/25 szezonban 0
  dobástérkép-sor és 0 dobás van → a `UNIQUE (season_id, game_code)` és a dobás-UNIQUE
  kulcs nem ütközhet; a 138 `game_code` nincs a 2025/26-os (`x2526`) sorok közt.
  **Kiderült:** a dobások `player_id`-je a 2025/26-os `players` sorokra mutat (206 játékos) –
  csak a `season_id` átírása idegen szezonú játékosokat hagyna. Párosítás a 2024/25-ös
  sorra (azonos `team_id` + `lower(trim(name))`, a `players` egyedi kulcsa): 17 076 / 17 083
  egyértelmű; a maradék 7 dobást a régi hozzárendelés HAWKINS Elijah Jamilhez kötötte, de
  a Hunbasket-név „YASIIN Yousef Joseph” (kód `SPIh3`, 2024-10-04), és a box score szerint
  Joseph Yasiin Yousef játszott → ő kapja. 119 dobás játékos nélküli (marad).
- [x] **Adatjavító SQL:** `migrations/fix-move-2024-25-shotcharts-from-2025-26-season.sql` –
  1. előnézet (csak olvas, várt értékekkel), 2. egyetlen `DO` blokk: darabszám-, ütközés- és
  párosítás-őrök (138 / 17 202 / 17 076 / 7, maradék idegen szezonú játékos 0), bármely
  eltérésnél kivétel és **semmi nem íródik**; előbb `player_id`, aztán `season_id`
  (dobások, majd nyers sorok); 3. ellenőrzés. Nem töröl, a `players` és a
  `hunbasket_player_links` táblához nem nyúl. Helyi Postgres nincs, a szkriptet nem
  lehetett próbafuttatni – az őrök ezt fedezik.
- [x] **Kézi futtatás a Supabase SQL Editorban** (felhasználó, 2026-11-08). Utóellenőrzés (service role olvasás): szezon ↔ slug 2024/25 `x2425` 138 · 2025/26 `x2526` 221 · 2026/27 `x2627` 54; szezonon kívüli meccs 0; dobások szezononként 2024/25 17 202 (119 játékos nélkül) · 2025/26 27 966 · 2026/27 6 940; meccs- és játékos-szezon eltérés 0 / 0; a 7 `SPIh3` dobás Josephé, Hawkinsnak 2024/25-ben 0.
- [x] Futtatás után: a fájl `ÁLLAPOT` sora és a mobil jegyzet „Kézi lépések” része frissítve
- [ ] A 2024/25-ös szezon hiányzó része (2025-03-01 után) – újraimport `HUNBASKET_SEASON_SLUG=x2425`, `HUNBASKET_SEASON_NAME=2024/2025`
- [x] **Utómunka – döntés (felhasználó, 2026-11-08):** ami semmire nem hivatkozik és szemét adat, törlődik.
- [x] **Felmérés (csak olvasás, 2026-11-08)** – a 2025/26-os `players` sorok (399) hivatkozásai
  a szezonos statisztikákból, riportokból, dobásokból, `live_player_lines` / `hunbasket_pbp_events`
  táblából és a linkekből. **Szemétnek bizonyult (törlendő):**
  - **74 játékos-sor** (14 csapat, ebből ASE 10, pl. Chandler, Lockett, Dukes, Oduro): nincs rájuk
    hivatkozás (csak a hibás futás linkjei), mindnek van 2024/25-ös csapat + név párja, és a
    Kosarstat szezonos keret-adata (`league_player_team_seasons`) szerint egyik sem volt az adott
    csapat 2025/26-os keretében. Létrehozás: 2026-04-20 (50), 2026-02-07 (19), egyéb napok (5);
  - **78 link-sor** (`hunbasket_player_links`, 2025/26, first_seen = last_seen = 2026-04-20):
    70 a fenti játékosokra mutat, 8 játékos nélküli, a kódjuk csak a 2024/25-ös dobásokban szerepel.

  **Megmarad (nem bizonyíthatóan szemét):** KOLLÁR Bence (NKA Universitas Pécs) – nincs rá hivatkozás,
  de a Kosarstat szerint a 2025/26-os keret tagja volt; 23 hivatkozás nélküli, 2024/25-ös pár nélküli
  2025/26-os játékos a keret-importokból (2025-11-16, 2026-01-26, 2026-03-16) – lásd lent; a hibás
  futás 70 olyan linkje, amely valódi 2025/26-os játékosra mutat (az azonosítás helyes).
- [x] **Törlő SQL:** `migrations/fix-delete-2024-25-leftover-players-from-2025-26-season.sql` – explicit
  azonosító-listák (74 + 78), egytáblás előnézet (ellenőrzés | érték | várt), egyetlen `DO` blokk:
  sor-szintű feltételek, előbb a linkek törlése, utána a `players`-re mutató **összes** idegen kulcs
  ellenőrzése a katalógusból (`pg_constraint`, dinamikusan) – bármely hivatkozásnál kivétel, semmi
  nem törlődik; az `ON DELETE CASCADE` így statisztikát nem vihet. Helyi Postgres nincs, próbafuttatás nem volt.
- [ ] **Kézi futtatás** (felhasználó): a) 0. + 1. lépés együtt (előnézet), b) 0. + 2. + 3. lépés együtt.
- [ ] **Külön vizsgálandó (nem a hibás futásból):** a 23 hivatkozás nélküli 2025/26-os játékos közül 19
  nincs a Kosarstat 2025/26-os keretében; több név két csapatnál is szerepel (pl. Csuti Kornél,
  Peringer Balázs, Randolph Brandon Kenneth, Davis-Mcmurrin Gage Andrew a `d96c…` és a `be99…`
  csapatnál) – keret-import csapat-hozzárendelési hiba gyanúja, döntés előtt nem nyúltunk hozzá.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-08-dobasterkep-zonak-h21.md` (összesítővé bővítve: H21 + H22).

**H35 – Kosarstat clutch: a `CSAPAT` összesítő sor játékosként számít – KÉSZ ✓ (2026-12-06)** – lelet: 2026-11-17; ütemezés: a H34 lezárása után (felhasználói döntés, 2026-11-17)

- [x] **Javítás:** a `lib/kosarstat-clutch-context.ts` `parseKosarstatClutchTeamTable` a `CSAPAT`, a `Total` és az
  `Össz…` sort kihagyja – ugyanaz a szűrés, mint a @core `lib/kosarstat-clutch-parse.ts`-ben (ott már helyes volt;
  a hiba csak a SeasonComparison-ből kiszervezett külön példányban élt).
- [x] **Ellenőrzés:** a fixture `CSAPAT` sora pontosan a játékossorok összege (ASE: PTS 13, FGA 8, AST 3, TOV 2,
  DRB 5; DEAC: PTS 8, FGA 11, FTA 5, DRB 2, ORB 3) – a játékos-összeg teszttel rögzítve, így az összegsor csak
  duplázott, csapat-szintű (játékoshoz nem rendelt) adatot nem hordozott.
- [x] **Tesztek:** `tests/kosarstat-clutch-context.test.ts` – a „Jellemző teszt – ismert hiba (H35)” átírva a helyes
  értékekre (ASE 13 – DEAC 8, diff +5, TOV 2, minta `05:00`, top usage: Benke 0,3 / Halmai 0,3 / Chandler 0,2;
  Benke clutch USG 30%); új: játékos-összeg = `CSAPAT` sor, „Összesen” / „Total” változat. 222/222 teszt, `tsc`, `eslint` zöld.
- **Változó kimenetek (szándékos):** post-game Kosarstat clutch blokk és MD export (pontok, labdaeladás, minta,
  top usage), szezonos csapat-clutch (minta, darabszámok), Játékos szekció clutch USG% (a 15% / 24%-os
  szerep-megjegyzés küszöbök így a valós értékre vonatkoznak). Az arányok (ORtg, DRtg, Net, TOV%, FT-ráta, AST/TO)
  nem változnak. A H34-es Export MD alapvonal (`scripts/h34-export-snapshot.mjs`) a clutch-sorokban ettől eltér.
- **Mobil:** nem érintett – a mobil a @core `kosarstat-clutch-parse.ts`-t használja (`ClutchPanel`), az már kiszűri
  az összegsort; jegyzet nem készült.
- [ ] **Böngészős ellenőrzés** (felhasználó): Elemzés → Post-game, DEAC – ASE (2026-11-11) clutch blokk: 13 – 8, `05:00`, nincs „CSAPAT” a top usage listán.

Eredeti lelet:

A H34/F1b tesztírásakor derült ki (a refaktor előtti kódban is így van, a H34 nem javítja, mert az
viselkedésváltozás nélküli). `parseKosarstatClutchTeamTable` (`lib/kosarstat-clutch-context.ts`) csak a
`Játékos` fejlécsort és az `Össz…` sort szűri ki; a Kosarstat clutch táblája `CSAPAT` sorral zárul, ami így
„játékosként” bekerül. Valós példa (DEAC – ASE, 2026-11-11, utolsó 5 perc: ASE 13 – DEAC 8):
- a darabszámok duplázódnak: post-game clutch `ownPoints` 26, `oppPoints` 16, `diff` +10, labdaeladás 4;
- a minta `25:00` a valós `05:00` helyett (`sampleSeconds` = a `CSAPAT` sor 25:00-ja);
- a meccs top usage listáján első a „CSAPAT” 50%-kal (a szezonos listát az aktív keret szűri, ott nem jelenik meg);
- a játékos clutch USG% a felére esik (a csapat usage-bázisa duplázódik: Benke 15% a valós 30% helyett);
- az arányok (ORtg, DRtg, Net, TOV%, FT-ráta, AST/TO) helyesek, mert számláló és nevező együtt duplázódik.
Érintett: post-game Kosarstat clutch blokk és MD export, szezonos csapat-clutch, Játékos szekció clutch blokkja
(USG%, szerep-megjegyzés küszöbei: 15% / 24%). Javítás: a `CSAPAT` sor kiszűrése (+ esetleg ellenőrzés, hogy a
játékosok összege egyezik a `CSAPAT` sorral); a `tests/kosarstat-clutch-context.test.ts` „Jellemző teszt – ismert
hiba (H35)” esetét a helyes értékekre kell átírni. Mobil: a mobil nem használja ezt a parsert (nem `@core`), de
ha a mobil clutch-nézete hasonló logikájú, ott is ellenőrizendő. A javítás felhasználói döntést igényel
(funkcionális változás, a megjelenített számok módosulnak).

**H34 – `SeasonComparison.tsx` szétdarabolása (belső refaktor) – KÉSZ ✓ (2026-12-06)** – a terv jóváhagyva (2026-11-16); F0, F1 (a–d), F2 (a–e), F3 (a–e), F4 (a–f) és F5 (a–e) kész; a `usePregameModel.ts` (1 739 sor) nem bomlik tovább (felhasználói döntés, 2026-12-06); a H35 a H34 lezárása után

Kiinduló állapot (`9b052d3`): 18 451 sor / 907 KB. 1–2760: típusok és ~120 tiszta segédfüggvény
(Kosarstat clutch/lineup parser ~1 100 sor, pregame/projekció/blend matek, dobás-helperek, nyers stat
konverzió, incoming player típusok); 2762–11 885: egyetlen komponenstörzs (113 `useState`, 155 `useMemo`,
33 `useEffect`, ~15 async handler); 11 909–18 451: egyetlen `return` 5 szekcióval (Játékos ~1 400,
Csapat ~860, Előrejelzés ~450, Pre-game ~1 940, Post-game ~1 760 sor).

Felhasználói döntések (2026-11-16):
1. Mappaszerkezet: `components/season-comparison/` (szekciók, alkártyák, `types.ts`, `ui-helpers.tsx`) +
   `hooks/season-comparison/` (adat- és modell-hookok) + tiszta logika új, nem `@core` `lib/` fájlokban.
   A `components/SeasonComparison.tsx` útvonal marad (az `app/page.tsx` importja nem változik), cél ~400 sor.
2. A hookok a **szülőben** futnak, feltétel nélkül – a viselkedés 1:1: minden tab számol, az állapot
   tabváltáskor megmarad, a betöltések időzítése nem változik. (A csak-aktív-tab lazy számolás funkcionális
   változás lenne, nem része ennek a tételnek.)
3. A kiszervezett parserek / tiszta függvények unit tesztet kapnak a meglévő fixture-ökkel.

Invariánsok: viselkedésváltozás nincs; a post-game Reflexió a pregame modellt használja
(`postgamePregameXFactorContext`), az `enrichedTeamAnalysis` és a Játékos szekció a szezonos lineup /
clutch adatot – ezek a függések a szülőben kötődnek össze. `@core` fájl (pl. `kosarstat-clutch-parse.ts`)
nem módosul → mobil jegyzet nem kell. Ezen a fájlon a fázisok alatt nincs párhuzamos feature-munka.

Ellenőrzés minden fázis után: `npx tsc --noEmit`, `npm run lint` (`exhaustive-deps`), meglévő tesztek,
a 4 Export MD (játékos / csapat / pre-game / post-game) bájtra azonos egy rögzített meccsen,
böngészős próba az 5 tabon. Fázisonként (al-fázisonként) külön commit.

- [x] **F0 – alapvonal ✓ (2026-11-18):** a refaktor előtti `d1f5080` worktree-ből (`next build` + `next start`)
  és a mostani HEAD-ből (`8a1e7ac`, F1a–F1d) egyszerre, azonos adaton. Új eszköz: `scripts/h34-export-snapshot.mjs`
  (Playwright; `login` – a felhasználó egyszer bejelentkezik egy megnyíló böngészőben, a munkamenet repón kívüli
  fájlba kerül; `export` – headless, ugyanaz a kattintássor bármely porton; a használati lépések a fájl fejlécében).
  Rögzített minta: 2026/2027, Atomerőmű SE; játékos CHANDLER III. John Watson és RÉVÉSZ Ádám, csapat, pre-game
  DEAC és Alba Fehérvár ellen, post-game ASE – Alba Fehérvár (2026-11-14) és DEAC – ASE (2026-11-11) – 7 export,
  mindegyik kétszer letöltve, csak két azonos letöltés elfogadva (az aszinkron betöltések miatt). Eredmény: **mind a
  7 export bájtra azonos** a `d1f5080` és a `8a1e7ac` között, böngésző-konzolhiba egyiken sincs → az F1a–F1d
  viselkedésváltozás nélküli. Mivel az adatbázis az importokkal változik, a mentett MD-k nem tartós referencia:
  minden további fázis után a `d1f5080` és az új verzió kimenetét **ugyanakkor** kell előállítani és `diff -r`-rel
  összevetni (a szkript fejléce szerint). Lelet a szkript írásakor: a csapat-export csendben kilép, ha az Elemzések
  saját Csapat szűrője („Összes csapat”) eltér a fejlécétől – a toast 4 mp után eltűnik; ez a meglévő, szándékos
  viselkedés (`exportTeamSeasonMd`), a szkript a kártya saját szűrőjét állítja.
- [x] **F1a – nézet-típusok + UI-helperek ✓ (2026-11-17):** `components/season-comparison/types.ts` (narratíva-
  állapotok, `TeamTextReportRow` / `GameTextReportRow`, érkező játékos típusok) és `components/season-comparison/ui-helpers.tsx`
  (`getInsightToneClass`, minta-biztonság badge-ek, `getConfidenceTone`, `DEFAULT_INCOMING_PLAYER`, placeholder-kép
  segédek, `renderThresholdTooltip` → `<ThresholdTooltip content=… />`, 8 hívás). A blokkok szkripttel, bájtra azonosan
  átmozgatva (csak `export` előtag); 18 451 → 18 285 sor. Szabály a további al-fázisokra: amit `lib/` függvény használ
  (pl. `GamePlayerStatRow`, `StandingsSnapshotRow`, `SeasonFixture`, lövés- és projekció-típusok), az a lib-modullal
  együtt költözik, nem a `types.ts`-be (lib nem importál `components/`-ből). Ellenőrzés: `tsc` tiszta, tesztek 135/135,
  `npm run build` sikeres, lint (`NODE_OPTIONS=--max-old-space-size=8192` kell, különben az ESLint OOM-mel áll le)
  szabályonként azonos a kiinduló állapottal (34 jelzés, mind korábbi).
- [x] **F1b – Kosarstat clutch / lineup parser ✓ (2026-11-17):** szkripttel, bájtra azonosan (csak `export`
  előtag) 1 236 sor ki, 18 285 → 17 070 sor (az új importokkal). Új modulok (egyik sem `@core`):
  `lib/kosarstat-clutch-context.ts` (clutch típusok, `parseKosarstatClutchGame`, szezonos csapat- és
  játékos-aggregálás, `buildPostgamePbpContextFromKosarstatClutch`, `CLUTCH_MIN_GAMES_FOR_VERDICT`),
  `lib/kosarstat-lineup-analysis.ts` (lineup típusok, `parseKosarstatLineupAnalysis`, `applyRotationSource`,
  kombók, szezonos aggregálás) és a közös `lib/season-comparison-helpers.ts` (`normalizeTeamKey`, névprofil,
  `roundValue`, MM:SS / előjeles szám / játékóra segédek – ezeket a komponens és a későbbi lib-modulok is
  használják). A `ROLE_MIN_GAMES_FOR_VERDICT` / `IMPACT_*` küszöbök a komponensben maradtak (F2-ben a
  `playerAdvancedInsights`-szel költöznek). Tesztek valós adaton, új fixture-ökkel (a meglévő fixture-ök
  clutch- és lineup-táblát nem tartalmaztak): `tests/kosarstat-lineup-analysis.test.ts` (ASE – Sopron:
  az ötösök 40 perce és +29-e, 200 játékosperc, párosok / hármasok, percrács vs. eseménylista rotáció),
  `tests/kosarstat-clutch-context.test.ts` (DEAC – ASE, vendégoldal, ORtg / DRtg kézzel ellenőrizve),
  `tests/season-comparison-helpers.test.ts`; 154/154 teszt, `tsc` tiszta, build sikeres, lint
  szabályonként változatlan (a komponens 4 feleslegessé vált importja törölve).
- [x] **F1c – pregame / projekció / blend matek ✓ (2026-11-17):** szkripttel, bájtra azonosan (csak `export`
  előtag; a mozgatott blokkok `export` nélkül soronként egyeznek a kiinduló sorokkal) 614 sor ki, 17 070 → 16 476 sor
  (az új importokkal). Új modulok (egyik sem `@core`): `lib/pregame-efficiency.ts`
  (`PregameEfficiencyBaseline` / `Inputs`, `buildPregameEfficiencyBaseline`, `projectPregameEfficiency`),
  `lib/playoff-projection.ts` (`ProjectionRow`, `PlayoffSeriesProjection`, `ProjectionUpcomingGame`,
  `PlayoffProjectionResult`, `probabilityLabel`, `bestOfSeriesOutcome`), `lib/pregame-blend.ts` (meccs-kivonás a
  csapat- és játékos-szezonösszegből, ellenfél-box összeg / levonás / keverés, `sumPointsAgainst`,
  `computeRecentBlendWeight`, `blendPregameTeamStats`, `blendPregamePlayers`, `hasSampleForPregame`). A több modul
  által használt `GamePlayerStatRow`, `clamp01`, `clampPercent` a közös `lib/season-comparison-helpers.ts`-be
  került (az F1d `season-raw-stats` is innen veszi). A `average` / `stdDev` / `buildTeamGameMetrics` (csapatforma)
  a komponensben maradt. Tesztek kézzel számolt bemenetekkel: `tests/pregame-efficiency.test.ts` (baseline,
  visszaszámolás delta 0-val, sávkorlátok), `tests/playoff-projection.test.ts` (címkehatárok, best-of-3 / best-of-5
  binomiális eloszlás; jellemző viselkedés: a 0 valószínűségű ágat is bejárja, így biztos hazai győzelemnél is van
  „legvalószínűbb” vendég-végeredmény), `tests/pregame-blend.test.ts` (keverési súly, ellenfél-box hígítás-védelem,
  meccs-kivonás 0-ra korlátozva, egymeccses játékos kiesése); 170/170 teszt, `tsc` tiszta, build sikeres. Lint:
  a többi szabály fájlonként változatlan; a komponens 12 `react-hooks/preserve-manual-memoization` jelzése
  (React Compiler lint – a compiler a `next.config.ts`-ben nincs bekapcsolva, futásidejű hatás nincs) eltűnt
  (52 → 40 jelzés; az F1d után változatlan kódon visszajött, lásd ott).
- [x] **F1d – dobás-helperek és nyers stat konverzió ✓ (2026-11-17):** szkripttel, bájtra azonosan (csak `export`
  előtag) 348 sor ki, 16 476 → 16 134 sor (az új importokkal). Új modulok (egyik sem `@core`): `lib/shot-profile.ts`
  (`ShotEventRow`, `ShotZoneKey`, `ShotPoint`, `ShotZoneStats`, `ShotProfileSummary`, `toShotPoints`, `withShotGames`,
  `buildShotProfileSummary`) és `lib/season-raw-stats.ts` (`mapPositionInfo`, `computeTotalValuation`, `toRawStat`,
  `toRawStatFromGameRows`, `buildTeamSeasonStats`). A komponensben maradt: `ShotRawRow` (a betöltő effekttel az F3-ban
  költözik), `formatShotPct` / `formatShotDeltaPp` / `shotDeltaTone` (megjelenítés, Tailwind osztályt ad – az F5-ben a
  JSX-szel), `mapPosition`. A komponens 3 feleslegessé vált importja (`buildPositionMetadata`, `emptyTeamOpponentBox`,
  `classifyShotZone`) törölve. Megfigyelés (nem javítva, puszta áthelyezés): a `ShotZoneKey` / `ShotZoneStats` /
  `ShotProfileSummary` szerkezetileg azonos típus a `lib/pregame-scouting.ts`-ben is létezik – összevonásuk az F2-ben
  vizsgálandó. Tesztek: `tests/shot-profile.test.ts` (a H21 zónageometria-teszt valós koordinátáival: zónánkénti
  kísérlet / találat / %, szűrés, lefedett meccsek), `tests/season-raw-stats.test.ts` (VAL meccsátlag × meccsszám és
  PIR-fallback, meccssor-összeg különböző `game_id`-kkal, csapatösszeg + keretlista); 179/179 teszt, `tsc` tiszta, build
  sikeres. Lint: 52 jelzés, szabályonként és kódsoronként azonos az F1b utáni (`e2510a8`) állapottal – a 12
  `preserve-manual-memoization` (React Compiler lint, futásidejű hatás nincs) az F1c-ben eltűnt, itt visszajött: a
  compiler a modulszerkezettől függően jelenti őket, a jelzett kód nem változott.
- [x] **F2 – nagy `useMemo`-törzsek tiszta függvénnyé ✓ (2026-11-18, 16 134 → 13 895 sor):** `pregameOptimalLineup` (642),
  `playerAdvancedInsights` (640), `postgameReport` (333), `enrichedTeamAnalysis` (319),
  `projectionStrengthByTeamKey` (211), `playoffProjection` (148) → `lib/` függvények; a komponensben
  `useMemo(() => buildX(...), [azonos deps])` marad. Unit tesztek. Al-fázisok (az F1 mintájára, mindegyik
  külön commit): F2a projekció, F2b `pregameOptimalLineup`, F2c `postgameReport`, F2d `enrichedTeamAnalysis`,
  F2e `playerAdvancedInsights`.
  - [x] **F2a – projekció ✓ (2026-11-18):** szkripttel, a két `useMemo`-törzs 2 szóközzel beljebb húzva,
    egyébként bájtra azonosan (két átnevezés: `MIN_RECENT_GAMES_TEAM` → `minRecentGames`,
    `projectionScenarioSettings.recentWeightMultiplier` → `recentWeightMultiplier`; ellenőrizve) a
    `lib/playoff-projection.ts`-be: `buildProjectionStrengthByTeamKey` (szezon + friss forma keverésű statprofil,
    tabella-mérleg, forma, menetrend-erősség, what-if korrekció) és `buildPlayoffProjection` (rájátszás-ág,
    helyosztók, végső sorrend). A komponensben `useMemo(() => buildX({...}), [változatlan deps])`. A lib-függvény
    által használt típusok vele költöztek: `StandingsSnapshotRow`, a `headToHeadByPair` eddig lokális típusa
    (`HeadToHeadRecord`), új szűk bemeneti típus a formára (`TeamRecentFormSnapshot`). Az `average` / `stdDev` a
    közös `lib/season-comparison-helpers.ts`-be került (a komponens többi helye is innen veszi). 16 134 → 15 788 sor.
    Tesztek: `tests/projection-model.test.ts` (7 eset, kézzel számolt z-pontokkal: csak tabella, forma- és
    menetrend-igazítás, statprofil ±1 z-vel, friss forma kapuzása és 0-s szorzó; rájátszás: <8 csapat, monoton
    erősség → kiemelési sorrend és a 12 párharc sorsolása, kézi győztes továbbvitele); 186/186 teszt, `tsc` tiszta,
    build sikeres, lint 52 jelzés, a komponens jelzései ugyanazok (egyik sem az érintett kódon). Összevetés az
    F0 eszközével, egyszerre futtatva: a 7 Export MD bájtra azonos a `d1f5080`-nal; mivel a projekció nincs az
    exportokban, az Előrejelzés tab szövege (Alap és Upset-figyelő forgatókönyv) is összevetve – azonos,
    konzolhiba egyik verzióban sincs.
  - [x] **F2b – `pregameOptimalLineup` ✓ (2026-11-18):** szkripttel, a törzs 2 szóközzel beljebb húzva, egyébként
    bájtra azonosan (ellenőrizve) az új `lib/pregame-optimal-lineup.ts`-be (`buildPregameOptimalLineup`; nem
    `@core`): szerepkör-kiosztás (PG–C), jelöltötösök, egyéni profil z-pontok, szezonos Kosarstat ötös / páros /
    hármas minta, kezdő- és rotációs prior, matchup-igény (periméter / festék / labdabiztonság), center-prior
    felülírás. A komponensben eddig lokális `PregameOptimalLineupCandidate` / `PregameOptimalLineupResult` típus
    vele költözött. 15 788 → 15 128 sor. Tesztek: `tests/pregame-optimal-lineup.test.ts` (4 eset kis kereten:
    hiányzó riport / kis keret, PG–C szerepsorrend és semleges matchup minta nélkül, matchup-súlyok kézzel számolva
    a riport jelzéseiből, a szezonos ötösminta + kezdők előre hozzák a cserét tartalmazó ötöst); 190/190 teszt,
    `tsc` tiszta, build sikeres, lint jelzésenként azonos az F2a utánival. Összevetés egyszerre futtatva: a 7 Export
    MD bájtra azonos a `d1f5080`-nal; mivel az optimális ötös nincs az exportban, a Pre-game tab teljes szövege
    (benne az „Ajánlott kezdő ötös” kártya) DEAC és Alba ellen is összevetve – azonos, konzolhiba nincs.
  - [x] **F2c – `postgameReport` ✓ (2026-11-18):** szkripttel, a törzs 2 szóközzel beljebb húzva, egyébként bájtra
    azonosan (ellenőrizve) az új `lib/postgame-report-builder.ts`-be (`buildPostgameReport`; nem `@core`, a `@core`
    `lib/postgame-report.ts` változatlan): csapat- és ellenfél-box a meccssorokból, játékosbontás (meccsbeli pozíció
    a Kosarstat lineup-slotból, kezdő-jelölés), szezonos összevetés, névillesztési jegyzetek, lineup-összefoglaló,
    leggyengébb mag, kezdő-split, on/off, Kosarstat-kontextus beolvasztása. Vele költözött a `LINEUP_MIN_SAMPLE_SECONDS`
    (a komponens is innen veszi) és a `mapPosition` (a `lib/season-raw-stats.ts`-be, a `mapPositionInfo` mellé);
    a komponens 6 feleslegessé vált importja törölve. 15 128 → 14 802 sor. Tesztek: `tests/postgame-report-builder.test.ts`
    (4 eset a valós ASE – Sopron box score-ral és Kosarstat lineup-oldallal: hiányzó csapat / meccs / box score,
    lineup nélkül box-összeg + explicit kezdők + pozíció-fallback, lineuppal kezdők és meccsbeli pozíció a
    lineupból + lineup-összefoglaló + leggyengébb mag + kezdő-split, ellenfél box score-ral); 194/194 teszt, `tsc`
    tiszta, build sikeres, lint jelzésenként azonos az F2b utánival. Összevetés egyszerre futtatva: a 7 Export MD
    bájtra azonos a `d1f5080`-nal, a Post-game tab teljes szövege a két rögzített meccsen is azonos, konzolhiba nincs.
  - [x] **F2d – `enrichedTeamAnalysis` ✓ (2026-11-18):** szkripttel, a törzs 2 szóközzel beljebb húzva, egyébként
    bájtra azonosan (ellenőrizve) az új `lib/team-analysis-enrichment.ts`-be (`buildEnrichedTeamAnalysis`; nem `@core`,
    a `@core` `lib/team-analysis.ts` változatlan): forma- (volatilitási sávok), clutch- (szezonos blokk, tartalékként a
    meccsé), dobástérkép- (minőségindex, zóna-jegyzetek), lineup- (top / bottom ötös ≥3 perc, páros, rotációs töréspont)
    és impact-profil (SOS-súlyozott net/40), bővített összefoglaló, akció-fókusz. Új szűk bemeneti típus a formára
    (`TeamFormSummaryInput`). 14 802 → 14 516 sor. Tesztek: `tests/team-analysis-enrichment.test.ts` (7 eset: hiányzó
    elemzés, adat nélküli profilok és jegyzetek, formasávok, clutch-forrás és tartalék, dobástérkép kézzel számolt
    minőségindexszel, valós ASE – Sopron lineup: top / bottom ötös, rotációs töréspont, SOS-súly, a keretszűrés); 201/201
    teszt, `tsc` tiszta, build sikeres, lint jelzésenként azonos. Összevetés egyszerre futtatva: a 7 Export MD bájtra
    azonos a `d1f5080`-nal, a Csapat tab teljes szövege is azonos, konzolhiba nincs. Lelet (nem javítva, a refaktor
    előtt is így volt): a szezonos lineup-összesítésen a rotációs töréspont „perce” a szezon összes ötösén halmozott
    másodpercből jön (pl. „~257.7. perc”), így meccsperc-ként nem értelmezhető – a H34 után külön döntés.
  - [x] **F2e – `playerAdvancedInsights` ✓ (2026-11-18):** szkripttel, a törzs 2 szóközzel beljebb húzva, egyébként
    bájtra azonosan (ellenőrizve) az új `lib/player-advanced-insights.ts`-be (`buildPlayerAdvancedInsights`, a kimenet
    típusa `PlayerAdvancedInsights`; nem `@core`): dobásminőség vs. értékesítés, clutch-identitás, lineup on/off és
    páros, szerepkör-hatékonyság, döntésminőség, stabilitás, matchup, terhelés, blokk-verdiktek, küszöb-magyarázatok,
    edzői fókusz. Vele költözött a `ROLE_MIN_GAMES_FOR_VERDICT`, `IMPACT_MIN_COVERAGE`, `IMPACT_NOISE_NET40` (az F1b
    szerint; a komponens a két elsőt innen importálja), a `formatNullableNumber` a közös
    `lib/season-comparison-helpers.ts`-be került; a komponens 4 feleslegessé vált importja törölve. 14 516 → 13 895 sor.
    A meglévő `exhaustive-deps` jelzés (a `seasonKosarstatLineupTeam` hiányzik a függőséglistáról, így csak a lineup
    változásakor a blokk nem számol újra) 1:1 megmaradt, a hívásnál kommenttel jelölve – a javítás viselkedésváltozás,
    a H34 után külön döntés. **Javítva ✓ (2026-12-06, felhasználói döntés):** a `usePlayerSeasonModel` memo
    függőséglistáján már szerepel a `seasonKosarstatLineupTeam` (state, stabil referencia), így a lineup on/off és
    páros blokk a szezonos lineup megérkezésekor frissül; a jelölő komment törölve, a fájlon nincs `exhaustive-deps` jelzés. Tesztek: `tests/player-advanced-insights.test.ts` (5 eset kézzel számolt, egyforma
    meccsekből: szezon TS / PPP / TO% összegből, döntésindex, stabilitás, szerepkör; kis minta → verdikt nélkül;
    dobásminőség a térképből és a lefedettség; lineup on/off a 80%-os lefedettségi küszöbbel); 206/206 teszt, `tsc`
    tiszta, build sikeres, lint jelzésenként azonos. Összevetés egyszerre futtatva: a 7 Export MD bájtra azonos a
    `d1f5080`-nal, a Játékos tab teljes szövege mindkét rögzített játékosnál azonos, konzolhiba nincs.
  - Az F1d-ben jelzett típusduplikáció (`ShotZoneKey` / `ShotZoneStats` / `ShotProfileSummary` a `lib/shot-profile.ts`-ben
    és a `@core` `lib/pregame-scouting.ts`-ben) az F2-ben nem lett összevonva: a `@core` fájl módosítása mobil
    szinkront igényelne, ami túlmegy a belső refaktoron – a H34 után külön döntés.
- [x] **F3 – betöltő effektek custom hookba (state + effect együtt) ✓ (2026-12-06, 13 895 → 11 902 sor):** `useKosarstatPostgame` (790 soros
  effekt + 10 state), szezonos Kosarstat clutch / lineup, szezonos dobássorok, projekció inputok,
  post-game dobáskontextus, narratíva-betöltők. Al-fázisok (mindegyik külön commit): F3a `useKosarstatPostgame`,
  F3b szezonos Kosarstat clutch + lineup, F3c szezonos dobássorok (csapat / ellenfél / engedett / liga / játékos)
  + post-game dobáskontextus, F3d projekció inputok, F3e narratíva- és kézi riport-betöltők. Szabály: a hook a
  régi effekt helyén hívódik (az effektek sorrendje változatlan), a state-ek és az effekt bájtra azonosan
  költöznek; ha egy kiköltözött state-et a hívás előtti `useMemo` olvas, a hívás helye ehhez igazodik.
  - [x] **F3a – `useKosarstatPostgame` ✓ (2026-12-06):** szkripttel, bájtra azonosan (az effekt 789 sora és a 10
    state-sor `diff`-fel ellenőrizve) az új `hooks/season-comparison/useKosarstatPostgame.ts`-be: meccsoldal-keresés,
    negyedek, csapat-mutatók, pontforrások, negyedenkénti box, cserék, clutch-kontextus, lineup-elemzés, betöltés-jelző.
    Bemenet: `resolvedSeasonId`, `resolvedTeamId`, `selectedGameId`, `selectedGameForPostgame`,
    `selectedTeamNameForPostgame` és a két névaláírás (a függőséglista változatlan). A hook a régi effekt helyén hívódik;
    a kiköltözött state-eket a hívás előtt semmi nem olvassa, a setterek csak az effektben voltak. A csak itt használt
    `normalizeSearchText` / `toDateSearchVariants` / `toIsoDateString` a közös `lib/season-comparison-helpers.ts`-be
    került (3 új teszt a `tests/season-comparison-helpers.test.ts`-ben); a komponens 10 feleslegessé vált importja
    törölve. 13 895 → 13 058 sor. Ellenőrzés: `tsc` tiszta, 209/209 teszt, build sikeres, lint szabályonként azonos
    (a hook fájl jelzés nélkül). Összevetés egyszerre futtatva (újraépített `d1f5080` worktree): a 7 Export MD bájtra
    azonos, a Post-game tab teljes szövege a két rögzített meccsen is azonos, konzolhiba nincs.
  - [x] **F3b – szezonos Kosarstat clutch + lineup ✓ (2026-12-06):** szkripttel, bájtra azonosan (a két szomszédos
    effekt 437 sora és az 5 state-sor `diff`-fel ellenőrizve) az új `hooks/season-comparison/useSeasonKosarstatContext.ts`-be:
    a csapat clutch-meccsei és szezonos clutch-összesítése (`seasonKosarstatClutch`, `…ClutchGames`, `…ParsedClutchGames`),
    a lineup-oldalak szezonos összesítése (`seasonKosarstatLineupTeam`, `…LineupGames`). Bemenet: `allPlayers`,
    `resolvedSeasonId`, `resolvedTeamId`, `selectedPlayerId`, `selectedTeamNameForPostgame` (mindkét effekt
    függőséglistája változatlan, sorrendjük is). A hook a régi effektek helyén hívódik, a state-eket előtte semmi nem
    olvassa. A komponens 7 feleslegessé vált importja törölve. 13 058 → 12 618 sor. Új tiszta függvény nem keletkezett,
    így új teszt sem (a parserek tesztje az F1b-ből). Ellenőrzés: `tsc` tiszta, 209/209 teszt, build sikeres, lint
    szabályonként azonos. Összevetés egyszerre futtatva: a 7 Export MD bájtra azonos a `d1f5080`-nal, és mivel a szezonos
    clutch / lineup a Játékos, Csapat, Pre-game és Post-game tabot is táplálja, mind a 7 export mellett az adott tab
    teljes szövege is azonos; konzolhiba nincs.
  - [x] **F3c – szezonos dobássorok + post-game dobáskontextus ✓ (2026-12-06):** szkripttel, bájtra azonosan (a 6 effekt
    292 sora, a 6 state-sor és a `ShotRawRow` típus ellenőrizve) az új `hooks/season-comparison/useSeasonShots.ts`-be.
    Mivel az effektek a komponens 4 pontján futottak, 4 hook lett, mindegyik a régi effekt helyén hívva (sorrend és
    függőséglisták változatlanok): `useTeamOpponentSeasonShots` (csapat, ellenfél, mindkettő ellen engedett dobások – 3
    szomszédos effekt), `useLeagueSeasonShots`, `usePlayerSeasonShots`, `usePostgameShotContext`. Az utóbbi állapotát a
    `postgameShotScatterData` `useMemo` a régi effekt előtt olvasta, ezért a szabály szerint a hívás e `useMemo` elé került,
    a `selectedGame` memóval együtt (így 4 független – csak saját state-et állító – effekt elé fut). A komponens 2
    feleslegessé vált importja (`fetchAllRows`, `PostGameShotMapContext`) törölve. 12 618 → 12 329 sor. Új tiszta függvény
    nem keletkezett, így új teszt sem. Ellenőrzés: `tsc` tiszta, 209/209 teszt, build sikeres, lint szabályonként azonos
    (34 jelzés, a hook fájl jelzés nélkül). Összevetés (a két verzió közvetlenül egymás után, a frissített munkamenettel):
    a 7 Export MD és a Játékos / Csapat / Pre-game / Post-game tab teljes szövege bájtra azonos a `d1f5080`-nal,
    konzolhiba nincs. Tanulság az eszközhöz: a lejárt munkamenet frissítő tokenje egyszer használatos, ezért a két verzió
    párhuzamos futtatásakor az egyik kijelentkezik; és a portot foglaló korábbi `next start` újraépítés után 500-at ad.
  - [x] **F3d – projekció inputok ✓ (2026-12-06):** szkripttel, bájtra azonosan (az effekt 90 sora, a 4 state és a
    `SeasonFixture` típus ellenőrizve) az új `hooks/season-comparison/useProjectionInputs.ts`-be (`useProjectionInputs`):
    a szezon legfrissebb tabellája (üres esetén a `season_id` nélküli legacy tabella, `usedLegacyStandingsFallback`
    jelzéssel), a hátralévő (`scheduled` / `postponed`) és a lejátszott menetrend, 2 perces `setInterval` frissítéssel.
    Bemenet: `resolvedSeasonId` (a függőséglista változatlan). A hook a régi effekt helyén hívódik, a state-eket előtte
    semmi nem olvassa. A `SeasonFixture` típus a hookkal költözött (exportálva), a komponens feleslegessé vált
    `StandingsSnapshotRow` importja törölve. 12 329 → 12 224 sor. Új tiszta függvény nem keletkezett, így új teszt sem.
    Ellenőrzés: `tsc` tiszta, 209/209 teszt, build sikeres, lint szabályonként azonos (34 jelzés, a hook fájl jelzés
    nélkül). Összevetés (egymás után futtatva): a 7 Export MD és a 4 tab szövege bájtra azonos a `d1f5080`-nal; mivel a
    projekció nincs az exportokban, az Előrejelzés tab teljes szövege mindhárom forgatókönyvben (Alap, Forma-követő,
    Upset-figyelő) is összevetve – azonos, konzolhiba nincs.
  - [x] **F3e – narratíva- és kézi riport-betöltők ✓ (2026-12-06):** szkripttel, bájtra azonosan (a 6 effekt 349 sora és a
    16 state-sor ellenőrizve) az új `hooks/season-comparison/useTextReportLoaders.ts`-be, 3 hookba, mindegyik a régi effektek
    helyén hívva (sorrend és függőséglisták változatlanok): `usePlayerTextReports` (játékos szezon-narratíva + kézi elemzés),
    `useTeamTextReports` (csapat-narratíva stílus szerinti riporttípussal és régi `season` tartalékkal + kézi elemzés),
    `useGameTextReports` (pre-game reset-effekt, pre-game szöveg meccs- vagy csapatpár-kereséssel és legacy tartalékkal,
    összevont post-game szöveg, a két kézi meccs-elemzés). Eltérés az F3a–d mintájától (felhasználói döntés, 2026-12-06): a
    state-eket a generáló (`handleGenerate*`) és mentő (`handleSaveManual*`) handlerek és két reset-effekt is írják, ezért a
    hookok a settereket is visszaadják (csak azokat, amiket a komponens használ; az `isLoadingTextReport` setterét csak az
    effekt) – a generálás és mentés az F4 `useTextReports`-ában költözik. A két reset-effekt (`setPregameSaveStatus`,
    `setPlayerNarratives`) függőséglistájába a hookból kapott setter bekerült: a `useState`-setter identitása stabil, így
    viselkedésváltozás nincs, de custom hookon át az `exhaustive-deps` ezt nem látja. A hookok a nézet-típusokat a
    `components/season-comparison/types.ts`-ből importálják. A komponensben feleslegessé vált a `supabase` érték-import
    (a korábbi `type Database` jelzés marad) és 2 típusimport. 12 224 → 11 902 sor. Ellenőrzés: `tsc` tiszta, 209/209 teszt,
    build sikeres. Lint: `no-unused-vars` és `exhaustive-deps` azonos; `set-state-in-effect` 17 → 12 + 4 a hookban (a
    `setPregameSaveStatus` reset-effektet custom hookos setterrel a szabály már nem ismeri fel); a React Compiler
    `preserve-manual-memoization` „Compilation Skipped” jelzései 12 → 74 – a compiler nincs telepítve / bekapcsolva,
    futásidejű hatás nincs, az F1c / F1d óta ismert módon a modulszerkezettől függően ingadozik. Összevetés (egymás után
    futtatva): a 7 Export MD, a 4 tab és az Előrejelzés tab mindhárom forgatókönyve bájtra azonos a `d1f5080`-nal, konzolhiba
    nincs; a rögzített 2026/27-es mintán AI-narratíva nincs (csak a csapat és a DEAC-meccs kézi elemzése), ezért kiegészítő
    minta 2025/26-ból: BLUIETT Trevon Nykee szezon-narratívája, a Csapat tab mindhárom narratíva-stílusa, a Kaposvár elleni
    pre-game szöveg (csapatpár-keresés) és a 2026-05-14-i Kaposvár-meccs összevont riportja – mind betöltődött és azonos.
    Az egyetlen eltérő sor a `body` végén a Recharts rejtett `recharts_measurement_span` mérő-eleme (a legutoljára megmért
    felirat; értéke a mérési sorrendtől függ, a korábbi futásokban is változott) – nem az alkalmazás tartalma.
- [x] **F4 – szekció modell-hookok ✓ (2026-12-06, 11 902 → 7 538 sor):** `useProjectionModel` (what-if state-tel), `usePregameModel`,
  `usePostgameModel`, `usePlayerSeasonModel`, `useTextReports` (generálás, a 4 `handleSaveManual*`), `useTeamAnalysisModel` (F4f).
  Névütközés figyelendő: a `hooks/useTeamSeasonModel.ts` már létezik; a lib aliasok (`buildTeamBenchmarks as …`).
  Al-fázisok (mindegyik külön commit): F4a `useProjectionModel`, F4b `usePregameModel`, F4c `usePostgameModel`,
  F4d `usePlayerSeasonModel`, F4e `useTextReports`, F4f `useTeamAnalysisModel`. Szabály (az F3-ból): a blokkok szkripttel, bájtra azonosan
  költöznek, a hook a régi blokk helyén hívódik; a csak a blokkot kiszolgáló state-ek és reset-effektek a hookkal mennek.
  - [x] **F4a – `useProjectionModel` ✓ (2026-12-06):** szkripttel, bájtra azonosan (a 9 state-sor, a 2 reset-effekt
    és a 636 soros memo- / handler-blokk ellenőrizve) az új `hooks/season-comparison/useProjectionModel.ts`-be:
    forgatókönyv (`projectionScenario`), what-if (hazai előny, logisztikus osztó, csapatonkénti korrekció és
    beviteli mezői), kiválasztott projekció-csapat, kézi meccs- és párharc-győztes felülírás; a szezon- és
    csapatváltáskori reset-effekt; csapatforma, ellenfél-erősség, menetrend-erősség, egymás elleni mérleg,
    csapat-erősség, hátralévő meccsek, várható tabella, rájátszás, a kiválasztott csapat kivonatai, a 7 handler.
    Bemenet: `allTeams`, `resolvedSeasonId`, `resolvedTeamId`, a `useProjectionInputs` 3 kimenete, `teamSeasonStats`,
    `playerGameStats`, `playerTeamMap`, `recentGameIdsByTeam`, `leagueGameScores` és a `MIN_RECENT_GAMES_TEAM`
    (paraméterként, hogy a függőséglisták bájtra azonosak maradjanak; a pre-game is használja). A hook a régi blokk
    helyén hívódik; a `headToHeadByPair` (pre-game), `scheduleStrengthByTeamKey` (csapatelemzés) és
    `opponentQualityByTeamKey` (játékos blokkok) is a hook kimenete. Eltérés: a 2 reset-effekt a hookkal a blokk
    helyére került, így a köztük lévő – projekció-state-et nem olvasó, csak saját state-et állító – effektek után
    fut (egymáshoz viszonyított sorrendjük változatlan; az F3c-hez hasonló, viselkedésváltozás nélküli eset). A
    komponens 6 feleslegessé vált `playoff-projection` importja törölve. 11 902 → 11 286 sor. Új tiszta függvény
    nem keletkezett, így új teszt sem. Ellenőrzés: `tsc` tiszta, 209/209 teszt, build sikeres. Lint: `no-unused-vars`
    és `exhaustive-deps` azonos; `set-state-in-effect` 12 → 10 + 2 a hookban (a 2 reset-effekt); a React Compiler
    `preserve-manual-memoization` jelzései 74 → 69 (ismert ingadozás, futásidejű hatás nincs). Összevetés (egymás
    után futtatva, a meglévő `d1f5080` buildből): a 7 Export MD, a 4 tab és az Előrejelzés tab mindhárom
    forgatókönyve (Alap, Forma-követő, Upset-figyelő) bájtra azonos, konzolhiba nincs.
  - [x] **F4b – `usePregameModel` ✓ (2026-12-06):** szkripttel, bájtra azonosan (7 darab, mindegyik a hook fájlban
    szövegként megtalálva) az új `hooks/season-comparison/usePregameModel.ts`-be: a fül 11 state-je (forma-súlyozás,
    hiányzók és „keret ellenőrizve”, stílus-súlyok, hatékonysági what-if, hiányzó-választók), a 2 hiányzó-kapcsoló
    handler, a keret-opciók, a csapat- / ellenfélváltáskori 2 reset-effekt, a hiányzó-nevek és -kontextus, a
    legutóbbi egymás elleni meccs (`HeadToHeadGame` típussal és a modul-szintű `HEAD_TO_HEAD_MATCH_WINDOW_MS`-sel) és a
    történeti nézet kizárt meccsei, végül a teljes pregame blokk (aggregátumok, keretek, mérkőzés-kontextus, riport,
    a debug-log és a hatékonysági baseline-szinkron effekt, kulcsjátékos-ujjlenyomatok, H2H, matchupok, kezdőötös,
    játékterv-blokkok, `postgamePregameXFactorContext`). 32 bemenet (a `MIN_PREGAME_GAMES*` / `MIN_RECENT_GAMES_TEAM`
    paraméterként, a függőséglisták miatt), 40 kimenet. A hook a fő blokk helyén hívódik; mint az F4a-ban, a 2
    reset-effekt a hookkal később fut, mint eredetileg – a köztes effektek pre-game state-et nem olvasnak, egymáshoz és
    a blokk 2 effektjéhez viszonyított sorrendjük változatlan. A komponens 27 feleslegessé vált importja törölve.
    11 286 → 9 764 sor; a hook 1 739 sor (az F5 „~1 000 sor” célja fölött – a hook további bontása, pl. keret-aggregátumok
    vs. riport / matchup, az F5 után külön döntés). Új tiszta függvény nem keletkezett, így új teszt sem. Ellenőrzés:
    `tsc` tiszta, 209/209 teszt, build sikeres. Lint: `no-unused-vars` azonos; `exhaustive-deps` 3 → 1 + 2 a hookban (a
    `buildPregameKeyPlayerFingerprints` két ismert jelzése), `set-state-in-effect` 10 → 7 + 3 a hookban; a React
    Compiler jelzések 69 → 42 (ismert ingadozás). Összevetés (egymás után futtatva): a 7 Export MD, a 4 tab, az
    Előrejelzés tab 3 forgatókönyve és egy új pre-game interakciós export (Alba ellen: forma-súlyozás, saját hiányzó
    RÉVÉSZ Ádám, ellenfél „keret ellenőrizve”) bájtra azonos a `d1f5080`-nal, konzolhiba nincs.
  - [x] **F4c – `usePostgameModel` ✓ (2026-12-06):** szkripttel, bájtra azonosan (4 darab a hook fájlban szövegként
    megtalálva) az új `hooks/season-comparison/usePostgameModel.ts`-be: a fül 18 state-je és a `LINEUP_FILTER_ALL`
    (páros / hármas választó, ötös-szűrők, dobástérkép játékosszűrő, pontok / hőtérkép / kontraszt / mód, „Kosarstat
    only”, döntő tényező és zóna lenyitás), a lineup-váltáskori reset-effekt, a meccs dobáspontjai, játékos-opciói és
    szűrt pontjai az érvénytelen szűrőt visszaállító effekttel, végül a teljes post-game blokk (ellenfél-összegek,
    benchmarkok, Kosarstat-kontextus, riport, lineup-elemzés és -export, kombók, ötös-szűrés a pozíció-szűrő-effekttel,
    döntő tényezők, zóna- / tényező-lenyitás, Export MD kiegészítők, megjelenített erősségek / problémák / fókusz). 22
    bemenet (a `useKosarstatPostgame` kimenetei, `postgamePregameXFactorContext`, `postgameShotContext` stb.), 59
    kimenet. A modul-szintű `buildPlayerTrendRows` + `PlayerTrendRow` + `PLAYER_TREND_MIN_GAMES` a post-game exportot és
    a játékos-trend kártyát is kiszolgálja, ezért az új `lib/player-trend-rows.ts`-be került (csak `export` előtag; nem
    `@core`), unit teszttel: `tests/player-trend-rows.test.ts` (6 eset, kézzel számolt TS% / USG% / VAL/36, `limit`,
    `playedOnly`, `untilTime`, dátum nélküli meccs). A hook a fő blokk helyén hívódik; a lineup-reset és a dobásszűrő
    effekt a hookkal később fut (a köztes effektek post-game state-et nem olvasnak; a két lineup-effekt – reset, majd
    pozíció-szűrő – egymáshoz viszonyított sorrendje változatlan). A döntő tényező kiválasztását szinkronizáló effekt a
    szülőben maradt (az eredeti helyén, a játékos-trend effekt után), függőséglistájába az F3e mintájára bekerült a
    hookból kapott, stabil `setSelectedPostgameFactor`. A komponens 19 feleslegessé vált importja törölve. 9 764 → 9 180
    sor. Ellenőrzés: `tsc` tiszta, 215/215 teszt, build sikeres. Lint: `no-unused-vars` és `exhaustive-deps` azonos;
    `set-state-in-effect` 7 → 3 + 3 a hookban (a szülőben maradt tényező-effektet a hookos setterrel a szabály már nem
    ismeri fel); React Compiler jelzések 42 → 39. Összevetés (egymás után futtatva): a 7 Export MD, a tabok, az
    Előrejelzés 3 forgatókönyve, a pre-game interakciós export és két új post-game interakciós állapot (DEAC – ASE:
    Hármas kombó + FG% hőtérkép, majd „Kosarstat only: BE”; mindkettő ténylegesen eltér az alapnézettől) bájtra azonos
    a `d1f5080`-nal, konzolhiba nincs.
  - [x] **F4d – `usePlayerSeasonModel` ✓ (2026-12-06):** szkripttel, bájtra azonosan (7 darab a hook fájlban szövegként
    megtalálva) az új `hooks/season-comparison/usePlayerSeasonModel.ts`-be: az érkező játékos 10 state-je, a játékoslista
    szűrése, a kiválasztott játékos és meccssorai, az export „Utolsó meccsek” sorai, a játékos dobásprofilja és zónái, az
    utolsó 5 meccs, a nyers / normalizált szezonstat, a szezon-áttekintés, az elemzés és a haladó blokkok, az érkező játékos
    mezőkezelése, Eurobasket-importja (`authFetch`) és elemzése, a hasonló játékosok, az utolsó-5 grafikon, a haladó
    betekintések, a jogosult minta és az AI-kontextus. Effekt nincs benne, így a hook helye szabad: a `usePostgameModel`
    után hívódik (bemenete az `activeKosarstatTeamAnalysis`; a szöveggeneráló handlerek, amelyek a kimenetét olvassák,
    utána jönnek). A közös `benchmarks` és `rolesByPlayerId` (pre- / post-game bemenet) a szülőben maradt. 15 bemenet,
    31 kimenet. Modul-szintű segédek (csak `export` előtaggal): a `round` (nem véges értékre 0 – eltér a `roundValue`-tól,
    a JSX is használja) a `lib/season-comparison-helpers.ts`-be, a `SKILL_LABELS_HU` (a JSX is használja) a
    `components/season-comparison/ui-helpers.tsx`-be, a csak itt használt `buildSimilarityReason` a hook modulba. Teszt:
    `round` eset a `tests/season-comparison-helpers.test.ts`-ben. A komponens 14 feleslegessé vált importja törölve.
    9 180 → 8 670 sor. Ellenőrzés: `tsc` tiszta, 216/216 teszt, build sikeres. Lint: `no-unused-vars` azonos;
    `exhaustive-deps` 1 → 0 + 1 a hookban (a `playerAdvancedInsights` ismert `seasonKosarstatLineupTeam` jelzése);
    React Compiler jelzések 39 → 29. Összevetés (egymás után futtatva): az eddigi 24 kimenet és egy új érkező-játékos
    állapot (Játékos tab, a panel lenyitva, „Meccsek” = 20) bájtra azonos a `d1f5080`-nal, konzolhiba nincs.
  - [x] **F4e – `useTextReports` ✓ (2026-12-06):** szkripttel, bájtra azonosan (5 darab a hook fájlban szövegként
    megtalálva) az új `hooks/season-comparison/useTextReports.ts`-be: a generálás / mentés 10 state-je (a csapat-riport
    betöltő bemenetét adó `teamNarrativeStyle` és a csapat-export `isExportingTeamSeason` a szülőben maradt), a 4 kézi
    riport szövege, mentés-állapota és `handleSaveManual*` handlere, a `formatGeneratedAt` / `latestGameDate` /
    `isReportStale` segédek, a generálhatósági jelzők, a 2 reset-effekt (meccs- / ellenfélváltás) és a 8 generáló handler
    (pre-game szöveg, összevont meccs-riport, csapat-narratíva, játékos-részlet kapcsoló, játékos szezon-narratíva
    generálás és mentés, játékos meccs-narratíva egyenként és mind). A `useTextReportLoaders` betöltő hookjai (F3e) a
    szülőben maradtak a helyükön; a handlerek az általuk visszaadott settereket paraméterként kapják. A hook a
    `useGameTextReports` után, a régi blokk helyén hívódik, így a 2 reset-effekt helye és az effektek sorrendje változatlan.
    46 bemenet (a típusok a forrás-hookok `ReturnType`-jából), 39 kimenet. A komponens 3 feleslegessé vált importja
    törölve. 8 670 → 8 167 sor. Új tiszta függvény nem keletkezett, így új teszt sem. Ellenőrzés: `tsc` tiszta, 216/216
    teszt, build sikeres. Lint: `no-unused-vars` és `exhaustive-deps` azonos; `set-state-in-effect` 3 → 2 + 1 a hookban;
    React Compiler jelzések 29 → 1. Az F3e óta a teljes lint 113 → 39 jelzés (mind korábbi szabály). Összevetés (egymás
    után futtatva): a 25 fő kimenet (7 Export MD, tabok, Előrejelzés 3 forgatókönyve, pre-/post-game interakciós és
    érkező-játékos állapot), valamint az F3e 2025/26-os mintája (BLUIETT Trevon Nykee szezon-narratívája, a Csapat tab 3
    narratíva-stílusa, Kaposvár elleni pre-game, a 2026-05-14-i összevont post-game riport) bájtra azonos a
    `d1f5080`-nal, konzolhiba nincs. Generálást és kézi mentést az ellenőrzés nem indított (AI-hívás / adatbázis-írás);
    a handlerek bájtra azonosak.
  - [x] **F4f – `useTeamAnalysisModel` ✓ (2026-12-06, felhasználói döntés: „szervezd ki a csapat-modellt is”):**
    szkripttel, bájtra azonosan (a 9 darab a hook fájlban, a 3 trend-darab a `usePostgameModel`-ben, a 6 konstans és a
    `buildTeamGameMetrics` `export` előtaggal a lib-ben szövegként megtalálva) az új
    `hooks/season-comparison/useTeamAnalysisModel.ts`-be (a `hooks/useTeamSeasonModel.ts` névütközés miatt ezen a
    néven): a csapat szezon-export (`isExportingTeamSeason` + `exportTeamSeasonMd`), a dobászóna-sorok, a liga-relatív
    zónák, a hőtérkép, a taktikai gyengeségek, a benchmark / normalizálás / `analyzeTeamSeason`, a csapatforma teljes
    blokkja (meccsmutatók, formasor, összegzés, grafikon, volatilitás, szakaszok, konzisztencia, `displayTeamAnalysis`),
    a `rolePlayersByRole` és a kiegészített `effectiveTeamAnalysis`. Effekt nincs benne. 24 bemenet (a típusok a
    forrás-hookok `ReturnType`-jából), 12 kimenet. A közös aggregátumok (`teamSeasonStats`, `selectedTeamStats`,
    meccs-térképek, liga-dobásösszegzés) a szülőben maradtak, mert a projekció, a Pre-game és a Post-game is használja
    őket; a `teamNarrativeStyle` / `teamNarrativeReportType` szintén (a riport-betöltő bemenete). A Post-game fül
    játékos-trendkártyája (`selectedTrendPlayerId` state, USG–TS buborék, trendjátékos-sorok, a riporthoz igazító effekt)
    a `usePostgameModel`-be került – az effekt a hook végére, a szülőbeli helye után nem következett más effekt, így a
    sorrend változatlan. Az új `lib/team-form-metrics.ts`: `buildTeamGameMetrics` és a `RECENT_GAMES_WINDOW` /
    `TEAM_FORM_*` konstansok (a JSX a `TEAM_FORM_ROLLING_WINDOW`-t importálja). Teszt: `tests/team-form-metrics.test.ts`
    (4 eset: kézzel számolt tempó / 3P% / TOV-arány / eFG% / TS% / PPP, üres és hiányzó mezők, csak büntető, küszöbök).
    A komponens 12 feleslegessé vált importja törölve. 8 167 → 7 538 sor (a JSX a 996. sortól). Ellenőrzés: `tsc`
    tiszta, 220/220 teszt, build sikeres. Lint: a teljes szám 39 → 39, szabályonként azonos; a trend-effekt
    `set-state-in-effect` jelzése a szülőből a `usePostgameModel`-be költözött. Összevetés (egymás után futtatva): a 25
    fő kimenet bájtra azonos a `d1f5080`-nal, konzolhiba nincs. A post-game / Előrejelzés tab-szövegben az egyetlen
    eltérő sor ismét a Recharts rejtett `recharts_measurement_span` mérő-eleme (ugyanabban a pillanatban mindkét
    verzióban „25”, a futás végén a mérési sorrendtől függően más) – nem az alkalmazás tartalma.
  - Az F4 összegzése: az F4f után a szülőben ~1 000 sor maradt a JSX előtt (közös csapat-aggregátumok, dobás-
    összegzések, a betöltő és modell-hookok hívása, néhány megjelenítési segéd) a ~6 540 soros JSX mellett. A
    `usePregameModel` 1 739 sor (a „~1 000 sor” cél fölött) – bontása külön döntés (a felhasználó nem kérte).
- [ ] **F5 – JSX szekciók komponensbe:** Előrejelzés → Csapat → Játékos → Pre-game → Post-game sorrendben,
  props = modell-hook objektum + setterek; nagy szekciókon belül alkártyák (`PregameOptimalLineupCard`,
  `PostgameLineupExplorer`, `IncomingPlayerCard`, `ManualReportEditor`). Cél: egy fájl se ~1 000 sor fölött.
  Al-fázisok (mindegyik külön commit): F5a Előrejelzés, F5b Csapat, F5c Játékos, F5d Pre-game, F5e Post-game.
  Szabály: a JSX szkripttel, egyetlen egységes behúzás-eltolással költözik (az eltolás visszaadása után bájtra azonos a
  HEAD-del); a komponens a modell-hook visszatérési objektumát kapja (`model`), és a törzs elején ugyanazokra a nevekre
  bontja, így a JSX változatlan; a szülőben a `const xModel = useXModel(...)` hívás után csak a még ott használt nevek
  bontódnak ki. A szekciót a szülő továbbra is a `show…Section` feltétellel rendereli.
  - [x] **F5a – `ProjectionSection` ✓ (2026-12-06):** az Előrejelzés fül kártyája (várható tabella, forgatókönyv,
    what-if panel, hátralévő meccsek győztes-felülírással, rájátszás-ág, magyarázat) az új
    `components/season-comparison/ProjectionSection.tsx`-be (509 sor; a JSX 449 sora −2 szóköz eltolással bájtra azonos).
    Props: `model` (a `useProjectionModel` teljes objektuma, a törzsben 30 névre bontva) és a `useProjectionInputs`
    `usedLegacyStandingsFallback` jelzése. Saját állapot nincs. A szülőben a projekció-modellből csak a Pre-game modell
    bemenetei (`opponentQualityByTeamKey`, `scheduleStrengthByTeamKey`, `headToHeadByPair`) bontódnak ki.
    7 538 → 7 060 sor. Ellenőrzés: `tsc` tiszta, 220/220 teszt, build sikeres, a lint változatlan (39). Összevetés
    (egymás után futtatva): a 25 fő kimenet (benne az Előrejelzés 3 forgatókönyve) és egy új what-if interakció
    (hazai delta +0,07, variancia −0,04, Atomerőmű SE +1,50 korrekció, majd Reset) bájtra azonos a `d1f5080`-nal,
    konzolhiba nincs.
  - [x] **F5b – `TeamSection` + 3 alpanel ✓ (2026-12-06):** a Csapat fül két kártyája (csapatelemzés + kézi
    csapat-riport) az új `components/season-comparison/TeamSection.tsx`-be (457 sor, fragmentként; a szülő a
    `showTeamSection` feltétellel rendereli, a kézi kártya saját `resolvedTeamId` feltétele megmaradt), a 806 soros
    fő kártya 3 szakasza alpanelbe: `TeamFormPanels.tsx` (forma + volatilitás, 233 sor), `TeamShotZonesPanel.tsx`
    (zónák, liga-relatív eltérés, hőtérkép, 162 sor), `TeamInsightProfiles.tsx` (taktikai gyengeségek, lineup / clutch /
    impact, dobástérkép, akció-fókusz, forma- és védekezési profil, 173 sor). A JSX szegmensenként egységes eltolással
    (0 / 8 / 10 / 8 szóköz) bájtra azonos a HEAD-del. Props: `model` (a `useTeamAnalysisModel` objektuma) + 14 név a
    riport-hookokból és a szülőből (`resolvedTeamId`, `teamSeasonShotSummary`, `teamNarrative`, `savedManualTeam`,
    `teamNarrativeStyle` + setter, `formatGeneratedAt`, `isReportStale`, a csapat-narratíva generálása és a kézi
    csapat-riport szövege / mentése); az alpanelek a modell típusából indexelt, név szerinti propokat kapnak
    (`TeamInsightProfiles.effectiveTeamAnalysis`: `NonNullable`, mert a szülő-JSX `effectiveTeamAnalysis &&` szűkítése
    a prop-határon elveszne). A csak itt használt `getPercentileColor` / `formatLeagueValue` a `TeamSection` modul-
    szintjére (2 szóköz eltolással azonos); a több szekció által használt `POSITION_LABELS`, `getPositionLabel`,
    `formatShotPct` `export` előtaggal a `components/season-comparison/ui-helpers.tsx`-be. A szülőben a csapat-modellből
    csak a Pre-/Post-game által használt 3 név bontódik ki. 7 060 → 6 167 sor. Ellenőrzés: `tsc` tiszta, 220/220 teszt,
    build sikeres, a lint változatlan (39). Összevetés (egymás után futtatva): a 25 fő kimenet, valamint a 2025/26-os
    narratíva-minta (a Csapat tab 3 narratíva-stílusa, BLUIETT szezon-narratíva, Kaposvár pre-game) bájtra azonos a
    `d1f5080`-nal, konzolhiba nincs.
  - [x] **F5c – `PlayerSection` + `PlayerAdvancedInsightsPanel` + `IncomingPlayerCard` ✓ (2026-12-06):** a Játékos
    fül elemzés-része (mintaszűrés-üzenet + a kiválasztott játékos rácsa: áttekintés, AI-narratíva, kézi riport,
    készség-indexek, utolsó meccsek, dobásprofil, hasonlók) az új `components/season-comparison/PlayerSection.tsx`-be
    (584 sor, fragmentként), benne a 327 soros haladó blokk a `PlayerAdvancedInsightsPanel.tsx`-be (359 sor); az
    érkező játékos `<details>` kártyája az `IncomingPlayerCard.tsx`-be (602 sor). A „Válassz játékost” üzenet és a
    „Fogalmak” lenyíló (22 sor) a szülőben maradt, mert a két játékos-blokk között más szekciók renderelődnek. A JSX
    szegmensenként egységes eltolással (0 / 6 / 2 szóköz) bájtra azonos a HEAD-del; a feltételekből csak a
    `showPlayerSection &&` előtag került a szülőbe. Props: `model` (a `usePlayerSeasonModel` objektuma) + 13 név a
    riport-hookokból (narratívák, kézi riport, szezon-narratíva generálás / mentés); az `IncomingPlayerCard` a `model`
    mellett a `benchmarks`-ot kapja; a `PlayerAdvancedInsightsPanel` `analysis` propja `NonNullable`. A csak itt használt
    `SKILL_SCORE_HELPERS_HU` a `PlayerSection` modul-szintjére. A szülő 38 feleslegessé vált importja / destrukturált
    neve törölve (a scratchpad `prune.py` az ESLint `no-unused-vars` listájából). 6 167 → 4 744 sor. Ellenőrzés: `tsc`
    tiszta, 220/220 teszt, build sikeres, a lint változatlan (39). Összevetés (egymás után futtatva): a 25 fő kimenet
    (2 játékos-export, érkező-játékos állapot) és a 2025/26-os narratíva-minta (BLUIETT szezon-narratíva is) bájtra
    azonos a `d1f5080`-nal, konzolhiba nincs.
  - [x] **F5d1 – `PregameSection` + `PregameReportView` ✓ (2026-12-06):** a Pre-game fül két kártyája (ellenfél- /
    forma-választó, hiányzók, export, AI-szöveg + a kézi pre-game riport) az új
    `components/season-comparison/PregameSection.tsx`-be (412 sor, fragmentként, 0 szóköz eltolással); a fő kártyán
    belüli `{pregameReport && (() => { … })()}` (1 622 sor: 240 sor helyi kivonat + a riport JSX-e) a
    `PregameReportView.tsx` komponensbe, amelynek törzse az IIFE törzse 10 szóköz eltolással (bájtra azonos); a hívás
    helye `{pregameReport && <PregameReportView … />}`, a `pregameReport` prop `NonNullable`. Props: `model` (a
    `usePregameModel` objektuma) + 16 név (szülő: `allTeams`, `resolvedSeasonName`, `resolvedTeamId`, `selectedGameId`,
    `selectedOpponentTeamId` + setter; `useGameTextReports`: pre-game szöveg / hiba / meta, mentett kézi riport,
    mentés-állapot; `useTextReports`: időbélyeg, keresési cél, kézi szöveg / mentés, generálás) + a csapat-modell
    `effectiveTeamAnalysis`-e. A régóta nem használt `formatDelta` (lint `no-unused-vars`, változatlan szám) a
    `PregameReportView`-ba került. A szülő 35 feleslegessé vált importja / neve törölve. 4 744 → 2 775 sor. Ellenőrzés:
    `tsc` tiszta, 220/220 teszt, build sikeres, a lint változatlan (39). Összevetés (egymás után futtatva): a 25 fő
    kimenet (2 pre-game export, pre-game interakciós állapot) és a 2025/26-os narratíva-minta (Kaposvár pre-game)
    bájtra azonos a `d1f5080`-nal, konzolhiba nincs.
  - [x] **F5d2 – a `PregameReportView` alpanelekre bontása ✓ (2026-12-06):** a nézet 1 691 → 80 sor. A 240 soros
    helyi kivonat-blokk (címkék, esély-szöveg, profil-címkék, fókusz-súlyok, forgatókönyv- / kalibrációs / dobásprofil-
    grafikon adatok, kulcsjátékos-kártyák) bájtra azonosan a `components/season-comparison/pregame-report-view-data.ts`
    `buildPregameReportViewData()` tiszta függvényébe (323 sor; 9 bemenet a modellből, a JSX-ben használt 43 kivonatot
    adja vissza; a `PregameReportViewData` típus belőle), mert az alpanelek típusos propjaihoz kellett a kivonatok
    típusa; minden rendereléskor újraszámolódik, mint korábban az IIFE-ben. A visszatérési `div` 6 gyermek-szakasza
    0 szóköz eltolással, bájtra azonosan alpanelbe: `PregameOverviewPanel` (összkép, 282 sor), `PregameMatchupPanel`
    (játékstílus és dobástérkép-matchup, kulcsjátékosok, 435), `PregameFocusPanel` (interaktív modellezés, 136),
    `PregameEfficiencySandbox` (hatékonysági sandbox, 298), `PregameScenarioPanels` (forgatókönyv, kalibráció,
    poszt-összehasonlítás, 217), `PregameRiskPlayersPanel` (kockázatok, hiányzók, haladó mutatók, AI-szöveg, 257).
    Az alpanelek a `data` objektumot, szükség szerint a `model`-t és név szerinti propokat kapnak; a „Matchup réteg”
    címke a nézetben maradt. A szkópfüggő függőség-elemző (scratchpad `free2.py`) a `{...spread}` használatot nem
    látta – a `pregameXAxisProps`-ot a tsc jelezte, utólag pótolva. A régóta nem használt `formatDelta` a kivonat-
    függvénybe került (a lint száma változatlan). Ellenőrzés: `tsc` tiszta, 220/220 teszt, build sikeres, a lint
    változatlan (39). Összevetés (egymás után futtatva): a 25 fő kimenet (2 pre-game export, pre-game interakciós
    állapot) és a 2025/26-os narratíva-minta (Kaposvár pre-game) bájtra azonos a `d1f5080`-nal, konzolhiba nincs.
    Az optimális kezdőötös önálló kártyája (`PregameOptimalLineupCard`) nem vált szükségessé: a szövege az összképben,
    a modell a `usePregameModel`-ben van.
  - [x] **F5e – `PostgameSection` + `PostgameReportView` + 4 alpanel ✓ (2026-12-06):** a Post-game fül 3 kártyája
    (meccsválasztó + export + riport, szöveges mérkőzés-elemzés, kézi post-game riport) az új
    `components/season-comparison/PostgameSection.tsx`-be (318 sor, fragmentként, 0 eltolás); a riport
    `{postgameReport && (<div …>)}` blokkja a `PostgameReportView.tsx`-be (409 sor, 8 szóköz eltolás); ennek 4 nagy
    szakasza alpanelbe (8 szóköz eltolás): `PostgameKosarstatFlowPanel` (Kosarstat meccs-flow, 241),
    `PostgameLineupExplorer` (kezdő ötös, percek, ötösök szűrővel, párosok / hármasok, 421), `PostgameShotMapPanel`
    (dobástérkép-kontextus, pontdiagram, hőtérkép, zóna-lebontás, 455), `PostgamePlayerReportPanel` (játékoskártyák
    AI-narratívával, USG–TS buborék, játékos-trend, 298). Minden szegmens bájtra azonos a HEAD-del. A komponensek a
    `usePostgameModel` objektumát (`model`) és név szerinti propokat kapnak (Kosarstat: negyedbontás, betöltés-jelző;
    szülő: `games`, `selectedGameId` + setter, `selectedGame`, `resolvedSeasonName`, a Pre-game riport, a
    `renderUsageTsBubbleLabel` – ez a `bubbleLabelOffsets` memo miatt a szülőben maradt; riport-hookok: szöveges
    elemzés, kézi riport, játékos-narratívák). A csak itt használt modul-segédek: `formatPostgameValue` /
    `formatPostgameDelta` a nézetbe, `formatShotDeltaPp` / `shotDeltaTone` a dobástérkép-alpanelbe. A szülő 76
    feleslegessé vált importja / neve törölve. 2 775 → 916 sor. Ellenőrzés: `tsc` tiszta, 220/220 teszt, build
    sikeres, a lint változatlan (39). Összevetés (egymás után futtatva): a 25 fő kimenet (3 post-game export, post-game
    interakciós és Kosarstat-only állapot) és a 2025/26-os post-game narratíva-minta (2026-05-14) azonos a
    `d1f5080`-nal (mind a 6 narratíva-kimenet, a tab-szövegekkel együtt), konzolhiba nincs.
  - Az F5 összegzése: a `SeasonComparison.tsx` 7 538 → 916 sor (a H34 előtt ~16 100); a JSX 20 komponensben a
    `components/season-comparison/` alatt, mind 460 sor alatt. Egyetlen ~1 000 sor fölötti fájl maradt: a
    `hooks/season-comparison/usePregameModel.ts` (1 739 sor) – bontása nem volt a felhasználó kérése; a H34 lezárása
    előtt külön döntés – döntés (2026-12-06): nem bontjuk, a H34 lezárva. Következik a H35.
- Mobil jegyzet: nem kell (belső refaktor, `@core` változatlan).

**H33 – Post-game: negyedenkénti statisztikai bontás ✓ (2026-11-16)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói kérés: a post-game elemzésben a statisztikák negyedenkénti bontásban is nézhetők legyenek.
Felhasználói döntések: csapat + játékos bontás (perc / ± nélkül), külön kártya periódusválasztóval (a jelentés többi
része változatlan), az MD exportba csapatszintű táblázat. Sémaváltozás nincs.

- [x] **Parser:** új tiszta modul `lib/kosarstat-quarter-box.ts` – `parseKosarstatQuarterBox` a Kosarstat
  `game_events` eseménytáblájából periódusonként (N1–N4, H1…) és az egész meccsre csapat- és játékossort számol
  (pont, 2P, 3P, FT, T-lep, V-lep, gólpassz, eladott labda, labdaszerzés, blokk, fault). A rövidített eseménynév
  („Krnjajszki B.”) a sor játékosszűrő oszlopából teljes névre fordul; gólpassznál a két összefűzött nevet a
  rövidítések választják szét (`matchesAbbreviation`, most exportálva a `kosarstat-substitutions`-ből).
  `buildQuarterMatchupMetrics`: eFG%, TS%, Oliver TO rate, OREB%, FTM/FGA, közös birtoklás, ORtg / DRtg / Net (H12
  definíciók; képletek a `stat-formulas`-ból).
- [x] **Ellenőrzés valós adaton (44 ASE meccs, 2025/26 + 2026/27):** végeredmény 44/44; pont, 2P, 3P, FT, blokk,
  fault 44/44 egyezik a Hunbasket box score-ral; lepattanó és labdaeladás játékosszinten pontos (a csapatsor a
  csapat-lepattanót / -labdaeladást is tartalmazza); gólpassz – a büntetőhöz írt gólpasszal együtt, ahogy a box score
  is számol – 39/44 (max. −2); labdaszerzés 33/44 (±1). A Kosarstat nevek mind a 44 meccsen egyértelműen
  párosultak a box score-ral.
- [x] **UI:** `components/PostgameQuarterBreakdown.tsx` a Post-game jelentésben a Kosarstat meccs-flow blokk után:
  periódus-összesítő tábla, periódusválasztó, csapat-összevetés, játékostábla saját / ellenfél kapcsolóval (a saját
  nevek box score írásmóddal). Ha az eseménylista pontösszege eltér a végeredménytől, figyelmeztetés.
  A `SeasonComparison` a pontforrásokkal együtt, ugyanabból a letöltött eseménytáblából tölti (új lekérdezés nincs).
- [x] **MD export:** új „Negyedenkénti bontás” szakasz (`PostgameExportExtras.quarterBox`) – mutató- és
  box score-tábla periódusonként + összesítő, a saját csapat szemszögéből.
- [x] Teszt: `tests/kosarstat-quarter-box.test.ts` (9 eset); `node --import tsx --test tests/*.test.ts` 135/135,
  `tsc --noEmit` tiszta, `npm run build` sikeres, az érintett fájlokban új lint-jelzés nincs (a `SeasonComparison`
  korábbi jelzései változatlanok).
- [ ] Böngészős ellenőrzés (ASE – Alba Fehérvár 102–91: N1 18–24, N2 29–17, N3 30–29, N4 25–21; Teljes meccs ORtg
  132,5, DRtg 118,2) + új MD export.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-16-postgame-negyedek-h33.md`.

**H32 – Játékoselemzés: arányok összegből, verdikt-minta, export, szövegek (Chandler-lista) ✓ (2026-11-15)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói hibalista a Játékos elemzés felületéről és a játékos MD exportról (CHANDLER III. John Watson, 2026/27).

- [x] **A) Arányok összegből (rendszerszintű hiba):** a `SeasonComparison` `playerAdvancedInsights` blokkjai a
  meccsenkénti arányokat átlagolták (Döntésminőség AST/TO 1,55 a helyes 24/21 = 1,14 helyett; a Fáradás és a
  Matchup két részhalmazának TS%-a egyszerre a szezon-TS% fölött). Új közös segéd: `lib/player-game-aggregate.ts`
  `aggregatePlayerGames()` – TS% = ΣPTS / (2·(ΣFGA + 0,44·ΣFTA)), PPP, TOV%, AST/TO = ΣAST / ΣTO, eFG, középtáv-arány
  összegből. Ezt használja a szezon-referencia, a Szerepkör, a Döntésminőség, a Stabilitás gördülő ablaka és trendje,
  a Matchup és a Fáradás. (A Stabilitás szórásai továbbra is meccsenkéntiek – a szórás természeténél fogva.)
  Matchup: a csapatlisták nincsenek 3-ra vágva, a csoportok meccsszáma kiírva, a két csoportba nem került meccsek
  külön „Többi meccs” TS%-kal és ellenféllistával. Teszt: `tests/player-game-aggregate.test.ts`.
- [x] **B) Verdikt és minta:** Clutch – 3 meccs alatt nincs verdikt és szerep-következtetés, csak „Kevés adat”
  (`CLUTCH_MIN_GAMES_FOR_VERDICT`). Szerepkör – a legjobb TS csak a legalább 3 meccses csoportokból
  (`ROLE_MIN_GAMES_FOR_VERDICT`), minden csoport mintája kiírva; ha egy sem éri el, „Kevés adat”. Lineup on/off –
  a minta a játszott percekhez mérve (pl. 164 / 254 perc, 65%); 80% lefedettség alatt nincs verdikt
  (`IMPACT_MIN_COVERAGE`), a megbízhatóság a lefedettségből; a pozitív / negatív verdikt csak ±5 net/40 fölött
  (`IMPACT_NOISE_NET40`, korábban ±2). Stabilitás – skálamagyarázat (0 = egyenletes, 100 = hullámzó; magasabb =
  rosszabb) és a posztküszöbök. Dobásminőség – „Tényleges eFG” → „Dobástérkép-eFG”, a lefedettség kiírva
  (térkép / box score kísérlet és találat, %), 95% alatt figyelmeztető színnel. Limitáció – 1,5 alatti AST/TO mindig
  limitáció (`lib/player-analysis.ts`, `AST_TO_LIMITATION_THRESHOLD`). Teszt: `tests/player-analysis-h32.test.ts`.
- [x] **C) MD export (`playerSeasonToMd`):** a `PlayerStats.valuation` a meccsátlag (`avg_valuation`), az export mégis
  összesnek vette és újra osztotta (21,8 / 2,2 / VAL/36 3,1) → most 218 összes, 21,8 / meccs, 30,9 / 36. Az
  „Utolsó meccsek” tábla üres volt, mert a szezonlista játékosobjektumában nincs `gameHistory` – új opcionális
  `recentGames` paraméter, a `SeasonComparison` a játékos meccssoraiból adja (`selectedPlayerRecentGames`). A nem
  reprodukálható „Offenzív index” (130.00) és „Defenzív index” (90.2) – a DB `offensive_rating` /
  `defensive_rating` oszlopok meccsátlaga – helyett képlettel kiírt mutatók: `Pont / dobáskísérlet (PTS / (FGA +
  0,44·FTA))` és `Védekező akció / meccs (St + Bl + V-lep)`. Teszt: `tests/player-export-md.test.ts`.
- [x] **D) Szöveg és címke:** cirill `о`, `б` a „Mezőnydobás” szóban (`lib/player-analysis.ts`) javítva, teszt őrzi;
  „alapkontekstus” / „usage-kontekstus” → „…kontextus” (a felületen, a Frissítések szövegében és az AI-promptban); hátvéd poszton „Pontszerző hátvéd” / „Triplázó-védő hátvéd” a „csatár” helyett
  (`roleLabelForPosition`). Lineup névpárosítás: a „Legjobb páros” nevei a közös `resolvePlayerNames`
  (vezetéknév-alapú) illesztővel a játékos-adatbázis alakjára írva („Jay Jay CHANDLER” → „CHANDLER III. John Watson”).
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-15-jatekoselemzes-h32.md`.
- [x] **E) Telítődés (felhasználói döntés: percentilis + nyers érték):** a „Képesség pontszámok” nem beégetett
  korláttól 100-asok, hanem posztos percentilisek (a poszt legjobbja definíció szerint 100). A skála marad; új
  `PlayerAnalysis.skillBasis` (`buildSkillBasis`, `lib/player-analysis.ts`) adja képességenként a nyers alapot, a
  kártya kiírja („Nyers érték: 27.6 pont/36”), a magyarázat: „posztos percentilis, 100 = a poszt legjobbja”. Az
  export 130.00-as „offenzív indexe” a C) pontban megszűnt.
- [ ] Böngészős ellenőrzés (Chandler: Döntésminőség AST/TO 1,14; Fáradás / Matchup TS-ek a szezonérték két oldalán;
  Clutch „Kevés adat”; lineup 164 / 254 perc, verdikt nélkül; új MD export).

**H31 – Post-game riport: Fő ok, fókusz-sorrend, eFG egy sorban (ASE–Alba után) ✓ (2026-11-15)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói hibalista az ASE–Alba Fehérvár 102–91 post-game exportjából. Mind a `lib/postgame-report.ts`
(@core), a `lib/postgame-lineup-export.ts` és a `lib/export-to-md.ts` belső szabálya; új teszt:
`tests/postgame-report-h31.test.ts` (a meccs valós box score-jával).

- [x] **Fő ok ↔ Mi döntötte el ellentmondás (hiba):** a „Fő ok” a ratingek szezonátlagtól való eltéréséből jött, és
  győztes meccsen, ha mindkét oldal romlott, a *kevésbé* romló támadást nevezte meg (`net >= 0` ág a Net-eltérés
  helyett). Most a „Fő ok” a volumen / hatékonyság bontásból számol (`describeMainCause`): „az előnyt elsősorban a
  volumen hozta (+20.1 pont), a hatékonyság -9.1 ponttal ellensúlyozta”. A „Mi döntötte el” sor ítélete ezért kikerült
  (nem ismétel). Új sor a szezonátlaghoz mért eltérésre (`describeRatingDeviation`): „Net +30.1 → +14.0: a -16.1
  pontos visszaeséséből -14.8 a védekezésből (…, az eltérés 92%-a), -1.3 a támadásból – elsősorban a védekezés
  okozta”. A `primaryCause` iránya a Net *eltéréséből* jön.
- [x] **„ellene szólt” → „ellensúlyozta”** a védekezési mondatban (a jó labdaszerzés / védőlepattanózás /
  faultfegyelem nem hat rossznak).
- [x] **Ratingek liga mediánja:** a `PostgameRatings` új opcionális mezői `leagueOrtg` / `leagueDrtg` / `leagueNet`;
  a post-game benchmark új kulcsai `net_rtg` és `two_pct`. A Kulcs mutatók ORtg / DRtg / Net sora kitöltött
  „Liga medián / vs liga” cellát kap; a DRtg-é ugyanaz, mint az összefoglalóé.
- [x] **Gyenge páros:** a szerepcímke Impact-helyezéssel („legjobb Impact”, „2. legjobb Impact”); az „együtt 0:00”
  helyett a mag idejének legfeljebb 25%-ában mellettük álló kulcsjátékosok nélküli idő („CHANDLER … és YOUNG …
  nélkül 9:40 a 9:46-ból”; ha mind ritka: „mindhárom kulcsjátékos nélkül”).
- [x] **Következő fókusz – sorrend a pontkülönbségre gyakorolt hatás szerint:** új `estimateFocusImpact`
  (pontköltség: pp-eltérés × kísérlet × pontérték; TO / OREB a pont / birtoklás, pont / befejezés értékkel;
  védekezés a liga mediánhoz), a riport új opcionális mezője `focusImpact`. A fókuszsor végén „Becsült pontköltség
  ezen a meccsen: ~x”, az MD-ben lábjegyzet. Egységes téma-felismerés (`postgameFocusTopic`) a riport és a
  megjelenített lista között. Becslés nélküli téma (labdajáratás) a becsültek után.
- [x] **Második védekezési cél:** új döntő tényező „Belső védekezési probléma / kontroll” (ellenfél 2P% vs liga 2P%
  medián, ≥ 16 kísérlet, +6 / −5 pp) és fókuszterv „Belső védekezés: Cél ellenfél 2P% ≤ x% (liga medián; most …)”;
  a periméterre ugyanígy „Perimétervédekezés: Cél ellenfél 3P% ≤ …” (a korábbi cél nélküli „Ellenfél-specifikus
  fókusz” helyett). A riport fókuszlistája 2 helyett 3 elemig tart (a megjelenítettel egyezően).
- [x] **eFG egy sorban:** ha a saját eFG a liga / szezonátlag felett van, de a Kosarstat eFG-különbség hátrány (vagy
  fordítva), a két sor ellentétes listából egy sorba vonva: „Dobáshatékonyság a liga felett (…), de az ellenfél még
  jobban dobott (ellenfél eFG 71.4%, -10.3 pp)” (`foldKosarstatEfgAcross`).
- [x] **Reflexió:** nem a kód tüntette el – a Reflexió és a pre-game realizáció csak akkor készült, ha a Pre-game fülön
  ugyanez az ellenfél volt kiválasztva (`alignedXFactorContext`); a pp-mértékegység javítása (H28) megvan benne.
- [x] **Reflexió a Pre-game fültől függetlenül (felhasználói döntés, 2026-11-15):** a `SeasonComparison` új
  `postgamePregameXFactorContext` memója a post-game meccs ellenfelére futtatja az `analyzePreGameScouting`-ot a
  meccs előtti állapotból (mindkét csapat szezon-aggregátumából és keretéből kivonva ez a meccs – ugyanazok a
  meccs-azonosítók, mint a fül történeti nézetében), szezonalapon: a fül forma-súlyozása, hiányzói és
  ellenfél-választása nem hat rá. A post-game csak az X-faktor kulcsait / címkéit és a kockázati jelzőket használja,
  ezek csapatszintű adatból jönnek. A fül szezonalapú keret-építése közös `buildSeasonPregameRoster` callbackbe
  került (a két másolat helyett). Hiányzó kontextusnál (pl. nincs elég meccs előtti keretadat) adatmegjegyzés jelzi.
  Az AI meccs-szövegriport továbbra is a fül pre-game riportjából dolgozik (nem változott).
- [x] `node --import tsx --test tests/*.test.ts` 115/115, `tsc --noEmit` és `eslint` tiszta.
- [ ] Böngészős ellenőrzés + új export az ASE–Alba meccsre (a Reflexió a Pre-game fül érintése nélkül is megjelenik).
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-15-postgame-riport-h28.md` (bővítve: H31).

**H30 – Játékosok nézet: alacsony kontrasztú kártyaszövegek ✓ (2026-11-15)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói jelzés: a Játékosok tab kártyáin a szöveg helyenként sötétebb, mint a kártya. Mért WCAG
kontraszt a `bg-surface-2` kártyán: `text-ai` (#7C3AED) **2.87:1**, `text-muted` (#4A6D95) **3.05:1** (kis betűvel).
Tisztán stílusjavítás, új token nélkül, viselkedés változatlan.

- [x] `PlayerDetails.tsx`: minden `text-muted` → `text-secondary` (5.58:1) – kártyacímkék, „Szezon: …” alsorok,
  fejléc-adatok, a meccstábla „átlag” sorai, a radar sugártengely-felirata. A `ui-context.md` szerint a label
  `--text-secondary`, a `text-muted` placeholder/deaktivált elemre való.
- [x] `PlayerDetails.tsx`: a statisztikai értékek `text-ai` színe → `text-primary` (Gólpassz, Blokk, Hármasok, TS%
  érték + ikon, meccstábla TS% oszlop és lábléc). A lila az AI-tartalom jele; az AI-riport kártya ikonja marad.
- [x] `PlayersList.tsx`: VAL oszlop `text-ai` → `text-primary`; üres állapot szövege `text-secondary`. A keresőmező
  ikonjai és az üres „–” jel `text-muted` maradt (placeholder szerep).
- [x] `PlayerComparison.tsx`: radar sugártengely-felirat `--text-secondary`.
- [ ] Böngészős ellenőrzés (játékos részletek, lista, összehasonlítás).
- Nyitott design-kérdés: ha a statoknál lila árnyalat kell, ahhoz új token kellene (`#C4B5FD` ma literálként él a
  `globals.css`-ben a `.badge-ai` / `.dt-badge--c` / AI nav-item szövegénél) – csak felhasználói döntéssel.
- Mobil jegyzet: nem kell (tisztán webes stílusváltozás).

**H29 – A kapott pont egyetlen forrása minden elemzésben ✓ (2026-11-15)** – a kód kész, a böngészős ellenőrzés nyitva

A H28 lelete, a felhasználó döntése: „minden elemzésnél egységes legyen az adatfelhasználás”. A
`SeasonComparison` a kapott pontot `game_id`-nként a csapatok játékossorainak pontjaiból számolta, de a
`games` tábla csapat-nézetű (egy `game_id` alatt csak az egyik csapat játékosai) – így mindig 0 volt.

- [x] **Közös forrás (`@core`)** – `lib/team-analysis.ts` `buildTeamScoreTotals()`: csapatonként és
  meccsenként a csapat saját `games` sorának `our_score` / `opp_score`-ja, csak a box score-os, ismert
  eredményű meccseken (a kapott pont és a box score-ból becsült birtoklás azonos meccshalmazon).
  A `LeagueGameBox` új opcionális mezői: `ourScore`, `oppScore`.
- [x] **Betöltés** – `hooks/useLeagueTeamBoxTotals.ts`: a már meglévő liga-szintű `games` lekérdezés
  kiegészül az `our_score, opp_score` oszlopokkal; a hook új `scores` kimenete. Új lekérdezés nincs.
- [x] **Felhasználás (`components/SeasonComparison.tsx`)** – minden kapott pont ebből jön:
  - szezon-aggregátum (`teamSeasonStats`) → csapatelemzés DRtg / Net rating és benchmark, post-game
    szezon- és liga DRtg referencia (a H28 súlyozott ága így csak valódi adathiánynál fut), pregame benchmark;
  - pregame meccs-kivonás (`subtractGameFromTeamAggregate`, a meccs előtti állapothoz);
  - a két „recent” pregame snapshot (`buildRecentTeamStat`, projekciós erősség).
  A hibás `game_id`-összegzés (`gamePoints` / `againstTotals` és a `gameTeamPoints`-alapú kapott pont)
  megszűnt; közös segéd: `sumPointsAgainst()`.
- [x] **Szándékolt következmény** – a tabella-projekció erőssége (`netRatingPerGame`) eddig valójában
  „szerzett pont / meccs” volt; most valódi nettó, ezért a projekció sorrendje változhat.
- [x] **Ellenőrzés valós adaton (service role olvasás, 2026/27, 14 csapat)** – a `games.our_score` összege
  minden csapatnál egyezik a box score pontösszeggel; ASE 10 meccs, 1016 / 783, DRtg ≈ 101,1; liga DRtg
  medián ≈ 111,2.
- [x] **Tesztek** – új `tests/team-score-totals.test.ts` (ASE–Alba két csapat-nézetű sora; box score
  nélküli / eredmény nélküli / 0–0 meccs kiszűrve). 107/107 zöld, `tsc` tiszta, a módosított `lib/` és
  `hooks/` fájl lint-tiszta, a `SeasonComparison.tsx` lint-eredménye a HEAD-del azonos.
- [ ] **Böngészős ellenőrzés** (felhasználó): csapatelemzés DRtg / Net rating ≠ 0; post-game Kulcs mutatók
  DRtg sorában szezonátlag és liga medián; pregame és tabella-projekció betölt.
- Megfigyelés (nem javítva, külön vizsgálandó): a `gameTeamPoints` másik két felhasználása – a legutóbbi
  egymás elleni meccs keresése és a kiválasztott meccs ellenfél-csapatának felismerése – ugyanígy egy
  `game_id` alatt várja mindkét csapatot, ezért valószínűleg sosem talál. Ezek csapat-azonosítást, nem
  pontot számolnak.
- Mobil: a mobil `lib/team-season-stats.ts` már a `games.opp_score`-t használja (a hiba ott nem volt meg);
  eltérés csak a meccshalmazban (mobil: minden meccssor). Jegyzet: a H28-é bővítve,
  `asestatmobile/docs/mobile-sync/2026-11-15-postgame-riport-h28.md`.

**H28 – Post-game riportgenerátor: adatminőségi javítások (ASE–Alba 102–91 után) ✓ (2026-11-15)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói visszajelzés a legutóbbi post-game riportra (4 pont):

- [x] **1. Második esély: erősség és probléma ütközött** – az ORB% +23,8 pp „Második esély” erősségként, a
  szezonhoz mért −10,1 pp OREB „második esély” problémaként szerepelt, miközben második esélyből csak 8–7 lett.
  `lib/postgame-report.ts` `reconcileSecondChance`: új `SECOND_CHANCE_STRENGTH_MIN_DIFF = 4` – a lepattanó-fölény
  (Kosarstat ORB%-sor és „Támadólepattanózás erős”) csak legalább +4 pont második esély előnnyel erősség, ekkor a
  sor a pontokat is kiírja („…, második esélyből 14–10 pont.”); 0 < előny < 4 esetén a sorok és az „OREB
  agresszivitás fenntartása” fókusz kikerülnek, helyettük egy adatmegjegyzés: „Lepattanó-fölény érdemi
  pontelőny nélkül (…): második esélyből csak 8–7 pont, …”; ≤ 0 előnynél a korábbi probléma-ág változatlan.
  A szezonhoz mért sorok nem „második esély” címkéjűek: `Támadólepattanózás a szezonátlag alatt (OREB% …)`
  (probléma) és `Támadólepattanózás a szezonátlag felett / alatt (OREB%)` (döntő tényező).
- [x] **2. Védekezési verdikt** – a liga DRtg medián hiányában a négy faktor darabszám-szavazása a +19,1 pp-es
  ellenfél-eFG ellenére „jobb a ligánál” verdiktet adott. Most Oliver-súlyozás (eFG 40%, TO 25%, OREB 20%,
  FT 15%, hiányzó faktornál újranormálva, ±1 pp sáv); a mondat kiírja: „DRtg X (liga medián nem elérhető);
  súlyozott négy faktor (Oliver: …): ±Y pp a liga mediánhoz képest”. Liga DRtg mediánnal a DRtg dönt, mint eddig.
- [x] **3. Mértékegység és kerekítés** – a realizációs szekció (`buildOpponentProfileSection`) a rate-különbséget
  „+17,1%”-ként írta: most „+17,1 pp”. Új `ppGap()`: minden pp-különbség a kiírt (1 tizedesre kerekített) értékek
  különbsége – a liga-sorok, a szezon-delták, a döntő tényezők, a kulcsmutató-tábla `delta`-ja és a realizáció
  ugyanazt mutatja (eddig pl. erősség +8,9 pp, tábla +8,8 pp).
- [x] **4. Leggyengébb páros** – `lib/postgame-lineup-export.ts` `describeWeakestLineupCore(model, { topImpact })`:
  a sor kiírja, mennyi ideig volt a mag mellett a top 2 Impact-játékos és a fő center (a C poszton legtöbbet
  töltő, `findMainCenter`), külön-külön és együtt („Mellettük: … – a három kulcsjátékos együtt 0:00 a 7:00-ből.”).
  A `SeasonComparison` az `impactScore` szerinti első kettőt adja át; adatlekérés nem változott.
- [x] **Tesztek** – új `tests/postgame-report-h28.test.ts` (6 eset), 2 új lineup-teszt, a második esély
  pozitív esetének frissített elvárása. 105/105 zöld, `tsc` tiszta, a módosított `lib/` és teszt fájlok lint-tiszták
  (a `SeasonComparison.tsx` meglévő lint-hibái nem nőttek).
- [ ] **Böngészős ellenőrzés** (felhasználó): az ASE–Alba (2026-11-14) post-game riport újragenerálva, a 4 pont.
- [x] **Lelet – a liga DRtg medián (és a szezon DRtg referencia) mindig hiányzik** → javítva: **H29**. A
  `SeasonComparison` `teamSeasonStats` a kapott pontot `game_id`-nként összegzi a csapatok pontjaiból, de minden
  csapatnak saját `games` sora van (pl. ASE–Alba: `dc623905…` és `a81366a7…`), így a kapott pont mindig 0, a DRtg 0,
  és a benchmark kiszűri (ugyanez a minta volt a H23 utómunkában az ellenfél-összesítőnél). Következmény: a
  post-game DRtg sorban nincs szezon- és liga-referencia, a verdikt mindig a négy faktorból jön. Javítás: a
  kapott pont a csapat saját `games.opp_score`-jából – a csapat-szezon aggregáció több nézetet is érint
  (csapatelemzés, pregame), ezért külön egységként, jóváhagyás után.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-15-postgame-riport-h28.md` (H28 + H29 összesítő).

**H27 – Ütemezett import (GitHub Actions) elszáll a Playwright telepítésénél ✓ (2026-11-15)** – javítva, CI újrafuttatás nyitva

Tünet: a `scrape.yml` `Playwright Chromium telepítése` lépése: `BEWARE: your OS is not officially supported
by Playwright; installing dependencies for ubuntu26.04-x64 as a fallback … ERROR: Playwright does not support
chromium on ubuntu26.04-x64` → exit 1, egyetlen import sem futott le.

Ok: a GitHub `ubuntu-latest` runner image átállt Ubuntu 26.04-re, ezt a Playwright 1.58 nem támogatja.
A kód és az adat rendben volt: helyben mind az 5 CI lépés hibátlanul lefutott (fixtures 182/67 lejátszott,
tabella 14 csapat / 10. forduló, box score 67/67, kosarstat pbp 6 új meccs / 0 hiba, link-backfill 10 új /
24 ismert nem párosítható), az `npm ci` tiszta másolaton is sikeres (a 2026-11-14-i Next 16.4.6 frissítés
nem okozott hibát).

- [x] **`.github/workflows/scrape.yml`** – `runs-on: ubuntu-latest` → `ubuntu-24.04` (rögzítve, magyarázó kommenttel).
  Új npm csomag / verzióváltás nincs.
- [x] **`HOWTO-auto-import.md`** – új sor a „Gyakori hibaokok” táblában.
- [x] **Adat** – a helyi futás az éles DB-t a 10. fordulóig (2026-11-14) frissítette.
- [ ] **CI újrafuttatás** (felhasználó): Actions → Scrape → Run workflow, ellenőrizni, hogy zöld.
- [ ] **Később (külön döntés):** Playwright frissítés, ha egy verzió hivatalosan támogatja az Ubuntu 26.04-et –
  utána a runner léptethető.
- Megfigyelés: a 10. forduló dobástérképei a futáskor még nagyrészt üresek voltak a hunbasketen
  (pl. ASE–Alba „nincs event”); a következő futás pótolja, ha a forrás feltölti.
- Mobil jegyzet nem kell (CI-infrastruktúra, adatforma nem változott).

**H26 – Pregame riportgenerátor: 4. javítási lista (ASE–Falco) (2026-11-13)** – P1–P3 kész, adat-újraimport és böngészős ellenőrzés nyitva

Az ASE–Falco riport 6 adatminőségi pontja. Feltárás (service role olvasás, 2026-11-13): a Falco SF-slotja
~30 perc/meccs (Rosic 19,6 + Whelan ½ × 20,9) → VAL/36 15,6; a maradék SF-perceket SG-k (Perl 38,6, Tanoh
23,8) játsszák, a modell nem. A matchup-lépés már az SF-ből plafonra fut (0,15 × 10,9 × 0,4 = 0,65 > 0,6).
A Falco–Alba (2026-11-11, `hun_134855`) dobástérkép-sora 0 eseménnyel áll (import 2026-11-12 06:26) – a szezon
egyetlen üres dobástérképe; 447 / 8 = 55,9 és 424 / 8 = 53,0 innen jön.
Felhasználói döntések: (1) slot feltöltése 40 percre a csapat VAL/36-jával + perc/meccs + „kevés perc” jelzés;
(2) a 55–60%-os „Közepes–alacsony” felülírás törlése, egy címketérkép; (3) veszély-címke kimarad, ha a pár-él
< 0, megtartottnál az él kiíródik; (4) dobástérkép-lefedettség tábla + figyelmeztetés 90% alatt.

- [x] **P1 – Szöveg-konzisztencia (`@core`)**: a döntő tengely fókuszpontja a nagyobb |él|-ű oldalt idézi
  (négy irány: erőltetni / hátrány / elzárni / megtartani); `buildThreats` a matchup-párral szűr (3P% →
  periméter, OREB → lepattanó, festékdomináns → max(festék, büntető), eFG → max(periméter, festék)), él < 0 →
  kimarad, egyébként „(matchup-él +x)”; új `CONFIDENCE_LABELS` a summary, az export és a UI közös forrása, a
  55–60%-os felülírás törölve; a „Hiányzók:” sor hamis „csak az elérhető játékosokból” záradéka törölve.
- [x] **P2 – Pozíciós slot feltöltése 40 percre (`@core` + export)**: `buildPositionComparison` a csapat meccsszámát
  is kapja; slotonként perc/meccs, és 40 alatt a hiányzó perceket a csapat teljes keretes VAL/36-ja tölti ki
  ((VAL + csapat VAL/36 ÷ 36 × (40 − perc/meccs) × meccs) ÷ (40 × meccs)). Új `PositionComparison` mezők:
  `own/oppMinutesPerGame`, `own/oppRawValPer36`, `own/oppLowMinutes` (< 24 perc/meccs); a `*ValPer36`, a delta,
  a flag és a matchup-logit a feltöltött értékből. Export: perc/meccs oszlopok, nyers érték zárójelben, „kevés
  perc”, Módszertan-bejegyzés. Falco (8 meccs, csapat VAL/36 24,9): SF 30,1 perc, 15,6 → 17,9; PG 29,9 perc,
  21,8 → 22,6; C 30,9 perc, 27,6 → 27,0; SG 59,9 / PF 49,3 perc változatlan. A matchup-skála (0,4 / ±0,6) marad.
- [x] **P3 – Dobástérkép-lefedettség (`@core` + UI-lekérdezés + export)**: `ShotProfileSummary.games?` (különböző
  `raw_game_id`), a saját / ellenfél dobás-lekérdezés `raw_game_id`-t is kér (`withShotGames`); új `ShotCoverageEntry`
  és `shotProfileContext.coverage` (saját, ellenfél, saját engedett, ellenfél engedett: meccs dobástérképpel / box
  score meccs, dobás vs. box FGA – engedettnél csak teljesen párosított szezonnál). Hiányos, ha kevesebb a meccs
  vagy a dobás < 90% FGA (`SHOT_COVERAGE_MIN_SHARE`); ilyenkor „Dobástérkép-lefedettség:” sor a summaryben, az
  exportban dőlt figyelmeztetés + „Lefedettség” tábla + Módszertan-bejegyzés. A zóna-arányok maradnak. Falco: 7/8
  meccs, 447 dobás vs. 529 box FGA (85%) → hiányos; a 7 lefedett meccsen ~97%.
- [x] `npx tsc --noEmit`, `npm run lint` (0 hiba, a korábbi 7 figyelmeztetés), `npm run build` rendben.
- [ ] **Adatjavítás (kézi)**: `HUNBASKET_DATE_FROM=2026-11-11 HUNBASKET_DATE_TO=2026-11-11 npm run hunbasket:shotchart`
- [ ] **Utómunka (külön)**: a dobástérkép-import 0 eseményes nyers sort is ír (nem publikált chart) – figyelmeztetés
  vagy kihagyás; a dobástérkép-import nincs a `scrape.yml`-ben.
- [ ] **Böngészős ellenőrzés** (felhasználó): pregame ASE–Falco, MD export.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-13-pregame-riport-h26.md`.

**H25 – Pregame riportgenerátor: 3. javítási lista ✓ (2026-11-12)** – P1–P5 kész, böngészős ellenőrzés nyitva

Az ASE–Alba riport 7 hibája + 2 apróság. Felhasználói döntések: (#1) tengelyenként két
matchup-pár, pár-él = (támadó z + védekező engedett z) / 2, tengely z = saját él − ellenfél él;
(#2) a pozíciós matchup a teljes kerettel számol, a hiányzó-lépés egyedül korrigál, nettó
veszteséggel (kieső − pótlás) és meccsarány-súllyal (#3).

- [x] **P1 – Matchup-párok (#1, `@core`)**: a döntő tengely és az OREB-fókusz azonos oldalt
  hasonlított (ASE 3P% vs. Alba 3P%). Új engedett mutatók a `TeamOpponentBox`-ból (engedett
  3P%, 2P%, 3P arány, OREB% = 1 − DREB%, kényszerített TO rate) + benchmarkjaik; `getMatchupAxis`
  párokból (3P%, 2P%, FT arány, OREB%, TO rate; a tempó kétcsapatos marad, a dobásmix kikerült);
  új `matchupPairs` riportmező és „Matchup-párok” exporttábla, a csapattáblában az engedett sorok.
  A |nettó z| ≥ 1 tengely az első fókuszpont és az elsődleges X-faktor. Az OREB-fókusz és az OREB
  kockázat pár-élből; a „Külső dobóterhelés”, „Festékelőny”, „Labdabiztonság” fókusz az ellenfél
  engedett mutatóiból; az ellenfél gyenge támadólepattanózása már nem ad `rebound_edge`-et.
  ASE–Alba: periméter, ASE 3P% 40,7% vs. Alba engedett 33,2% (él +1,5), Alba 32,3% vs. ASE
  engedett 31,6% (él +0,1), nettó z = +1,4; lepattanó: 43,2% vs. engedett 23,9% → él +0,6 (a
  korábbi „z = +1,8” azonos oldalas volt), ezért nincs T-lep fókusz.
- [x] **P2 – Hiányzók: teljes keret + nettó, meccsarány-súly (#2, #3) + WS* normalizálás (`@core`)**:
  a pregame keret-memók (`pregameOwnFullRoster` / `pregameOpponentFullRoster`) nem szűrnek
  hiányzót; ebből származik az elérhető és a hiányzó lista. A pozíciós matchup a teljes kerettel
  számol, a hiányzó-hatást a `@core` számolja (`extras.injuries` = `{ checked, markedCount,
  players }`, a komponens `summarizeMissing`-je megszűnt): nettó = max(0, VAL/meccs − pótlás VAL/36
  × perc/meccs ÷ 36) × játszott ÷ csapat meccs; pótlás = top 5 utáni elérhetők VAL/36-ja. Új
  `netLostValPerGame`, `replacementValPer36`, `presenceShare`; export- és UI-kártya ezeket mutatja.
  WS*: a győzelmek a VAL-részesedés × hatékonysági szorzó arányában szétosztva, a teljes keretre
  (+ a nem listázott maradékra) normalizálva → Σ WS* = győzelmek. ASE–Alba, Benke (8/9 meccs,
  25,6 VAL/meccs, 26,9 perc) jelölve: matchup +0,60 változatlan, nettó 8,2 VAL/meccs (pótlás 21,9
  VAL/36, jelenlét 89%) → −0,14 logit, 84,0% → 82,3% (korábban bruttó levonással −3,5 pp);
  Σ WS* = 9,00 = 9 győzelem.
- [x] **P3 – Forgatókönyv-inputok, kockázati swing ugyanabból a függvényből (#4, `@core`)**: közös
  `realizedLogitPp` (logit-eltolás → pp a tényleges esélyen) a forgatókönyv-, a kockázati tábla és az
  X-faktor számára. `RiskScenario.swingPpAtEven` = a nyers 50%-os érték (a variancia-képlet ebből),
  `estimatedOwnSwingPct` = realizált pp. Új `scenarioDiagnostics` (kontrollált / magas variancia nyers
  inputjai, logit, realizált pp); export: „Forgatókönyv nyers inputok” tábla + triggerenként 50%-os és
  realizált swing; fejlesztői módban `console.debug('[pregame] forgatókönyv-inputok', …)`. ASE–Alba
  (hiányzó nélkül, 84,0%): kontrollált +4,30 pp@50% → +0,172 logit → +1,8 pp; magas variancia: 1
  forrás, Σ swing −3,90, büntetés −2,67, Medium ×1,00 → −3,92 pp@50% → −0,157 → −1,9 pp; a
  „Tripla-variancia” −3,9 pp@50% → −1,9 pp. Megfigyelés (döntés nélkül): egy variancia-forrásnál a
  magas variancia = −(2,05 + 0,48·D) pp, fixpontja D ≈ 3,94 pp – ezért esik egybe a tábla −3,9-ével.
- [x] **P4 – Dobástérkép: ütközés, help-forrás, engedett zónatábla (#5–#7, `@core`)**: (#5) zónaütközés
  csak ha mindkét csapatnál Δ arány ≥ +2 pp ÉS pps ≥ liga, ≥ 12 kísérlettel (ASE–Alba: a korábbi
  „Gyűrű, Festék” megszűnt – az Alba gyűrűs aránya +0,4 pp). (#6) A dobástérkép-védekezés kizárólag a
  zárd/engedd párból: a `HELP_SOURCE_PPS = 0,95` alatti ellenfél-zónák „help-forrás (innen lehet
  segíteni, nem kell closeout)”; a generikus „festékharc a gerinc” és „closeout-fegyelem” ütközés-mondatok
  törölve. (#7) Export: „<ellenfél> engedett zónái” és „<saját> engedett zónái” tábla (a zóna-matchup
  „+x pont/dobással többet enged” állítása ezekből ellenőrizhető).
- [x] **P5 – Módszertan-függelék az exportban**: a pregame MD export hosszú dőlt lábjegyzetei (győzelmi
  esély, hazai pálya, hiányzók, csapatmutatók, matchup-párok, PER*, WS* – Σ WS* = győzelmek –, dobászónák,
  forgatókönyvek) és a „Forgatókönyv nyers inputok” tábla a riport végi `## Módszertan` szakaszba kerültek;
  a táblák alatt csak a tempó ¹ jelölés maradt.
- [x] `npx tsc --noEmit`, `npm run lint` (0 hiba, a korábbi 7 figyelmeztetés), `npm run build` rendben.
- [ ] **Böngészős ellenőrzés** (felhasználó): pregame ASE–Alba, MD export.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-12-pregame-riport-h24.md` (H25 szakaszokkal bővítve).

**H24 – Pregame riportgenerátor: 2. javítási lista ✓ (2026-11-12)** – P1–P3 kész, böngészős ellenőrzés nyitva

Felhasználói döntések: hiányzó-szorzó k = 2,5 (logit), csapatonkénti „Keret ellenőrizve” jelölő,
PER* lepattanósúllyal; a hazai módosító ±0,24 logit (≈ ±6 pp 50%-nál, a H23 döntés logit-megfelelője).

- [x] **P1 – log-odds esély, hiányzók, WS* (`@core`)**: (1) a győzelmi esély logit-láncban adódik
  (alap rating/18 → matchup ±0,6 → hazai ±0,24 → hiányzók), megjelenítés `3% + 94%·sigmoid`, vágás
  nélkül; új `winProbability.breakdown`, exportban lépéstábla, summaryben bontás-sor; a forgatókönyvek
  és az X-faktor számok is logitban, a tényleges alapon realizált pp-ben. (2) Hiányzók meccsátlagban
  (perc, VAL, pont; a `points` szezon-összeg volt → 234,9 pont/36), hatás `−2,5 × VAL-arány` logit;
  `status` = megjelölt / nincs ismert hiányzó / nincs adat, új „Keret ellenőrizve” jelölő a
  hiányzó-választók alatt. (3) WS* = VAL-részesedés a csapat teljes VAL-jából × tényleges győzelmek
  (meccstől független; Benke 2,03 két futásban azonos), mérleg nélkül „–”. ASE–Alba (2026/27, ASE otthon):
  alap 71,5% → matchup 81,1% → hazai 84,0% (+2,9 pp); teszt-hiányzóval (16,2 VAL/meccs, a csapat 11%-a)
  −3,5 pp.
- [x] **P2 – taktikai tartalom (`@core`)**: (5) zóna-FG% Bayes-shrink a liga zóna-FG% felé
  (`ZONE_SHRINK_PRIOR_ATTEMPTS = 20`), új `pctShrunk` / `pctShrunkDeltaVsLeague`; a pps, a matchup és a
  jegyzetek ebből számolnak (szintetikus 9/16 sarok: 56,3% → 44,8%, 1,69 → 1,35 pps). Export: csapatonként
  külön dobástábla kísérletszámmal és shrinkelt FG%-kal. (4) „Dobástérkép-védekezés” = az ellenfél
  zónáiból zárd / engedd pár (legmagasabb / legalacsonyabb shrinkelt pps, ≥ 12 kísérlet) + az ellenfél
  matchup-fenyegetése; a saját támadó matchup a „Dobástérkép-fókusz”-ba került; az export mindkét listát
  kiírja. (6) Új `getMatchupAxis`: a legnagyobb |saját − ellenfél| / liga-σ (σ ≈ (P90 − P10) / 2,563)
  mutató tengelye (tempó, periméter, festék – új `two_pct` benchmark –, büntető, lepattanó,
  labdabiztonság); summary „Döntő tengely: …”, UI kártya, `llmContext.matchupAxis`. ASE–Alba: periméter
  (3P% 40,7 vs 32,3, z = +2,2; az OREB% z ≈ +1,8).
- [x] **P3 – finomhangolás (`@core`)**: (7) új `teamStats.*.oppFtRateAllowed` sor („Engedett FT arány”),
  a „Sokat faultoló védekezés” valódi percentilis-rang ≥ 70-nél (ASE 36,7% / Alba 41,0% → Alba címkét
  kap). (8) A +3,9 / −3,9 egyezés véletlen volt (független képletek); a forgatókönyv-lábjegyzet mindkét
  képletet kimondja. (9) OREB%-különbség z ≥ 1: első fókuszpont „T-lep támadás: 43,2% vs 31,4%
  (z = +1,8)”, és a `rebound_edge` az elsődleges X-faktor. (10) PER* +0,10·T-lep/36 + 0,05·V-lep/36;
  ligaátlag 6,1 → 6,5.
- [x] `npx tsc --noEmit`, `npm run lint` (0 hiba, a korábbi 5 figyelmeztetés), `npm run build` rendben.
- [ ] **Böngészős ellenőrzés** (felhasználó): pregame ASE–Alba, „Keret ellenőrizve” jelölő, MD export.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-12-pregame-riport-h24.md`.

**H23 – Pregame elemzés: számítási hibák, ellentmondások, szöveghibák, hiányzó kontextus ✓ (2026-11-12)** – az 5 fázis és a post-game utómunka kész; a böngészős ellenőrzés nyitva

A pregame scouting riport (ASE–Alba futás) 11 hibája. Felhasználói döntések: az
ellenfél-összesítő közös forrásban, liga-szintű kliens-hookkal (sémaváltozás
nélkül); a hazai módosító ligaadatból (zsugorítva, ±6 pp); a „Kevés büntető”
helyett az ellenfél *engedett* FTA/FGA-ja a gyengeség.

- [x] **1. fázis – ellenfél-box a párosított meccseken (OREB% 100%, tempó ~39, `@core`)**: a
  `teamSeasonStats` `opponent` blokkja sosem töltődött, ezért OREB% = `oreb/(oreb+0)`, tempó =
  `(saját+0)/2`. A meccsek két `games` sorban élnek (egy `game_id` alatt csak egy csapat box-a), a
  tükörpár kulcsa: azonos dátum + `opponent_team_id` (2026/27: 122/122, 2025/26: 444/444 sor párosítható).
  Új `hooks/useLeagueTeamBoxTotals.ts` (liga `games` + szezon stat-tábla box oszlopai, `fetchAllRows`,
  50-es `game_id` csomagok) → `lib/team-analysis.ts` `buildOpponentBoxTotals` (csak mindkét oldali
  box score-os meccs; `byTeam` + `byGame`). A `TeamSeasonStat.opponent` = `TeamOpponentBox`
  (+ `games`, `ownOreb`, `ownDreb`). Mindkét `normalizeTeamStats`: ellenfél-birtoklás párosított
  meccsre vetítve, tempó ellenfél nélkül a saját becslés (nem felezve), OREB% azonos mintán; a hiányzó
  ellenfél-mutató `NaN` a benchmarkban. `SeasonComparison`: csapat-összesítő, pregame bemenetek,
  `buildRecentTeamStat`, `subtractGameFromTeamAggregate`, `blendPregameTeamStats` kezeli. Export:
  OREB% „–”, ha nincs párosított meccs; képlet-lábjegyzet. Valós adat (2026/27): tempó 74,4–85,3,
  OREB% 20,1–43,2% (ASE 77,3 / 43,2%, Alba 76,7 / 31,4%).
- [x] **2. fázis – modell-konzisztencia (`@core`)**: (5) a kontrollált forgatókönyv = az X-faktorok
  `combinedDeltaPct`-je, a 8–92%-os sávra vágva; a realizált érték `xFactorImpact.controlledScenarioDeltaPct`
  (+ `controlledScenarioCapped`), ezt írja a tábla, az X-faktor mondat és a UI; a kockázati fallback sor
  `BASELINE_RISK_SCENARIO_TITLE` („Alapforgatókönyv – nincs kockázati trigger”), swing 0, nem negatív;
  a UI fókuszsúly-korrekciója külön, jelölten látszik. (6) A variancia-forrás kockázati sort ad
  („Tripla-variancia” / „Faultterhelés felpörgése”), a „Saját kockázati pontok” is ezt nevezi meg.
  (7) Tempó-sáv: valódi percentilis-rang (P10…P90 interpoláció), harmadok, és 1,5 birtoklásnál kisebb
  eltérésnél a pár közös sávot kap (`TEMPO_PAIR_TOLERANCE`). (4) „Kevés büntető” helyett
  `FOUL_PRONE_DEFENSE_VULNERABILITY` („Sokat faultoló védekezés”): az ellenfél által **engedett** FTA/FGA
  (`opp_ft_rate_allowed`) ≥ 60. percentilis; a fókuszpont és a UI playbook is erre áll, az AI prompt
  szövege igazítva. (8) Zónák: `pps`, `ppsDeltaVsLeague`; a zóna-matchup a várható pont/dobáson megy
  (saját pps + az ellenfél ligánál nagyobb engedett pps-e), „kedvező” csak ha ≥ a saját teljes pps.
  (3) Export: `Arány | Δ arány | FG% | Δ FG% | pont/dobás` mindkét csapatra, jelmagyarázattal.
  ASE–Alba (valós csapatadat): tempó 77,3 / 76,7 → mindkettő „Közepes”; kontrollált +3,1 pp mindenhol.
- [x] **3. fázis – szövegminőség (`@core`)**: a másodlagos X-faktor sosem azonos az elsődlegessel
  (`X_FACTOR_CANDIDATES`, a maradék tengelyek közül a legerősebb jelzésű lép be), a „Ha X nem működik →
  Y” csak eltérő X/Y esetén; egyetlen „X-faktorok:” mondat a számokkal; `withArticle()` (a/az) a pozíciós
  mondatokban; „Kontextus: az ellenfél …; támadás: …; védekezés: …”; `tidySentence()` a dupla pontra és
  szóközre a summary minden során; a „Saját kockázati pontok” az aktív triggereket nevezi meg.
- [x] **4. fázis – mérkőzés-kontextus (`@core`)**: új `buildPregameMatchContext()` a `league_fixtures`
  played + scheduled soraiból (új lekérdezés nélkül): pályaválasztó (a két csapat következő kiírt meccse;
  történeti nézetben a kiválasztott meccs `homeAway`-e), mérleg (otthon / idegenben), forma (utolsó 5),
  szezonos H2H; történeti nézetben csak a meccs előtti eredmények. Hazai módosító a győzelmi
  valószínűségen: `(liga hazai gy% − 50) × n/(n+40)`, ±6 pp, a bizonyosság-okok között kiírva. Új
  opcionális `extras` paraméter (`matchContext`, `injuryImpact`); a `pregameInjuryImpactEstimate` a
  riport elé került és bekerül a riportba. Summary: „Mérkőzés-kontextus” és „Hiányzók” sor; export:
  „Mérkőzés-kontextus” és „Hiányzók” szakasz (a pozíciós VAL/36 a sérültek nélkül számol – ez eddig is
  így volt, most ki is van írva); a bizonyosság magyarul. ASE–Alba: ASE otthon (11-14), 9–0 vs 6–3,
  liga hazai 67,2% / 61 meccs → +6,0 pp.
- [x] **5. fázis – PER*/WS* skála (`@core`)**: `computeProxyPer` exportálva, új
  `computeLeagueProxyPerAverage` (a kulcsjátékos-lista küszöbével, percekkel súlyozva) → riport
  `leagueProxyPerAverage`; közös `PROXY_PER_DEFINITION` / `PROXY_WIN_SHARE_DEFINITION` szöveg a UI
  tooltipben és az export lábjegyzetében. 2026/27: ligaátlag PER* 6,1 (a legjobbak ~10–11).
- [x] `npx tsc --noEmit`, `npm run lint` (0 hiba, csak a korábbi 5 figyelmeztetés), `npm run build` rendben.
- [ ] **Böngészős ellenőrzés** (felhasználó): Elemzések → pregame ASE–Alba, MD export – a 11 pont.
- [x] **Post-game ellenfél-összesítő (H23 utómunka, 2026-11-12)**: a `postgameOpponentTotalsByTeam`
  (`SeasonComparison.tsx`) `game_id`-nként két csapatot várt, ami a valós adatban sosem fordul elő, ezért
  a post-game liga-benchmark és a szezon-referencia OREB%-a a saját lepattanókból számolt közelítés, a
  tempó / ORtg / DRtg csak a saját birtoklásbecslés volt. Most a `teamSeasonStats` ellenfél-box-ából
  (liga-szintű tükörmeccs-párosítás) jön, a párosított mintát a csapat meccsszámára vetítve. 2026/27
  benchmark: OREB% P10/P50/P90 0,237/0,278/0,357 → 0,226/0,270/0,392; tempó-medián 77,2 → 77,0. Webes
  javítás – a mobil `lib/postgame-data.ts` már eddig is a tükörmeccsből adta az `oppDreb` / `oppPossessions`-t.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-11-12-pregame-riport-h23.md` (fázisonként bővül).

**H20 – `hunbasket:fixtures` leállt: „A menetrend oldalról egyetlen mérkőzés sem olvasható ki” ✓ (2026-11-08)** – mindhárom menetrend-olvasó átállítva, az éles újrafuttatás (GitHub Actions) nyitva

Tünet: a `scrape.yml` első lépése `Parsed fixtures: 0` után `exit 1`-gyel leállt, így a menetrend, a tabella, a box score és a Kosarstat lépés sem futott.

Ok: a hunbasket menetrend-oldal (`menetrend-teljes/ferfi/x2627/hun`) átalakult. A régi 5 cellás sor (forduló, hazai, eredmény, vendég, dátum) helyett meccsenként 3 cellás sor van (forduló | hazai–eredmény–vendég elemei | dátum), mellé külön infósor (pálya, játékvezetők), a mobil nézet pedig más szerkezetű táblában ismétli a meccseket. A `cells[1..4]` alapú olvasó így 0 sort adott. (A tabella és a meccsoldal szerkezete változatlan: a tabella 14 sora 13 cellával, a meccsoldal játékossorai 32 cellával olvashatók.)

- [x] **`scrape-utils.ts`** – új közös `scrapeHunbasketScheduleRows(page)` + `HunbasketScheduleRow`: a meccssort a `.home-team-name` / `.away-team-name` azonosítja (az infósorokban és a mobil táblákban nincs, így nincs duplázás), a dátum a `.long-date`, az eredmény a `.game-cell`, a meccs-link a `.game-cell a`; minden menetrend-olvasó ezt használja.
- [x] **`scrape-hunbasket-fixtures.ts`** – a saját `$$eval` helyett a közös olvasót hívja.
- [x] **`scrape-hunbasket.ts`** (box score) – ugyanaz a törés (`cells.length < 5` → 0 meccs), ugyanarra az olvasóra átállítva; a szűrési szabályok (link, eredmény, meccskód, dátum-fallback) változatlanok.
- [x] **`scrape-hunbasket-shotchart.ts`** – a `scrape.yml` nem futtatja, de ugyanaz az 5 cellás olvasó volt benne; utólag ugyanarra a közös olvasóra átállítva (a lejátszott / linkelt / `hun_<szám>` kódú meccs szűrés változatlan). Éles oldalon 54 jogosult meccs, ugyanannyi, mint a box score importnál; a dobásokat író rész nem futott.
- Ellenőrzés: `tsc`, `eslint` tiszta. Éles oldalon az olvasó 182 sort ad (54 lejátszott, 128 „Előzetes”), minden sornak van dátuma, a 14 csapatnév feloldódik a `teams` táblában, a szezonon kívül egy sor sincs (írás nem történt). A legutóbbi lejátszott meccs 2026-11-07, 8. forduló (az ASE-nek a DB-ben 7 meccse van, tehát a 8. még nem importálódott).
- **Teendő:** push után a `scrape.yml`-t `workflow_dispatch`-csel újra kell futtatni. Mobil jegyzet nem kell (az adatforma változatlan).

**H19 – Post-game riport: harmadik hibalista (ASE–Honvéd 112–81, 2026-10-17) ✓ (2026-10-18)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói hibajelzés (külső elemzés az Export MD-ről): a Kosarstat-egyeztetés
sikertelen; a „Kiugró teljesítmény” lista ellentmond az Impact score-nak
(Chandler 71,1 kimarad, Daniels 47,1 bent); „Limitált hatás” 3 perc alapján
(Nagy Dániel); a védekezés „ligaszintű” DRtg 102,7 mellett; a gyűrű körüli
befejezés (12/28 vs szezon 60,6%) és az ellenfél 24 büntetője nem jelenik meg;
„több kontaktkeresés” fókusz 46%-os triplaarány mellett; a dobástérkép
3P-besorolási hibája (térkép 14/31 vs box 18/36) torzítja a zónákat.
Felhasználói döntések (2026-10-18): kódjavítás + a link visszaírása; a
„Kiugró” lista az Impact score-hoz igazodik; a védekezés verdiktjét a DRtg
adja, a mondat a négy védekezési faktorból nevezi meg a hajtóerőt; új
„Mi döntötte el?” (volumen vs. hatékonyság) bontás utolsó egységként.
Hat egység (A–F), egységenként teszt és commit.

*A egység – Kosarstat link: a webes nézet nem nulláz ✓ (2026-10-18)*

- [x] **Ok** – az ASE `games` sorának (`d8bfe38d…`) `kosarstat_game_id`-je
  null volt, a Honvéd-tükörsoré `20261017102114`. A scrape 00:07-kor mindkettőt
  linkelte; a post-game nézet 04:08-kor a böngészőből nullázta az ASE sorét,
  mert a közvetlen link validálása mindkét csapatnevet kereste a Kosarstat
  szövegében, és a „Budapesti Honvéd Sportegyesület” nem szerepel benne
  (Kosarstat: „Endo Plus Service-Honvéd”). A tartalék keresés ugyanezen bukott el.
- [x] **Javítás** (`components/SeasonComparison.tsx`) – a nézet érvénytelennek
  látszó linknél nem ír a DB-be, csak a tartalék keresést futtatja; új
  `teamsMatch`: ha a dátum és a pontos eredménypár (hazai–vendég sorrendben)
  egyezik, egy csapatnév egyezése is elég. A tervezett `short_name` alapú
  illesztés nem kellett (a komponensben nincs csapat-törzsadat, és a dátum +
  eredmény egyértelmű).
- [x] **Adat** – `npm run kosarstat:backfill-links -- --season 2026/2027`:
  1 új link (`d8bfe38d…` → `20261017102114`), 55 már linkelt, 0 ütközés.
- `tsc --noEmit` tiszta, `eslint` csak a korábbi 5 figyelmeztetés.

*B egység – játékoscímkék: „Kiugró” az Impact score-ból, percküszöb ✓ (2026-10-18)*

- [x] **„Kiugró teljesítmény”** – eddig külön, VAL-alapú pontszám döntött
  (18 perc, vagy 12 perc + VAL/36 ≥ 35 + TS ≥ 65%): Chandler (17 perc, TS 56,4%,
  Impact 71,1 – a meccs legjobbja) kimaradt, Daniels (47,1) bekerült. Új
  `selectOverperformers` (`lib/postgame-report.ts`): legalább 12 perc, és `mvp`
  osztály vagy Impact score ≥ 60, az Impact sorrendjében, legfeljebb 4. A
  honvédos meccsen egyedül Chandler.
- [x] **„Limitált hatás (magas usage)”** – a szabálynak nem volt percküszöbe;
  Nagy Dániel 3 perc, 1 dobás alapján került rá. Mostantól legalább 8 perc
  (`PLAYER_RELIABLE_SAMPLE_MINUTES`, ugyanaz, mint a pozitív listán).
- [x] **H18 Young-teszt frissítve** – az alacsony usage-ú, hatékony Young
  (Impact < 38) a „Pozitív hatás” listán van, nem a „Kiugró”-n (a jóváhagyott új
  szabály következménye; a címke ↔ kiemelés ellentmondás továbbra sem lehet).
- [x] **Teszt** – új `tests/fixtures/postgame-ase-honved.ts` (valós box score
  mindkét csapatra, valós dobástérkép-zónák) és `tests/postgame-report-h19.test.ts`
  (2 eset). 76 / 76 teszt, `tsc --noEmit`, `eslint` tiszta.

*C egység – védekezés: a DRtg dönt, a négy faktor magyaráz ✓ (2026-10-18)*

- [x] **„Ligaszintű” 102,7-es DRtg mellett** – a H18-as verdikt három jelzés
  (eFG, TO, DRtg) szavazata volt; a védőlepattanózást (ellenfél OREB% 13,8%)
  egyik sem nézte, és egy medián körüli / ellentétes eFG-szavazat kioltotta a
  DRtg-t. Mostantól a verdiktet a **DRtg** adja a liga mediánhoz mérve (±4 pont
  / 100 birtoklás); DRtg-referencia nélkül a négy faktor szavaz.
- [x] **Négy faktor a mondatban** (`buildDefenseFactors`) – ellenfél eFG
  (dobásvédekezés, ±2,5 pp), kikényszerített TO rate (labdaszerzés, ±3 pp),
  ellenfél OREB% (védőlepattanózás, ±4 pp), ellenfél FTM rate (faultfegyelem,
  ±3 pp). A mondat előbb a verdikt irányába hajtó faktort nevezi meg
  („elsősorban: védőlepattanózás (ellenfél OREB% 13,8% vs liga medián …)”),
  aztán ami ellene szólt („ellene szólt: faultfegyelem (ellenfél FTM rate
  32,2% …)”), végül a medián körülieket. `context.defense` új, opcionális
  mezői: `opponentOrebRate`, `leagueOrebRate`, `opponentFtRate`, `leagueFtRate`.
- [x] **Mellékhatás a Sopron-meccsen** – a DRtg 106,2 a liga medián ±4-es sávján
  belül van, ezért a verdikt „jobb”-ról „ligaszintű”-re vált; a mondat a
  kikényszerített TO-t „jobb a ligánál”, a faultfegyelmet „gyengébb a ligánál”
  részként írja ki. (A jóváhagyott „DRtg dönt” szabály következménye.)
- [x] **Teszt** – a H18 védekezés-teszt az új mondatra; 2 új eset (Honvéd:
  védőlepattanózás + faultfegyelem; medián feletti ellenfél-eFG mellett is a
  DRtg dönt). 78 / 78 teszt, `tsc --noEmit`, `eslint` tiszta.

*D egység – gyűrű körüli befejezés, büntetők, faultfegyelem ✓ (2026-10-18)*

- [x] **Gyűrű körüli befejezés** – a dobástérkép-szabály csak akkor jelzett,
  ha a gyűrű-arány is legalább 5 pp-tel esett; a 12/28 (42,9% vs szezon 60,6%)
  így rejtve maradt. Új `describeRimFinishing`: legalább 10 gyűrű-kísérletnél
  és legalább 10 pp elmaradásnál önálló probléma („Gyűrű körüli befejezés gyenge
  (12/28, 42,9% vs szezon 60,6%, −17,7 pp)”) és fókusz („Befejezés a gyűrűnél:
  Cél gyűrű FG% 42,9% → 54,9% (szezon 60,6%)”, legfeljebb 12 pp lépés). A
  `ShotMapComparison` új, opcionális mezői: `rimMade`, `rimAttempts`, `rimPct`,
  `seasonRimPct`.
- [x] **„Több kontaktkeresés” 46%-os triplaarány mellett** – ha a meccs
  3P-kísérletaránya legalább 5 pp-tel a liga medián felett van, az alacsony FTM
  rate a dobásmix következménye: az „FTM rate a liga alatt” / „Alacsony FTM
  rate” helyett egy magyarázó sor jön („Kevés büntető a magas triplaarány
  mellett (…) – a dobásmix következménye, nem kontaktkeresési gond”), és sem a
  szabály, sem a tartalék-fókusz nem ad „Büntetők növelése” tervet.
- [x] **Faultfegyelem (új)** – ha az ellenfél FTM rate-je legalább 3 pp-tel (a
  C egység faktorsávja) a liga medián felett van: probléma („Védekezés:
  Faultfegyelem – az ellenfél 24 büntetőt dobott 59 mezőnykísérletre (FTM rate
  32,2% vs liga medián …)”) és első helyű fókusz („Faultfegyelem: Cél ellenfél
  FTM rate 32,2% → …”).
- [x] **Fókuszlista** – a faultfegyelem és a gyűrű-befejezés saját témát kap; az
  „Ellenfél-specifikus fókusz” tipp kimarad, ha a témájára már van konkrét
  fókuszterv (a büntető-hátrány tippje így nem foglal helyet a faultfegyelem
  mellett).
- [x] **Teszt** – 3 új eset (gyűrű; magas triplaarány + faultfegyelem + a
  megjelenített fókuszlista; átlagos triplaaránynál a kontaktkeresés-fókusz
  marad). 81 / 81 teszt, `tsc --noEmit`, `eslint` tiszta.

*E egység – dobástérkép 3P-besorolási eltérés ✓ (2026-10-18)*

- [x] **Ok** – a dobástérkép 75 dobása: tripla 14/31, 2P 22/44; a box score 3P
  18/36, 2P 20/42. A „hiányos” ágban (|eltérés| ≥ 3) a 3P-besorolás nem volt
  ellenőrizve, a `describeMissingShots` vegyes eltérésnél nem állít; így a
  középtáv 7/9 és a dobáshely-mix index figyelmeztetés nélkül került a
  riportba.
- [x] **Felismerés** (`describeZoneMisclassification`) – ha a térképen kevesebb
  a hármas és több a kétpontos, a két különbség kisebbike legalább ennyi
  félrebesorolt hármas (a találatokra ugyanígy): itt legalább 2 (2 értékesített).
  `coverage.misclassifiedThrees` / `misclassifiedThreesMade` (opcionális).
  Legalább 2-nél adatminőségi sor („Dobástérkép 3P-besorolás: legalább 2
  hárompontos kísérlet (ebből 2 értékesített) kétpontosként – feltehetően
  középtávként – került a térképre (…)”), és az Export MD dobástérkép-szakasza
  „3P-besorolási eltérés” figyelmeztetést kap. Egyetlen dobásnál nincs külön sor.
- [x] **Szabályok** – torz zónáknál a döntő tényezők, erősségek, problémák és a
  fókusz a középtáv / tripla zóna-deltákat és a dobáshely-mix indexet nem kapják
  meg (`withoutPerimeterZones`); a játékosszintű középtáv / periméter jelzések
  is kimaradnak. A gyűrű és a festék állításai (a D egység gyűrű-sora is)
  érvényesek. A riportban a valódi zóna-összevetés megmarad.
- [x] **Teszt** – 2 új eset (Honvéd-számok + MD; torz térképen nincs
  középtáv-állítás, egyező box score-ral van). A Sopron „teljes térkép” eset
  változatlanul zöld. 83 / 83 teszt, `tsc --noEmit`, `eslint` tiszta.

*F egység – „Mi döntötte el?” volumen vs. hatékonyság bontás ✓ (2026-10-18)*

- [x] **Új `report.metrics.marginBreakdown`** (`PostgameMarginBreakdown`,
  opcionális) – befejezés = FGA + 0,44·FTA, pont / befejezés; volumen =
  (saját − ellenfél befejezés) × ellenfél pont / befejezés, hatékonyság = saját
  befejezés × (saját − ellenfél pont / befejezés); a kettő összege pontosan a
  pontkülönbség. ASE–Honvéd: 87,2 vs 69,6 befejezés, 1,28 vs 1,16 pont /
  befejezés → volumen +20,6, hatékonyság +10,4 (= +31).
- [x] **Megjelenés** – az összefoglaló „Mérkőzés összefoglalója” szakaszában új
  sor („Mi döntötte el (becslés): volumen +20.6 pont (…; OREB% 42.5% vs 13.8%,
  labdavesztés 11–11); hatékonyság +10.4 pont (…). Elsősorban a volumen
  döntött.” – a verdikt 8 pontos komponenstől); az Export MD-ben „Mi döntötte
  el? (becslés)” tábla a Kulcs mutatók után, képlet-lábjegyzettel. A webes nézet
  az összefoglalóból kapja meg.
- [x] **Eltérés a tervtől** – nem lett külön döntő tényező: a volumen forrása (a
  „Lepattanó-fölény” és a „Dobáshatékonysági előny”) már döntő tényezőként
  szerepel, a bontás ezeket számszerűsíti; külön sorként a Kulcsmomentumokban
  duplikálna.
- [x] **Teszt** – 2 új eset (a Honvéd-számok + MD; vereségnél negatív
  komponensek). 85 / 85 teszt, `tsc --noEmit`, `eslint`, `npm run build` tiszta.

*G egység – maradék anomáliák: FTM rate, ellenfél profil, duplikáció ✓ (2026-10-18)*

Felhasználói második visszajelzés a H19 utáni riportra („Maradék anomáliák”).

- [x] **A saját FTM rate „Probléma” maradt** – a D egység magyarázó sora is a
  problémák közé került. Felhasználói döntés: magas triplaaránynál (≥ 5 pp a
  liga medián felett) az alacsony FTM rate csak akkor probléma, ha a gyűrű-zóna
  aránya is legalább 5 pp-tel a szezon felett van (`isStructurallyLowFt`);
  különben nincs sor és „kontaktkeresés” fókusz sem. ASE–Honvéd: gyűrű 37,3% vs
  szezon 34,3% → nincs probléma.
- [x] **Ellenfél profil: „minden fő mutató a szintjén vagy felette”, holott a TO
  rate +0,9 pp-et romlott** (a Kulcs mutatók ▼-et ad) – a H18-as 1 pp-es
  „referencia szintje” sáv elfedte. `REFERENCE_GAP_MIN_PP = 0,1`: bármilyen
  romlás „kisebb elmaradásként” látszik.
- [x] **Duplikáció az Erősségekben** – „Pontforrás-fölény: második esélyből
  17–2” és „Második esély: ORB% különbség +28,7 pp” ugyanaz a tényező. Új
  `foldSecondChanceIntoPointSource`: a lepattanó-bizonyíték (a „Támadólepattanózás
  erős” sorral együtt) a pontforrás-sorba olvad („…; a második esély forrása:
  ORB% különbség +28.7 pp; …”).
- [x] **Teszt** – 3 új eset (magas gyűrű-aránynál marad a probléma; 1 pp alatti
  romlás; egy sorba olvadó második esély), a D egység büntető-tesztje frissítve.
  88 / 88 teszt, `tsc --noEmit`, `eslint` tiszta.

*H egység – lineup az összefoglalóban: on/off-figyelmeztetés, kezdő ötös vs többi perc ✓ (2026-10-18)*

- [x] **Halmai / Géringer: „Stabil alappillér (padról)” on −1 / off +32, ill.
  on 0 / off +31 mellett** – a címke csak box score alapú. Felhasználói döntés:
  figyelmeztetés, a címke és az Impact score nem változik (az egymeccses on/off
  zajos, és a mobil @core riportban nincs lineup). Új `describeOnOffConflicts`
  (`lib/postgame-report.ts`): `mvp` / `engine` osztály, „Hatékony
  szerepjátékos”, „Pozitív hatás” vagy „Kiugró” listás játékos, legalább 10
  perc (`ON_OFF_CONFLICT_MIN_SECONDS`), és a nélküle mért különbség legalább 25
  ponttal jobb (`ON_OFF_CONFLICT_MIN_GAP`) → „• On/off ellentmondás (Kosarstat
  lineup): HALMAI Dániel („Stabil alappillér (padról)”, „Pozitív hatás”):
  pályán -1 (…), nélküle +32 …” a Játékos kiemelések szakaszban.
- [x] **Kezdő ötös vs többi perc** – új `describeStarterSplit`
  (`lib/postgame-lineup-export.ts`): a kezdő ötös együttes ideje, eredménye és
  Net/40-e (5 perc fölött) a meccs többi percével szemben; az összefoglaló
  meccs-szakaszában, a „Mi döntötte el” sor után.
- [x] **Bekötés** – a `mergeKosarstatPostgameContext` új opciói: `starterSplit`,
  `onOff`; új, opcionális `report.lineupSummary` (`starterSplit`,
  `onOffWarnings`). A web (`components/SeasonComparison.tsx`) a saját
  lineup-modellből adja át.
- [x] **Teszt** – 3 új eset (on/off: 2 figyelmeztetés, a rövid mintás és nem
  pozitív címkéjű játékos kimarad; a kezdő-sor helye az összefoglalóban; a
  kezdő-sor számai a valós ASE–Körmend lineupon). 91 / 91 teszt, `tsc
  --noEmit`, `eslint` (a korábbi 5 figyelmeztetés), `npm run build` tiszta.

*I egység – saroktripla: fordított zóna-besorolás a riportban ✓ (2026-10-18)*

- [x] **Tünet** – „A saroktriplák nem jelennek meg a statisztikában” (felhasználói
  jelzés). Az ASE–Honvéd post-game zónatáblájában a „Sarok tripla” 0/0 volt.
- [x] **Ok** – két külön zóna-besoroló volt. A `SeasonComparison` szezon-nézetei
  helyesen sorolták be a saroktriplát (`x ≤ 14`, alapvonal-közeli), a
  `lib/postgame-report.ts` `classifyShotZone` viszont fordítva (`x ≥ 25`): a
  45°-os szárny-triplákat számolta saroknak, a valódi saroktriplákat „nem
  sarok” triplának. A 2026/27-es 3676 dobásból az oldalsávban 586 alapvonal-közeli
  (valódi sarok) és 100 szárny-dobás van. A koordináta: teljes pályahossz,
  100 egység ≈ 28 m, kosár x ≈ 6; az egyenes sarokszakasz (~3 m) x ≈ 11-ig tart.
- [x] **Javítás** – a riport-modul besorolója `x ≤ 14` (`CORNER3_MAX_X`,
  `CORNER3_SIDE_BAND`), exportálva; a `SeasonComparison` a saját példánya
  helyett ezt használja, így a két besorolás nem térhet el újra.
- [x] **Hatás** – minden post-game riport (web, Export MD, mobil) zónatáblája,
  a sarok-szabályok (csapat- és játékosszintű „saroktripla” erősség) és a
  dobáshely-mix index változik (a sarok súlya 1,2, a többi triplaé 0,65). ASE
  2026/27: a Honvéd-meccsen sarok 4/9 (eddig 0), a szezonban 11/27 (eddig 3/8).
- [x] **Teszt** – 2 új eset (valós koordináták: sarok vs szárny, vendég oldali
  tükrözés; a Honvéd-meccs 9 sarokkísérlete a riportban és az MD-ben). A Sopron
  fixture sarok-pontja (`[26, 5]`, a hibás szabályhoz igazodott) `[8, 5]`-re, a
  Honvéd fixture a javított valós zónaszámokra. 93 / 93 teszt, `tsc --noEmit`,
  `eslint` (a korábbi 5 figyelmeztetés), `npm run build` tiszta.

Nyitott (H19):

- [ ] **Böngészős ellenőrzés** (felhasználói lépés) – ASE–Honvéd post-game: a
  Kosarstat-blokk (pontforrások, ötösök, cserék) betölt, és újratöltés után sem
  nullázódik a link; az Export MD-ben Chandler a „Kiugró” listán, Nagy Dániel
  nincs a „Limitált hatás” listán, a védekezés „jobb” a védőlepattanó-
  indoklással, gyűrű-befejezés és faultfegyelem a problémák / fókusz közt,
  „kontaktkeresés” nincs, 3P-besorolási figyelmeztetés, „Mi döntötte el?” tábla.
  Ellenőrizendő az is, hogy a Kosarstat-összefűzés után (második esély, gyors
  befejezés) a riport mit mond a 17 támadólepattanó hozadékáról.
- [ ] **Saját küszöbök jóváhagyása** – védekezési faktorsávok: OREB% ±4 pp,
  FTM rate ±3 pp (a faultfegyelem-probléma is ±3 pp); gyűrű-befejezés: ≥ 10
  kísérlet, ≥ 10 pp elmaradás, legfeljebb 12 pp-es cél-lépés; „szerkezeti”
  FTM rate: a 3PA-arány ≥ 5 pp-tel a liga medián felett; 3P-besorolás: ≥ 2
  félrebesorolt hármastól figyelmeztetés; „Mi döntötte el?” verdikt ≥ 8 pontos
  komponenstől; „Kiugró”: ≥ 12 perc és Impact ≥ 60 (vagy `mvp`); „Limitált
  hatás”: ≥ 8 perc. (A szerkezeti FTM rate gyűrű-feltétele – ≥ 5 pp a szezon
  felett – felhasználói döntés, 2026-10-18.) On/off ellentmondás: ≥ 10 perc és
  ≥ 25 pont (a felhasználó javaslata).
- [ ] **Mellékhatás tudomásulvétele** – a „DRtg dönt” szabály miatt az
  ASE–Sopron (2026-10-10) védekezési verdiktje „jobb”-ról „ligaszintű”-re vált
  (DRtg 106,2, a liga medián ±4-es sávján belül).
- Mobil jegyzet (egy fájl, mind a hat egység):
  `asestatmobile/docs/mobile-sync/2026-10-18-postgame-riport-h19.md`.

**H18 – Post-game riport: második hibalista (ASE–Sopron KC 109–80) ✓ (2026-10-11)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói hibajelzés a H17 utáni Export MD-re: 8 hiba és 11 pontatlanság.
Négy egységben (A–D), a felhasználó javasolt sorrendjében, egységenként teszt
és commit. Ellenőrzés a DB-ben (csak olvasás): a pontforrások a hibalistával
egyeznek (labdaeladásból 32–16, gyors befejezésből 19–4, második esélyből
7–10).

*A egység – az Összefoglalás a fő szekciókkal egy objektumból ✓ (2026-10-11)*

- [x] **Az Összefoglalás 1 fókuszpontot írt a fő szekció 3 pontja helyett** –
  a `report.summary` az `analyzePostGameReport`-ban, a Kosarstat-összefűzés
  **előtt** készült, a nyers `report.nextFocus`-ból; a fő szekciók az
  összefűzött riportból és a `buildPostgameAutoFocus` listájából. Új
  `report.summaryParts` (a kiegészítésektől független sorok) és
  `composePostgameSummary(report, focus?)`: a döntő tényezők, a
  játékos-kiemelések és a fókusz a kész objektumból jönnek. A
  `mergeKosarstatPostgameContext` az összefűzés után újraépíti, az Export MD
  ugyanazzal a fókuszlistával hívja, mint a „Következő fókusz” szakaszt.
- [x] **Adatminőségi megjegyzés a fókusz alatt** – a „• Megjegyzés: …” sor a
  fókuszblokk utolsó pontjaként jelent meg. Kikerült az összefoglalóból: a
  megjegyzések a webes nézetben, az MD-ben és a mobilban is külön
  szakaszban látszanak (`report.dataNotes`).
- [x] **„Egyik fő saját támadómutatónk sem esett a szezonátlag alá”** – a
  szabály csak a nagy visszaesést figyelte (OREB −6 pp), a TO rate-et
  egyáltalán nem. Mostantól mind a hat mutató (eFG, 3P%, Assist%, TO rate,
  OREB%, FTM rate) eltérése számít: 1 pp alatti elmaradás a referencia
  szintje, e fölött a sor számokkal megnevezi („érdemi visszaesés … nem volt;
  kisebb elmaradás a szezonátlagtól: OREB% 38,5% vs 42,1% (−3,6 pp); TO rate
  …”). „Minden … a szezonátlag szintjén vagy felette” csak akkor áll, ha
  tényleg egyik sem rosszabb.
- [x] **Young: „Limitált hatás” a táblában, „Kiugró teljesítmény” a
  kiemelésekben** – két független szabály. Az Impact score-ban a usage 20%-ot
  ér, ezért az alacsony usage (14,6%) a 37,9-es pontszámot a 38-as küszöb alá
  húzta, miközben VAL 19, VAL/36 27,4, TS 58%. **Saját döntés, jóváhagyásra**
  (a hibalista mindkét javaslatát követi): (1) új szabály – alacsony usage
  (≤ 15%) mellett legalább 18-as VAL/36, 55%-os TS% és 12 perc: az osztály
  legalább `support`, a címke „Hatékony szerepjátékos” (szerepet jelöl, nem
  rangot; az MD lábjegyzete leírja); (2) `reconcilePlayerImpact`: `struggling`
  osztályú játékos nem lehet „Kiugró teljesítmény”, vezető / alappillér
  osztályú nem kerülhet a gyenge vagy limitált listára.
- [x] **Teszt** – `tests/postgame-report-rules.test.ts` 3 új esete (összefoglaló
  = fő szekciók, ellenfél-profil állítása, címke ↔ kiemelés). `tsc --noEmit`,
  `eslint` tiszta.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`
  (`@core`: `postgame-report`, `player-postgame`).

*B egység – rotáció: cserék az eseménylistából, párosítás-ellenőrzés ✓ (2026-10-11)*

A hibalista szerint Chandlernél (4 lecserélés, 2 beállás) és Révésznél (5 / 4)
a 31. és a 36. perc között hiányzik egy beállás, és a webes csere-lista a
Q3 03:00-nál véget ér. Két külön ok volt:

- [x] **A percrács percenként egyetlen kódot ad** (1 = végig pályán, 2 =
  beállt, 3 = lejött). A Q4 4:49-es holtidőben hét csere történt egyszerre:
  Chandler és Révész beállt és ugyanakkor le is jött, Danielst le-, majd
  visszacserélték – a rácsban ebből csak egy „3” maradt a 36. percnél (Daniels
  a 37. percben mégis végig pályán van). A hiányzó esemény tehát nem a Q4-ből
  hiányzott, hanem a forrás formátumából. Új `lib/kosarstat-substitutions.ts`:
  az elsődleges forrás a Kosarstat **eseménylistája** („Csere: X helyett Y”,
  másodpercre pontos, mind az 58 csere; a rövidített nevek a névszűrő-oszlopból
  teljes névre oldva). A percrács tartalék: `rotationFromMinuteCodes` a pályán /
  padon állapotból pótolja a hiányzó eseményt és megjelöli (`*`) – a pótlás után
  a rács percre egyezik az eseménylistával.
- [x] **A webes csere-lista 40 eseménynél le volt vágva** (`slice(0, 40)`) –
  ezért ért véget a Q3-nál. A vágás megszűnt (a lista görgethető), a fejléc a
  forrást mutatja.
- [x] **Validáció** (`validateRotation`) – kezdőnél a lecserélések száma a
  beállásokkal egyenlő, vagy eggyel több; cserénél fordítva; az eseményeknek
  váltakozniuk kell; a meccs végi állapot a percrács utolsó percével (független
  forrás) egyezik. Hiba esetén a webes lista fölött figyelmeztetés, az MD-ben
  „Párosítási hiba” sor. A nyers rács (pótlás nélkül) Chandlernél, Révésznél és
  Danielsnél jelez – a hibalista Danielst nem említette.
- [x] **Export MD** – a rotációs tábla az eseménylistából: Chandler be 13, 21,
  36 / le 8, 18, 31, 36; Révész be 12, 21, 28, 36, 38 / le 6, 16, 26, 31, 36. Új
  „Meccs végén” oszlop (pályán / padon), a lábjegyzet a forrást és az ellenőrzési
  szabályt írja le.
- [x] **Teszt** – új `tests/kosarstat-substitutions.test.ts` (6 eset) a valós
  eseménylistával és percráccsal (`tests/fixtures/kosarstat-ase-sopron-rotation.ts`).
  64 / 64 teszt, `tsc --noEmit`, `eslint` (csak korábbi figyelmeztetések).
- Mobil jegyzet a B egységhez nem kell: a mobil nem jelenít meg rotációt, az új
  modul nem `@core`.

*C egység – riportszabályok: pontforrás, védőlepattanó, védekezés, átfedések ✓ (2026-10-11)*

- [x] **A legnagyobb meccsdöntő tényező kimaradt** – a labdaeladásból szerzett
  pont (32–16, +16) és a gyors befejezés (19–4, +15) sem az erősségek, sem a
  döntő tényezők között nem volt: a tényezők az `analyzePostGameReport`-ban
  készülnek, a pontforrás csak a Kosarstat-összefűzéskor ismert. Új szabály a
  `mergeKosarstatPostgameContext`-ben (a hibalista javaslata):
  `POINT_SOURCE_DECISIVE_MIN = 10` – ekkora különbségnél a pontforrás döntő
  tényező (a lista élén, a legnagyobb elöl; hátránynál negatív előjellel), és
  összevont sorral az erősségek / problémák közé is bekerül („Pontforrás-fölény:
  labdaeladásból 32–16 (+16), gyors befejezésből 19–4 (+15) pont.”). Az
  összefoglaló „Kulcsmomentumok” sora így ezekkel indul.
- [x] **A második esély (7–10) rossz diagnózisa** – a „Támadólepattanó-fölény
  nem vált pontra” sor és a fókusz csak a saját oldalt kezelte. A sor mostantól
  a box score-ból diagnosztizál: „Elsősorban védőlepattanó-gond: az ellenfél 9
  támadólepattanóból 10 pontot szerzett (1,11 pont/OREB), OREB%-a 31,0% a liga
  medián felett; a saját oldalon 10 támadólepattanóból 7 pont lett (0,70
  pont/OREB)”. Ha az ellenfél a liga medián alatt lepattanózott: „Elsősorban a
  saját befejezésen múlt”. A fókusz védőlepattanó-gondnál mindkét oldalt kezeli
  („Védőlepattanó zárás és második esélyek pontra váltása: boxout …; elöl …”).
- [x] **„Labdajáratás a liga felett” +0,5 pp-nél** – a liga-sorok csak a
  percentilist nézték. `LEAGUE_GAP_MIN_PP = 2`: a liga mediántól legalább 2 pp
  kell (a hibalista javaslata), és a sor a számokat is kiírja („… (Assist%
  97,3% vs liga medián 86,0%, +11,3 pp)”). Mind a nyolc „liga felett / alatt”
  sorra érvényes.
- [x] **Átfedő erősségek** – (1) a Kosarstat eFG-különbség a riport saját
  eFG-sorába olvad („Dobáshatékonyság a szezonátlag felett (+10,2
  százalékpont; az ellenfélhez mérve +14,3 pp)”), ugyanígy a problémáknál; (2) a
  „Második félidős trend” csak akkor jelenik meg, ha a második félidő más képet
  mutat, mint az első (+14 nem több a +15-nél), és nem egyetlen, már kiírt
  negyed adja (a „Q3 +13” és a „Q3–Q4 +14” ugyanaz volt). A sor az első félidőt
  is kiírja.
- [x] **A védekezés verdiktje csak az ellenfél eFG-jére épült („ligaszintű”)**
  – `context.defense` új mezői: kikényszerített TO rate és DRtg a liga
  mediánhoz mérve. A verdikt három jelzés szavazata (eFG ±2,5 pp, TO rate
  ±3 pp, DRtg ±4 pont / 100 birtoklás), a mondat mindhármat kiírja: „a liga
  szintjénél jobb volt (DRtg 106,2 vs liga medián …; ellenfél eFG 54,5% vs …;
  kikényszerített TO rate 22,4% vs …)”.
- [x] **A periméter-védekezés döntő tényező és fókusz volt, probléma nem** – a
  védekezési döntő tényezők „Védekezés: …” előtaggal az erősségek (pozitív) és
  a problémák (negatív) közé is bekerülnek (legfeljebb 2–2). A saját támadó
  fókusz-szabályok továbbra is csak a saját sorokra illesztenek.
- [x] **Lineup-alapú probléma (Krivacevic-mag −13, 6:13 alatt)** – a generátor
  nem állított elő együttállás-problémát. Új
  `findWeakestLineupCore` / `describeWeakestLineupCore`
  (`lib/postgame-lineup-export.ts`): a legalább 5 percet együtt töltő 2–5 fős
  egységek közül a legrosszabb, ha eléri a −8 pontot; azonos eredménynél a
  nagyobb egység (itt a Daniels + Géringer + Halmai + Krivacevic négyes: 9–22).
  A web a `mergeKosarstatPostgameContext` új `extraProblems` opcióján adja át.
- [x] **Elavult adatminőségi sor** („a Kosarstat TO% csak a nyers blokkban”) –
  átírva: a TO% a „Kosarstat csapatmutatók” táblában szerepel, a riport
  szabályai nem használják.
- [x] **A dobástérképről hiányzó dobás típusa** – a box score 2P / 3P
  számaiból: „a hiányzó dobás: 1 értékesített hárompontos (3P a box score-ban
  14/30, a dobástérképen 13/29)”; `shotMap.coverage.missingDetail`. Csak tiszta
  hiánynál állít (zóna-besorolási eltérésnél nem).
- [x] **Teszt** – `tests/postgame-report-rules.test.ts` 5 új esete,
  `tests/postgame-lineup-export.test.ts` 1 új esete (a valós ötös-adattal).
  70 / 70 teszt, `tsc --noEmit`, `eslint` tiszta.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`
  (`@core`: `postgame-report`).

*D egység – Export MD: box score, trendtábla, irányjelölés, lábjegyzetek ✓ (2026-10-11)*

- [x] **Box score tábla: 3P, AST, LV, St, Bl** – a `PostgameBoxScoreLine` új,
  opcionális mezői (2P / 3P bontás százalékkal, `ast`, `tov`, `stl`, `blk`); az
  MD tábla 2P és 3P sort, majd Gólpassz / Labdavesztés / Labdaszerzés / Blokk
  sort kap. A 3P sorból (14/30) látszik, hogy a dobástérképről (13/29) hiányzó
  dobás egy bement hármas – ezt a dobástérkép figyelmeztetése és az
  adatminőségi sor is kimondja (C egység). Régi riportobjektumnál a tábla a
  korábbi sorokkal készül.
- [x] **Eilingsfeld hiányzott a „Játékos trend” táblából** – ez volt az első
  pályára lépése a szezonban, a tábla pedig a „legalább 2 meccs” szűrővel
  kidobta (13 ponttal a csapat harmadik pontszerzője). Mostantól az egy meccses
  játékos is szerepel, „(egyetlen meccs)” jelöléssel.
- [x] **Merkl TS% „0,0%” a trendtáblában** – dobáskísérlet nélkül a TS% nem
  értelmezhető: a `buildPlayerTrendRows` `tsPct`-je ilyenkor `null`, az MD „–”-t
  ír (mint a játékostábla), a webes trend-chart vonala megszakad.
- [x] **A Kulcs mutatók Delta oszlopa nem jelölte az irányt** – ▲ = a saját
  csapatnak kedvező, ▼ = kedvezőtlen, a „Delta” és a „vs liga” oszlopban is. A
  TO rate-nél és a DRtg-nél az alacsonyabb érték a jobb („+1,9 pp ▼”, „−1,9 pp
  ▲”); a tempó nem minősített. Lábjegyzet magyarázza.
- [x] **Kosarstat ORB% különbség +7,4 pp vs 38,5 − 31,0 = 7,5** – lábjegyzet: a
  különbség a nyers értékekből számol.
- [x] **A „shot quality index” valójában dobáshely-mix index** – az MD-ben és a
  webes kártyán „Dobáshely-mix index (shot quality)”; a lábjegyzet / tooltip
  kimondja, hogy csak a dobások helyét méri, a középtáv negatív súlyú, ezért a
  jó százalékkal dobott középtáv (4/5) is rontja. A képlet nem változott.
- [x] **Elírás** – „a 5 legalacsonyabb” → „az 5 legalacsonyabb” (`articleFor`: a
  névelő a szám kiejtéséhez igazodik).
- [x] **Teszt** – `tests/postgame-export-md.test.ts` 3 új és 3 frissített esete.
  73 / 73 teszt, `tsc --noEmit`, `eslint` (csak korábbi figyelmeztetések),
  `npm run build` tiszta.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`
  (`@core`: `postgame-report` – a box score új mezői).

Nyitott (H18):

- [ ] **Saját döntések jóváhagyása** – (1) „Hatékony szerepjátékos” címke
  `support` osztálynál is (A egység); (2) a védekezés verdiktje három jelzés
  szavazata, ±2,5 pp / ±3 pp / ±4 pont sávval (C egység); (3) a lineup-probléma
  küszöbe: legalább 5 perc együtt és −8 pont (C egység). A hibalista többi
  küszöbe (≥ 10 pont pontforrás, ≥ 2 pp liga-eltérés) a javaslat szerint készült.
- [ ] **Böngészős ellenőrzés** (felhasználói lépés) – ASE–Sopron post-game: a
  csere-lista forrása „eseménylista”, a Q4 eseményei látszanak; Export MD.

*E egység – a webes összefoglaló olvasható nézete ✓ (2026-10-11, felhasználói kérés)*

- [x] **Az összefoglaló egyetlen bekezdésként, `**` jelekkel jelent meg** – a
  szöveg soronként tagolt (`**Cím**` + „•” pontok), a nézet viszont egy sima
  `<div>`-be írta, ahol a sortörések elvesznek. Új `parsePostgameSummary`
  (`lib/postgame-report.ts`): a szöveget szakaszokra bontja (`overview`,
  `players`, `opponent`, `focus`, `reflection`), és új
  `components/PostgameSummary.tsx`: szakaszonként kártya, Barlow Condensed
  címmel és pontokba szedett sorokkal; a „Címke:” előtag kiemelve. A
  meccs-összefoglaló és a fókusz teljes szélességű (a fókusz narancs
  kiemeléssel), a játékos-kiemelések és az ellenfél profil két oszlopban;
  keskeny nézetben egy oszlop. Csak meglévő design tokenek.
- [x] **A Reflexió a fókuszblokk utolsó pontjaként szerepelt** („• Reflexió: …”
  – ugyanaz a hiba, mint az A egység adatminőségi sora) – saját `**Reflexió**`
  szakaszt kapott. A webes nézet ezt a szakaszt nem ismétli: a pre-game
  visszacsatolás eddig is külön, kiemelve jelent meg az összefoglaló alatt.
- [x] **Az adatminőségi megjegyzések is egy bekezdésbe voltak fűzve**
  (`dataNotes.join(' ')`) – pontokba szedett lista lett, címmel.
- [x] **Ellenőrzés** – ideiglenes előnézeti oldalon, a valódi stíluslappal,
  1280 és 420 px szélességen lefényképezve (az oldal törölve); új teszt a
  szakaszbontásra (a szakaszokból a szöveg veszteség nélkül visszaállítható).
  74 / 74 teszt, `tsc --noEmit`, `eslint` tiszta.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-11-postgame-riport-h18.md`
  (14. pont: `parsePostgameSummary`, Reflexió szakasz).

**H17 – Post-game riport és Export MD: hibák és hiányzó blokkok ✓ (2026-10-10)** – a kód kész, a böngészős ellenőrzés nyitva

Felhasználói hibajelzés az ASE–Sopron KC 109–80 (2026-10-10, Kosarstat
`20261010102163`) Export MD-jére, a webes nézettel összevetve: 9 hiba,
12 hiányzó blokk, 2 pont, ahol az MD a jobb. Öt egységben (A–E), egységenként
teszt és commit. Felhasználói döntések (2026-10-10): a névírás a kódbeli
névillesztővel egységesül (adatbázis-tábla nélkül); a padról jövő alappillér
címkéje „Stabil alappillér (padról)”; mind az öt egység elkészül; a webes
ötös-táblában a Net/40 is csak 5 perc fölött jelenik meg.

*A egység – lineup-hibák ✓ (2026-10-10)*

- [x] **Az „ellenfél ötösei” blokk a saját csapat adatait mutatta** – a
  `postgameLineupExport` memo az ellenfelet objektum-azonossággal kereste
  (`team !== ownTeam`), de a `selectedTeam` a névátfedés-ágon másolat, így a
  `homeTeam` (maga az ASE) lett az „ellenfél”; a fordított eltérés-üzenet
  (80–109) ennek következménye volt. Új `KosarstatLineupAnalysis.selectedSide`,
  az ellenfél az ellentétes oldal. Új `buildPostgameLineupSides`
  (`lib/postgame-lineup-export.ts`) védelemmel: ha az ellenfél-lineup
  játékosainak legalább fele a saját box score-ral párosítható, az ellenfél
  oldala kimarad, és az MD „nem elérhető” sort ír. A Sopron lineup a forrásban
  megvan (21 ötös, 80–109).
- [x] **Az on/off 1-gyel elmaradt a box +/- értéktől (108 vs 109)** – a
  Kosarstat ötös-táblában van egy 0:00 idejű sor (Halmai, Daniels, Benke,
  Eilingsfeld, Young: 1–0; csere közben dobott büntető), amit a parser, a
  `buildComboStats` és a `buildPostgameLineupExport` a `seconds <= 0` szűrővel
  eldobott. A pontot tehát a forrás ötöshöz rendeli – a sort megtartjuk, ha van
  pontja (`isScoringLineupStint`). Az ötösök összege 109–80, mind a 11 játékos
  on +/- értéke egyezik a Kosarstat játékostáblájával.
- [x] **Hivatalos +/- az on/off táblában** – a Kosarstat játékostáblájának
  `+/-` oszlopa (`officialPlusMinus`) külön oszlopban; eltérésnél az MD
  megnevezi az érintett játékosokat.
- [x] **Egységes névírás** – a lineup blokk a Kosarstat neveit a meglévő
  `resolvePlayerNames` párosítással box score írásmódra cseréli (KRIVACEVIC,
  CHANDLER III. John Watson, DANIELS II Clarence Oliver); a nem párosítható név
  a Kosarstat alakjában marad.
- [x] **„Lineup +/- tartomány: −24 … +28”** – a megjegyzés a lineup oldal
  összes tábláját olvasta, a −24 az ellenfél játékosa (Robert Ford III) volt.
  Mostantól csak a saját csapat játékostáblájából, „Játékos +/- tartomány
  (csapatnév, Kosarstat játékostábla)” címkével (erre a meccsre −10 … +28).
- [x] **Teszt valós adattal** – `tests/postgame-lineup-export.test.ts` 5 új
  esete az ASE–Sopron táblákkal (19 + 21 ötös, hivatalos +/-, box score nevek,
  Halmai + Révész Def/40 = 29,1). `node --import tsx --test tests/*.test.ts`
  (34 / 34), `tsc --noEmit`, `eslint` tiszta.
- Mobil jegyzet az A egységhez nem kell: csak webes MD export és a webes
  lineup-parser változott, `@core` modul nem; a mobil nem olvas lineup táblát.

*B egység – riportlogika, `@core` ✓ (2026-10-10)*

- [x] **Hiányzó 3. fókuszpont** – a web a komponensben állította össze a
  megjelenített listát (ellenfél-specifikus fókusz + riport + Kosarstat), az MD
  csak a `report.nextFocus`-t írta ki. A logika a `lib/postgame-report.ts`-be
  került (`buildPostgameAutoFocus`, `buildOpponentLinkedBreakdown`,
  `isNegativeDecisiveLabel`); a web és az Export MD ugyanazt a függvényt hívja
  (`postgameReportToMd` új `extras.focus` paramétere), így a két lista nem
  térhet el. Erre a meccsre az első pont: „Ellenfél-specifikus fókusz:
  Periméter-kockázat (ellenfél 3P 9/23, 39,1% …)”.
- [x] **„Festékbefejezések visszaestek (−8,4 pp)”** – a szabály a box score
  2P-kísérletarányát nevezte festéknek (a középtávot is tartalmazza, a
  tripla-arány tükre). Új `paintRate` / `interiorRate` és
  `paintRateDelta` / `interiorRateDelta`; megbízható dobástérképnél a festék
  jellegű erősség / probléma / döntő tényező csak a gyűrű + festék zóna
  együttes arányára épül, és mindkét zóna értékét kiírja. Dobástérkép nélkül a
  sor „2P-kísérletek aránya …”, a „rim run” fókusz nem aktiválódik. Erre a
  meccsre (gyűrű +6,5 pp, festék −7,7 pp, együtt −1,2 pp) nincs festék-sor.
- [x] **ORB% ↔ második esély ellentmondás** – `reconcileSecondChance`: érvényes
  pontforrás mellett, ha a második esélyből szerzett pont nem pozitív, a
  lepattanó-fölény kikerül az erősségek közül („Második esély: ORB% különbség”
  és a riport „Támadólepattanózás erős” sora is), helyette probléma
  („Támadólepattanó-fölény nem vált pontra: ORB% különbség +7,4 pp, második
  esélyből 7–10 pont.”), az „OREB agresszivitás fenntartása” fókusz helyére
  pedig „Második esélyek pontra váltása” lép. `KosarstatPostgameInput` új,
  opcionális `expectedPoints` mezője (a web kitölti).
- [x] **Impact címkék** – `mapContextualImpactLabel`: a címke rangja az impact
  osztályt követi. Padról jövő `engine`: „Stabil alappillér (padról)”
  (felhasználói döntés); a sokat játszó kezdő `support` nem lép feljebb.
  **Saját kiegészítés, jóváhagyásra:** ugyanez az ellentmondás Eilingsfeldnél
  is megvolt (62,3, 15 perc → „Rotációs hozzájárulás”, miközben Joseph 58,3 →
  „Stabil alappillér”), mert az alappillérhez 16 perc kell – a címke ezt most
  kimondja: „Rotációs hozzájárulás (rövid percben)”. Az osztályozás és a
  küszöbök nem változtak; az MD lábjegyzete leírja a szabályt.
- [x] **Dobástérkép 63 / 64** – `shotMap.coverage` és megjegyzés bármilyen
  eltérésnél (eddig csak ≥ 3 dobás / ≥ 5%); a webes dobástérkép kártya tetején
  figyelmeztető sor.
- [x] **Teszt** – új `tests/postgame-report-rules.test.ts` (9 eset) a valós
  ASE–Sopron box score-ral és a webes zónaszámokkal. 43 / 43 teszt,
  `tsc --noEmit`, `eslint`, `npm run build` tiszta.
- Mobil jegyzet: `asestatmobile/docs/mobile-sync/2026-10-10-postgame-riport-javitasok.md`
  (`@core`: `postgame-report`, `player-postgame`).

*C és D egység – a webes nézet 12 hiányzó blokkja az Export MD-ben ✓ (2026-10-10)*

Egy commitban készült (ugyanaz a függvény, ugyanaz a fájl). A
`postgameReportToMd` negyedik, opcionális `extras` paramétere
(`PostgameExportExtras`) viszi a riportobjektumon kívüli adatokat; a
`SeasonComparison` `postgameExportExtras` memója tölti mindkét export gombnak.
A blokkok adat nélkül kimaradnak.

- [x] **1. Kosarstat csapatmutatók** – kétoszlopos tábla különbséggel (POSS,
  ORTG, eFG%, TO% Kosarstat-definícióval, ORB%, FTM rate), lábjegyzettel a
  riport saját mutatóitól való eltérésről.
- [x] **2. Negyedek** – Q, saját, ellenfél, különbség, kumulált különbség
  (+5 / +15 / +28 / +29).
- [x] **3. Liga medián oszlop** a Kulcs mutatók táblában („Liga medián” és
  „vs liga”); kimarad, ha a referencia maga a liga medián.
- [x] **4. Dobástérkép és zónák** – gyűrű, festék, gyűrű + festék együtt,
  középtáv, sarok tripla, tripla (nem sarok), tripla összesen: találat /
  kísérlet, arány, szezon arány, delta, FG%, szezon FG%; shot quality index; a
  tetején a hiányzó dobás figyelmeztetése.
- [x] **5. Dobásprofil** – 2P / 3P arány és FTM arány a referenciához mérve.
- [x] **6. Rotáció és cserék** – játékos, perc, +/-, kezdő, be (perc), le
  (perc) a Kosarstat percrácsából.
- [x] **7. Hivatalos +/-** oszlop a játékostáblában (Kosarstat játékostábla,
  név-párosítással).
- [x] **8. Off/40 és Def/40** a páros és hármas táblában, plusz „Legjobb
  védekező együttállások” (a 5 legalacsonyabb Def/40; Halmai + Révész 29,1).
- [x] **9. Játékos trend** – az utolsó 3 meccs TS%, Usage%, VAL/36 értéke
  minden pályára lépett játékosra, a kiválasztott meccsig. A számítás közös
  segédbe került (`buildPlayerTrendRows`), a webes trend-chart is ezt hívja.
- [x] **10. Faktor-kategóriák** – a Döntő tényezők Hatékonyság / Kontroll /
  Volumen alcímek alatt, előjellel és tengellyel (Támadás / Védekezés).
- [x] **11. Meccs-metaadat** a fejlécben: dátum, hazai / vendég, forduló,
  Kosarstat game ID.
- [x] **12. Assist-megjegyzés** az adatminőségi szakaszban és az ötös-blokk
  lábjegyzetében.
- [x] **Teszt** – új `tests/postgame-export-md.test.ts` (12 eset) a valós
  negyed- és csapatmutató-sorokkal; közös tesztadat:
  `tests/fixtures/postgame-ase-sopron.ts`. 55 / 55 teszt, `tsc --noEmit`,
  `eslint`, `npm run build` tiszta.
- Mobil jegyzet a C–D egységhez nem kell: csak a webes MD export és a webes
  komponens változott.

*E egység – a web igazítása az MD-hez ✓ (2026-10-10)*

- [x] **On40 csak 5 perc fölött a webes ötös-táblában** – a rövid ötösökre a
  tábla a forrás extrém értékeit írta ki (+219,2, −400,0); mostantól
  `LINEUP_MIN_SAMPLE_SECONDS` alatt „–”, a fejléc tooltipje jelzi a szabályt.
  A nyers számok (perc, pontok, On +/-) változatlanul látszanak, a 0:00 idejű
  ötös-sor is megjelenik.

Nyitott:

- [ ] **Adatbázis-szintű játékos-megfeleltetés** (`players` ↔ `league_players`
  Kosarstat ID) – sémaváltozás, külön döntés; most a kódbeli névillesztő
  egységesít.
- [ ] **Képlet-lábjegyzetek a weben** (TO rate Oliver vs. Kosarstat, Usage%) –
  az MD-ben megvannak, a webes nézetben nem látszanak.
- [ ] **Böngészős ellenőrzés** (felhasználói lépés) – ASE–Sopron post-game →
  Export MD.

**H16 – `scrape.yml`: a Kosarstat import kapcsolat-időtúllépésnél idő előtt feladta ✓ (2026-10-10)**

Tünet: a GitHub Actions `Kosarstat play-by-play import` lépése `exit code 1`-gyel állt le a szezonlista oldalon (`games/season_games/?season=2627`): két `NAV RETRY` (60 mp-es Playwright időtúllépés) után a harmadik próba `net::ERR_CONNECTION_TIMED_OUT` hibával azonnal elbuktatta a futást, pedig 4 próba van beállítva.

Ok: (1) a `kosarstat.hu` a runnerről percekig nem volt elérhető – ez külső, átmeneti hiba; fejlesztői gépről ugyanaz az oldal 2–3 mp alatt 200-zal válaszol, a szezonkód és az URL rendben van. (2) Kódhiba: az `isRetryableNavigationError` listája a `timeout` és az `err_timed_out` mintát kereste, a `net::ERR_CONNECTION_TIMED_OUT` egyikre sem illik, ezért nem számított újrapróbálhatónak, és a negyedik próba elmaradt.

- [x] **`scrape-utils.ts`** – az `isRetryableNavigationError` ide került (exportálva), a lista bővült: `timed_out` (a `ERR_TIMED_OUT` és a `ERR_CONNECTION_TIMED_OUT` is), `err_connection_refused`, `err_name_not_resolved`, `err_address_unreachable`, `err_empty_response`. Tanúsítvány- és URL-hiba továbbra sem újrapróbálható.
- [x] **`scrape-kosarstat-playbyplay.ts`** – a helyi példány törölve, a közös segédet importálja; a `navigateWithRetry` (próbaszám, időkorlát, várakozás) változatlan.
- [x] **`tests/navigation-retry.test.ts`** – a CI-log hibaüzenete szó szerint, a többi átmeneti hiba, és a nem újrapróbálható esetek. `tsx --test`, `tsc --noEmit`, `eslint` tiszta.
- [x] **`HOWTO-auto-import.md`** – a `Timeout` / `net::ERR_` sor kiegészítve.
- [ ] **Újrafuttatás (felhasználói lépés)** – push után `Re-run failed jobs` vagy kézi indítás. A Kosarstat import élesben nem futott le a javítás után (a helyi futás az éles adatbázisba írna).
- [ ] **Nem garantált gyógymód**: a javítással a futás a negyedik próbát is megkapja, de ha a forrás 4–5 percnél tovább elérhetetlen, a lépés ugyanúgy elbukik. Ez ellen a lenti „Auto import” szakasz nyitott döntése véd (`continue-on-error` / hiba-értesítés). Új adalék ehhez: a `Kosarstat meccs-linkek pótlása` lépés csak adatbázist olvas és ír, hálózat nem kell hozzá, mégis kimaradt, mert a pbp lépés előtte elbukott.

Mobil jegyzet nem kell: adat, séma és adatforma nem változott.

**H15 – Kosarstat ötösök a post-game Export MD-ben ✓ (2026-10-04)**

Felhasználói kérés: a post-game elemzés exportjába kerüljön be a Kosarstat
lineup, hogy az ötösök elemzése is elvégeztethető legyen LLM-mel. Pontosítás
(felhasználói döntés): az **Export MD**-t kell bővíteni, a saját AI-kérést
(`lib/game-text-report-prompt.ts`, `generate-game-text-report`) **nem** – az
változatlan maradt.

- [x] **Új `lib/postgame-lineup-export.ts`** (`buildPostgameLineupExport`) –
  tiszta modell a meccs Kosarstat ötös-tábláiból: minden ötös (poszt szerinti
  beosztással, idő, szerzett / kapott pont), játékosonkénti on/off és poszt
  szerinti játékidő, párosok és hármasok. Ugyanaz az öt játékos más
  poszt-kiosztással egy ötösnek számít.
- [x] **`postgameReportToMd` új, opcionális `lineups` paramétere** és
  `postgameLineupsToMd` (`lib/export-to-md.ts`) – „Ötösök és on/off (Kosarstat
  lineup)” szakasz a „Játékos bontás” után: saját ötösök, on/off, párosok,
  hármasok, plusz az **ellenfél** ötösei és on/off táblája. A nyers számok
  mindig szerepelnek; a Net/40 csak legalább 5 perc együtt töltött időnél
  (a post-game nézet meglévő küszöbe). Párosból minden 5 perc fölötti, hármasból
  a 20 legtöbbet együtt játszó.
- [x] **Adatminőség** – ha az ötös-tábla pontösszege eltér a végeredménytől,
  „Eltérés” megjegyzés kerül a szakaszba; ha a lineup egyetlen játékosa sem
  párosítható a box score-ral (nem ehhez a csapathoz tartozó adat), vagy nincs
  lineup oldal, a szakasz „Nem elérhető adat” sort ad.
- [x] **Bekötve mindkét post-game Export MD gombba** (`SeasonComparison.tsx`,
  `postgameLineupExport` memo) – a „Post-game jelentés” és a „Manuális postgame
  elemzés beillesztése” kártyán.
- [x] **Teszt valós adattal** – `tests/postgame-lineup-export.test.ts` (7 eset)
  az Egis Körmend – ASE 84–95 (2026-10-03) Kosarstat ötös-tábláival: 16 ötös,
  95–84, az on/off egyezik a Kosarstat játékostáblájával (Benke 79–60, Joseph
  52–44), a poszt-idő is (Révész PF 24,4 / C 4,0 perc), a kezdő ötös Net/40-e
  +3,6 (Kosarstat On 40: 3,6). A forrás soronként másodpercre kerekít, ezért az
  ötösök ideje 39:59-re összegződik – a lábjegyzet jelzi.
  Futtatás: `node --import tsx --test tests/postgame-lineup-export.test.ts`.
- Mobil jegyzet nem kell: csak webes MD export, a `@core` modulok
  (`postgame-report.ts`) nem változtak.

Nyitott:

- [ ] **Böngészős ellenőrzés** – a modell és az MD valós adaton tesztelt, de a
  gombnyomásos export (a `SeasonComparison` parserén át) böngészőben még
  nincs kipróbálva.
- [ ] A Kosarstat lineup oldal **posztonkénti párharc-táblája** (`table_15`:
  „PG – összes” stb., a két csapat posztonkénti box score-ja) és az ötösök
  átlagmagassága (`Átl. mag.`) nincs kiolvasva – a parser bővítésével az
  exportba tehető.
- [ ] A `SeasonComparison.tsx` `buildComboStats` páros / hármas számítása
  kiváltható az új modul számításával (a „SeasonComparison szétbontása”
  sprint része).

**H14 – Csapat szezon export (Elemzések → Csapat elemzés → Export MD) hibái ✓ (2026-10-04)** – a kód kész, a takarító SQL lefutott

Felhasználói hibajelzés az ASE 2025/2026 export MD-jére. Gyökérokok:

- **Szezon-szennyezés az adatbázisban** – 2026-02-07-én és 2026-04-20-án a
  box-score import az `x2425` sluggal futott, de a 2025/2026 szezonba írt:
  **276 `games` sor** (csapatonként 19–21, dátum 2024-09-27 – 2025-02-28) és
  **2737 `player_game_stats_2025_2026` sor** került rossz szezonba. Ezért volt
  a fejlécben 58 meccs a valós 39 helyett, és ezért „nem fedte le” a
  dobásbontás a meccsszámot. A `scrape-hunbasket.ts`-ben nincs szezon-dátum
  ellenőrzés (a menetrend importban van).
- **Két különböző meccshalmaz egy riportban** – a pontátlag a `games`
  végeredményeiből jött, a dobásbontás és a játékostábla a szezon view **aktív**
  játékosaiból. Az inaktív játékosok (Hicks 253, Mitchell 31, Géringer 27 pont)
  kimaradtak, a régi szezon sorai viszont benne voltak.
- **Nullák** – a `SeasonComparison` a `games[].players` tömbből átlagolt, ami
  a `useGameData`-ban mindig üres.

Elkészült:

- [x] **Új `lib/team-season-export.ts`** (`buildTeamSeasonExport`) – minden
  csapatszintű szám a meccsenkénti box score sorokból, egyetlen meccshalmazra.
  A szezon dátumablakán (júl. 1. – jún. 30.) kívüli meccsek kimaradnak és
  az „Adatminőség” blokkban jelölve vannak; a végeredménytől eltérő
  pontösszegű (pl. duplán importált) box score nem kerül a mutatókba.
- [x] **`teamStatsToMd` átírva** (`lib/export-to-md.ts`) – fejléc box score
  lefedettséggel és versenyszakasz-bontással; saját **és ellenfél** átlagok,
  eFG / TS / TO rate / OREB%, tempó, ORtg / DRtg / Net; hazai / vendég és
  szakasz szerinti bontás; játékostábla az inaktívakkal, USG%-kal és per-36
  értékekkel, **100 összperces mintaküszöbbel**; elérhetőségi tábla;
  meccsenkénti tábla **minden meccsről** (szakasz, pihenőnap, birtoklás,
  ratingek); ellenfelenkénti összesítés.
- [x] **Ellenfélnév egységesítve** – a `games.opponent_team_id` → `teams.name`
  alapján („Szolnoki Olajbányász” és „NHSZ-Szolnoki Olajbányász” egy sor).
- [x] **Versenyszakasz** – a Kosarstat `competition_phase` címkéjéből
  (`kosarstat_game_pages_raw`, a `games.kosarstat_game_id` linken át);
  sémaváltozás nélkül. Link nélkül a fordulószám → alapszakasz, forduló
  nélkül „Kupa / nem azonosított”. `TeamGame` új opcionális mezői:
  `opponentTeamId`, `round`, `competitionPhase` (`hooks/useGameData.ts` tölti).
- [x] **FT definíció** – külön sor az **FTM rate (FTM/FGA)** (a postgame
  riporttal azonos) és az **FTA rate (FTA/FGA)**, lábjegyzetben a képlettel.
  A TO rate az Oliver-féle, a birtoklás a két csapat becslésének átlaga
  (2026-09-28-i döntés szerint).
- [x] **Mindkét export gomb** (Csapat tab és Elemzések) ugyanazt a függvényt
  hívja; az Elemzések gombja hibát jelez, ha a saját szűrője eltér a fejlécben
  kiválasztott szezontól / csapattól (a meccsadat a fejléc szűrőjéhez tartozik).
- [x] **Teszt** – `tests/team-season-export.test.ts` (6 eset).
  Futtatás: `node --import tsx --test tests/team-season-export.test.ts`.
- [x] **Takarító SQL megírva** – `migrations/fix-remove-2024-25-games-from-2025-26-season.sql`
  (előnézet → törlés egy tranzakcióban → ellenőrzés).
  Mobil jegyzetek: `mobile-sync/2026-10-04-team-game-phase-opponent-fields.md`,
  `mobile-sync/2026-10-04-season-2025-26-stray-games-cleanup.md`.

Nyitott:

- [x] **Takarító SQL lefuttatva (2026-10-04)** – ellenőrzött végállapot: 0
  szezonon kívüli meccs a 2025/2026 szezonban, ASE 39 meccs,
  `player_game_stats_2025_2026` 7194 → 4456 sor, az összesítő-sor „játékos”
  törölve (a Honvéd–ASE 2026-02-22 ellenfél box score így már érvényes). A
  futtatáskor `relation "stray_games" does not exist` hiba jelent meg: a
  törlés ekkorra már végbement, a hiba a `ON COMMIT DROP` temp táblára
  hivatkozó utasítás ismételt / külön futtatásából jött. A script temp tábla
  nélkülire átírva, így részenként és újra is futtatható.
- [x] **Szezon-dátum védelem a box-score és a dobástérkép importban
  (2026-10-04, felhasználói jóváhagyással)** – új közös
  `scrape-utils.ts` `assertDatesMatchSeason()`: a teljes, szűretlen
  menetrend dátumait veti össze a `seasons.start_date`/`end_date`
  értékkel; 10% fölötti kilógásnál írás előtt hibával leáll, alatta csak
  figyelmeztet (elhalasztott meccs, júniusi döntő). Bekötve:
  `scrape-hunbasket.ts` (`getGameLinks`) és `scrape-hunbasket-shotchart.ts`
  (`scrapePlayedGames`) – a 138 rossz szezonú dobástérkép-sor ugyanezen a
  résen jött be. Valós oldalakon ellenőrizve (csak olvasva): `x2425` →
  2025/2026 leáll (182/182 kívül), `x2526` → 2025/2026 és `x2627` →
  2026/2027 átmegy. Teszt: `tests/season-date-guard.test.ts`.
- [ ] A menetrend import (`scrape-hunbasket-fixtures.ts`) saját
  `assertFixturesMatchSeason` példánya átállítható a közös segédre
  (azonos logika, két példányban).
- [ ] **2024/2025-ös shot chart sorok rossz szezon alatt (felhasználói
  döntés 2026-10-04: feladatként marad, később térünk vissza rá)** – 138 `hunbasket_shotchart_raw` sor
  (`season_slug = x2425`, importálva 2026-04-20) a 2025/2026 szezon alatt áll;
  2024/2025 alatt nincs párjuk. Döntés kell: átírás 2024/2025-re (a
  `hunbasket_shot_events` játékos-hozzárendelését újra kell futtatni) vagy törlés.
- [ ] **Összesítő-sor játékosként** – a 2026-02-22-i Honvéd–ASE kupameccsen a
  csapat összesítő sora „játékosként” importálódott (név: csupa `0` és
  tabulátor), ezért a Honvéd box score duplán számolt. A takarító SQL törölte;
  a kézi import parserét (melyik felület írta 2026-02-23-án) meg kell keresni.
- [ ] **2025-12-06 Körmend–Falco** a 2024/2025 szezonban is szerepel (2025-12-07-i
  import, 99–70), a 2025/2026-ban 99–79-cel – a fordított irányú hibás
  hozzárendelés, kézi ellenőrzés kell.
- [ ] **Hiányzó box score-adat** – 2026-02-21 Szolnok–ASE (kupa): a két csapat
  birtoklásbecslése 26%-kal eltér (ASE 47 FGA) – valószínűleg hiányos import;
  2025-12-29 Szedeák: az ellenfél sorok összege 75, a végeredmény 76.
- [ ] **A „3. helyért” szakasz fordulószáma** – a `scrape-hunbasket.ts` a
  „3. helyért” szövegből `round = 3`-at ír; a szakasz tárolása a `games`
  táblában sémadöntés.
- [x] **Negyedprofil, ötösök / on-off, liga-összehasonlítás az exportban
  (2026-10-04, felhasználói jóváhagyással)**:
  - **Negyedprofil** – a `kosarstat_game_quarter_stats` negyedenkénti
    pontjaiból: negyedenként és félidőnként szerzett / kapott pont és
    megnyert – döntetlen – elvesztett mérleg. Csak a végeredménnyel egyező
    összegű meccsek (ASE 2025/2026: 32/39; a két hosszabbításos meccsnél a
    Kosarstat negyedtáblájából hiányzik a hosszabbítás).
  - **Ötösök és on/off** – az Elemzések oldal meglévő szezonszintű Kosarstat
    lineup-összevonásából (`seasonKosarstatLineupTeam.stints`): a 10 legtöbbet
    együtt játszó ötös (perc, pontok, net/40) és játékosonkénti on/off,
    100 perces mintaküszöbbel. Csak az Elemzések export gombja adja át; a
    Csapat tab exportja jelzi, hogy ott nem elérhető.
  - **Liga-összehasonlítás** – minden csapat alapszakasza ugyanazzal a
    számítással (`buildLeagueComparison`): mérleg, pont, tempó, ORtg / DRtg /
    Net, eFG%, TO rate, OREB%, FTM rate, 3P arány, plusz a saját csapat
    mutatónkénti helyezése. Az adat gombnyomásra töltődik
    (`lib/team-season-export-data.ts` `loadTeamSeasonExportExtras`: a szezon
    összes meccse + játékos-sora lapozva; 444 meccs / 4456 sor ~1 mp).
  - **Szakasz-besorolás pontosítva** – a Kosarstat-link sokszor csak a meccs
    egyik nézetén van meg, ezért a címke a tükörmeccs linkjéről is átvehető;
    a link nélküli helyosztók („5. helyért” → `round = 5`) az alapszakasz
    vége után rájátszásnak számítanak, a még nem linkelt következő forduló
    alapszakasz marad (`classifyPhase`).
  - Mindkét export gomb a közös `buildTeamSeasonMd`-t hívja (aszinkron,
    a gomb a betöltés alatt le van tiltva). Tesztek: 12 eset.
  Mobil jegyzet: `mobile-sync/2026-10-04-game-phase-classification-rule.md`.
- [ ] **Az ötös / on-off szakasz valós adaton nincs ellenőrizve** – a
  lineup-adat az Elemzések oldal React állapotából jön (a parser a
  `SeasonComparison.tsx`-ben él, szkriptből nem futtatható); a számítás
  szintetikus adattal tesztelt. Böngészőben egy exporttal ellenőrizendő.
- [ ] **Hiányzó alapszakasz-meccs** – a 2025/2026-os Szolnok–Szedeák
  párharc egyik meccse mindkét csapatnál hiányzik a `games` táblából
  (25 alapszakasz-meccs a 26 helyett).
- [ ] **Kosarstat negyedtábla hosszabbítás nélkül** – a hosszabbításos
  meccseknél (2025-09-27, 2026-03-06) a `kosarstat_game_quarter_stats` csak
  4 negyedet tartalmaz, ezért ezek a negyedprofilból kimaradnak.

**H13 – Post-game export adat-anomáliák (ASE–Körmend 95–84, 2026-10-03) ✓ (2026-10-04)**

Felhasználói hibajelzés a legutóbbi meccs export MD-jére (4 pont). A 3. pont
(aritmetika: 95 pont, 200 perc, negyedek, ORtg/DRtg/Net) rendben volt.

- [x] **1. Téves irányú büntető-címke** – a „Kevesebb büntetőpont az
  ellenfélnél (FTM rate 16,7% vs 27,1%)” az ellenfél hátrányaként volt
  olvasható, pedig a 16,7% a saját értékünk (a `tone` eddig is `negative`
  volt, csak a szöveg volt kétértelmű). Új címke: „Büntető-előny / -hátrány
  az ellenféllel szemben”. `lib/postgame-report.ts` `buildDecisiveFactors`.
  Az export „Döntő tényezők” listája a `decisiveFactorMeta.tone` alapján
  `(+)` / `(−)` jelet és magyarázó lábjegyzetet kap (`lib/export-to-md.ts`).
- [x] **2. „Ellenfél profil” a saját mutatóinkat írta az ellenfélnek** –
  a „védekezési realizáció: kontakt-limitálás / passzútvonal-zavarás” sor a
  saját FTM rate-ünket és Assist%-unkat tulajdonította az ellenfél
  védekezésének. Mostantól: (a) első sor az ellenfél **mért** mutatói (eFG,
  3P, FTM rate, OREB%, TO rate); (b) „Saját támadómutatók a <referencia>
  alatt <ellenfél> ellen: …”; (c) külön „Értelmezés” sor, amely kimondja,
  hogy ez következtetés, nem mért ellenfél-adat. `buildOpponentProfileSection`
  (új `opponent` paraméter, a `buildSummary`-n át).
- [x] **4. Hiányzó alapmutatók** – új opcionális `metrics.boxScore`
  (`PostgameBoxScoreLine`: FG, FT dobott/kísérlet + %, T/V/összes lepattanó,
  saját és ellenfél); az exportban új „Box score alapmutatók” tábla.
- [x] **4. Pontforrások az eseménylistából (1. lépés, felhasználói döntés
  2026-10-04)** – kész mutatót sem a Kosarstat, sem a Hunbasket nem közöl,
  de a már tárolt `game_events` eseménylistából számolhatók. Új
  `lib/kosarstat-pbp-parse.ts` (`parseKosarstatPointSources`, birtoklás-
  követés): második esélyből szerzett pont, labdaeladásból szerzett pont,
  gyors befejezés (labdaszerzés / védőlepattanó után ≤ 6 mp – időalapú
  közelítés, **nem** a jegyzőkönyvi fast break). `SeasonComparison` betölti a
  meccs eseménytábláját; a `mergeKosarstatPostgameContext` csak akkor teszi a
  riportba (`metrics.pointSources`), ha az eseményekből összeadott pontszám
  mindkét oldalon egyezik a végeredménnyel – különben megjegyzés kerül az
  adatminőség-blokkba. Megjelenik a Kosarstat blokkban és az exportban
  („Pontforrások” tábla, definíciós lábjegyzettel). Séma- és scraping-
  változás nincs.
  - Ellenőrzés a tárolt 250 meccsen: 246 / 246 értékelhető meccsnél pontos a
    pontösszeg; ligaátlag csapatonként 11,0 / 15,1 / 13,8 pont.
  - Korlát: eseménylista csak 2025/2026-ra és 2026/2027-re van; 1 meccsnél
    hiányzik az eseménytábla, 2-nél a tárolt végeredmény.
- [ ] **Nyitott (2. lépés, külön döntés):** importkori előszámítás a
  `kosarstat_game_team_metrics`-be + backfill → szezonátlag és liga-medián
  referencia a pontforrásokhoz.
- [ ] **Nyitott adathiba:** a Falco–Szolnok (`20260525127169`) Kosarstat
  nyers oldalán 0–0 a tárolt végeredmény (force reimport kell).
- [x] **AI szöveggenerálás – adathű prompt (2026-10-04)** – a prompt és az
  adatkivonat új modulba került (`lib/game-text-report-prompt.ts`), a route
  csak a hívást és a mentést végzi.
  - **Adatkivonat:** a modell megkapja a `metrics` blokkot (végeredmény,
    kulcsmutatók referenciával és deltával, ratingek, ellenfél mért adatai,
    `boxScore`, `pointSources`), a `baseline`-t, a `dataNotes`-ot és a csapat-
    neveket; a döntő tényezők `tone` iránnyal mennek. Viszonyítási alap nélkül
    a `reference` / `delta` `null`. A H12 óta nem illeszkedő, regex-alapú
    `computedDeltas` megszűnt.
  - **Javított irányhiba:** a régi prompt szerint a `pregame.vulnerabilities`
    „ASE saját gyengeségei”, valójában az **ellenfél** támadható pontjai
    (`buildVulnerabilities(normalizedOpponent)`). A pregame kulcsok a
    kivonatban `opponentProfile` / `opponentThreats` /
    `opponentVulnerabilities` / `opponentKeyPlayers` néven mennek, mellettük
    az `ownTeamProfile`. A beégetett „ASE” helyett `ownTeamName`.
  - **Adathűségi szabályok (16 pont):** egyetlen forrás a JSON; nincs adat →
    nincs állítás; tilos a kitalált meccsesemény, játékperc, egyéni
    szezonátlag (a régi prompt ezt kérte, pedig nincs ilyen adat), hatásbecslés
    és a JSON-mezőnevek emlegetése; a `keyStats` mindig a saját csapaté; az
    X-faktor jelölése a `reflection`-ből jön; a gyors befejezés nem hivatalos
    fast break.
  - **Számellenőrzés:** `findUngroundedNumbers` a generált szöveg tizedes
    számait és a 10 feletti egészeket visszakeresi az adatkivonatban; az
    eltérést a route `unverifiedNumbers`-ként adja vissza, a felület
    figyelmeztető toastot mutat. Heurisztika: a kitalált számot fogja meg, a
    szöveges értelmezést nem.
  - **Időkorlát:** a generálás mérten 65–73 mp, ezért a route `maxDuration`
    60 → 120, az AI hívás időkorlátja 50 → 105 mp (csak ennél a route-nál).
    A hőmérséklet 0,2–0,3 (volt 0,3–0,4). Terjedelmi plafon kb. 5500 karakter,
    `#` címsor és elválasztó nélkül (a felület sima szövegként jeleníti meg).
  - Ellenőrzés: 3 valós generálás a 2026-05-14-i ASE–Kaposvár pillanatképen
    (mentés nélkül); nem igazolt szám egyik futásban sem volt.
- [ ] **Nyitott:** a többi generáló route (`generate-pregame-text`,
  `generate-player-postgame-text`, `generate-player-season-text`,
  `generate-team-analysis-text`) promptja és 60 mp-es kerete nincs átnézve.
- [ ] **Nyitott:** a Vercel csomag felülről korlátozhatja a `maxDuration`-t
  (`HOWTO-vercel-deploy.md`); ha 60 mp a plafon, az éles generálás timeoutol.
- [x] `npx tsc --noEmit` + `npx eslint` tiszta; a kimenet a meccshez igazított
  box score-ral, ideiglenes harness-szel ellenőrizve (nem része a repónak).

Mobil jegyzetek: `mobile-sync/2026-10-04-postgame-ft-label-opponent-profile.md`,
`mobile-sync/2026-10-04-postgame-point-sources.md`.
A már mentett riportszövegek nem változnak – a javítás az újragenerált
riportra / új exportra érvényes.

**H12 – Post-game riportgenerátor hibalista (ASE–Pécs, Szolnok–OSE) ✓ (2026-09-28)** – a 18 pont kész, a Kosarstat reimport lefutott

Felhasználói hibaösszesítő, 18 tétel (P1 szakmai következtetés, P2 adat-
inkonzisztencia, P3 szöveg/UI). Valós adaton reprodukálva: a két meccsre a
`analyzePostGameReport` a DB-ből épített bemenettel futtatva (ideiglenes
harness, nem része a repónak). A javasolt sorrendet követjük, egységenként
külön commit.

**Megállapítás az 1. pontról:** a jelenlegi kód (H10, 2026-09-27) mindkét
meccsnél liga-medián referenciát használ (1 szezonmeccs), és az „FT 23,7% →
23,7%” önmagára mutató cél sem jön elő. A kapott riportok a H10 előtti
kóddal készülhettek. A maradék rést (kis minta + nincs liga benchmark) az A
egység zárja.

- [x] **A – Referencialogika (1, 7, 11) ✓ (2026-09-28)**
  - 11: a szezon- és liga-OREB% a saját lepattanókból számolt
    (`T-lep / (T-lep + saját V-lep)`), a meccsérték az ellenfél V-lepből –
    két definíció egy táblában. Új opcionális `TeamSeasonStat.oppDreb`; a
    `SeasonComparison` a szezon meccsenkénti soraiból számolja
    (`postgameOppDrebByTeam`). 2026/27 liga OREB medián: 28,5% → 26,3%.
  - 7: a célérték a jelenlegi érték és a jobbik referencia közötti sávban,
    meccsenkénti lépéskorláttal (`GOAL_MAX_STEP_PP`): ASE FT rate
    `23.7% → 31.7% (referencia 42.1%)` a korábbi `→ 42.1%` helyett.
  - 1 (maradék): `PostgameBaseline.comparable`; kis minta + liga benchmark
    nélkül „Nincs referencia (kis minta)”, a szöveg és a ratingek nem
    hivatkoznak referenciára, az MD / webes kártya nem ír 0-s deltát.
  - `tsc`, `eslint` (csak a korábbi 5 figyelmeztetés), `npm run build`
    tiszta. Mobil jegyzet: `mobile-sync/2026-09-28-postgame-reference-logic.md`.
- [x] **B – Faktorszelekció és előjel (2, 3) ✓ (2026-09-28)**
  - 2: a döntő tényezők elsődleges forrása a meccs-párharc (saját vs.
    ellenfél: eFG ±5, TO ±4, OREB% ±10, FT rate ±10 pp); a referencia-delta
    (liga medián / szezonátlag, a nevével a címkében) másodlagos, azonos
    témában nem duplikál. Valós adaton: Szolnok első tényezője
    `Lepattanó-fölény (OREB% 37.5% vs 6.9%, +30.6 pp)` (= Kosarstat ORB-
    különbség); az ASE-nél 4 támadó + 1 védekező tényező a „Nincs kiemelt
    faktor” helyett.
  - 3: a védekezési tényezők az ellenfél értékét a liga mediánhoz mérik; a
    „Tripla-volumen kockázat kontroll alatt” ág megszűnt (35–42% között
    pozitívként jelent meg). Szolnok: `Periméter-kockázat (ellenfél 3P 9/24,
    37.5% vs liga medián 32.1%)`, negatív.
  - Explicit `tone` / `source` a `decisiveFactorMeta`-ban; a web ezt használja
    a regexes becslés helyett. Az „<ellenfél> erősség” cím csak negatív
    védekezési faktorra jár (a pozitívra „<csapat> védekezési kontroll”); a
    faktor-részletező védekezési faktorhoz nem mutat saját (0-s) deltát.
  - `tsc`, `eslint` (korábbi 5 figyelmeztetés), `npm run build` tiszta.
    Mobil jegyzet: `mobile-sync/2026-09-28-postgame-decisive-factors.md`.
- **Döntések (felhasználó, 2026-09-28):** TO% = Oliver-féle
  (`LV / (FGA + 0,44·FTA + LV)`), a Kosarstat TO% csak a Kosarstat blokkban;
  FT-mutató = **FTM / FGA mindenhol** a riportban, a benchmark is; USG% =
  standard perc-normalizált képlet, alacsony ≤ 15%, magas ≥ 25%;
  névillesztés = kódbeli alias + naplózás (sémaváltozás nélkül).
- [x] **C1 – Csapatmetrikák (4, 8, 9) ✓ (2026-09-28)**
  - 4: közös birtoklásszám `(saját + ellenfél) / 2` a tempóhoz és mindkét
    ratinghez; a szezon / liga-benchmark is (új `TeamSeasonStat.oppPossessions`,
    `SeasonComparison` `postgameOpponentTotalsByTeam`). ASE–Pécs: birtoklás
    75,5, ASE DRtg = Pécs ORtg = 102,0 (korábban 98,8 vs 105,3).
  - 9: `ftRate` = FTM / FGA a riportban, a ligabenchmarkban és az
    ellenfél-blokkban; címke `FTM rate`, küszöbök FTM-skálára igazítva.
    ASE: 18,4% vs liga medián 31,4%.
  - 8: `TO rate (Oliver)` címke és képlet-lábjegyzet; a Kosarstat TO%
    (LV / birtoklás) kikerült a riport erősség / probléma / fókusz soraiból,
    a Kosarstat nyers blokk feliratai jelöltek, a TO-különbség színe javítva.
  - Nyitott: a pregame / csapatelemzés / `gameStatsToMd` továbbra is FTA / FGA
    „FT rate”-et használ (jelölten) – az átállítás külön döntés.
  - `tsc`, `eslint` (korábbi 5 figyelmeztetés), `npm run build` tiszta.
    Mobil jegyzet: `mobile-sync/2026-09-28-postgame-metric-definitions.md`.
- [x] **C2 – USG% (5) ✓ (2026-09-28)**: a `usageShare` mostantól standard,
  perc-normalizált USG% (`computeUsgRate` / `computeUsageRates`, felső korlát
  60%); tier: alacsony ≤ 15%, magas ≥ 25%; az Impact score usage-komponense
  10–35% között skálázva; a `analyzePlayerImpact` és a webes játékostrend is
  ezt használja. Valós adaton: Daniels 11,8% → 22,5%, Molnár 3,8% → 12,7%,
  Chandler 34,0%. `tsc`, `eslint`, `npm run build` tiszta. Mobil jegyzet:
  `mobile-sync/2026-09-28-postgame-usg-rate.md`.
- [x] **D – Adatvalidáció (6, 10, 13) ✓ (2026-09-28)**
  - 6: új `lib/player-name-match.ts` – vezetéknév-alapú illesztés (a
    nagybetűs token a vezetéknév; kis átírási eltérés engedett:
    KRIVACEVIC ↔ KRIVACSEVICS; becenév hosszú vezetéknévnél: Jay Jay ↔ John
    Watson CHANDLER), kódbeli `PLAYER_NAME_ALIASES` (első bejegyzés: Trey
    WERTZ). **Rejtett hiba javítva:** a régi webes illesztő a 6+ betűs közös
    keresztnév miatt „HALMAI Dániel”-t és „NAGY Dániel”-t összepárosította.
    A `SeasonComparison` minden névpárosítása az új illesztőn megy; a nem
    párosítható / kétértelmű nevek a riport megjegyzéseibe és a konzolba
    kerülnek. 2026/27 teljes ellenőrzés: 4 linkelt meccsen 39/42 név
    párosítva, a maradék 3-ból 2 (Huszár, Dávid, 22 mp) a box score-ból a
    0 perces sor kihagyása miatt hiányzik – ezt a riport külön jelzi –, 1
    becenév (Wertz → alias).
  - 10: `analyzePostGameReport` összeveti a dobástérkép dobásszámát a box
    score FGA-val; eltérésnél megjegyzés (ASE–Pécs: 73 vs 76, 3P% 31,8% vs
    38,5%), 10% feletti hiánynál a dobástérkép-alapú erősség/probléma sorok
    kimaradnak. Az MD új „Adatminőség és megjegyzések” szekciót kap.
  - 13 (felhasználói döntés): a post-game játékospozíció a meccsbeli Kosarstat
    lineup-slot (legtöbb idő), fallback a keretpozíció – ugyanaz a forrás, mint
    a lineup nézet szűrőié (Révész PF, Géringer PF, Daniels SG).
  - `tsc`, `eslint` (korábbi 5 figyelmeztetés), `npm run build` tiszta.
    Böngészős ellenőrzés nem történt. Mobil jegyzet:
    `mobile-sync/2026-09-28-postgame-data-validation.md`.
- [x] **Új tétel (a D ellenőrzése közben) ✓ (2026-09-28, jóváhagyva):** 3 db 2026-09-26-i
  Kosarstat meccs (`20260926114138`, `20260926127201`, `20260926136166`)
  nyers oldala a CMP-dialógus metaadatával („KosarStat.hu” / „Do Not Process
  My Personal Information”) jött be, ezért nincs `games` linkjük. Ok: a
  09-26 18:42 UTC-s GitHub Actions import még a H8 előtti kóddal futott (a
  push csak 09-27-én történt, mint a H11-nél). Teendő (jóváhagyással): a 3
  meccs force reimportja (`kosarstat:pbp` force), majd
  `kosarstat:backfill-links`.
  - Lefuttatva: `KOSARSTAT_FORCE_REIMPORT=true KOSARSTAT_ONLY_GAME_IDS=…
    npm run kosarstat:pbp` – 3 meccs, 27 oldal, 0 hiba; a metaadat helyes
    csapatneveket kapott.
  - Kiderült: szponzornév-driftnél a névalapú linkelés csak az egyik csapat
    `games` sorát találja meg (Kecskemét ↔ „Budapesti Honvéd
    Sportegyesület” / „Endo Plus Service-Honvéd”, Fót ↔ „Falco KC
    Szombathely”). Javítás: `scrape-utils.ts` `withMirrorGames()` – az importer
    és a backfill a tükörsort (felcserélt `our_team_id` / `opponent_team_id`)
    is linkeli. Eredmény: 2026/27-ben 14/14 `games` sor linkelt (korábban 8),
    minden Kosarstat meccshez pontosan 2 sor.
  - ASE–Pécs (`20260926102180`) ✓ (2026-09-28, jóváhagyva): force reimport,
    a nyers metaadat helyes csapatneveket kapott; a 2026/27-ben nem maradt
    CMP-szöveges oldal, a backfill 14/14 linkelt, figyelmeztetés nélkül.
    Mobil jegyzet: `mobile-sync/2026-09-28-kosarstat-ase-pecs-metadata.md`.
  - Mobil összesítő a mai 8 jegyzethez:
    `mobile-sync/2026-09-28-mobil-teendok-osszesito.md`.
  - Mobil jegyzet: `mobile-sync/2026-09-28-kosarstat-reimport-mirror-links.md`.
- [x] **E – UI és szöveg (12, 14–18) ✓ (2026-09-28)**
  - 12: lineup-rangsorok (post-game ötös/páros és a „Leghatékonyabb /
    legjobb védekező együttállások” lista) csak legalább 5 perces mintából
    (`LINEUP_MIN_SAMPLE_SECONDS`), a korábbi „ha nincs stabil minta, jöhet
    bármi” visszaesés nélkül; a lista a perceket is mutatja.
  - 14: „X győzött Y ellen” / „X vereséget szenvedett Y ellen”.
  - 15: a védekezési mondat számokkal és referenciával (ellenfél eFG vs liga
    medián); liga benchmark nélkül nincs viszonyítás (korábban a saját támadó
    eFG volt a tartalék). Új `report.context.defense`.
  - 16: az általános „Végrehajtás stabilizálása…” helyett adatvezérelt
    tartalék-fókusz; az ellenfélprofil a referencia nevével, és nagy
    különbségnél egy, egymást ki nem záró állítást ad.
  - 17: a clutch blokk csak értelmezhető mintánál (clutch szakasz nélkül
    megjegyzés: „Nem volt clutch szakasz…”), a játékostrend csak ≥ 3
    meccsnél, az üres ellenfél-hatás chart rejtve.
  - 18: a „Kosarstat only” kapcsoló leírása az aktuális állapotot írja le.
  - `tsc`, `eslint` (korábbi 5 figyelmeztetés), `npm run build` tiszta;
    a szövegek valós adaton ellenőrizve, böngészős ellenőrzés nem történt.
    Mobil jegyzet: `mobile-sync/2026-09-28-postgame-texts-empty-blocks.md`.

---

**H11 – A 2026/2027-es `games` sorokon nincs `opponent_team_id` ✓ (2026-09-27)**

Tünet: a mobil post-game nézet a 2026/27-es meccseken nem találta az
ellenfél box score-t („Ellenfél” név, OREB% 100%). Ellenőrzés a DB-ben: a
szezon mind a **14** `games` sorában `NULL` az `opponent_team_id`, a 25/26-ban
0/720.

Ok: a C/2 (`fa0a719`, az importok írják az `opponent_team_id`-t) csak
helyben volt commitolva. Az `origin/master` 2026-09-23-án állt, a helyi
`master` 30 committal járt előtte. A GitHub Actions ütemezett scrape-je
(`scrape.yml`) az `origin` régi kódját futtatja. A 14 sor 2026-09-26-án jött
létre, és 2026-09-27 00:26 UTC-kor frissült; a régi upsert payloadban nincs
`opponent_team_id`, ezért a sorok `NULL`-lal jöttek létre.

- [x] **Push (2026-09-27, jóváhagyva)**: `git push origin master`
  (`03e7ddd..64c732d`). A következő Actions futás már a C/2-es importkódot
  használja.
- [x] **Próbafuttatás (csak olvasás)**: mind a 14 sor pontos névegyezéssel
  egyetlen `teams` sorra oldódik fel, és a párja (az ellenfél sora ugyanazon a
  napon) kölcsönösen minket nevez meg. Alias nem kell.
- [x] **Kézi lépés – backfill lefuttatva (2026-09-27)**: a meglévő, idempotens
  `migrations/add-games-opponent-team-id.sql` újrafuttatva az SQL Editorban.
  Ellenőrizve: `games` 1100 sor, 0 `NULL`; a 26/27-es 14 sor ID-je egyezik a
  névvel, önmagára mutató nincs.
- [x] **Mellékkár – elveszett dobásesemények (2026-09-27)**: ugyanez az
  Actions futás a H9 előtti kóddal (`dedupeShotEvents` nélkül) dolgozta fel
  újra a `hun_134749` (ASE–Pécs) dobástérképét. A duplikált válasz miatt az
  insert elbukott, és a meccs 125 eseménye elveszett (a szezonban 902 → 777).
  Helyreállítás jóváhagyással: `HUNBASKET_SEASON_NAME=2026/2027 npm run
  hunbasket:shotchart:assign` – 7 meccs, 902 esemény, 0 hiba, 0 feloldatlan.
  Az ASE-nak ismét 73 dobása van.
- Ellenőrzés a mobil post-game láncon (Pécs–ASE): ellenfél box score 11 sor,
  OREB% 100 helyett 40,6, a dobástérkép 73 dobás.
- Tanulság: az importkód javítása csak push után hat az ütemezett importra.
  Import-író változásnál a push is része a lezárásnak.
- Mobil jegyzet: `mobile-sync/2026-09-27-games-opponent-team-id-2026-2027-backfill.md`.

---

## Lezárt sprint – Funkcionális backlog tételek ✓ (2026-07-19)

A négy sprintes terv (RBAC → 2026/2027 szezon-előkészület → design konzisztencia → funkcionális backlog) utolsó, funkcionális egysége. Az "élő adat" jellegű tételek (automatikus adatfrissítés ütemezés) kimaradtak, mert a `.github/workflows/scrape.yml` már ütemezett és kézzel indítható – nem volt hozzá új munka.

- [x] **`components/TeamSelector.tsx` 400-fix** – a nemlétező `standings.team_name` oszlopra hivatkozó, mindig hibázó lekérdezés törölve; a csapatlista mostantól közvetlenül a `teams` táblából töltődik be (ami eddig is a működő fallback út volt). A standings-ból csapat-auto-létrehozó logika is törölve, mert kizárólag az eltávolított hibás lekérdezésre épült – nem volt funkcionális hatása korábban sem (a lekérdezés sosem sikerült). Ismert hiányosságok #5 lezárva.
- [x] **Riport "Elavult" badge** (`components/SeasonComparison.tsx`) – a játékos szezonértékelés és a csapat AI-elemzés mellett `badge-warning` "Elavult" jelzés jelenik meg, ha a szezon/csapat legutóbbi meccsének dátuma újabb, mint a riport generálási időpontja (séma-módosítás nélkül, a már betöltött `games` propból számolva). **Tudatosan kihagyva**: `GameDetails.tsx` per-meccs pregame/postgame riportjai – egy lezárult meccs adatai nem változnak új meccsektől függetlenül, ott a "elavult" jelzésnek nincs értelmes jelentése a jelenlegi adatmodellel.
- [x] **Play-by-play momentum + Four Factors chart** (`components/GamePbpCharts.tsx`, `GameDetails.tsx`) – új kumulatív pontkülönbség vonaldiagram a `kosarstat_game_quarter_stats.cumulative_points` mezőből (eddig csak számításban használt, vizualizálatlan adat), és Four Factors (eFG%/TOV%/ORB%/FT Rate) oszlopdiagram a `kosarstat_game_team_metrics`-ből – ehhez `GameDetails.tsx` egy új lekérdezést kapott (`teamMetrics` state), a `chart-theme.ts` tokenjeivel.
- [x] **Keresés bővítése** (`components/PlayersList.tsx`) – játékosnév-kereső hozzáadva a `GameLog.tsx` meglévő ellenfél-kereső mintája szerint (Input + Search ikon + X törlés). **Korrekció a tervhez képest**: felderítés közben kiderült, hogy a `GameLog.tsx`-ben már létezik játékos-szűrő (dropdown, nem csak ellenfél-kereső) – ott nem volt szükség további munkára.
- [x] **Loading/hiba visszajelzés** (`app/page.tsx`) – az első betöltéskor (még nincs adat) a szöveges "Adatok betöltése..." helyett `.skeleton-shimmer` blokkok jelennek meg (eddig sehol nem használt CSS osztály); háttérfrissítéskor (van már adat) marad a diszkrét spinner. `filterError`/`dataError` mostantól Sonner `toast.error`-t is dob a már meglévő inline hibapanel (retry gombbal) mellett – erősebb, azonnali visszajelzés adatbetöltési hibánál.
- [x] `npx tsc --noEmit` + `npm run build` tiszta minden lépés után.

---

## Lezárt sprint – Design konzisztencia az AseStat 2 mockupokkal ✓ (2026-07-19)

Az `AseStat 2` mappa mockupjaival (`Sidebar Nav.html`, `StatCard.html`, `DataTable.html`) szembeni audit alapján a maradék vizuális rések bezárása. Az élő adatos mockup-elemek (sync/live pill, ⌘1..9 gyorsbillentyűk) tudatosan kimaradtak – nincs mögöttük adatforrás/funkció.

- [x] **`components/GameInput.tsx` törölve** – sehol nem volt importálva (holt kód, ~116 hardcoded paletta-szín), felhasználói döntés alapján törölhető.
- [x] **Chart-színek tokenizálva** a meglévő `lib/chart-theme.ts` konstansaira:
  - `components/TeamStatistics.tsx` – slate/szín hex-ek → `CHART_COLORS`/`CHART_GRID`/`CHART_AXIS`/`RECHARTS_TOOLTIP_STYLE`/`RECHARTS_LEGEND_STYLE`.
  - `components/SeasonComparison.tsx` (18k soros fájl, 194 hardcoded hex előfordulás) – szkriptelt, érték-szintű csere ugyanezekre a tokenekre; `npx tsc --noEmit` + `npm run build` ellenőrizve utána.
  - `components/PostgameShotScatterChart.tsx` – `#050B14`/`#f8fafc` → `CHART_COLORS.base` (új konstans a `chart-theme.ts`-ben, a meglévő `--bg-base` design token JS-oldali tükrözése) / `CHART_COLORS.primary`.
- [x] **Sidebar mockup-részletek** (`app/globals.css` "Sidebar/AppShell" szekció + `components/AppSidebar.tsx`):
  - Avatar jelenlét-pont (`.sb-avatar::after`, zöld pont `--bg-surface-1` gyűrűvel).
  - Összecsukott nézet tooltip nyila (`.nav-item-tip::before`, forgatott négyzet caret).
  - Nav-item meta badge-ek (`.nav-item-meta` CSS + `AppSidebar` `navMeta` prop) – a Játékosok és Mérkőzések nav-item valós darabszámot mutat (`playersBySeason.length`, `games.length`), a `page.tsx`-ben már betöltött adatokból, új lekérdezés nélkül.
- [x] **Topbar oldalcím** (`components/AppTopbar.tsx`) – a breadcrumb alá nagy (2xl/3xl) Barlow Condensed `h1` került az aktív tab címével, a mockup `.topbar h1` mintája szerint.
- [x] `npx tsc --noEmit` + `npm run build` tiszta mindkét körben.
- [ ] **Nem változtatott, tudatosan**: `--text-secondary`/`--text-muted` jelenlegi (mockupnál világosabb) értékei maradnak – szándékos olvashatósági eltérés. Sync/live pill és ⌘-gyorsbillentyűk kimaradtak (nincs mögöttük funkció).

---

## Lezárt sprint – 2026/2027 szezon előkészület ✓ (2026-07-19)

Felderítés kimutatta, hogy az SQL-oldali munka nagyrészt már készen volt (`migrations/add-player-game-stats-2026-2027.sql`, `lib/season-tables.ts` mapping) egy korábbi, nem dokumentált munkamenetből. Ez a sprint a hátralévő kód-fixet és a dokumentáció szinkronizálását végezte el.

- [x] **`components/Updates.tsx`** – a hardcoded `player_game_stats_2025_2026` lekérdezés lecserélve: a `seasons` táblából kiolvasott `is_current` szezon nevéből `getSeasonStatsTable()`-lel derivált táblanévre. Szezonváltáskor kód-módosítás nélkül naprakész marad.
- [x] **`HOWTO-uj-szezon.md`** – teljesen újraírva, hogy a valódi migráció (7 lépés: tábla+FK, RLS, UNION view, 3 INSTEAD OF trigger, aggregált view-k, seasons sor, ellenőrzés) lépéseit tükrözze; a korábbi verzió elavult egyszerűsítést tartalmazott (trigger-frissítés és RLS teljesen hiányzott belőle). Új szakasz az RBAC-kompatibilis RLS-ről és egy külön "Szezonkezdési checklist"-ről (is_current váltás + CI repo variables + első import).
- [x] `npx tsc --noEmit` tiszta.
- [x] **Hátralévő kézi lépés ✓ (ellenőrizve 2026-09-21)**: a `player_game_stats_2026_2027` tábla létezik az éles adatbázisban (0 sor), a `lib/season-tables.ts` mapping tehát valós táblára mutat. A 2026/2027-es `league_fixtures` is fel van töltve (182 sor, első forduló 2026-09-25).
- [ ] **Szezonkezdéskor – MOST ESEDÉKES (első forduló: 2026-09-25)**: `is_current` átbillentés (2026-09-21-én még a 2025/2026 az aktuális) + GitHub Actions repo variables (`HUNBASKET_SEASON_SLUG=x2627`, `HUNBASKET_SEASON_NAME=2026/2027`, `KOSARSTAT_SEASON_CODE=2627`, `KOSARSTAT_SEASON_NAME=2026/2027`) átállítása + a 2026/2027-es keretek importja (`npm run hunbasket:rosters`, jelenleg 0 `players` sor erre a szezonra) – lásd `HOWTO-uj-szezon.md` checklist.

---

## Lezárt sprint – RBAC: Admin vs. Felhasználó ✓ (2026-07-19)

Felhasználói döntés alapján: MINDEN írás (import, törlés, kezelés ÉS AI riport generálás/mentés) admin-only, a sima bejelentkezett felhasználó tisztán olvasó. Az admin szerepkör a Supabase `user_metadata.role === 'admin'` alapján dől el (Dashboardban kézzel állítva, ahogy eddig).

- [x] **`lib/api-auth.ts`** – új `requireAdmin()` guard: token-validálás + `user_metadata.role === 'admin'` ellenőrzés, hiánya esetén 403. A `requireAuth` megmarad jövőbeli olvasó route-okhoz.
- [x] **Mind a 13 `app/api/*` route** átállítva `requireAuth` → `requireAdmin`-ra (minden route mutáló; a riport-olvasás kliens-oldali Supabase lekérdezés, nem API route – azt nem érinti).
- [x] **`app/page.tsx`** – a `standings` tabon a `StandingsImport` mostantól `{isAdmin && ...}` mögött (a `StandingsView` mindenkié marad); a `GamesList` `isAdmin` propot kap.
- [x] **`components/GamesList.tsx`** – Szerkesztés és Törlés gombok csak adminnak renderelődnek (`isAdmin` prop, default false).
- [x] **`migrations/extend-rbac-standings-teams.sql`** (új) – admin-only INSERT/UPDATE/DELETE a `standings` és `teams` táblákra; a korábbi „bármely authenticated írhat" standings-policy cseréje. Dinamikusan törli a meglévő írás-policykat, SELECT marad mindenkinek. – **KÉZZEL FUTTATANDÓ Supabase SQL Editorban!** Előfeltétel: `add-rbac-rls.sql` (is_admin() függvény) lefuttatva – **ellenőrizendő, hogy élesben le van-e futtatva!**
- [x] `npx tsc --noEmit` + `npm run build` tiszta.
- [ ] **Hátralévő kézi lépés**: a két migráció futtatása/ellenőrzése Supabase-ben + böngészős teszt nem-admin userrel (403 az API-n, rejtett gombok a UI-n).

---

## Lezárt sprint – Elemzések oldal reszponzivitás-hiba javítása ✓ (2026-07-19)

Az AppShell sprint után jelzett hiba: a sidebar bevezetése óta az Elemzések (SeasonComparison) oldal, főleg a post-game jelentés generálásakor, vízszintesen túlcsordult – görgetni kellett, sidebar állapottól és ablakmérettől függetlenül. Böngészős console-diagnosztikával (`scrollWidth`/`clientWidth` összevetés) behatárolva, két különálló gyökérok:

- [x] **`app/globals.css` – `.app-shell > main { min-width: 0 }`** – a sidebar melletti tartalom-grid-cella alapból a benne lévő legszélesebb elem (pl. fix-szélességű play-by-play táblázat) min-content méretére hízott, ez nyomta szélesebbre az egész oldalt a viewportnál. Ez önmagában nem volt elég (lásd következő pont).
- [x] **`app/globals.css` – `.grid > * { min-width: 0 }`** (a valódi fő ok) – a CSS Grid specifikáció mindkét tengelyen (nem csak a flex fő tengelyén) tartalom-alapú minimumot ad a grid-elemeknek. Az Elemzések oldalon (főleg a post-game szekcióban) rengeteg beágyazott `grid grid-cols-*` elrendezés van (chartok, KPI blokkok, táblázatok), ezek mindegyike egyénileg blokkolta a zsugorodást, ezért a sidebar-fix nem oldotta meg a post-game nézetet. Konzol-diagnosztika: üres classNevű, `clientWidth:0` / `scrollWidth:~1320` divek = a Recharts `ResponsiveContainer` (alapból nem kap classNevet), ami a grid-cella hibás min-content méretezése miatt nem tudott zsugorodni. Globális, de biztonságos szabály – a kódbázisban a grid mindenhol elrendezésre, nem tartalom-alapú méretezésre szolgál, a tényleges görgetést a meglévő `overflow-x-auto` konténerek kezelik.
- [x] **`components/SeasonComparison.tsx`** – mind a 11 AI-generált / manuálisan beillesztett szöveges riport blokkra (pregame/postgame GPT-szöveg, játékos/csapat narratívák, manuális beillesztések, tooltip) `break-words` hozzáadva – egy hosszú, szóköz nélküli token (markdown táblázat, kötőjeles felsorolás) az `overflow-wrap` hiányában szintén tudta volna szélesíteni az oldalt. Másodlagos védelem a fő ok mellett.
- [x] `npx tsc --noEmit` tiszta mindkét körben; felhasználó böngészőben újratesztelte, megerősítve javítva.
- [x] **Nyitott, e sprintben nem javított**: ugyanez a `.grid > *` minta más oldalakon (pl. Áttekintés, Játékosok) elvileg is előfordulhatott korábban kisebb mértékben – nem volt jelzett panasz rájuk, de a globális szabály ott is érvényesül mostantól.

---

## Lezárt sprint – AppShell bevezetése (Sidebar + Topbar navigáció) ✓ (2026-07-19)

A `BACKLOG.md` "UX átstrukturálás" tétele alapján, a `AseStat 2/Sidebar Nav.html` mockup mintáját követve a 12 tabos `shadcn Tabs` navigáció lecserélve sidebar+topbar AppShell-re. A `AseStat 2/Command Center.html` mockup csak vízió/stílus-katalógus volt (live scoreboard, AI insights stream, PER/BPM/VORP – ezekhez nincs adatforrás), abból nem került át semmi.

- [x] **`components/AppSidebar.tsx`** (új) – collapsibla sidebar (240px ↔ 64px, `localStorage` perzisztencia, `Cmd/Ctrl+B` gyorsbillentyű), 3 navigációs csoport: **Analitika** (Áttekintés, Játékosok, Elemzések [AI accent], Szituációk), **Csapat** (Tabella, Mérkőzések, Meccs Log, Frissítések), **Admin** (csak adminnak: Kezelés, Játékos Import, Törlés [negatív accent], Import). Mobilon (<768px) CSS-media-query-vel alsó fix, vízszintesen görgethető navsávvá alakul – ez váltja ki a korábbi `MOBILE_GROUPS` pill-szűrő mintát.
- [x] **`components/AppTopbar.tsx`** (új) – breadcrumb (csoport › tab label), user-chip (email, admin esetén `badge-cyan` "Admin" jelzés) + Kijelentkezés gomb. Mobilon a hosszú email elrejtve, csak ikon-gomb marad kijelentkezéshez (túlcsordulás elkerülése).
- [x] **`app/globals.css`** – új "11) Sidebar / AppShell" szekció a mockup CSS-éből portolva (nincs új design token, csak layout-konstansok: `--sb-w-expanded`, `--sb-w-collapsed`).
- [x] **`app/page.tsx`** – `TAB_TRIGGER_CLASS`, `MOBILE_GROUPS`/`mobileGroup`/`isMobileVisible`, a régi `<header>` és `<TabsList>` blokk törölve; `AppSidebar`/`AppTopbar` bekötve. A `Tabs`/`TabsContent` content-switching mechanika (mind a 12 tab, minden komponens-hívás/prop) **változatlan** – csak a navigációs UI cserélődött.
- [x] **Javított bug implementáció közben**: a sidebar collapse állapota kezdetben csak a `.sidebar` elem szélességét változtatta, a szülő `.app-shell` grid-oszlopa nem – üres rés maradt összecsukott állapotban. Javítva: a collapse state felkerült `page.tsx`-be (`onCollapsedChange` callback), az `is-collapsed` class most a grid-wrapperen váltakozik.
- [x] **Javított bug implementáció közben**: mobil nézetben a Topbar (breadcrumb + hosszú email + admin badge + gomb) egy sorban túlcsordult 390px szélességen. Javítva: `flex-wrap`, email elrejtve `md:` alatt, gomb-felirat elrejtve `sm:` alatt.
- [x] Nincs URL routing bevezetve (`activeTab` marad tiszta `useState`, egyeztetett döntés).
- [x] Szezon/Csapat szűrők a főtartalom tetején maradtak (Topbar alatt), nem kerültek a Topbarba.
- [x] `npx tsc --noEmit` és `npm run build` tiszta; böngészős ellenőrzés ideiglenes (soft-deleted) teszt-userrel: desktop nav váltás, admin-only csoport láthatóság, collapse/expand, mobil alsó navsáv – mind működik valós Supabase adaton.
- [x] **Talált, nem javított, nem e sprint scope-ja**: `TeamSelector.tsx` `standings?select=team_name` lekérdezése 400-at ad vissza (preexisting, a navigációs változástól független) – lásd Ismert hiányosságok #5.

---

## Lezárt sprint – Tailwind design token audit ✓ (2026-07-19)

Teljes kódbázis-audit: a Dark Command Center redesign sprint (2026-05-24) után visszamaradt, sosem migrált shadcn default Tailwind paletta osztályok (`slate-*`, `sky-*`, `indigo-*`, `violet-*`, `emerald-*`, `amber-*`, számozott `cyan-*`/`orange-*` árnyalatok stb.) cseréje a projekt design tokenjeire, a CLAUDE.md "Hardcoded hex szín tiltott" szabálya szerint.

- [x] **`components/ui/tooltip.tsx`** – `border-slate-700 bg-slate-800 text-slate-50` → `border-border-subtle bg-popover text-popover-foreground` (minden tooltipet érintett, app-szerte)
- [x] **`SeasonSelector.tsx`, `TeamSelector.tsx`** – redundáns `bg-slate-800 border-slate-700` Select override-ok eltávolítva (a Select komponens már tokenizált, az override felülírta feleslegesen)
- [x] **`StatInfoTooltip.tsx`, `TerminologyGlossary.tsx`** – slate/orange-300 → secondary/primary/orange tokenek
- [x] **`FixturesImport.tsx`, `RosterImport.tsx`, `RoundImport.tsx`** – figyelmeztető/hiba doboz `amber-500`/`red-950` → `warning`/`negative` tokenek (egységes minta mindhárom fájlban)
- [x] **`GameQuickImport.tsx`, `JsonImport.tsx`, `KosarstatPbpImport.tsx`** – JsonImport preview táblázat összes szemantikus oszlopszíne (steal/turnover/GP/VAL/ORtg/DRtg/TS%/eFG%) tokenizálva; KosarstatPbpImport törlés gomb felesleges `bg-red-700` override törölve (a `variant="destructive"` már helyesen színez)
- [x] **`PlayersImport.tsx`, `PlayersManagement.tsx`, `GameManagement.tsx`** – amber/emerald/red figyelmeztető dobozok és hover state-ek → warning/positive/negative tokenek
- [x] **`GameDetails.tsx`, `GamePbpCharts.tsx`, `TeamComparison.tsx`** – `GamePbpCharts.tsx` teljesen átállítva a `lib/chart-theme.ts` közös Recharts konstansaira (ez a fájl kimaradt az 05-24-es chart-theme migrációból)
- [x] **`SeasonComparison.tsx`** (47 hely) – `cyan-*`/`sky-*`/`indigo-*` → `cyan` token (a projekt egyetlen kék accentje), `violet-*`/az LLM-generáló gombok → `ai` token (a `GameDetails.tsx` már bevett `bg-ai text-white hover:opacity-90` mintája szerint), `orange-*` számozott árnyalatok → `orange` token
- [x] **Valódi bug**: `SeasonComparison.tsx`-ben 10 helyen hiányzott a szóköz két class között (`border-border-subtlebg-surface-2/40`), ami érvénytelen Tailwind class-t eredményezett – sem a border, sem a háttérszín nem érvényesült ténylegesen ezeken az elemeken. Javítva.
- [x] **`GameInput.tsx`** – legnagyobb volumenű (118 db) slate/emerald/violet paletta-használat, de a fájl **sehol nincs importálva** (holt kód) – nem érintve, funkcionális döntés nélkül nem törölhető
- [x] Build (`next build`) és `tsc --noEmit` tiszta; lint változatlan (7 db, a sprinttől független preexisting warning)

---

## Aktív sprint – Javítási terv (2026-07-18)

Teljes kódbázis-audit alapján futó sprint: duplikációk megszüntetése, import ellenőrzés + automatizálás, elemzési algoritmusok javítása. Részletes terv a session plan fájlban.

- [x] **Fázis 1 – Statisztikát torzító hibák** (2026-07-18):
  - `lib/fetch-all-rows.ts` új lapozó helper a PostgREST 1000 soros limit ellen
  - `hooks/useFilterData.ts`: view + players + szezon-táblák lapozva (PlayerComparison liga-átlagok eddig csonkolt adatból számolódtak)
  - `components/SeasonComparison.tsx`: 6 shot-event lekérdezés lapozva (liga/csapat/ellenfél/játékos szezon-dobások)
  - `components/SeasonComparison.tsx` `classifyShotZone`: fordított corner-3 feltétel javítva (`x >= 25` → `x <= 14`; a kosár x≈6-nál van)
  - `components/PostgameShotScatterChart.tsx`: kieső dobások néma eldobása helyett pálya-szélre szorítás (clamp)
  - `components/PlayersList.tsx`: forma-sparkline a legutóbbi 5 meccset mutatja (eddig a legrégebbit), időrendben
  - `lib/situational-analysis.ts`: hazai/vendég eFG split azonos szűréssel, mint az összesített
  - `lib/team-analysis.ts`: netRtg birtoklás-alapú guard (legitim 0 rating nem nullázza)
  - `SeasonComparison.computeTotalValuation`: dokumentálva, hogy csak fallback (a tárolt VAL az elsődleges; fouls_drawn adathiány miatt a formula szándékosan egyszerűsített)
- [x] **Fázis 2 – Adat-dedup védelem** (2026-07-18):
  - `migrations/add-games-unique-constraint.sql` – games dedup + UNIQUE (season_id, our_team_id, date) – **KÉZZEL FUTTATANDÓ Supabase SQL Editorban!**
  - `migrations/fix-season-view-games-played.sql` – view: DNP kiszűrés games_played-ből, csapat a meccsből (átigazolás-fix), is_active szűrő elhagyva – **KÉZZEL FUTTATANDÓ!**
  - `migrations/add-players-unique-index.sql` – players merge + partial unique index (season_id, team_id, lower(name)) – **KÉZZEL FUTTATANDÓ!**
  - 3 games-író egységesítve upsertre (scrape-hunbasket, GameQuickImport, JsonImport – utóbbi `.single()` bugja is javítva)
  - Kosarstat scraper mostantól írja a games.kosarstat_game_id linkeket + `scripts/backfill-kosarstat-game-links.ts` a régi adatokra
  - ensureTeam: névdrift-védelem (új csapat csak HUNBASKET_ALLOW_NEW_TEAMS=1 mellett)
- [x] **Fázis 3 – Kód-dedup** (2026-07-18): `lib/supabase-admin.ts` (9 route), `lib/player-stat-mapping.ts` (2 hook), `lib/stat-formulas.ts` (6 formula-másolat helyett; useFilterData TS/eFG súlyozási hibája is javítva), `scrape-utils.ts` (5 szkript), `lib/run-script.ts` (3 route)
- [x] **Fázis 4 – Import auth + automatizálás** (2026-07-18): `lib/api-auth.ts` requireAuth guard mind a 14 API route-on + `lib/api-fetch.ts` authFetch a kliensen (23 hívási hely); npm scriptek rendezve (deprecated hunbasket:pbp törölve, hunbasket:standings + kosarstat:backfill-links felvéve); `.github/workflows/scrape.yml` ütemezett import (secretek beállítása szükséges!)
- [x] **Fázis 5 – Dokumentáció-szinkron** (2026-07-18): CLAUDE.md táblanevek + lib lista + scraping szekció; architecture.md storage/auth/invariánsok
- [ ] **(Sprintként felvéve 2026-09-21 – lásd „Tervezett sprint – SeasonComparison szétbontása")** SeasonComparison 18k soros monolit szétbontása – típusok → lib parsing → hook → tab-komponensek, a `lib/kosarstat-clutch-parse.ts` kiemelés mintájára
- [ ] **(Sprintként felvéve 2026-09-21 – lásd „Tervezett sprint – Adatlekérés hookokba")** Közvetlen Supabase query-k hookba szervezése

---

## Jelenlegi állapot

### Implementált funkciók (kódból látható)

**Auth és navigáció**

- Supabase email/jelszó alapú bejelentkezés, `AuthProvider` context
- Auth guard a főoldalon – bejelentkezés nélkül csak `LoginForm` látható
- Szezon és csapat szűrő (SeasonSelector, TeamSelector) az összes nézet felett

**Design rendszer – Dark Command Center (új)**

- `app/globals.css` Single Source of Truth: nyers tokenek (`:root`) + Tailwind 4 `@theme inline` blokk
- 3 fontcsalád szerepspecifikus betöltéssel (`next/font/google`): Barlow Condensed (display), DM Sans (body), JetBrains Mono (stat)
- shadcn/ui override-ok: Card, Button, Badge, Input, Select, Tabs azonnal Dark Command Center palettát kapnak
- Glow, scan, blink, pulse-glow, count-up, fade-slide-up, skeleton-shimmer animáció utility-k
- Pont-rács háttér + 2 nagy radial telemetria glow folt a `body`-n
- Egyedi utility-k: `.ai-marker`, `.live-dot`, `.bar-track`/`.bar-fill`, `.hairline`, `.grid-overlay`, `.dot-overlay`, `.stagger`
- `tailwind.config.ts` CSS-first módban – színt és fontot nem definiál, csak `content` scant és `3xl/4xl` breakpointokat

**Dashboard tab-ok (12 db)**

- **Áttekintés** – csapatszintű átlagok (pontok, lepattanó, gólpassz, steal, blokk, turnover, valuation); csapat összehasonlítás gomb
- **Játékosok** – aggregált szezon statisztikák listája (TS%, EFG%, OrtG, DrtG, VAL); játékos részletes nézet gameHistory-val, trendekkel; játékos összehasonlítás
- **Elemzések** – SeasonComparison: csapat- és játékosstatisztikák szezonon keresztül
- **Tabella** – StandingsView megjelenítő + StandingsImport kézi szövegből
- **Meccsek** – GamesList lejátszott meccsek eredményekkel + közelgő fixtures (league_fixtures)
- **Meccs Log** – GameLog: összes meccs részletes bontása játékosonként
- **Szituációk** – SituationalAnalysis: hazai/vendég, nyert/veszített bontás
- **Frissítések** – Updates komponens
- **Kezelés** – PlayersManagement: játékos hozzáadás/szerkesztés/törlés
- **Játékos Import** – PlayersImport: tömeges játékos létrehozás
- **Törlés** – GameManagement: meccsek törlése szezon/csapat szűréssel
- **Import** – KosarstatPbpImport, FixturesImport, RosterImport, RoundImport, GameQuickImport, JsonImport

**AI szöveg generálás (OpenAI gpt-4.1-mini / Anthropic Claude)**

- Pregame scouting riport (`/api/generate-pregame-text`)
- Postgame meccs elemzés (`/api/generate-game-text-report`)
- Játékos postgame szöveg (`/api/generate-player-postgame-text`)
- Játékos szezonelemzés (`/api/generate-player-season-text`)
- Csapat szezon elemzés (`/api/generate-team-analysis-text`)
- Riport mentés/lekérés Supabase-be (`/api/game-text-report`, `/api/player-text-report`)
- Riport megtekintő UI a `GameDetails.tsx`-ben
- MD export + manuális elemzés mentése (`lib/export-to-md.ts`, `/api/save-manual-report`)

**Scraping CLI szkriptek**

- Hunbasket.hu: teljes szezon, roster, fixtures, shot chart, play-by-play (Playwright)
- Kosarstat.hu: play-by-play import
- Eurobasket.com: játékos adat import API route-on keresztül

**Vizualizáció**

- Shot scatter chart (Chart.js, `PostgameShotScatterChart`)
- Zóna heatmap (Chart.js, `PostgameZoneHeatmapChart`)
- Trend chartok (Recharts, `PlayerTrends`)

**Adatbázis**

- Teljes adatbázis séma: games, players, seasons, teams, league_fixtures, standings, play_by_play_events, shotchart_events, game_text_reports, team_text_reports
- Szezonspecifikus táblák: `player_game_stats_2023_2024`, `player_game_stats_2024_2025`, `player_game_stats_2025_2026`
- UNION view + INSTEAD OF trigger visszafelé kompatibilitáshoz
- `player_season_stats_by_season` aggregált view
- `lib/season-tables.ts` – táblanév mapping, PostgREST 1000 soros limit megkerülése
- RLS engedélyezve a `game_text_reports` és `team_text_reports` táblákon

**Kódbázis higiénia**

- `app/page.tsx` ~1090 → ~250 sor: adatlekérés kiszervezve `hooks/useGameData.ts` és `hooks/useFilterData.ts`-be, publikus típusok `lib/dashboard-types.ts`-be
- 64 egyszeri diagnosztikai fájl (`fix-*.sql`, `check-*.sql`, `delete-*.sql`, `test-*.js`) áthelyezve `archive/` mappába
- `HOWTO-uj-szezon.md` – új szezon hozzáadásának lépéssora

### Oldalak / route-ok

- `/` – egyoldalas dashboard (tab-alapú navigáció, 12 nézet)
- `/api/eurobasket-player-import` – POST
- `/api/game-text-report` – GET/POST
- `/api/generate-game-text-report` – POST
- `/api/generate-player-postgame-text` – POST
- `/api/generate-player-season-text` – POST
- `/api/generate-pregame-text` – POST
- `/api/generate-team-analysis-text` – POST
- `/api/hunbasket-fixtures-import` – POST
- `/api/hunbasket-roster-import` – POST
- `/api/hunbasket-round-import` – POST
- `/api/kosarstat-pbp-cleanup` – POST
- `/api/kosarstat-pbp-import` – POST
- `/api/player-text-report` – GET/POST
- `/api/save-manual-report` – POST

---

## Lezárt sprint – Dark Command Center stílus átállás ✓ (2026-05-24)

**Scope: kizárólag vizuális stílus.** A komponensek funkcionalitása, a 12 tab-os navigáció, az adatlekérés és az interakciós flow változatlan marad. Minden feladat teljesítve.

A design rendszer alapja kész (`app/globals.css`, `app/layout.tsx`). Közös chart theme: `lib/chart-theme.ts`.

- [x] **`components/ui/stat-card.tsx` létrehozása** – Generikus KPI kártya a `StatCard.html` mockup szerint: `label`, `value`, `trend` (up/down/neutral), `trendValue`, `icon`, `accentColor` (cyan/orange/green/purple), `animationDelay` props. A `value` JetBrains Mono `tabular-nums`. Belépéskor `animate-fade-slide-up` + `animate-count-up`. _Függőség: nincs._

- [x] **`components/ui/data-table.tsx` létrehozása** – Generikus típusos tábla: `ColumnDef<T>` (key, label, numeric, center, sortable, sortAccessor, width, render), saját sort state, `activeRowId` támogatás, `footer` slot. CSS osztályok: `dt-shell`, `dt-th`, `dt-num`, `dt-num--muted`, `dt-sort-icon`. A `DataTable.html` mockup szerint. _Függőség: nincs._

- [x] **`shadcn/ui` data-slot audit** – Badge, Tabs, Card, Button, Input, Select – mind rendelkezik a szükséges `data-slot` attribútumokkal. A `globals.css` szelektorok matchelnek. `npx shadcn add` újrafuttatás nem szükséges. _Függőség: nincs._

- [x] **Tab navigáció vizuális frissítése** – `page.tsx` Dark Command Center tokenekre állítva: header (`bg-surface-1`, border, `shadow-panel`), h1 (`font-display`, `text-cyan` Trophy ikon), label-ek (`uppercase-label`), mobil csoportgombok (surface/cyan tokenek), error state-ek (`text-negative`), loading (`text-secondary`), "Csapatok összehasonlítása" gomb (`variant="secondary"`), Törlés tab (`text-negative`). `TAB_TRIGGER_CLASS` tisztítva (font/szín a `globals.css` kezeli). _Függőség: shadcn audit._

- [x] **`PlayersList.tsx` átállítása DataTable-re** – Kártyagrid helyett `<DataTable<PlayerRow>>`: #, Név (dt-player+avatar+meta), Poz. (dt-badge pozíció szerint), M, PPG/RPG/APG/FG%/TS%/eFG% (data-stat mono), Pont hat. (orange), Véd. idx (cyan), VAL (ai), Forma (SVG sparkline, last 5 meccs). Initial sort: VAL desc. _Függőség: DataTable._

- [x] **`StandingsView.tsx` átállítása DataTable-re** – Card+Select+loading state megmarad; belső `<table>` helyett `<DataTable<StandingRow>>` 14 oszloppal. Position badge (dt-badge--win/sf/neutral), GY/V színezett (pos/neg), +/- colored diff, SOR dt-trend ikonnal. Footer jelmagyarázat dt-badge példányokkal. _Függőség: DataTable._

- [x] **`GameLog.tsx` átállítása DataTable-re** – A meccsenkénti játékos breakdown is DataTable-be. _Függőség: DataTable._

- [x] **`TeamStatistics.tsx` StatCard-ra állítás** – A csapatszintű átlagok (pontok, lepattanó, gólpassz, steal, blokk, turnover, valuation) StatCard kártyákban, `accentColor` változatossággal, KPI sor (`.kpi-row`) layoutban. _Függőség: StatCard._

- [x] **`GameDetails.tsx` vizuális frissítése** – Fő stat-ok StatCard-ban, játékos statisztikák DataTable-ben, riport kártyák `.ai-marker` osztállyal (lila gradient sáv az AI tartalom jelölésére). A riport megtekintő logika változatlan. _Függőség: StatCard + DataTable._

- [x] **MD export gombok szekció tetejére helyezése** – `GameDetails.tsx`, `PlayerDetails.tsx`, `TeamStatistics.tsx`: az "Export MD" gomb átkerült a fejlécből a "Manuális elemzés beillesztése" / "Manuális szezonértékelés" / "Manuális csapatelemzés" card fejlécébe, az AI generálástól teljesen függetlenül. _2026-05-24_

- [x] **`PlayerDetails.tsx`, `PlayerComparison.tsx`, `TeamComparison.tsx`, `SeasonComparison.tsx`, `SituationalAnalysis.tsx`, `GamesList.tsx`, `Updates.tsx` vizuális frissítése** – Minden `slate-*` hardcoded szín Dark Command Center tokenekre cserélve (`text-primary/secondary/muted`, `bg-surface-*`, `text-positive/negative/cyan/orange/ai/warning`, `badge-*` variánsok). Recharts tooltip/legend/axis/fill tokenek. Funkció változatlan. _2026-05-24_

- [x] **Import felületek (`StandingsImport`, `KosarstatPbpImport`, `FixturesImport`, `RosterImport`, `RoundImport`, `GameQuickImport`, `JsonImport`, `PlayersImport`, `GameManagement`, `PlayersManagement`) vizuális frissítése** – Input / Textarea / Button / Select slate override-ok eltávolítva (globals.css kezeli), szöveg/border/háttér tokenek alkalmazva, badge-ek `badge-*` variánsokra cserélve. Funkció változatlan. _2026-05-24_

- [x] **`LoginForm.tsx` Dark Command Center stílus** – Centrált card, glow-os trophy ikon `shadow-glow-orange`, orange CTA gomb `hover:shadow-glow-orange-hot`, display font uppercase, `animate-fade-slide-up`. Auth flow változatlan. _2026-05-24_

- [x] **Lucide ikon stroke-width audit** – Az egész kódbázison átnézve. Import/admin komponensek (`FixturesImport`, `GameManagement`, `GameQuickImport`, `GamesList`, `JsonImport`, `KosarstatPbpImport`, `PlayersImport`, `PlayersManagement`, `RosterImport`, `RoundImport`, `Updates`, `PlayerComparison`, `PlayerDetails`) mind megkapták a `strokeWidth={1.6}` (standard) vagy `strokeWidth={1.5}` (nagy/dekoratív) értéket. _2026-05-24_

- [x] **Recharts / Chart.js theme objektum** – `lib/chart-theme.ts` létrehozva: `CHART_COLORS`, `CHART_GRID`, `CHART_AXIS`, `RECHARTS_TOOLTIP_STYLE`, `RECHARTS_LEGEND_STYLE`, `CHARTJS_TOOLTIP_STYLE`, `CHARTJS_AXIS_TICK_COLOR`, `CHARTJS_GRID_COLOR` konstansok. `PlayerTrends`, `PostgameShotScatterChart`, `PostgameZoneHeatmapChart` átállítva a közös tokenekre. Barlow Condensed legendák, Dark Command Center paletta. _2026-05-24_

- [x] **Tipográfia / numerika audit** – Ellenőrizve: `PlayerDetails`, `PlayerComparison`, `TeamComparison`, `SituationalAnalysis`, `GamesList`, `GameManagement`, `TeamStatistics` numerikus értékei `font-mono tabular-nums`-szal renderelve. DataTable és StatCard komponensek natívan kezelik. _2026-05-24_

---

## Lezárt sprint – Elemzés oldal export / mentés javítások ✓ (2026-05-26)

- [x] **Export MD gomb mindig látható a fejlécben** – `GameDetails.tsx` és `PlayerDetails.tsx`: az "Export MD" gomb átkerült az oldal fejlécébe (a Vissza gomb mellé), nem a manuális elemzés card belsejébe bújtatva. Minden elemzés oldalon azonnal elérhető töltéskor.

- [x] **PlayerDetails mentés/lekérés javítása** – `PlayerDetails.tsx`-ben korábban nem volt semmiféle infrastruktúra a mentett riportok betöltéséhez és megjelenítéséhez. Hozzáadva: `supabase` import, `PlayerTextReport` típus, `textReports` state, `useEffect` loader (`player_text_reports` tábla), állapot-frissítés mentéskor, és megjelenítő szekció (`.ai-marker` card-ok, típus label, dátum).

- [x] **Lineup és Clutch adatok az export MD-ben** – Új `lib/kosarstat-clutch-parse.ts` utility fájl (megosztott Kosarstat clutch parsing függvények). `lib/export-to-md.ts`: `isStarter?` mező a `PlayerBreakdownExport`-ban, `lineupInfo` és `clutchInfo` mezők a `GameExtraData`-ban, „Kezdő ötös és rotáció" és „Clutch helyzetek" szekciók a `gameStatsToMd`-ben. `GameDetails.tsx`: `is_starter` lekérve a `player_game_stats`-ból, Kosarstat clutch oldalak betöltve és parse-olva a meccs betöltésekor, lineup és clutch átadva az exportnak.

---

## Lezárt sprint – Manuális import minden elemzéshez ✓ (2026-05-26)

- [x] **`save-manual-report` API bővítése** – opcionális `reportType` mező a game-riportoknál, így egy meccshez külön `manual` (postgame) és `pregame_manual` típusú riport mentható ütközés nélkül.

- [x] **SeasonComparison – Player szekció manuális import** – „Manuális szezonértékelés beillesztése" kártya az AI narratíva blokk alatt: Export MD gomb, Textarea, Mentés. Betöltéskor a `player_text_reports` `report_type='manual'` sorból tölti be az előzőleg mentett szöveget.

- [x] **SeasonComparison – Team szekció manuális import** – „Manuális csapatelemzés beillesztése" kártya a csapatelemzés Card után: Export MD gomb (ugyanaz a logika, mint a fejlécben), Textarea, Mentés. Betöltés: `team_text_reports` `report_type='manual'`.

- [x] **SeasonComparison – Pregame szekció manuális import** – „Manuális pregame elemzés beillesztése" kártya a pregame Card után: csak akkor aktív, ha meccs ki van választva; Export MD gomb (`pregameReportToMd`), Textarea, Mentés. Külön `report_type='pregame_manual'` a DB-ben.

- [x] **SeasonComparison – Postgame szekció manuális import** – „Manuális postgame elemzés beillesztése" kártya a GPT szöveges elemzés Card után: Export MD gomb (`postgameReportToMd`), Textarea, Mentés. `report_type='manual'` a `game_text_reports`-ban.

- [x] **Load effektek** – Minden szekció betöltéskor automatikusan lekéri a korábban mentett manuális szöveget a DB-ből és megjeleníti `.ai-marker` card-ban (játékos/csapat/pregame/postgame egyaránt).

---

## Ismert hiányosságok / TODO-k

### Kódból látható problémák

**1. ~~`fouls_drawn` mindig 0~~ – ellenőrizve, már megoldva (2026-07-19)**

A `migrations/add-fouls-drawn-to-view.sql` migráció már le van futtatva (Supabase migrációs történetben: `add_fouls_drawn_to_view`, 2026-05-14). A `player_season_stats_by_season` view `total_fouls_drawn` oszlopa valós, játékosonként eltérő értékeket tartalmaz (pl. Perl Zoltán: 9, Trammell Darrion: 12 – nem mindenki 0, ahogy egyeseknél legitim is a 0). A `lib/player-stat-mapping.ts` `ps.total_fouls_drawn ?? 0` mappingje helyesen olvassa mind `hooks/useGameData.ts`, mind `hooks/useFilterData.ts` útvonalon. Nincs teendő.

**2. ~~`offensiveRating` / `defensiveRating` nem NBA metrikák~~ – címkézés javítva (2026-07-19)**

Vizsgálat közben kiderült, hogy ez mélyebb probléma volt puszta elnevezésnél: a kódbázisban **három különböző** "rating" létezik azonos-hangzású néven:

1. Csapat-szintű `ortg`/`drtg`/`netRtg` (`lib/team-analysis.ts`) – valódi NBA-stílusú per-100-poss rating, korrekt, nem érintett.
2. Játékos-szintű, **meccsenkénti** `offensiveRating`/`defensiveRating` (`GamePerformance` típus) – Hunbasket saját, hivatalos mutatója (~0–160 skála), `StatInfoTooltip` "ortg"/"drtg" kulcs alatt már helyesen dokumentálva.
3. Játékos-szintű, **szezon-aggregált** `offensiveRating`/`defensiveRating` (`PlayerStats` típus) – saját képlet: pont/dobáskísérlet ill. (steal+blokk+véd.lepattanó)/meccs, ~0.5–1.5 skála.

A valódi hiba: a `PlayerDetails.tsx` a 2-es metrikát ("Offensive Rating" cím, Hunbasket-skála) mutatta, alatta egy "Szezon: X" sorral, ami viszont a 3-as metrikát (teljesen más képlet, más nagyságrend) jelenítette meg – mintha ugyanannak a mutatónak lenne a szezonátlaga. Javítva: a "Szezon:" sor mostantól a `player.gameHistory` teljes szezonos Hunbasket ORtg/DRtg átlagát mutatja (`seasonAvgORtg`/`seasonAvgDRtg`), nem a 3-as metrikát. A `PlayerComparison.tsx` "Fejlett statisztikák" grafikonja (3-as metrika) átcímkézve `OffRtg`/`DefRtg` → `Pont hat.`/`Véd. idx` (a `PlayersList.tsx` mintája szerint), a táblázat alatti Hunbasket-sor (2-es metrika) `Offensive Rating`/`Defensive Rating` → `ORtg`/`DRtg` + `StatInfoTooltip` a disztinkció miatt. `lib/dashboard-types.ts`-ben mindkét típusnál (`PlayerStats`, `GamePerformance`) kommentek jelzik, hogy a két azonos nevű mező más képlet. `export-to-md.ts` már eddig is helyesen címkézte ("Offenzív index, nem NBA OrtG"), nem érintve. `next build` + `tsc --noEmit` tiszta.

**3. ~~`app/layout.tsx` `themeColor` Next 16 viewport API-ba~~ – ellenőrizve, nem releváns (2026-07-19)**

A `themeColor` a jelenlegi `app/layout.tsx` `metadata` exportjában nincs jelen (csak `title`/`description`). A `next build` tiszta, nincs `viewport`/`themeColor` figyelmeztetés. A leírás egy archív mockup-fájlból (`AseStat 2/layout.tsx`, a korábbi UX-mockup export) származott, ami nem a mai kódbázis része – nincs teendő.

**4. Eurobasket.com képek – konfiguráció van, de UI nincs**

A `next.config.ts`-ben engedélyezve van a `www.eurobasket.com`, `www.eurobasket.net`, `basketball.eurobasket.com` domain, de egyetlen komponensben sem jelenik meg játékos fotó. A `players` táblában nincs `photo_url` oszlop sem – DB migráció + import frissítés szükséges előbb.

**5. `standings` lekérdezés 400-at ad vissza (`TeamSelector.tsx`)**

Az AppShell sprint böngészős ellenőrzése közben (2026-07-19) észlelve: a `TeamSelector.tsx` `supabase.from('standings').select('team_name').order('team_name')` lekérdezése 400-as hibát ad (`console: Failed to load resource: the server responded with a status of 400`). Nem a navigációs változás okozza – a komponens nem volt érintve ebben a sprintben. Feltehetően hiányzó/rossz oszlopnév vagy RLS-policy probléma a `standings` táblán. Külön vizsgálat szükséges.

**6. `games` szezonkeveredés – a 2024/2025-ös meccsek duplán, 2025/2026-os `season_id`-vel is szerepelnek**

A mobil app adatrétegének építése közben derült ki (2026-09-01), éles adaton ellenőrizve. **Nem mobil-specifikus: a webes játékoslistát és szezonátlagokat ugyanígy érinti.**

**A lelet:** a `games` táblában a 2025/2026-os `season_id` alatt **723 sor** van, amiből **276 sor 2025-08-01 előtti dátumú**, azaz valójában a 2024/2025-ös szezoné. **14 csapatot** érint, nem csak az ASE-t. ASE-re bontva: 58 sor = 19 régi + 39 valódi 2025/26-os meccs. A 19 régi sor a 2024/2025-ös szezonban **is** megvan, **külön `id`-vel, de azonos dátummal, ellenféllel és eredménnyel** (pl. `2024-09-27 Endo Plus Service-Honvéd 91-60`, `2024-10-04 Alba Fehérvár 92-85`) – tehát duplikált import rossz `season_id`-vel, nem elírt szezoncímke.

**Miért fáj:** a duplikált meccsekhez **statisztika is tartozik** a `player_game_stats_2025_2026` táblában (187 sor az ASE 19 régi meccsén), így a `player_season_stats_by_season` view két szezont összegez. Konkrétan Benke Szilárd 2025/2026-ra `games_played: 50` és `total_points: 752`, ami pontosan a valódi 37 meccs / 493 pont **plusz** a 2024/25-ből átszivárgott 13 meccs / 259 pont. Az így kijövő 15.0 PPG helyett a valós érték 13.3 PPG – a hiba minden szezonátlagon (PPG/RPG/APG/perc/TS%/eFG%) végigmegy, és a csapat KPI-okon is (`useGameData` a `games` sorokból átlagol).

**Teendő:**
1. Azonosítani a duplikátumokat (`date` + `opponent` + `our_team_id` egyezés két szezon között), és eldönteni, melyik `id` a megtartandó – a 2024/2025-ös sorok tűnnek helyesnek, azok dátumtartománya konzisztens (2024-09-27 … 2025-04-12, egyetlen kilógó sor nélkül).
2. Törölni a rossz `season_id`-vel felvett sorokat **és** a hozzájuk tartozó `player_game_stats_2025_2026` sorokat (FK/cascade viselkedést előbb ellenőrizni), majd újraszámolni/ellenőrizni a `player_season_stats_by_season` view kimenetét.
3. Megkeresni, mi hozta létre őket – valószínűsíthetően egy import/scraper futás az új szezon slugjával a régi menetrenden (`HUNBASKET_SEASON_SLUG` / `KOSARSTAT_SEASON_NAME` repo variable átállítása körül). Amíg ez nincs meg, a javítás után újra megismétlődhet. Érdemes hozzá egy védelem: a `games.date` essen a `seasons.start_date`–`end_date` közé, vagy legalább egy unique constraint `(season_id, date, our_team_id, opponent)` hármasra.

**Addig:** a mobil app csak olvas, tehát a kevert listát mutatja – lásd `asestatMobile/docs/feature-tasks.md` munkanapló (2026-08-31 `useGameData`, 2026-09-01 `usePlayerData`).

---

## Tervezett sprint – SeasonComparison szétbontása

**Miért**: a `components/SeasonComparison.tsx` **18 072 sor**, 40 top-level
típusdefinícióval, 280 hook-hívással és 38 közvetlen Supabase lekérdezéssel. A
`npm run build` Babel-figyelmeztetést ad rá (`exceeds the max of 500KB`), az
ESLint 4 warningja is innen jön, és a fájl mérete miatt bármilyen módosítás
kockázatos. Ez az egyetlen fájl a komponensek összes közvetlen DB-hívásának
közel harmadát adja.

**Nem cél**: viselkedésváltozás. A tabok, a megjelenített adatok és az
interakciós flow változatlan – ez tisztán szerkezeti bontás.

**Javasolt lépéssor** (a már bevált `lib/kosarstat-clutch-parse.ts` kiemelés
mintájára, egy lépés = egy commit, mindegyik után `tsc` + `eslint` + vizuális
ellenőrzés):

1. **Típusok kiemelése** → `lib/season-comparison-types.ts`. A 40 `type`
   deklarációból a Kosarstat-blokk (`KosarstatLineupTableRow` …
   `KosarstatParsedClutchGame`, a fájl 160–324. sora) és a shot-chart blokk
   (`ShotRawRow` … `ShotProfileSummary`, 1403–1452.) önállóan mozdítható.
   Tiszta, nulla kockázatú első lépés.
2. **Parser/számoló függvények kiemelése** → `lib/season-comparison-*.ts`
   modulokba (lineup, shot-profile, pregame baseline). Ezek tiszta függvények,
   unit-tesztelhetők – a `scrape-utils` szűrőihez írt 19 teszt mintájára
   érdemes hozzájuk is ellenőrzőket írni.
3. **Adatlekérés hookba** → `hooks/useSeasonComparisonData.ts`. A 38
   `supabase.from()` hívás ide költözik; ezzel ez a fájl a lenti
   „Adatlekérés hookokba" sprint legnagyobb tételét is megoldja.
4. **Tab-komponensek szétbontása** → `components/season-comparison/` mappa,
   tabonként egy fájl. A shell csak a tab-váltást és a közös state-et tartja.
5. **Záró ellenőrzés**: a Babel 500KB warning eltűnése, a 4 ESLint warning
   megszűnése (`Database` unused, 3 db `exhaustive-deps`), build + lint tiszta.

**Kockázat**: közepes. A fájl mérete miatt a lépéseket nem szabad összevonni;
minden lépés után külön commit kell, hogy egy regresszió visszakereshető legyen.

---

## Tervezett sprint – Adatlekérés hookokba

**Miért**: **16 komponens 125 közvetlen `supabase.from()` hívást** futtat,
megkerülve a `hooks/` réteget. Jelenleg 3 hook létezik (`useGameData`,
`useFilterData`, `usePlayerMovements`), de a komponensek nagy része nem
használja őket. Következmények: a szezon/csapat szűrés logikája szét van szórva,
a hibakezelés komponensenként eltérő (több helyen csak `console.error`), és
ugyanaz a lekérdezés többször is lefut egy oldalbetöltés alatt.

**A legnagyobb tételek**: `SeasonComparison` (38 – a fenti sprintben oldódik
meg), `PlayersManagement` (22), `JsonImport` (19), `GameDetails` (9),
`PlayersImport` (7), `GameManagement` (6).

**Javasolt lépéssor**:

1. **`useSeasons()` / `useTeams()` bevezetése** – a `seasons` és `teams`
   törzsadatot jelenleg **7 komponens** kéri le külön-külön
   (`PlayersManagement`, `JsonImport`, `GameManagement`, `Updates`,
   `TeamSelector`, `SeasonSelector`, `GameQuickImport`). Ez a legolcsóbb és
   leglátványosabb nyereség: kevés hívási hely, triviális adat, azonnali
   duplikált-lekérdezés megtakarítás.
2. **Admin nézetek hookja** – `usePlayersAdmin()` a `PlayersManagement` +
   `PlayersImport` közös lekérdezéseire (29 hívás együtt).
3. **`GameDetails` adatrétege** → `useGameDetails(gameId)`.
4. **Import nézetek** (`JsonImport`, `GameManagement`, `GameQuickImport`) –
   ezek írnak is, nem csak olvasnak, ezért **külön döntés kell**, hogy a
   mutációk is hookba kerüljenek-e, vagy maradjanak a komponensben.
5. **Egységes hibakezelés** – a hookok adjanak `{ data, loading, error }`
   hármast, a komponensek pedig a meglévő `.skeleton-shimmer` osztállyal
   jelezzék a töltést (ez a „Error boundary és loading state-ek" backlog
   tételt is lezárja).

**Kockázat**: alacsony–közepes. Az 1. lépés önmagában is értékes és
visszafordítható; a 4. lépés előtt architektúrális döntés szükséges.

---

## Backlog (later)

### UX átstrukturálás – AppShell alapja kész, finomítások később

Az **AppShell (Sidebar + Topbar) bevezetése megtörtént** (lásd fent, 2026-07-19-es lezárt sprint) a `Sidebar Nav.html` mockup alapján. A `Command Center.html` mockup elemei (live scoreboard, AI insights stream, PER/BPM/VORP ranglista, ⌘K kereső) vízió-jellegűek voltak, nincs mögöttük adatforrás – ezek **nem** kerültek be, és csak akkor relevánsak, ha a mögöttes funkció (élő adat, AI stream) külön döntés nyomán megépül.

- **Topbar globális kereső (⌘K)** – Játékos / csapat / meccs cross-view kereső. Új funkcionalitás, nincs API mögötte.
- **Topbar akciógombok** – Riasztások (notification harang), letöltés, megosztás. Új funkcionalitás mindhárom, nincs API mögötte.
- **Sync státusz indikátor** – „SZINKRONIZÁLVA · X perce" típusú jelzés a Topbarban, mögötte tényleges adatfrissítési időbélyeg-tracking (jelenleg nincs ilyen metaadat tárolva).
- **Sidebar nav-item numerikus meta badge-ek** (pl. játékosszám, meccsszám) és `⌘1..9` gyorsbillentyűk az egyes nav-itemekhez – a mockupban megvan, a jelenlegi sprintben tudatosan kihagyva a scope szűkítése miatt.
- **Mobil viselkedés finomítása** – a sidebar jelenleg CSS-media-query-vel alsó fix navsávvá alakul (nem overlay-menüvé); ha ez nem megfelelő UX nagyobb admin listáknál, felülvizsgálandó. A `3xl`/`4xl` breakpointok kihasználása nagy képernyőkön még nem történt meg. **A fogyasztói mobil élményt a külön iOS Expo app oldja meg** (lásd „Aktív sprint – Mobil (iOS) Expo alkalmazás"); a webes media query az admin/import nézetekhez marad.

### Dokumentációs eltérések

A mobil felderítés során derült ki, hogy két doksi elavult tokeneket ír le. Ez félreviheti a jövőbeli munkát, mert az `app/globals.css` a valódi Single Source of Truth.

- [x] **`context/ui-context.md` teljes újraírása ✓ (2026-08-30)** – a régi verzió **Geist Sans/Geist Mono** fontokat, **OKLCH** shadcn változókat, `--radius: 0.625rem`-et és a megszűnt `container mx-auto` + `bg-slate-900` header mintát írta le. Az új verzió közvetlenül a `globals.css`-ből (soronként ellenőrizve) dokumentálja: a teljes token-készletet, a `@theme inline` utility-leképezést, a shadcn `data-slot` override-okat, a 7 badge variánst, a `StatCard` és `DataTable` props API-t, a DataTable CSS réteg összes osztályát, az AppShell/Sidebar szerkezetet a két `min-width: 0` overflow-fixszel, a mobil media queryt, a 7 animációt és a 6 egyedi utility osztályt. Új záró szakasz: **„Ami NEM létezik – gyakori félreértések"** (`tailwind.config.ts`, `.card` osztály, Geist fontok, OKLCH, light mode, PWA manifest).
- [x] **`CLAUDE.md` javítása ✓ (2026-09-01)** – hat eltérés javítva, mindegyik a valós forrással szemben ellenőrizve:
  1. **Szín-tokenek**: `--text-secondary` `#5A7A99` → **`#7A9ABB`**, `--text-muted` `#2D4A6B` → **`#4A6D95`** (a `globals.css` értékei; a világosabb árnyalatok szándékos olvashatósági döntés a „Design konzisztencia" sprintből).
  2. **`tailwind.config.ts` törölve a mappastruktúrából** – a fájl nem létezik a repóban.
  3. **„CSS-first konfiguráció" bullet átírva** – nincs `tailwind.config.ts`, és **`3xl`/`4xl` breakpointok sincsenek**; a beépített `sm`–`2xl` skála érvényes.
  4. **Animációs példa javítva** – a `.card` osztály **nem létezik** a `globals.css`-ben; a példa most shadcn `<Card>`-ot használ. Az `as any` (amit a CLAUDE.md saját szabálya tilt) lecserélve a kódbázis valós idiómájára: `as unknown as string` (`app/page.tsx:174`), hivatkozással a `stat-card.tsx` `as React.CSSProperties` mintájára.
  5. **API auth szakasz javítva** – a doksi `requireAuth()`-ot állított, de **mind a 14 route `requireAdmin()`-t futtat** (RBAC sprint óta); a `requireAuth` megmaradt, de jelenleg **holt kód**. Új megjegyzés arról, hogy a riportok *olvasása* nem API route-on, hanem közvetlen Supabase `SELECT`-tel megy.
  6. **2 hiányzó API route pótolva** a fastruktúrában: `player-text-report/`, `save-manual-report/` (12 helyett a valós 14).

### Auto import (GitHub Actions)

- [ ] **Hétvégi `scrape.yml` run minden hétvégén `exit code 1`** – diagnózis: a Node 20 deprecation warning nem a hiba oka; a tényleges bukás egy konkrét lépésben van (secret hiány → `Hiányzó Supabase env változók`, vagy szezonváltás után `Season not found`). Setup és hibakereső leírás: `HOWTO-auto-import.md`.
  - [x] **`scrape.yml` frissítve ✓ (2026-09-02)** – `actions/checkout@v5` + `actions/setup-node@v5` + `node 22` (deprecation warning megszűnik); új **`Env ellenőrzés`** lépés a setup-node után: érték nélkül, csak hosszt kiírva `exit 1`-gyel jelzi, ha a `NEXT_PUBLIC_SUPABASE_URL` vagy `SUPABASE_SERVICE_ROLE_KEY` repo secret hiányzik – a bukás oka azonnal látszik a logban a scrape lépések előtt.
  - [x] **Ok megtalálva ✓ (2026-09-02)** – a Supabase secretek a `production` GitHub environment alatt voltak, a job nem deklarálta az `environment:`-et → `${{ secrets.* }}` üres. Javítva: `environment: production` a `scrape.yml`-ben (commit `a72743f`, pusholva). A secret-hiba megszűnt.
  - [x] **Kosarstat szezon-változók átadása ✓ (2026-09-02)** – `KOSARSTAT_SEASON_CODE` / `KOSARSTAT_SEASON_NAME` felvéve a `scrape.yml` env blokkba (commit `cd1cfe4`).
  - [ ] **Szezonváltás 2026/2027 – manuális lépések** (a scraper jelenleg a default 2025/2026-ot húzza):
    1. `migrations/add-player-game-stats-2026-2027.sql` lefuttatása a Supabase SQL Editorban (a `seasons` sor: `2026/2027`, `2026-09-01`–`2027-06-30`, `is_current=false`). Enélkül a fixtures import `Season not found: 2026/2027`.
    2. GitHub repo **Variables** (Actions → Variables fül): `HUNBASKET_SEASON_SLUG=x2627`, `HUNBASKET_SEASON_NAME=2026/2027`, `KOSARSTAT_SEASON_CODE=2627`, `KOSARSTAT_SEASON_NAME=2026/2027`. (A `x2627` slug ellenőrizve – a 2026/2027 menetrend fent van a hunbasket.hu-n.)
    3. Amikor az első forduló lejátszódott: `is_current` flip (`HOWTO-uj-szezon.md` szezonkezdési checklist).
  - [ ] Külön döntés: `continue-on-error` a kosarstat lépésen, hiba-értesítés (Issue/e-mail).
- [ ] **Csendes dobástérkép-hiba a box-score importban** (H9 nyomán, 2026-09-26) – a `scrape-hunbasket.ts` a meccsenkénti dobástérkép-mentés hibáját csak `console.warn`-nal jelzi, így a `scrape.yml` futás zöld marad akkor is, ha egy meccsnek nem lesz dobástérképe. Döntendő: futás végi összesítő (hány meccs dobástérképe bukott el) vagy nem nulla kilépési kód, esetleg a kettő együtt. Kapcsolódik a fenti hiba-értesítés tételhez.

### Funkcionális backlog (UX átstrukturálástól független)

- **Role-alapú hozzáférés-vezérlés (RBAC)** – Admin vs. olvasó szerepkörök szétválasztása; jelenleg minden bejelentkezett felhasználó teljes hozzáféréssel rendelkezik.
- **Többfelhasználós támogatás** – Ha más csapatok is használnák a platformot (multi-tenant), szükség lenne csapat-alapú adatelkülönítésre.
- **Riport cache / frissítés logika** – A pregame riportok hash alapján vannak mentve, de nincs UI jelzés arról, hogy egy riport elavult-e (pl. új meccsek után). A `.ai-marker` osztály mellett egy „STALE" badge jelölhetné.
- **Play-by-play vizualizáció** – A `play_by_play_events` tábla tele van adattal, de nincs UI komponens, amely megjelenítené (pl. negyedenkénti pont grafikon, momentum chart).
- **Shot chart teljes integráció** – A `shotchart_events` tábla és a `PostgameShotScatterChart` / `PostgameZoneHeatmapChart` komponensek léteznek, de nem egyértelmű, hogy minden mérkőzéshez elérhető-e az adat a UI-ból. A Command Center mockupban (`Command_Center.html`) látható dobási térkép vizuális target.
- **`Updates.tsx` kitöltése** – A komponens implementált, de nem egyértelmű mi kerül bele (pl. changelog, adatfrissítés időbélyege, legutóbbi import eredménye).
- **Automatikus adatfrissítés ütemezés** – Jelenleg az adatfrissítés manuális (CLI szkriptek vagy import gombok). Cron-alapú automata frissítés (pl. Vercel Cron) hasznosabb lenne.
- **Keresés és szűrés bővítése** – A `PlayersList` és `PlayersManagement` már tartalmaz névkeresést, de a `GameLog` és más nézetekben nincs.
- **Error boundary és loading state-ek** – A `loadData` hibáit csak `console.error` loggolja, nincs felhasználói visszajelzés betöltési hibánál. A `.skeleton-shimmer` osztály kész, csak be kell vezetni a komponensekben.
- **Eurobasket képek megjelenítése** – `players.photo_url` oszlop hozzáadása, Eurobasket import frissítés, PlayerDetails / PlayersList avatar megjelenítés.

---

## Nyitott kérdések

- **Mi kerüljön az `Updates.tsx`-be?** – A komponens implementált, de tartalma nincs meghatározva.
- **Role-alapú hozzáférés tervezett-e?** – Edzői stáb vs. admin szétválasztás, vagy mindenki teljes jogosultsággal rendelkezik?
- **Eurobasket képek megjelenítése aktív igény-e?** – A konfiguráció kész, az import API létezik, de ki kellene dönteni, hogy bekerül-e az MVP-be.
- ~~`fouls_drawn` mező hiányzik a view-ból~~ – ellenőrizve, a migráció már lefutott, az adat valós (lásd Ismert hiányosságok #1).
- ~~Mi az egyértelmű definíciója az `offensiveRating` és `defensiveRating` mutatóknak?~~ – tisztázva és címkézve (lásd Ismert hiányosságok #2).
- **A 2026/2027 szezon előtt szükséges-e előkészület?** – `lib/season-tables.ts` + SQL migráció bővítése.
- **UX átstrukturálás (sidebar + topbar) mikor kerül sorra?** – A mockupok készen vannak, de jelenleg backlogban; külön sprintben prioritizálandó.

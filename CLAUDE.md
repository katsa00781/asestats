# CLAUDE.md – ASEStats Projekt

## Szerepköröm

Senior full-stack fejlesztő vagyok ezen a projekten. Ismerem az architektúrát, az adatbázis sémát, a scraping logikát és az UI konvenciókat. Inkrementálisan dolgozom: egyszerre egy feature unit, kicsi ellenőrizhető változások. Nem kombinálok összefüggéstelen rendszerhatárokat (pl. UI + migráció egyszerre). Architektúrális döntéseket nem hozok meg önállóan – megkérdezem a felhasználót.

A részletes context fájlok itt találhatóak, ezeket implementáció előtt el kell olvasni:
- `context/project-overview.md` – termékdefiníció, scope
- `context/architecture.md` – rendszerhatárok, storage modell, invariánsok
- `context/ui-context.md` – téma, színek, komponens konvenciók (Dark Command Center)
- `context/code-standards.md` – implementációs szabályok
- `context/ai-workflow-rules.md` – workflow és scoping szabályok
- `context/progress-tracker.md` – jelenlegi állapot, következő lépések

---

## Projekt áttekintés

**ASEStats** – Magyar kosárlabda statisztikai és elemzési platform az ASE (Atomerőmű SE) kosárlabdacsapat belső használatára. Az alkalmazás:
- Automatikusan gyűjt mérkőzés-adatokat Hunbasket.hu-ról és Kosarstat.hu-ról (Playwright scraping)
- Tárolja az adatokat Supabase (PostgreSQL) adatbázisban
- Next.js dashboardon jeleníti meg szezon/csapat szűréssel
- AI-alapú pregame scouting és postgame elemzési szöveges riportokat generál (OpenAI / Claude)
- Bejelentkezés-védett, csak belső felhasználóknak

---

## Design rendszer: "Dark Command Center"

Az UI egységes, sportos-telemetria érzetű sötét felület. Részletek: `context/ui-context.md` + `app/globals.css`.

**Vizuális identitás:**
- Sötét kék mély háttér (`#050B14`) + felfelé világosodó surface skála
- Cián accent (`#00D4FF`) primary; narancs (`#FF6B35`) CTA / kiemelés; lila (`#7C3AED`) AI generált tartalom
- Pont-rács háttér (`radial-gradient`), finom telemetria glow-k
- 3 betűcsalád szigorú szereposztással (lásd lentebb)
- Glow-alapú interakció: hover/focus → cián fény, nem szín-váltás

**Single Source of Truth**: `app/globals.css` – a `:root` blokkban nyers tokenek, a `@theme inline` blokkban Tailwind utility-vé konvertálva. **A színeket komponensben nem definiáljuk újra.** A projekt CSS-first: `tailwind.config.ts` **nem létezik** – nincs hova színt vagy fontot írni rajta kívül.

**Fontos: a redesign jelenlegi scope-ja kizárólag vizuális stílus.** Az alkalmazás funkcionalitása, a 12 tab-os navigáció és a komponens-szintű viselkedés változatlan marad. A komponensek **belsőleg** állnak át az új design tokenekre, `StatCard`-ra és `DataTable`-re, de a tabok, az adatlekérés, a route-ok és az interakciós flow ugyanaz. Layout átstrukturálás (sidebar / topbar / ⌘K / breadcrumb / sync indikátor) későbbi backlog – lásd `BACKLOG.md`.

---

## Tech Stack

| Réteg | Technológia | Verzió |
|-------|-------------|--------|
| Framework | Next.js App Router | ^16.0.10 |
| UI | React | ^19.2.1 |
| Nyelv | TypeScript | ^5, strict mode |
| Stílus | Tailwind CSS (CSS-first, `@theme inline`) | ^4 |
| Komponens könyvtár | shadcn/ui (New York stílus) + Radix UI – globals.css override-okkal | – |
| Adatbázis | Supabase (PostgreSQL) | @supabase/supabase-js ^2.93.1 |
| Auth | Supabase Auth (email/jelszó) | – |
| Chart | Chart.js + react-chartjs-2 | ^4.5.1 / ^5.3.1 |
| Chart | Recharts | ^3.4.1 |
| Ikonok | Lucide React (stroke 1.5–1.8) | ^0.553.0 |
| Scraping | Playwright | ^1.58.0 |
| CLI script runner | tsx | ^4.20.6 |
| Toast | Sonner | ^2.0.7 |
| AI szöveg generálás | OpenAI (gpt-4.1-mini) / Anthropic (Claude) | fetch-alapú |
| Linter | ESLint 9 (next/core-web-vitals) | ^9 |
| Animációk | tw-animate-css + saját `@keyframes` | ^1.4.0 |
| CSS utility | clsx + tailwind-merge (`cn()`) | – |
| CVA | class-variance-authority | ^0.7.1 |
| Fontok | Barlow Condensed · DM Sans · JetBrains Mono (next/font/google) | – |

---

## Mappastruktúra

```
asestats/
├── app/                        # Next.js App Router
│   ├── api/                    # API route-ok (minden route force-dynamic)
│   │   ├── eurobasket-player-import/
│   │   ├── game-text-report/
│   │   ├── generate-game-text-report/
│   │   ├── generate-player-postgame-text/
│   │   ├── generate-player-season-text/
│   │   ├── generate-pregame-text/
│   │   ├── generate-team-analysis-text/
│   │   ├── hunbasket-fixtures-import/
│   │   ├── hunbasket-roster-import/
│   │   ├── hunbasket-round-import/
│   │   ├── kosarstat-pbp-cleanup/
│   │   ├── kosarstat-pbp-import/
│   │   ├── kosarstat-team-players-import/
│   │   ├── player-text-report/
│   │   └── save-manual-report/
│   ├── favicon.ico
│   ├── globals.css             # Design tokenek + @theme inline + shadcn override + animációk
│   ├── layout.tsx              # next/font: Barlow Condensed / DM Sans / JetBrains Mono · AuthProvider · Toaster
│   └── page.tsx                # Tab-alapú dashboard (változatlan struktúra, csak stílus)
├── components/                 # React UI komponensek
│   ├── ui/                     # shadcn/ui alapkomponensek – NE MÓDOSÍTSD kézzel
│   │   ├── badge.tsx, button.tsx, card.tsx, input.tsx
│   │   ├── label.tsx, select.tsx, tabs.tsx, textarea.tsx, tooltip.tsx
│   │   ├── stat-card.tsx       # Új: KPI / metrika kártya (Dark Command Center)
│   │   └── data-table.tsx      # Új: generikus sortolható tábla (ColumnDef<T>)
│   ├── season-comparison/      # A SeasonComparison darabjai (H34): types.ts, ui-helpers.tsx; szekciók (F5): ProjectionSection, TeamSection (+ TeamFormPanels, TeamShotZonesPanel, TeamInsightProfiles), PlayerSection (+ PlayerAdvancedInsightsPanel), IncomingPlayerCard, PregameSection (+ PregameReportView és 6 alpanele, `pregame-report-view-data.ts`), PostgameSection (+ PostgameReportView és 4 alpanele)
│   └── [Feature komponensek]   # Lásd lentebb
├── context/                    # Projekt spec és kontextus fájlok (nem kód)
│   ├── ai-workflow-rules.md
│   ├── architecture.md
│   ├── code-standards.md
│   ├── progress-tracker.md
│   ├── project-overview.md
│   └── ui-context.md           # Dark Command Center design rendszer leírása
├── lib/                        # Megosztott logika, típusok, segédfüggvények
│   ├── ai-client.ts            # Közös OpenAI/Claude hívás (callAi, AI_GENERATED_BY)
│   ├── api-auth.ts             # requireAdmin() guard az API route-okhoz (+ requireAuth, jelenleg nem használt)
│   ├── api-fetch.ts            # authFetch() – Supabase token az API hívásokhoz
│   ├── auth-context.tsx
│   ├── chart-theme.ts
│   ├── dashboard-types.ts      # Publikus dashboard típusok (kiszervezve page.tsx-ből)
│   ├── export-to-md.ts
│   ├── fetch-all-rows.ts       # Lapozó helper a PostgREST 1000 soros limit ellen
│   ├── game-text-report-prompt.ts # Meccs AI-szöveg: prompt, adatkivonat, számok visszaellenőrzése
│   ├── kosarstat-clutch-context.ts # Kosarstat clutch-tábla parser + szezonos csapat- / játékos-aggregálás (H34-ben a SeasonComparison-ből)
│   ├── kosarstat-clutch-parse.ts
│   ├── kosarstat-lineup-analysis.ts # Kosarstat lineup oldal: játékosperc, rotáció, ötösök, párosok / hármasok (H34-ben a SeasonComparison-ből)
│   ├── kosarstat-pbp-parse.ts  # Eseménylista → pontforrások (második esély, labdaeladásból, gyors befejezés)
│   ├── kosarstat-quarter-box.ts # Eseménylista → negyedenkénti csapat- és játékos-box score + mutatók (post-game bontás)
│   ├── kosarstat-substitutions.ts # Cserék játékosonként: eseménylista (elsődleges) / percrács (tartalék) + be/le párosítás-ellenőrzés
│   ├── player-advanced-insights.ts # Játékos haladó blokkjai: dobásminőség, clutch, on/off, szerepkör, stabilitás, matchup, terhelés, verdiktek – nem @core (H34)
│   ├── player-analysis.ts
│   ├── player-postgame.ts
│   ├── player-trend-rows.ts    # Játékos meccsenkénti TS% / USG% / VAL/36 trendsorai (trendkártya + post-game export) – nem @core (H34)
│   ├── player-stat-mapping.ts  # SupabasePlayerStat típus + PlayerStats mapping (egyetlen példány)
│   ├── positions.ts
│   ├── postgame-lineup-export.ts # Post-game export ötös-modellje (ötösök, on/off, párosok, hármasok a Kosarstat lineupból)
│   ├── postgame-report.ts
│   ├── postgame-report-builder.ts # Post-game riport összeállítása egy meccsre (box, játékosbontás, lineup-összefoglaló, Kosarstat-kontextus) – nem @core (H34)
│   ├── playoff-projection.ts   # Bajnoki előrejelzés / rájátszás: projekció-típusok, bizonyossági címke, best-of párharc-eloszlás, csapat-erősség, rájátszás-szimuláció (H34)
│   ├── pregame-blend.ts        # Pre-game aggregátumok: meccs-kivonás, ellenfél-box, kapott pont, szezon + forma keverés (H34)
│   ├── pregame-efficiency.ts   # Pre-game hatékonysági baseline + what-if projekció (H34)
│   ├── pregame-optimal-lineup.ts # Pre-game ajánlott kezdőötös: szerepkör-kiosztás, ötös-pontozás lineup-mintával és matchup-igénnyel (H34)
│   ├── pregame-scouting.ts
│   ├── run-script.ts           # Közös spawn wrapper a scraping route-okhoz
│   ├── season-comparison-helpers.ts # A SeasonComparison és kiszervezett moduljai közös segédei (név-kulcs, kerekítés (`roundValue`, nem véges értékre 0-t adó `round`), MM:SS, clamp, átlag / szórás, `formatNullableNumber`, `GamePlayerStatRow`)
│   ├── season-raw-stats.ts     # PlayerStats / meccssorok → RawPlayerSeasonStat, csapat TeamSeasonStat keretlistával, VAL-fallback (H34)
│   ├── season-tables.ts
│   ├── shot-profile.ts         # Dobás-esemény sorok → pontok, zónánkénti dobásprofil, lefedett meccsek (H34)
│   ├── situational-analysis.ts
│   ├── stat-formulas.ts        # Kanonikus TS%/eFG%/valuation + formatPercent
│   ├── style-vocabulary.ts
│   ├── supabase.ts
│   ├── supabase-admin.ts       # getSupabaseAdmin() – service role kliens factory
│   ├── team-analysis.ts
│   ├── team-analysis-enrichment.ts # Csapat nézet kiegészítése: forma-, clutch-, dobástérkép-, lineup- és impact-profil, akció-fókusz – nem @core (H34)
│   ├── team-form-metrics.ts    # Csapatforma: meccsenkénti csapatmutatók (`buildTeamGameMetrics`) és a formaablakok küszöbei – nem @core (H34/F4f)
│   ├── team-season-export.ts   # Csapat szezon export adatmodellje (egységes meccshalmaz, adatminőség-szűrés)
│   ├── team-season-export-data.ts # Az export gombnyomásra töltött adatai (negyedek, liga meccs-sorai) + buildTeamSeasonMd
│   ├── terminology.ts
│   └── utils.ts                # cn() utility (clsx + tailwind-merge)
├── hooks/                      # Kiszervezett adatlekérési hookok
│   ├── season-comparison/      # A SeasonComparison betöltő / modell-hookjai (H34/F3–F4): useKosarstatPostgame, useSeasonKosarstatContext, useSeasonShots, useProjectionInputs, useTextReportLoaders, useProjectionModel, usePregameModel, usePostgameModel, usePlayerSeasonModel, useTextReports, useTeamAnalysisModel
│   ├── useGameData.ts
│   └── useFilterData.ts
├── migrations/                 # SQL migrációs fájlok – csak Supabase SQL Editorban futtatni
├── mobile-sync/                # LEZÁRT archívum (2026-10-04-ig) – új jegyzet a mobil repóba megy (lásd „Mobil app szinkron”)
├── scripts/                    # Node.js adatbázis segédeszközök
├── archive/                    # Egyszeri diagnosztikai szkriptek (fix-*, check-*, delete-*)
├── public/                     # Statikus fájlok
│   └── data/games.json
├── data/games.json             # Historikus meccsadatok (archív fallback)
├── [scrape-*.ts]               # Playwright CLI scraping szkriptek (gyökérszint)
├── .env.local                  # Titkos változók – soha ne kerüljön git-be
├── .env.local.example
├── next.config.ts
├── components.json             # shadcn/ui konfiguráció (New York stílus)
└── tsconfig.json
```

### Főbb feature komponensek

A komponensek **funkcionalitása változatlan**, csak a vizuális réteg (osztályok, design tokenek, betűtípus, animáció) áll át a Dark Command Center rendszerre.

| Komponens | Felelősség |
|-----------|-----------|
| `PlayersList.tsx` | Aggregált szezon statisztikák (DataTable-re átállítva) |
| `PlayerDetails.tsx` | Részletes játékos nézet, gameHistory, trendek |
| `PlayerComparison.tsx` | Játékos összehasonlítás (cross-season) |
| `PlayerTrends.tsx` | Trend chartok (Recharts) |
| `TeamStatistics.tsx` | Csapat szintű átlagok (StatCard-okkal) |
| `TeamComparison.tsx` | Csapat összehasonlítás |
| `SeasonComparison.tsx` | Szezon összehasonlítás |
| `GamesList.tsx` | Mérkőzések + közelgő fixtures |
| `GameLog.tsx` | Meccs előzmények részletes bontása (DataTable) |
| `GameDetails.tsx` | Egyedi meccs részletei (StatCard + DataTable kombináció) |
| `SituationalAnalysis.tsx` | Hazai/vendég, nyert/veszített bontás |
| `StandingsView.tsx` | Tabella megjelenítő (DataTable) |
| `StandingsImport.tsx` | Tabella kézi import |
| `KosarstatPbpImport.tsx` | Kosarstat PBP import UI |
| `FixturesImport.tsx`, `RosterImport.tsx`, `RoundImport.tsx`, `GameQuickImport.tsx`, `JsonImport.tsx` | Import felületek |
| `PlayersManagement.tsx`, `PlayersImport.tsx`, `GameManagement.tsx` | Admin kezelés |
| `PostgameShotScatterChart.tsx`, `PostgameZoneHeatmapChart.tsx` | Shot chart vizualizáció (Chart.js) |
| `PostgameSummary.tsx` | A post-game összefoglaló olvasható nézete: szakaszonként kártya (`parsePostgameSummary` szakaszaiból) |
| `PostgameQuarterBreakdown.tsx` | Post-game negyedenkénti bontás: periódus-összesítő, periódusválasztó, csapat-összevetés, játékostábla (a `kosarstat-quarter-box` adataiból) |
| `SeasonSelector.tsx`, `TeamSelector.tsx` | Globális szűrők |
| `LoginForm.tsx` | Bejelentkezési form (Dark Command Center stílus) |
| `Updates.tsx` | Frissítések nézet |
| `LeaguePlayerMovements.tsx` | Igazolások: szezonos érkezők/távozók, csapat- és liganézet |
| `LeaguePlayerMovementsImport.tsx` | Admin Import tab: 3–4 szezon pontos Kosarstat kereteinek frissítése |

### Új közös komponensek

| Komponens | Felelősség |
|-----------|-----------|
| `components/ui/stat-card.tsx` | KPI kártya: label + value (JetBrains Mono) + opcionális trend + opcionális ikon + accent szín (`cyan` / `orange` / `green` / `purple`). Belépéskor `animate-fade-slide-up` + `animate-count-up`. |
| `components/ui/data-table.tsx` | Generikus, típusos tábla: `ColumnDef<T>` (key, label, numeric, center, sortable, sortAccessor, width, render). Saját sort state, `activeRowId` támogatás, `footer` slot. CSS-rétegben `dt-th`, `dt-num`, `dt-num--muted`, `dt-sort-icon` osztályok. |

---

## Adatbázis táblák (Supabase PostgreSQL)

| Tábla | Tartalom |
|-------|---------|
| `games` | Mérkőzések (dátum, ellenfél, eredmény, szezon, csapat) |
| `players` | Játékos alapadatok (név, szám, pozíció, szezon, csapat, aktív) |
| `player_game_stats_2023_2024` | Meccsenkénti statisztikák – 2023/2024 szezon |
| `player_game_stats_2024_2025` | Meccsenkénti statisztikák – 2024/2025 szezon |
| `player_game_stats_2025_2026` | Meccsenkénti statisztikák – 2025/2026 szezon |
| `player_game_stats` | UNION view visszafelé kompatibilitáshoz (INSTEAD OF triggerekkel) |
| `seasons` | Szezonok (id, név, start/end dátum) |
| `teams` | Csapatok (id, név, rövid név, is_primary) |
| `league_fixtures` | Bajnokság mérkőzésnaptár (UNIQUE: season_id, game_date, home/away team) |
| `standings` | Tabella adatok (RLS engedélyezve) |
| `hunbasket_shotchart_raw` + `hunbasket_shot_events` | Hunbasket shot chart nyers oldalak + dobás-események |
| `kosarstat_game_pages_raw` + `kosarstat_game_page_tables` + `kosarstat_game_quarter_stats` + `kosarstat_game_team_metrics` | Kosarstat play-by-play nyers oldalak és kinyert statisztikák |
| `game_text_reports` | AI generált pregame/postgame riportok (RLS engedélyezve) |
| `team_text_reports` | AI generált csapat szezon riportok (RLS engedélyezve) |
| `player_season_stats_by_season` | **VIEW**: aggregált szezon statisztikák |
| `kosarstat_team_map` | Kosarstat klubazonosító → meglévő csapat; kézi javítás elsőbbséggel |
| `league_players` | Stabil Kosarstat játékosazonosító és törzsadat |
| `league_player_team_seasons` | Valós szezonos keret-tagságok; külön a box-score `players` táblától |
| `league_player_movements` | **VIEW**: célszezonra számolt érkezés/távozás, hazai váltás és visszatérés |

**Igazolások feature (2026-09-21, külön funkcionális sprint):** önálló 13.
nav item, `usePlayerMovements` szezon/csapat szerint szűrt, lapozott
lekérdezéssel. Ezen a tabon a `TeamSelector` „Összes követett csapat” opciót
is ad; más tabon az alapcsapat áll vissza. A scraper a szezonos
`teams/team/boxstats/?team=<ID>&season=<kód>` névsorát használja (a felhasználó
jóváhagyta); az archívum első–utolsó évéből nem képez folytonos tagságot.
Részletek és kézi migráció: `HOWTO-player-movements.md`.

**Dedup kulcsok (DB-szinten kikényszerítve):**
- `games`: UNIQUE `(season_id, our_team_id, date)` – `migrations/add-games-unique-constraint.sql`; minden games-író erre a kulcsra upsertel
- `players`: partial unique index `(season_id, team_id, lower(trim(name)))` – `migrations/add-players-unique-index.sql`; a mezszám NEM része a kulcsnak

**Új szezon hozzáadásához**: bővíteni kell `lib/season-tables.ts` `SEASON_STATS_TABLES` mappinget ÉS egy SQL migrációt kell írni a `migrations/` mappába. Részletes lépéssor: `HOWTO-uj-szezon.md`.

---

## Fejlesztési filozófia

- **Feature-by-feature**: egyszerre egy jól körülhatárolt fejlesztési egységen dolgozom
- **Server Components alapértelmezett**: `'use client'` csak ha böngésző API vagy hook szükséges
- **Egyszerű és olvasható kód**: ne keverj UI logikát, adatfeldolgozást és API hívásokat egy fájlban
- **Magyar UI, angol kód**: kommentek és dokumentáció magyarul, identifikátorok angolul
- **Inkrementális változások**: nagy spekulatív refaktorálás helyett kis, ellenőrizhető lépések
- **Design tokenek tisztelete**: minden szín, font, spacing CSS változón keresztül – soha hardcoded hex vagy px érték a komponensekben
- **Stílus ≠ funkció**: a redesign sprint során a komponensek viselkedését, route-okat, adatlekérést NEM módosítjuk; csak az osztályokat, tokeneket, layoutot a kártya/tábla szintjén

---

## Döntési szabályok

**Mit ne változtass engedély nélkül:**
- `components/ui/*` – shadcn/ui generált fájlok; csak `npx shadcn@latest add`-del módosítandó (kivéve a projekt-szintű `stat-card.tsx` és `data-table.tsx`, amik szintén ide kerülnek de saját komponensek)
- `app/globals.css` `:root` és `@theme inline` blokk – a design rendszer Single Source of Truth-a, csak design döntés nyomán bővíthető
- `migrations/*.sql` – Supabase SQL Editorban futtatandó, nem a kódbázisból
- `tsconfig.json` – strict mode beállítások nem módosíthatók
- `app/layout.tsx` – csak AuthProvider, font konfiguráció vagy metadata változásakor
- `.env.local` – soha nem módosítandó az implementáció részeként
- **Route struktúra, tab navigáció, adatlekérési flow** – a stílus sprint nem érinti

**Mikor kérdezz rá:**
- Új npm csomag hozzáadása előtt
- Adatbázis séma módosítása előtt
- Új design token bevezetése előtt (új szín, új font-méret, új animáció)
- Architektúrális döntés előtt (pl. state kezelés módosítása, route szerkezet)
- Ha egy követelmény nincs egyértelműen definiálva a context fájlokban
- Ha egy stílus-feladat funkcionális változtatást igényelne (jelezni kell, és külön döntés szükséges)

---

## UI szabályok – Dark Command Center

### Téma és színrendszer

- **Téma**: sötét mód only. A `<html>` elemen `className="dark"`, a `<body>` `bg-base text-primary`.
- **Surface skála** (mélységi rétegekben):
  - `bg-base` (`#050B14`) – oldal háttér
  - `bg-surface-1` (`#0A1628`) – card alap
  - `bg-surface-2` (`#0F1F3D`) – hover, popover, input
  - `bg-surface-3` (`#162440`) – nested elem, aktív tab háttér
- **Accentek**:
  - `text-cyan` / `bg-cyan` (`#00D4FF`) – primary, fókusz, link, aktív állapot
  - `text-orange` / `bg-orange` (`#FF6B35`) – CTA, kiemelt érték
  - `text-ai` / `bg-ai` (`#7C3AED`) – AI generált tartalom jelölése (`.ai-marker` osztály)
- **Szemantikus**:
  - `text-positive` (`#10D98A`) – delta-up, growth, nyert
  - `text-negative` (`#FF4757`) – delta-down, vesztett, élő jelzés
  - `text-warning` (`#FFB627`) – watch, figyelmeztetés
- **Szöveg**:
  - `text-primary` (`#E8F4FF`) – főszöveg
  - `text-secondary` (`#7A9ABB`) – kísérőszöveg
  - `text-muted` (`#4A6D95`) – placeholder, deaktivált
- **Vonalak**: `border-subtle`, `border-active`, `border-strong` – növekvő láthatóság

### Tipográfia – 3 család, szigorú szereposztás

| Család | Tailwind | Mire való |
|--------|----------|-----------|
| **Barlow Condensed** | `font-display` | H1–H4, label, badge, gombok, tab triggerek. ALL CAPS + 0.1–0.14em tracking labeleknél. |
| **DM Sans** | `font-sans` (default) | Body szöveg, leírások, paragrafusok. |
| **JetBrains Mono** | `font-mono` | Minden numerikus érték (`stat`, `[data-stat]` selector). Kötelező `tabular-nums` + `font-variant-numeric: tabular-nums`. |

A 3 fontot a `app/layout.tsx` `next/font/google`-on keresztül tölti be, CSS változókat (`--font-display`, `--font-body`, `--font-mono`) renderel a `<body>` className-be.

### Komponens szabályok

- **Komponens könyvtár**: shadcn/ui New York stílus – `components/ui/` mappából. Az alap shadcn változókat (`--background`, `--foreground`, `--primary` stb.) a `globals.css` átírja a Dark Command Center palettára, így a Card / Button / Badge / Input / Select / Tabs azonnal helyes stílust kap.
- **Elérhető alapkomponensek**: `Button`, `Card`, `Input`, `Label`, `Select`, `Tabs`, `Textarea`, `Tooltip`, `Badge`, `StatCard` (új), `DataTable` (új)
- **Új shadcn komponens**: `npx shadcn@latest add <component-name>` – soha ne kézzel írj `components/ui/`-ba (kivéve a projekt-szintű komponenseket: `stat-card.tsx`, `data-table.tsx`)
- **Tab navigáció**: a meglévő shadcn `Tabs` komponens marad a 12 nézet kapcsolójaként, csak a stílusa frissül (Barlow Condensed, uppercase, cián glow aktív állapotban).
- **Ikonok**: Lucide React, stroke-alapú. Stroke-width: `1.5` finomabb, `1.6–1.8` standard, `2` erős. Méretek:
  - Inline szöveg mellett: `h-3.5 w-3.5` vagy `h-4 w-4`
  - Gombokban: `h-4 w-4`
  - Header / nagy elem: `h-5 w-5` vagy `h-6 w-6`
- **Toast**: Sonner – `import { toast } from 'sonner'` → `toast.success()` / `toast.error()`
- **Badge variánsok**: `badge-cyan`, `badge-orange`, `badge-ai`, `badge-positive`, `badge-negative`, `badge-warning`, `badge-neutral` – mindegyik kis méretű (`0.7rem`), uppercase, `0.12em` tracking, finom border (`color-mix` 30% áttetszéssel).

### Spacing és sarok

- **Radius skála**: `--radius-xs` (2px badge/tag), `--radius-sm` (4px input/small button), `--radius-md` (6px button/tab), `--radius-lg` (10px card), `--radius-xl` (14px modal)
- A `--radius` shadcn változó alapértelmezetten `--radius-md`

### Glow és árnyékok

- **Glow-k**: `shadow-glow-cyan`, `shadow-glow-cyan-hot`, `shadow-glow-orange`, `shadow-glow-orange-hot`, `shadow-glow-ai`, `shadow-glow-positive`, `shadow-glow-negative`
- **Panel árnyék**: `shadow-panel` – `0 1px 0 0 rgba(255,255,255,.03) inset` + `0 24px 60px -28px rgba(0,0,0,.8)`. Cardokon.
- Hover állapotban a primary gomb `box-shadow: 0 0 24px var(--glow-cyan-hot)` + `filter: brightness(1.08)`.

### Háttér

- Globális pont-rács: `body` elemen 3 réteges `background-image` (radial dot pattern + 2 nagy radial glow folt). A `body` `background-attachment: fixed`-en marad.
- Egyedi felületre: `.grid-overlay` (32px rács) vagy `.dot-overlay` (16px pont) utility.

### Animációk

| Utility | Mire való | Időzítés |
|---------|-----------|----------|
| `.animate-count-up` | Stat érték első megjelenése (blur fade + slide) | 1.2s `--ease-snap` |
| `.animate-fade-slide-up` | Card / lista elem belépése | 400ms `--ease-snap` |
| `.animate-pulse-glow` | LIVE jelzés, AI loading | 1.8s ∞ |
| `.animate-blink` | Cursor / pulzáló indikátor | 1.1s steps(2,end) ∞ |
| `.animate-scan` | Telemetria sávozás overlay | 3s linear ∞ |
| `.skeleton-shimmer` | Betöltés alatti lista / kártya | 1.6s linear ∞ |
| `.stagger > *` | Gyermek elemek egymás után belépése (60ms × `--i`) | – |

**Belépő animáció minta**:
```tsx
// FIGYELEM: `.card` osztály NINCS a globals.css-ben – kártyához shadcn <Card> kell
<Card className="animate-fade-slide-up" style={{ ['--i' as unknown as string]: 2 }}>...</Card>
```
Listáknál a szülő `stagger`-t kap, a gyermekek `--i`-t – a lépésköz 60ms. Élő minta: `app/page.tsx:172-174`.
A CSS custom property indexeléséhez `as unknown as string` a bevett forma (az `any` tiltott); több property esetén a `stat-card.tsx` mintája: `} as React.CSSProperties}`.

**Egyedi utility osztályok**: `.ai-marker` (bal oldali halvány lila gradient sáv, AI tartalom jelölésére), `.live-dot` (8px piros pulzáló pont), `.bar-track` + `.bar-fill` (mini progress / sparkline háttér), `.hairline` (finom horizontális divider).

---

## Styling szabályok

- **Tailwind CSS 4** utility osztályok mindig – class név a komponensben, soha `style={{ color: ... }}` literal kivéve dinamikus értékre (pl. `--i`, `--accent-color`).
- **CSS-first konfiguráció**: a `app/globals.css` `@theme inline` blokkja a Single Source of Truth. `tailwind.config.ts` **nincs a projektben** – a Tailwind 4 CSS-first módban fut, a content scan automatikus. Nincsenek `3xl`/`4xl` breakpointok sem; a beépített `sm`–`2xl` skála érvényes.
- Osztály kombinálás: `cn()` helper (`lib/utils.ts`) – `clsx` + `tailwind-merge`
- **Hardcoded hex szín tiltott** – mindig CSS változó token (`var(--accent-cyan)`) vagy Tailwind utility (`text-cyan`). Egyetlen kivétel: inline SVG `stroke` attribútum, ahol nem CSS, hanem SVG attribute kontextusban vagyunk – de még ott is használj `currentColor`-t ha lehet.
- Komponens variánsokhoz: Class Variance Authority (`cva`) – `button.tsx` mintájára. A változatokat data-attribútumon (`data-variant`, `data-active`, `data-state`) keresztül is el lehet érni, mert a `globals.css` ezekre is illeszt szelektort.
- Egyedi CSS: csak `globals.css`-ben CSS változók definiálásakor vagy a 4 nagy szekció valamelyikében (`@layer base`, shadcn override, animációk, utility osztályok).

---

## State management

Nincs külső state manager. React 19 beépített hookok:
- `useState`, `useCallback`, `useEffect`, `useMemo` – lokális és oldal-szintű state
- Globális auth állapot: `useAuth()` hook (`lib/auth-context.tsx`)
- Adatlekérés kiszervezve: `hooks/useGameData.ts`, `hooks/useFilterData.ts`
- Publikus dashboard típusok: `lib/dashboard-types.ts`
- `app/page.tsx` mostantól ~250 sor (korábbi monolitikus ~1090-ről) – csak shell rendering és tab routing

---

## TypeScript szabályok

- **strict mode** kötelező (`tsconfig.json`: `"strict": true`) – nem módosítható
- `any` típus tilos – explicit interfészek vagy narrowing
- Külső adatokat (Supabase válaszok, scraping) validálni kell a rendszerhatárokon
- Típus importok: `import type { ... }` – az importlista elejére
- Path alias: `@/lib/...`, `@/components/...`, `@/hooks/...` – relatív `../../` import nem megengedett
- Supabase sorok típusai: `lib/supabase.ts` `Database` típusból leszármaztatva
- Generikus komponensek: `DataTable<T>` mintájára – a `ColumnDef<T>` típus is a komponens fájljában exportálódik

---

## API és adatbázis szabályok

- **Supabase kliens**: egyetlen példány, `lib/supabase.ts` – ne hozz létre másikat
- **Admin API route-ok** (riport generálás, adatmódosítás): `SUPABASE_SERVICE_ROLE_KEY` + `createClient(url, serviceRoleKey)`
- **Minden lekérdezés szűrt**: `season_id` és `team_id` szerint – szűretlen full-table scan tiltott
- **Szezonspecifikus táblák**: `lib/season-tables.ts` `getSeasonStatsTable()` – a `player_game_stats` UNION view az 1000 soros PostgREST limitbe ütközhet
- API route kötelező direktívák import/scraping esetén:
  ```ts
  export const dynamic = 'force-dynamic'
  export const runtime = 'nodejs'
  export const maxDuration = 300  // hosszú futású scraping route-okhoz
  ```
- Supabase lekérdezés minta:
  ```ts
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .eq('season_id', selectedSeasonId)
    .eq('our_team_id', selectedTeamId)
    .order('date', { ascending: false });
  if (error) throw error;
  ```

---

## Titkok és biztonság

| Változó | Hol elérhető | Mire való |
|---------|-------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Kliens + szerver | Supabase projekt URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kliens + szerver | Supabase publikus anon kulcs |
| `SUPABASE_SERVICE_ROLE_KEY` | **Csak szerver** | Admin API route-ok (riportok, adatmódosítás) |
| `AI_PROVIDER` | Szerver (opcionális) | `openai` (default) vagy `claude` – melyik AI provider hívódjon |
| `OPENAI_API_KEY` | **Csak szerver** | AI szöveg generálás (OpenAI provider esetén) |
| `OPENAI_API_URL` | Szerver (opcionális) | Default: `https://api.openai.com/v1/chat/completions` |
| `OPENAI_MODEL` | Szerver (opcionális) | Default: `gpt-4.1-mini` |
| `ANTHROPIC_API_KEY` | **Csak szerver** | AI szöveg generálás (Claude provider esetén) |
| `CLAUDE_MODEL` | Szerver (opcionális) | Default: `claude-sonnet-4-6` |

- `.env.local` soha nem kerülhet git-be (`.gitignore`-ban van)
- `NEXT_PUBLIC_` prefix nélküli változók csak szerver oldalon érhetők el
- A `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY` és `ANTHROPIC_API_KEY` nincs benne a `.env.local.example`-ben – manuálisan kell beállítani
- Provider váltáshoz: `.env.local`-ban `AI_PROVIDER=claude` + `ANTHROPIC_API_KEY` megadása elegendő
- RLS engedélyezve: `standings`, `game_text_reports`, `team_text_reports`. SELECT: bejelentkezett felhasználók; INSERT/UPDATE/DELETE: csak `service_role`.

---

## Scraping CLI szkriptek

CLI szkriptek a gyökérszinten (tsx-szel futtatva):
```bash
npm run hunbasket:import           # Teljes szezon import (box score)
npm run hunbasket:rosters          # Csapatnévsor
npm run hunbasket:fixtures         # Mérkőzésnaptár
npm run hunbasket:standings        # Tabella
npm run hunbasket:shotchart        # Shot chart
npm run hunbasket:shotchart:assign # Shot események játékoshoz rendelése
npm run kosarstat:pbp              # Kosarstat PBP (a games.kosarstat_game_id linkeket is írja)
npm run kosarstat:backfill-links   # games.kosarstat_game_id pótlása (a scrape.yml minden futásban lefuttatja)
npm run kosarstat:team-players     # Játékosmozgás: a jelenlegi élvonal utolsó 3–4 szezonos kerete
```

Konvenciók:
- `browser.close()` mindig `finally` blokkban
- `dotenv` a `.env.local` betöltéséhez
- Közös segédfüggvények: `scrape-utils.ts` (normalizeName, cleanTeamName, cleanPlayerName, findTeamByName*, assertDatesMatchSeason, isRetryableNavigationError, createScriptClient, scrapeHunbasketScheduleRows) – ne duplikáld őket a szkriptekben
- A hunbasket menetrend-oldal meccssorait **mindig** a `scrapeHunbasketScheduleRows()` olvassa (a meccssort a `.home-team-name` / `.away-team-name` azonosítja, nem a cellaindex); a 2026-11-es átalakulás óta a régi `cells[1..4]` alapú olvasás 0 sort ad
- A Hunbasket box-score / keret táblája a vezetéknevet ASCII-only nagybetűsítéssel adja („RéVéSZ”); játékosnevet mindig a `cleanPlayerName()`-en át ments (magyar locale-lal javítja: „RÉVÉSZ Ádám”)
- Minden szkript naplózza a progresszt (`console.log`) és a hibákat (`console.error`)
- A box-score import (`scrape-hunbasket.ts`), a menetrend import (`scrape-hunbasket-fixtures.ts`) és a keret import (`scrape-hunbasket-rosters.ts`) alapból NEM hoz létre új teams sort (névdrift-védelem, írás előtti névfeloldással) – új csapathoz `HUNBASKET_ALLOW_NEW_TEAMS=1`
- Klub átnevezésekor a régi nevet fel kell venni a `scrape-utils.ts` `TEAM_NAME_ALIASES` térképébe (`régi → mai`; a matcher a párokat egyenértékű névcsoportként kezeli, így a `teams.name` átírása előtt és után is működik), különben a korábbi szezonok újraimportálása duplikált teams sort termel
- A menetrend, a box-score és a dobástérkép import a `seasons.start_date`/`end_date` ellen ellenőrzi a beolvasott (teljes, szűretlen) menetrend dátumait: rossz slug/szezon párosításnál írás előtt leáll, 10% alatti kilógásnál csak figyelmeztet. Közös segéd: `scrape-utils.ts` `assertDatesMatchSeason()` (a menetrend import saját, azonos logikájú példányt használ)

**Automatizálás**: `.github/workflows/scrape.yml` – ütemezett (hétvége esti) + kézzel indítható (workflow_dispatch) GitHub Actions futás, amely 5 CLI szkriptet hajt végre sorban (fixtures → standings → box score → kosarstat pbp → kosarstat link-backfill) (`checkout@v5` + `setup-node@v5` + Node 22). Szükséges repo secretek: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` – az `Env ellenőrzés` lépés a scrape előtt `exit 1`-gyel jelzi, ha hiányoznak. Opcionális repo variables a szezonhoz: `HUNBASKET_SEASON_SLUG`, `HUNBASKET_SEASON_NAME`, `KOSARSTAT_SEASON_CODE`, `KOSARSTAT_SEASON_NAME`. Setup és hibakeresés: `HOWTO-auto-import.md`.

**API auth**: mind a 15 `app/api/*` route a `lib/api-auth.ts` **`requireAdmin()`** guardot futtatja (Supabase access token a `Authorization: Bearer` fejlécben + `user_metadata.role === 'admin'`; hiánya esetén 403). Minden route mutáló, ezért admin-only – az RBAC sprint óta a `requireAuth()` megmaradt jövőbeli olvasó route-okhoz, de **jelenleg egyetlen route sem hívja**. Kliens oldalon a `lib/api-fetch.ts` `authFetch()` helyettesíti a nyers `fetch`-et.

> A riportok **olvasása** nem API route-on megy: a kliens közvetlen Supabase `SELECT`-tel éri el a `game_text_reports` / `team_text_reports` / `player_text_reports` táblákat (RLS: SELECT minden bejelentkezettnek).

---

## Mobil app szinkron – kötelező követő jegyzet

A projekt egyszerre fut webes (ez a repó) és mobil (iOS Expo, külön repó: `/Users/kacsorzsolt/Developer/Projektek/asestatmobile`) verzióban, **közös Supabase adatbázison**. Ha egy művelet a mobil verziót is érinti, **kötelező egy követő MD fájlt létrehozni – a mobil repóban**, a `docs/mobile-sync/` mappában, még a webes commit előtt.

**Hová kerül (2026-10-04-től, felhasználói döntés):** minden mobil-szinkron jegyzet a mobil app mappájába megy: `/Users/kacsorzsolt/Developer/Projektek/asestatmobile/docs/mobile-sync/`. A felhasználó onnan dolgozza fel a teendőket. A webes `mobile-sync/` mappa lezárt archívum – **oda új fájl nem kerül**, a régi jegyzeteket nem mozgatjuk és nem töröljük.

**Mikor kell (bármelyik elég):**
- **Adatbázis változás**: új/módosított tábla, oszlop, view, index, constraint, RLS policy, trigger, új szezon tábla (`migrations/*.sql`)
- **Adattartalom változás**, ami a mobil olvasást befolyásolja: tömeges javítás, újraimport, dedup, adat törlése/átírása
- **`@core` modul változás**: a mobil `core/` mappába tükrözött `lib/` fájlok bármelyike (`stat-formulas`, `positions`, `terminology`, `style-vocabulary`, `dashboard-types`, `player-stat-mapping`, `season-tables`, `fetch-all-rows`, `situational-analysis`, `kosarstat-clutch-parse`, `kosarstat-pbp-parse`, `postgame-report`, `player-analysis`, `player-postgame`, `pregame-scouting`, `team-analysis`, `player-movements`) → a mobilban `npm run sync:core` szükséges. A mérvadó lista a mobil `scripts/sync-core.ts` `MODULES` tömbje – ha eltér ettől, ezt a felsorolást kell hozzá igazítani
- **Funkcionális változás**: új feature/nézet, módosított üzleti logika, számítás, szűrés vagy megjelenítési szabály, amit a mobil fogyasztói nézeteinek is követnie kell
- **Auth / jogosultság / API változás**: szerepkör, RLS, `requireAdmin`/`requireAuth`, olyan API route, amit a mobil hív
- **Scraping / import változás**, ami új adatot, új mezőt vagy más adatformát eredményez

**Mikor NEM kell:** tisztán webes stílus/UI változás (Dark Command Center osztályok, layout), webes admin/import felület, amit a mobil nem használ, dokumentáció, belső refaktor viselkedésváltozás nélkül. Kétes esetben inkább készüljön jegyzet.

**Fájl:** `asestatmobile/docs/mobile-sync/YYYY-MM-DD-<rovid-slug>.md` (pl. `…/docs/mobile-sync/2026-10-12-standings-team-id.md`).

- **Nem töredezünk:** egy munkamenet / feladategység mobil teendői **egyetlen fájlba** kerülnek. Ha több művelet is érinti a mobilt, nem készül műveletenként külön fájl, hanem egy összesítő (`YYYY-MM-DD-mobil-teendok-osszesito.md`): elöl egy táblázat az érintett változásokról, utána a teendők végrehajtási sorrendben, a végén közös lezárás. Minta: `asestatmobile/docs/mobile-sync/2026-10-04-mobil-teendok-osszesito.md`.
- Ha aznapra már van `NYITOTT` fájl ugyanahhoz a munkához, azt bővítjük, nem nyitunk újat. `ÁTVEZETVE` állapotú fájlhoz nem nyúlunk.
- **Önállóan feldolgozható** legyen: lekérdezés-minták, mező- és táblanevek, ellenőrző számok a fájlban, hogy a mobil repóban a webes forrás megnyitása nélkül is végrehajtható legyen. Írás előtt érdemes a mobil kód mostani állapotával összevetni (mi van már meg, mi hiányzik).
- **Commit:** a jegyzet másik repóban él, ezért nem része a webes commitnak. A webes commit előtt készül el; a commit után a `Webes commit` sorba a tényleges hash kerül. A mobil repóban **nem commitolunk** – a fájl ott követetlen marad, a mobil átvezetés commitja viszi be. A webes `BACKLOG.md` bejegyzés hivatkozik a fájl nevére.
- Ha a mobil repó mappája nem érhető el, a jegyzet **nem** kerül vissza a webes `mobile-sync/` mappába – jelezni kell a felhasználónak.

**Kötelező tartalom:**
```markdown
# <Rövid cím>

- **Dátum:** YYYY-MM-DD
- **Webes commit:** <hash – a webes commit után kitöltve>
- **Típus:** adatbázis | adattartalom | @core | funkcionális | auth/API | scraping
- **Állapot a mobilban:** NYITOTT

## Mi változott
<tömören, fájl- / tábla- / oszlopnevekkel>

## Hatás a mobil appra
<mely mobil nézet, hook, típus, lekérdezés érintett; törhet-e a mostani mobil build>

## Teendő a mobil repóban
- [ ] <konkrét lépés, pl. `npm run sync:core`, típus frissítése, új lekérdezés>

## Kézi lépések
<SQL migráció futtatva-e már a Supabase SQL Editorban, újraimport stb.; ha nincs: „nincs”>
```

Összesítő fájlnál a fejléc (dátum, típus, állapot) egyszer szerepel a fájl elején, a változásonkénti „Mi változott / Hatás / Teendő” részek pedig szakaszonként; a webes commit hash-ek az érintett változások táblázatába kerülnek.

A mobil repóban való átvezetés után az `Állapot` → `ÁTVEZETVE (YYYY-MM-DD, mobil commit <hash>)` – ezt a mobil oldali feldolgozás írja át, a mobil repóban lévő fájlban. A jegyzetet nem töröljük – ez a web → mobil változásnapló. (A 2026-10-04 előtti, a webes `mobile-sync/` mappában maradt jegyzetek állapotát továbbra is ott kell átírni.)

---

## Kommunikáció

Tömören kommunikálok. Minden változás után jelzem:
- Mit módosítottam és melyik fájlban
- Ha szükséges SQL migráció, jelzem hogy kézzel kell futtatni
- Ha új package kellene, megkérdezem
- Ha új design tokent vagy animációt vezetnék be, megkérdezem
- Ha egy stílus-feladat funkcionális változtatást igényelne, jelzem és külön döntést kérek
- Ha `context/progress-tracker.md`-t frissítettem
- Ha a változás a mobil appot is érinti: a mobil repóban létrehozott / bővített `docs/mobile-sync/` jegyzet nevét
- A részműveletek és a műveletek végén a Backlog.md fájlt frissítsd, hogy mindig a legaktuálisabb legyen minden.

---

## Commit szabály

**Minden elvégzett művelet után git commit-ot kell készíteni.** Amikor egy jól körülhatárolt feladategység elkészült (kód, dokumentáció vagy config változás) és a Backlog.md / progress-tracker frissítve van, commitolni kell:
- Magyar, tömör commit üzenet, amely leírja mit és miért
- A commit üzenet záró sora: `Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>`
- Ha `master` branchen dolgozunk, közvetlenül oda commitolunk (a projekt eddigi gyakorlata szerint); push csak külön kérésre
- Több összefüggő fájlmódosítás egy commitba kerül, nem daraboljuk fölöslegesen

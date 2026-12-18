# Platform: architecture at concept level

This file covers the shape of the system, not an implementation. Its constraints come from the user's decisions: **static hosting only, no accounts, no backend, no money**, Champions M-series only, EN + ES and ready to grow.

## 1. Principles
1. **Static first.** All game logic runs in the browser. Hosting costs €0.
2. **Data as packs.** Each regulation is a versioned JSON pack. A new regulation means new data, not new code.
3. **Deterministic.** Every question comes from a seed, which makes dailies and challenge links possible without a server.
4. **One source of truth for the numbers**: the Showdown damage engine. The games never contain their own damage maths.
5. **Private by default.** No accounts, no cookies, no personal data. Progress lives on the device.
6. **Ready for more languages.** No hard-coded strings, and every game-data name comes from a locale pack.

## 2. Overview

```mermaid
flowchart LR
  subgraph Build["Build time (GitHub Actions, free)"]
    SD["Showdown data (pinned commit)"] --> P[Pipeline]
    SS["Smogon monthly usage stats"] --> P
    PA["PokeAPI CSV: localized names"] --> P
    OV["Manual overrides: names, sets, rules"] --> P
    P --> V{"Validation: legality, names, golden calcs"}
    V --> PK[("Regulation packs: core + M-A…M-D")]
    V --> LP[("Locale packs: en, es")]
    V --> DS[("Daily sets per regulation")]
  end
  subgraph Client["Browser: static SPA / PWA"]
    PK --> GE["Game engines: generators, evaluators, explainers"]
    DS --> GE
    DC["@smogon/calc"] --> GE
    LP --> UI["UI + i18n"]
    GE --> UI
    UI <--> ST[("On-device storage: progress, rematch queue, settings, my team")]
  end
```

## 3. Regulation packs
Two levels, so shared data isn't duplicated:

```jsonc
// core-champions.json: shared by every M-x pack
{
  "schema": 1,
  "game": "champions",
  "statSystem": "champions-sp",   // the legacy hook: a future "mainline-ev" (EV/IV/Tera)
  "level": 50,
  "species":  { "garchomp": { "types": ["Dragon","Ground"], "base": [108,130,95,80,85,102],
                              "abilities": ["Rough Skin","Sand Veil"], "megas": ["garchompmega"] } },
  "moves":    { "earthquake": { "type": "Ground", "bp": 100, "cat": "Physical",
                                "target": "allAdjacent", "priority": 0 } },
  "items": {}, "abilities": {}, "typeChart": {}
}

// reg-m-d.json: one per regulation
{
  "schema": 1, "id": "M-D", "version": "2026.12.2", "core": "core-champions@2026.12",
  "dates":  { "start": "2026-12-02", "end": "2027-03-03" },
  "rules":  { "battle": "doubles", "teamSize": 6, "bring": 4, "megaLimit": 1 },  // VERIFY (research V5)
  "legal":  { "species": ["garchomp", "heatran", "..."], "items": ["..."] },
  "addedIn": { "heatran": "M-D", "latiasmega": "M-D" },                          // powers "New Arrivals"
  "usage":  { "source": "smogon", "month": "2026-12", "cutoff": 1630,
              "species": { "incineroar": 0.41 } },
  "sets":   [ { "species": "garchomp", "weight": 0.32, "item": "…", "ability": "Rough Skin",
                "nature": "Jolly", "sp": { "hp": 2, "atk": 32, "spe": 32 }, "moves": ["earthquake","…"] } ],
  "teammates": { "incineroar": { "garchomp": 0.18 } },                           // Team Preview
  "daily": "daily-m-d.json"
}

// locales/es/names.json
{ "species": { "garchomp": "Garchomp" }, "moves": { "earthquake": "Terremoto" },
  "items": {}, "abilities": {}, "natures": {}, "types": {} }
```

- **Puzzle packs (v3, Win This Turn):** `puzzles/<reg>/<pack>.json` files (board state, solution, author, locale strings) contributed through PRs. CI checks each solution with the damage engine against every opponent option.
- **Versioning:** each pack has a version (`2026.12.2`). Old versions stay hosted (they're small), so old challenge links still replay exactly.
- **Lazy loading:** the app loads the core pack plus only the selected regulation's pack.
- **Usage at the start of a regulation:** there are no usage stats for the new regulation yet. The pack uses the previous regulation's usage for returning Pokémon and a flat weight for new arrivals, and switches to Smogon data when the first month is published.

## 4. Data pipeline (build time)
1. **Showdown** at a pinned commit: species, moves, items, abilities, type chart, the Champions mod overrides, and **legality** from the `gen9championsvgc2026regm*` format rules.
2. **Smogon stats** for that regulation's format, latest month, cutoff 1630 (or 1500 if data is thin): usage %, items, abilities, moves, spreads, teammates.
3. **Build sets:** the top spreads, items and moves per species become weighted sets. Convert EV spreads to SP if Smogon publishes EVs (research V8). The mapping is SP *n* = 8n − 4 EVs.
4. **Localized names:** join the PokeAPI CSV dump (`pokemon_species_names`, `move_names`, `item_names`, `ability_names`, `nature_names`, `type_names`) on Showdown IDs. Champions-only content goes in `overrides/<locale>.json`.
5. **Validate (the build fails on any error):**
   - The legal count matches the official list.
   - Every legal entity has a name in every locale.
   - **Golden calcs**: about 50 reference damage results checked against the Showdown Champions calc.
   - Stat-formula samples match.
6. **Generate the daily sets** for the whole regulation (about 90 days × 5 questions).
7. **Publish** the versioned JSON with the site.

**When it runs:** a GitHub Actions workflow, free for public repositories. It runs monthly after Smogon publishes, and by hand at a regulation change.

## 5. Game engine (concept)
Each game is three pure functions, so it can be tested without a UI:
- **Generator** `(pack, settings, seed) → question`: applies usage weighting (∝ usage^0.5 with a floor), the closeness band per difficulty, the variety rules, answer balance, and the New Arrivals / My Team filters.
- **Evaluator** `(question, answer) → result`: correct or partial, points, and whether it goes into the Rematch queue.
- **Explainer** `(question) → explanation`: the number, the gap, the formula line, the calc string, and the modifier chain.

**Stats:** HP = Base + 75 + SP. Other stats = ⌊(Base + 20 + SP) × nature⌋, with in-battle modifiers applied afterwards (verify the order: research V2).
**Damage:** `@smogon/calc` in Champions mode if it is supported natively (research V1). Otherwise, the fallback is to feed the standard Lv 50 calculator SP→EV-mapped spreads with 31 IVs, together with the Champions move, ability and item data from Showdown.
**Bundle size:** the calc library ships data for every generation. Keep only gen-9 or Champions data out of the initial bundle (initial budget under about 300 KB gzipped, packs loaded lazily).

## 6. Dailies and challenge links, with no backend
- **Daily Calc:** sets are generated at build time per regulation (step 6), so every player gets identical questions even if the engine changes mid-season. Day number = days since the regulation started (UTC).
- **Challenge link:** the URL carries everything needed to replay the run exactly, e.g.
  `/es/c/stat-duel?r=M-D&p=2026.12.2&l=L2&d=hard&m=classic&s=9f3a1c`
  (regulation, pack version, layer, difficulty, mode, seed). The friend's score stays on the friend's device. Comparing scores happens in chat, Wordle-style.
- **Seeded random number generator** (e.g., mulberry32 or xoshiro). The seed is a hash of the parameters plus a random nonce.

## 7. Storage and privacy
| Data | Where | Notes |
|---|---|---|
| Settings (language, regulation, theme, term display) | localStorage | Small and synchronous |
| History, Rematch queue, mastery, bests, achievements | IndexedDB | **Namespaced by regulation** |
| My Team (Showdown paste) | IndexedDB | Never leaves the device |
| Export / import | JSON file download and upload | With a schema version for migrations |

- **No cookies and no personal data.** Optional aggregate analytics without cookies (GoatCounter is free for non-commercial use, and Cloudflare Web Analytics is free) record events such as game_start, daily_complete and share_click. Cookieless, aggregate analytics usually needs no consent banner, but confirm this for the EU before launch. A short privacy note sits in About.

## 8. Internationalization
| Layer | Approach |
|---|---|
| UI strings | ICU MessageFormat JSON per locale (`locales/en/ui.json`, `locales/es/ui.json`), keys by feature (`statDuel.prompt.higher`), handling plurals and select. Library options: i18next + ICU, or FormatJS |
| Game-data names | Locale name packs (§3), built from PokeAPI plus overrides |
| Jargon | `locales/<l>/glossary.json` with `{ official, community, en }` per term. The **Term display** setting renders *Official* / *Official (EN)* / *EN jargon*. Example: "Viento Afín" / "Viento Afín (Tailwind)" / "Tailwind" |
| Numbers and dates | `Intl.NumberFormat` and `Intl.DateTimeFormat` ("45,3 %" in es, "45.3%" in en) |
| Routing | Language prefix paths `/en/…`, `/es/…`. Share links keep the sender's language, and the switcher is always visible |
| Layout | Allow about 30% longer text. CSS logical properties (ready for right-to-left even though none is planned). **No text baked into images**: share cards are rendered from localized templates |
| Fonts | Latin subsets now. CJK (Noto) loaded lazily when those locales arrive |
| Translation workflow | JSON in the repo, contributions through PRs. Optionally a free open-source plan on a translation platform (Weblate offers free hosting to libre projects) |

**Checklist for adding a language:** (1) UI strings; (2) PokeAPI name coverage; (3) overrides for Champions-only names; (4) glossary and jargon policy, agreed with native-speaking VGC players; (5) font coverage; (6) number and date format checks; (7) share-text template; (8) an overflow screenshot pass over every screen.

## 9. Regulation update routine
Roughly every 3 months (M-E is likely around March 2027):
1. **Announcement:** add the regulation metadata (id, dates, rules) to the registry.
2. **Showdown adds the format:** move the pinned commit forward and run the pipeline, which produces the new legal list, species, Megas and items.
3. **Check:** legal list against the official *Eligible Pokémon* page. New Megas, abilities and items in the damage engine. Add golden calcs for the new arrivals.
4. **Names:** fill the locale overrides for new entities.
5. **Usage:** start from the previous regulation plus flat weights for new arrivals, then switch to Smogon when the first month is published.
6. **Daily sets** for the new regulation. Make it the default ("Current") and archive the previous one.
7. **Release** with the **New Arrivals** banner and post in VGC communities.

Target: live **within 48 hours** of Showdown supporting the format.

## 10. Hosting
| Option | Cost | For | Against |
|---|---|---|---|
| **GitHub Pages** ⭐ | €0 | Same place as the repo and the Actions, zero setup, URL `<user>.github.io/calcademy` | No custom headers. Single-page-app routing needs the 404.html fallback trick |
| Cloudflare Pages | €0 | Proper SPA routing, a preview deployment per PR, free cookieless analytics | A second service to manage |
| Free-tier server (VM or serverless) | €0 with limits | n/a | **Not needed.** No accounts or leaderboards, so nothing to serve. It would only matter if global leaderboards were ever wanted, which is a non-goal |

**PWA:** a service worker caches the app shell plus the selected regulation's pack, so the app works offline and can be installed to the home screen.

## 11. Suggested stack (not binding; for whenever the build starts)
TypeScript · Vite · Svelte or React (whichever you know better) · `@smogon/calc` · an i18n library (i18next or FormatJS) · `idb` for IndexedDB · Vitest for generators and golden calcs · Playwright for EN/ES overflow screenshots · Node/TypeScript scripts for the pipeline.

## 12. Hook for legacy formats (out of scope)
The pack field `statSystem` selects the stat strategy. `"mainline-ev"` would add EV, IV and Tera fields and Scarlet/Violet packs (Reg F–I) without touching the game code. It is documented here so nothing has to be redesigned, but it is **not on the roadmap**.

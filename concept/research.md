# Research: the key information behind the concept

Research done on 16 Dec 2026. Each fact carries a confidence level. Anything marked **VERIFY** must be checked before it is built.

---

## 1. Research strategy: what we needed to know, and why

| # | Key question | Why it matters | Status |
|---|---|---|---|
| Q1 | Which game and regulations define VGC today, and how do they change? | The regulation switcher is a core feature | **Answered**: §2 |
| Q2 | Which mechanics produce the numbers (stats, damage, speed)? | Every game has to be numerically right | **Mostly answered**: §3, open items in §8 |
| Q3 | Where does machine-readable data come from (species, legality, usage, sets, localized names)? | Without a data pipeline there is no product | **Answered**, but the damage engine's coverage needs a check: §4 |
| Q4 | What exists already, and where is the gap? | Positioning, and not rebuilding what exists | **Answered**: §5 |
| Q5 | What are the legal and IP limits for a fan project? | Survival of the project | **Answered** (as a stance): §6 |
| Q6 | Which terms do EN and ES players actually use? | i18n quality: wrong jargon kills credibility | **Partly answered**: §7 |
| Q7 | Is the name free? | Brand | **Partly answered**: no collisions in the Pokémon space; domain and trademark check still open |
| Q8 | What do ladder players actually get wrong? | Ranking the games by real value | **Open**: assumed from community knowledge; validate (§8) |

---

## 2. Platform and regulations

**VGC moved from Scarlet/Violet to *Pokémon Champions* in 2026.** Official VGC is **doubles at Level 50**. Champions also has a singles ranked queue, but tournaments are doubles, so the suite is **doubles-only**.

| Reg | Dates | What changed | Notes |
|---|---|---|---|
| **M-A** | 8 Apr – 17 Jun 2026 | First Champions ruleset. No Legendary, Restricted or Mythical Pokémon. A limited set of Megas | First event: Indianapolis Regional, 29–31 May 2026 |
| **M-B** | 17 Jun – 2 Sep 2026 (some sources say 9 Sep) | Same restrictions as M-A. Champions 1.1.0 added 22 Pokémon (incl. **Gholdengo, Grimmsnarl, Annihilape, Metagross**) and 16 Megas (incl. **Staraptor, Raichu X/Y, Swampert, Metagross**), plus items such as **Life Orb** | Format of the **2026 World Championships** |
| **M-C** | 9 Sep – 2 Dec 2026 | About 23 new Pokémon (sources say 23–26), **6 new Megas, 12 new held items** | Las Vegas Regional (5–6 Dec 2026) was played in M-C as an exception |
| **M-D** | **2 Dec 2026 – 3 Mar 2027 (current)** | About 24 new Pokémon, incl. **Heatran, Dondozo, Tatsugiri**. New Megas: **Latias, Latios, Heatran, Tatsugiri** | Ranked Season M-9. Santiago Regional, 27–28 Feb 2027 |

Roster per regulation verified in Dec 2026 against Pokémon Showdown's Champions legality data at a commit inside each regulation. The app's data is built from it by `scripts/build-champions-data.mjs` (M-A 272, M-B 310, M-C 341, M-D 368 distinct Pokémon, Megas included). Not in Champions at all, so never in any pool: Ursaluna (both forms), Amoonguss, Porygon2. The Regis arrive in M-D.

**What this means for the product**
- **Each pool contains the previous one** (each regulation adds to the last). A regulation is therefore a *filter over a growing pool*, plus that regulation's own usage data and item list. It is a data pack, not code.
- **Rulesets turn over about every 3 months.** M-E is likely around March 2027. Each change is a *relearning moment* for every player, and the best moment to launch or promote (see "New Arrivals" in [games.md](games.md)).
- Older regulations stay useful to practise. Events sometimes use the previous ruleset, as Las Vegas did with M-C.
- M-D seems to be the first ruleset with (non-restricted) Legendaries (Heatran, Latias, Latios). This is inferred from its additions. **VERIFY** whether Restricted Pokémon are still banned.

## 3. Champions mechanics that drive the games

| Topic | In Champions | Impact on the games | Confidence |
|---|---|---|---|
| Level | Every Pokémon is treated as Lv 50 | Stat formulas are fixed at Lv 50 | High |
| IVs | Removed (every stat effectively 31) | One less variable | High |
| EVs → **Stat Points (SP)** | **66 SP per Pokémon, at most 32 in one stat, each SP = +1 to the final stat** | The "Built" layer (L2) uses SP, never EVs. A common spread is 32/32/2 | High (several EN and ES sources agree) |
| Natures | ±10% to two stats. HP is never affected. Serious (Seria) is neutral. Nature names survive. Can be changed in-game | Same maths as mainline natures. The UI shows ↑/↓ arrows first and the nature name second | High for the maths. **VERIFY** the official menu term: EN sources say "Stat Alignment", ES guides still say "naturaleza" |
| Lv 50 stat formula | HP = Base + 75 + SP · Other = ⌊(Base + 20 + SP) × Nature⌋ | Lets L2 questions explain themselves: "(102 + 20 + 32) × 1.1 = 169" | Medium: derived from the mainline formula and matches known values (max Speed for base 102 = 169). **VERIFY** that the nature applies after SP |
| SP ↔ EV equivalence | SP *n* (n ≥ 1) = 8n − 4 EVs at Lv 50 with 31 IVs (1 SP = 4 EVs, 32 SP = 252 EVs) | Lets a standard Lv 50 damage calculator run Champions spreads exactly, as a fallback | High (exact maths) |
| Battle gimmick | **Mega Evolution** only. No Tera, Dynamax or Z-Moves at launch | Mega forms are in the pool, and a "Mega Shift" stat option is possible | High. **VERIFY** the one-Mega-per-battle limit |
| PP | Fixed values: 8 / 12 / 16 / 20 | Not used by any game | High |
| Status | Reported: full paralysis 1/8 (was 1/4), freeze thaw 25% (was 20%) | Only paralysis *speed* matters for Turn Order. **VERIFY** it is still ×0.5 | Low (second-hand source) |
| Moves, abilities, learnsets | May differ from SV | Use Champions data (the Showdown Champions formats), never SV data | Medium |
| Team structure | Team of 6, choose 4 at Team Preview (standard VGC) | Team Preview game | **VERIFY** the Champions preview timer and bring count |

## 4. Data sources

| Source | What we take | Licence and terms | Notes |
|---|---|---|---|
| **Pokémon Showdown** (`smogon/pokemon-showdown`) | Species, base stats, types, abilities, moves, items, type chart, learnsets, **format legality** (`gen9championsvgc2026regm{a,b,c,d}`) | MIT | Champions formats already exist on Showdown. Confirm where the Champions mod data lives |
| **`@smogon/calc`** (`smogon/damage-calc`) | Damage engine | MIT | **VERIFY native Champions support.** Pikalytics and ChampDex run Champions forks. Fallback: the SP→EV mapping (§3) plus Champions move and ability data |
| **Smogon monthly stats** (`smogon.com/stats/YYYY-MM/`) | Usage %, items, abilities, moves, spreads and teammates **per regulation** (`chaos/` JSON, moveset text). Rating cutoffs 0/1500/1630/1760 | Public static files. Credit Smogon. Fetch once a month, at build time | Showdown ladder data, not in-game data. **VERIFY** whether Champions spreads appear as SP or EVs |
| **PokeAPI** (and the CSV dump in its GitHub repo) | **Localized names** of species, moves, items, abilities, natures and types: es, fr, de, it, ja, ko, zh | Code is BSD-3. The names themselves come from the games | New Champions content (for example Mega Heatran) may be missing, so each locale needs an *overrides* file |
| `otterlyclueless/pokemon-champions-data` (community) | Cross-check of Champions-specific differences | Check the licence | Accuracy unverified |
| Bulbapedia, Serebii, Victory Road, WikiDex, Pikalytics | Checking by hand, regulation announcements | Reference only; do not scrape | WikiDex is the source for Spanish terms |
| **Sprites** (Showdown, PokeAPI) | *Optional* visuals | **The art belongs to The Pokémon Company and is not licensed to us** | The design must look complete **without** sprites (see [design-prompts.md](design-prompts.md)) |

## 5. Competitive landscape

| Product | What it is | Overlap | What we do that it doesn't |
|---|---|---|---|
| **Pikalytics Calc Quiz** | Damage quiz in broad brackets (0, <25, 25–50, 50–75, 75–100, OHKO). Champions sample sets, about 268 entries, varying weather | KO or Not, Roll Range | One game, fixed pool, broad brackets, no progression or spaced repetition, no regulation-wide suite |
| Speed-tier pages (Pikalytics, pokemon-zone, poketools, op.gg) | Reference tables per regulation | Stat Duel, Turn Order | They are for looking things up; we are for practising them |
| Damage calculators (Showdown, Pikalytics, ChampDex, VGC Builder) | Tools | Shared engine | Tools, not training |
| Squirdle, Pokédle | Daily Pokémon guessing games in the Wordle style | Daily format, share mechanics | Casual. No competitive data, no regulations |
| Sporcle Pokémon quizzes | Static trivia | none | Not regulation-aware, no real numbers |

**Gap:** no product combines *many short games*, *the selected regulation's real legal pool and usage*, *an explanation behind every answer*, *progression with spaced repetition*, and *more than one language*.

## 6. IP and legal stance

- Pokémon fan projects run on tolerance. Takedowns such as **Relic Castle (2024)** and Pokémon Prism mostly hit **monetized or very visible projects**. A former TPC legal chief has said the company watches projects and acts mainly when they try to make money.
- **Rules for this project:**
  1. **Non-commercial, permanently:** no ads, donations, premium tier or merch. This is the user's decision and the strongest protection.
  2. **No "Pokémon" or "Poké"** in the brand, domain or logo.
  3. **No official logos, fonts (Pokémon Solid, Pokémon GB) or Poké Ball shapes.** Draw our own type chips in the app.
  4. **Character art, revised 16 Dec 2026 (user decision):** the user chose a Pokémon-native look, with sprites as the main visual and a **Rotom Dex** theme (design-prompts.md §0). This raises the exposure a little. Mitigations: sprites from open sets with credit, and a setting to turn them off; Rotom drawn in-house from simple shapes (never ripped models or traced art) as one swappable component; Rotom kept out of the logo and app icon; the brand name stays free of TPC marks.
  5. A **fan disclaimer** in the footer and the About page (text in [brand.md](brand.md)).
  6. Credit Smogon and Showdown, and follow their licences (MIT).
  7. Do not scrape commercial sites. Use only open data.

## 7. Localization facts

- Spanish has **one official localization** (Spain), also played in Latin America. Use **neutral Spanish with "tú"** for UI copy.
- Spanish VGC players **mix official Spanish names and English jargon**: "speed tie", "OHKO", "Trick Room", "Fake Out", "roll". Hence the **"Term display"** setting: *Official* / *Official + English* / *English jargon*.
- Spanish number format: decimal comma, and a space before the % sign ("45,3 %", "38,1–45,2 %").
- Spanish text runs about 20–30% longer than English, so layouts must allow for it.
- Gendered nouns: choose **gender-neutral rank titles** in Spanish (Aprendiz, Analista, Estratega…). The same rule will apply to FR, IT and DE.

**Starter glossary (ES official names from the Spanish games. Confirm the SP and nature terms in Champions' own text):**

| EN | ES official | ES community usage |
|---|---|---|
| Regulation | Reglamento (WikiDex: "Reglamento M-D") | "reg", "reglamento" |
| Stat Points (SP) | Puntos de estadística (guides) **VERIFY** | "SP", "puntos" |
| Nature | Naturaleza | naturaleza |
| HP / Atk / Def / SpA / SpD / Spe | PS / Ataque / Defensa / At. Esp. / Def. Esp. / Velocidad | "speed", "vel" |
| Tailwind | Viento Afín | "Tailwind" |
| Trick Room | Espacio Raro | "Trick Room", "TR" |
| Intimidate | Intimidación | "Intimidate" |
| Fake Out | Sorpresa | "Fake Out" |
| Protect | Protección | "Protect" |
| Helping Hand | Refuerzo | "Helping Hand" |
| Icy Wind | Viento Hielo | "Icy Wind" |
| Choice Scarf / Assault Vest / Life Orb / Sitrus Berry | Pañuelo Elección / Chaleco Asalto / Vidasfera / Baya Zidra | "Scarf", "AV", "Life Orb" |
| Speed tie | — | "speed tie", "empate de velocidad" |
| Damage roll | — | "roll", "tirada" |
| Spread move | — | "spread", "movimiento de área" |

## 8. Check before building

| # | Item | How to check |
|---|---|---|
| V1 | Native Champions support in `@smogon/calc`: items, abilities, move changes | Read the repo's data and gens folders, and compare 20 reference calcs with the Showdown Champions calc |
| V2 | The Lv 50 formula order (nature applied after Base + 20 + SP) | Compare 10 stat values with the in-game display or Showdown's teambuilder |
| V3 | Official EN and ES names for Stat Points and the nature menu | Champions text dumps, Serebii/WikiDex, or a screenshot from a Spanish copy of the game |
| V4 | Paralysis speed modifier and other status changes | Showdown Champions mod source |
| V5 | One Mega per battle, Team Preview timer, bring 4 of 6 | Official VGC handbook or rules PDF |
| V6 | Exact legal lists and item lists per regulation | Official "Eligible Pokémon" pages, compared with Showdown format legality |
| V7 | Restricted and Legendary rules in M-D | Official M-D rules |
| V8 | Whether Smogon Champions stats give spreads in SP or EVs | Download one `chaos` JSON and inspect it |
| V9 | Showdown ladder usage compared with the official in-game ranking | Spot-check the top 20 against the in-game ranking |
| V10 | Name availability: domain, GitHub organisation, social handles, EUIPO/USPTO search | Manual check |
| V11 | **Player validation:** what do ladder climbers misjudge most (speed, KOs, types, meta)? | 3-question poll in r/VGC and two Spanish-speaking VGC Discord servers, plus 5 short interviews |

---

## Sources
- Bulbapedia, [Regulation Set M-D](https://bulbapedia.bulbagarden.net/wiki/Regulation_Set_M-D) · [Regulation Sets in Pokémon Champions](https://bulbapedia.bulbagarden.net/wiki/Regulation_Sets_in_Pok%C3%A9mon_Champions) · [M-C](https://bulbapedia.bulbagarden.net/wiki/Regulation_Set_M-C) · [M-B](https://bulbapedia.bulbagarden.net/wiki/Regulation_Set_M-B) · [M-A](https://bulbapedia.bulbagarden.net/wiki/Regulation_Set_M-A)
- [Victory Road: Champions regulations](https://victoryroad.pro/champions-regulations/) · [WikiDex: Reglamento M-D](https://www.wikidex.net/wiki/Reglamento_M-D) · [Serebii: Regulation M-C](https://serebii.net/pokemonchampions/rankedbattle/regulationm-c.shtml)
- Bulbagarden: [M-C details](https://www.bulbagarden.net/threads/pokemon-champions-regulation-set-m-c-details-23-new-pokemon-6-mega-evolutions-and-12-held-items.311506/) · [M-D arrival (Toy People)](https://www.toy-people.com/en/?p=117030)
- Stat Points: [Vandal (EN)](https://vandal.elespanol.com/en/pokemon-champions/pokemon-champions-how-to-train-pokemon-and-change-their-stats.html) · [Vandal (ES)](https://vandal.elespanol.com/guias/guia-pokemon-champions-trucos-consejos-y-secretos/entrenar-y-mejorar-pokemon) · [ChampDex: stat points](https://champdex.com/guides/stat-points) · [Playnews (ES): naturaleza](https://www.playnews.gg/es/guias/guia-pokemon-champions-como-cambiar-la-naturaleza-de-un-pokemon) · [BlueStacks (ES)](https://www.bluestacks.com/es/blog/game-guides/pokemon-champions/pkcs-starter-guide-es.html)
- Format and mechanics: [ChampDex: format rules](https://champdex.com/guides/format-rules) · [Bulbapedia: Pokémon Champions](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Champions_Junior) · [Comicbook: battle gimmicks](https://comicbook.com/gaming/feature/pokemon-battle-gimmicks-in-pokemon-champions-explained)
- Data: [smogon/damage-calc](https://www.github.com/smogon/damage-calc) · [Smogon stats example (Champions M-B)](https://www.smogon.com/stats/2026-06/gen9championsvgc2026regmbbo3-1760.txt) · [pokemon-champions-data](https://github.com/otterlyclueless/pokemon-champions-data)
- Competitors: [Pikalytics Calc Quiz](https://pikalytics.com/calc-quiz) · [Pikalytics speed tiers](https://www.pikalytics.com/ai/speed-tiers) · [Squirdle (GamesRadar)](https://www.gamesradar.com/theres-a-pokemon-themed-wordle-called-drumroll-squirdle)
- IP: [Relic Castle takedown (Nintendo Life)](https://www.nintendolife.com/news/2024/03/pokemon-fan-game-site-relic-castle-shut-down-following-dmca-takedown-notice) · [Nintendo and fan games (Wikipedia)](https://en.wikipedia.org/wiki/Nintendo_and_fan_games)

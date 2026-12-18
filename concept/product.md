# Product concept

## 1. Vision
**Calcademy turns the numbers that decide VGC games into short arcade drills, built from the regulation you actually play.**

One-liner: *A free daily training app for Pokémon VGC players: speed tiers, damage calcs, type matchups and the meta, practised as games and explained with real numbers. English and Spanish.*

## 2. The problem
- VGC is decided by **numbers players need to know instantly**: who outspeeds whom under Tailwind, whether a spread move KOs through Intimidate, which item a common threat carries. There are roughly 200+ legal Pokémon in M-D, each with sets, Megas and items.
- Today players **look these numbers up** in damage calculators and speed-tier tables. Those are reference tools: they answer a question but don't build memory.
- **The knowledge goes stale every ~3 months.** Each new regulation (M-A → M-B → M-C → M-D → …) adds Pokémon, Megas and items, and changes the meta.
- **Champions changed the stat system** (Stat Points instead of EVs/IVs). Even returning players have to relearn their benchmarks.
- What exists: one damage quiz in broad brackets (Pikalytics Calc Quiz), plus casual Pokémon trivia with no competitive angle. Details in [research.md](research.md#5-competitive-landscape).

## 3. Who it's for

### Primary: the ladder climber
> *Plays Champions ranked doubles several times a week, sits mid-ladder, and knows types and the common Pokémon. Loses games to misjudged speed ("I thought I outsped it") and to bad KO reads ("it was supposed to survive"). Has 5 minutes between matches or on the bus. Watches VGC streams and copies sample teams without fully understanding the spreads.*

- **Jobs to be done:** "Help me *know*, not guess, who moves first." "Help me feel what a hit does without opening a calc." "Get me up to speed on the new Pokémon when the regulation changes."
- **Default settings for this player:** Standard tier (L2 Built), usage-weighted pools, short numeric explanations.

### Secondary
| Persona | Situation | What the product gives them |
|---|---|---|
| **The newcomer** | Arrived in VGC with Champions from casual play. Jargon is a barrier | Easy tier (L1), term tooltips, Type Blitz and Stat Duel to build basics |
| **The grinder** | Prepares for regionals such as Santiago (Feb 2027) and wants precision | Hard tier (L3), Roll Range, Benchmark, Team Preview, Win This Turn |
| **The Spanish-speaking player** (all levels) | Most VGC resources are English-only | Full ES interface, official Spanish names, a choice of how much English jargon to show |

## 4. Product principles
1. **Right numbers, always.** One damage engine (the Showdown calc, MIT) is the single source of truth. A wrong number destroys trust.
2. **Regulation-aware by default.** Every question comes from the selected regulation's legal pool and usage. *Train on what you'll face.*
3. **Every answer teaches.** The number, the gap, the reason: one line, with detail on demand.
4. **Short sessions.** One round takes 60–120 seconds and works one-handed on a phone.
5. **Multilingual from the start.** No hard-coded strings. Game data comes in localized packs, and the jargon policy is set per locale.
6. **Free, private, offline-capable.** No accounts, no tracking of individuals, no ads. Progress stays on the device.

## 5. Positioning

> **For VGC players who want to stop guessing at speed and damage, Calcademy is a free daily training suite that turns the current regulation's real data into short games. Unlike damage calculators and speed-tier tables, which you consult, Calcademy makes you remember.**

| | Calculators / tier tables | Pikalytics Calc Quiz | Pokémon trivia (Squirdle etc.) | **Calcademy** |
|---|---|---|---|---|
| Builds memory | ✗ | Partly | ✗ | **✓** |
| Regulation-aware pool and usage | ✓ (reference only) | Partly | ✗ | **✓** |
| Speed and turn-order practice | ✗ | ✗ | ✗ | **✓** |
| Explanation with every answer | n/a | Partly | ✗ | **✓** |
| Progression and spaced repetition | ✗ | ✗ | Streaks only | **✓** |
| Spanish | Varies | ? | Varies | **✓** |

## 6. Core concept

### 6.1 Knowledge Layers (L1 Base → L2 Built → L3 In-Battle)
The user's three Higher/Lower modes, extended to every game. Full table in [games.md](games.md#11-knowledge-layers).

### 6.2 The regulation is the season
- A **Regulation switcher** sits in the header: M-D (current) is the default, and M-C, M-B and M-A are available.
- Progress, personal bests and mastery are **kept per regulation**. When M-E arrives, M-D is archived and stays playable.
- A **New Arrivals** filter at each regulation change drills only what was added.

### 6.3 Core loop
```
Open the app → Daily Calc (about 2 min) → "One more": a 90-second Classic round in a game
     ↑                                       ↓
Come back tomorrow ← Rematch queue grows ← Explanations after each answer
                         ↓
               Mastery rings rise per skill → rank up → share card
```

### 6.4 Gamification (all on the device)
| System | Purpose | Detail |
|---|---|---|
| XP and ranks | Long-term progress | Apprentice → Student → Analyst → Strategist → Specialist → Calc Legend (gender-neutral in ES) |
| Streaks | Daily habit | Days with a Daily Calc, plus best answer streak per game |
| **Mastery rings** | Shows where you're weak | Speed · Damage · Types · Meta · Building |
| **Rematch queue** | Learning that sticks | Spaced repetition of missed items (after 1/3/7 sessions) |
| Achievements | Variety | "Sniper" (perfect Roll Range), "Clockwork" (10 perfect Turn Orders), "New Kid" (all New Arrivals seen) |
| Personal bests | Self-competition | Per game, per mode, per regulation |
| Share cards and challenge links | Social, without a server | Emoji text, image card, and a seed link so a friend plays the same run |

**Deliberately left out:** loot boxes, energy or limited lives that stop you playing, pushy notifications. Nothing that looks like gambling or a dark pattern.

## 7. Accessibility
- Type is never shown by **colour alone**: every type chip also has a 3-letter label and a glyph.
- WCAG AA contrast in both themes, readable at a 200% text zoom.
- Every timer can be turned off. Reduced motion is respected.
- Full keyboard play on desktop (1/2 for left/right, T for tie, arrow keys for sorting).

## 8. Measuring success (privacy first, no accounts)
Individual retention (D1/D7) **can't be measured without tracking people, and the product doesn't track people.** Instead:

| Signal | How it's measured | Rough goal for the first season |
|---|---|---|
| Learning effect | On the device: accuracy on Rematch items before and after (shown to the player) | +20 points after 3 sessions |
| Daily habit | Cookieless aggregate analytics (GoatCounter or Cloudflare Web Analytics): Daily Calc completions per day | Rising week over week |
| Word of mouth | Opens of challenge links and daily share links (aggregate) | Share rate ≥ 10% of daily completions |
| Community | GitHub stars, feedback issues, puzzle-pack PRs, mentions in VGC Discords | First outside contributor in v3 |

## 9. Roadmap

| Phase | Timing (suggested) | Scope |
|---|---|---|
| **0: Concept and design** | Now → Jan 2027 | Choose the name. Design system and key screens via the design AI ([design-prompts.md](design-prompts.md)). **Verification spike** (research V1–V8) |
| **1: MVP** | Target **3 Mar 2027 (start of M-E)** | Data pipeline plus M-A…M-D packs (and M-E if it's announced in time). Stat Duel, KO or Not, Turn Order, Type Blitz, Daily Calc. EN + ES. Local progress, share text, challenge links. Fan disclaimer |
| **2: Depth** | Through M-E (spring 2027) | Roll Range, Number Sense, Team Preview, Meta Duel, What's It Carrying?, Legal Check. L3 layer, Bring Your Team, New Arrivals, achievements, offline PWA, export/import of progress |
| **3: Mastery** | Summer 2027 → | Benchmark, KO Race, Multiplier, Win This Turn (community puzzle packs), a third language |
| **Ongoing** | Every regulation change (~3 months) | The update routine in [platform.md](platform.md#9-regulation-update-routine). New Arrivals event |

**Launch timing:** release the MVP **at a regulation change**. Every player has to relearn at that point, and New Arrivals gives an obvious reason to try the app.

## 10. Risks and mitigations
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| IP takedown | Low (non-commercial) | High | No money ever, no TPC marks in the brand, Rotom drawn in-house as a swappable skin, sprites credited and switchable, disclaimer, quick compliance if contacted |
| Wrong numbers (Champions mechanics) | Medium | High | One engine, golden-calc tests against the Showdown Champions calc, a "Report a wrong answer" link on every explanation |
| Data drift at each regulation change | High (certain) | Medium | Automated pipeline, legality counts checked against official lists, the update routine |
| Calc library without Champions support | Medium | High | SP→EV mapping fallback plus Champions data from Showdown, or a Champions fork (research V1) |
| Bad Spanish jargon | Medium | Medium | Glossary, Term display setting, review by Spanish-speaking VGC players |
| Burnout of a solo hobby maintainer | Medium | High | Small MVP, automated data, community content (puzzle packs, translations) through PRs |

## 11. Non-goals
Team builder, full battle simulator, accounts, global leaderboards, a backend, any money, singles format (could be a later toggle), legacy Scarlet/Violet regulations (the architecture leaves a hook: see [platform.md](platform.md)).

# Game catalog

Fifteen games: the user's three plus twelve new ones, all built on one shared framework. The Pokémon and numbers in the examples are **illustrative**. In the product, legality, sets and results come from the regulation pack and the damage engine.

---

## Part 1: Shared framework

### 1.1 Knowledge Layers
The user's three modes for Higher/Lower (base, effective, in-game) become one system used by **every** game.

| Layer | Name (EN / ES) | What's in play | Example question |
|---|---|---|---|
| **L1** | Base / Base | Base stats, types | "Higher base Speed: Garchomp or Latias?" |
| **L2** | Built / Preparado | L1 + **Stat Points (0–32, 66 total)**, nature (↑/↓), item, ability, taken from real usage sets | "32 SP +Spe Garchomp or 32 SP neutral Latias?" |
| **L3** | In-Battle / En Combate | L2 + stat stages (±1…±6), Tailwind, Trick Room, weather, terrain, screens, paralysis, Intimidate, Helping Hand, spread reduction, priority | "Under Tailwind on Latias's side, who moves first?" |

### 1.2 Difficulty tiers (for ladder climbers)
| Tier | Default layer | How close the answers are | Timer | Help |
|---|---|---|---|---|
| Easy (newcomers) | L1 | Wide gaps | None | Tooltips on terms, longer explanations |
| **Standard (default)** | **L2** | Medium gaps | Optional | Short numeric explanation |
| Hard (grinders) | L3 | Tight gaps, exact ties, rolls | On | Numbers only |

### 1.3 Play modes (available in every game)
| Mode | Rule | Purpose |
|---|---|---|
| **Classic** | 10 questions | The default session (about 90 seconds) |
| **Streak** | Play until the first miss | Personal best per regulation |
| **Blitz** | As many as you can in 60 seconds | Speed of recall |
| **Daily** | Fixed set, one attempt, same for everyone | The daily habit plus sharing |
| **Challenge link** | Any mode, with a seed in the URL | Play exactly the same run as a friend. No server needed |

### 1.4 How questions are generated (what makes a question good)
Each game has a **generator**: a pure function of `(regulation pack, layer, difficulty, filters, seed)` that returns a question. Every generator follows the same rules:
- **Relevance, weighted by usage.** A Pokémon's chance of appearing ∝ usage^0.5, with a floor, so meta threats come up often and niche picks still appear. A **Uniform** toggle turns the weighting off.
- **Closeness band.** The difficulty sets how close the right and wrong answers are. This is what makes a question hard, more than obscurity.
- **Variety.** No Pokémon is repeated within a session, and a pair is not repeated within 50 questions.
- **Answer balance.** KO / Survives / Roll answers are spread evenly, so guessing doesn't pay.
- **Filters.** **New Arrivals** (only what this regulation added) and **Bring Your Team** (your Pokémon as one side).

### 1.5 Feedback (the learning core)
Every answer shows **the number, the gap, and the reason**, in one line, with a "Why?" drawer for detail.
- L1/L2 stats: `Garchomp: (102 + 20 + 32) × 1.1 = 169`
- Damage: calc string plus the chain of modifiers (STAB ×1.5, spread ×0.75, Intimidate ×2/3, …) plus an HP bar with the range drawn on it
- One tap adds the question to the **Rematch queue** (wrong answers are added automatically)

### 1.6 Scoring, progression and mastery
- **Points:** 100 per correct answer × a streak multiplier (rising to ×2.0). Blitz adds a time bonus. Games with partial answers score a proportion (see each game).
- **XP and ranks:** points become XP, which leads to rank titles (see [brand.md](brand.md)).
- **Mastery by skill**: each game feeds one or more skills.

| Skill | Fed by |
|---|---|
| **Speed** | Stat Duel (Spe), Turn Order, Number Sense, Team Preview |
| **Damage** | KO or Not, Roll Range, KO Race, Multiplier |
| **Types** | Type Blitz, KO or Not |
| **Meta** | Meta Duel, What's It Carrying?, Legal Check, Team Preview |
| **Building** | Benchmark, Number Sense (L2) |

- **Rematch queue (spaced repetition):** missed items come back after 1, 3 and 7 sessions, and leave the queue after two correct answers in a row.
- **Each regulation is a season:** progress, personal bests and mastery are kept per regulation, and earlier regulations are archived and can still be played.

---

## Part 2: The games

### MVP

#### 1. Stat Duel · *Duelo de Stats* (the user's Higher/Lower)
- **Skill:** Speed, stat knowledge · **Phase:** MVP (L1, L2), v2 (L3)
- **Pitch:** two Pokémon, one stat. Tap the higher one.
- **Stats to choose from:** HP, Atk, Def, SpA, SpD, **Spe**, BST, *best attacking stat*, *physical bulk* (HP × Def), *special bulk* (HP × SpD), *Mega gain* (Mega Shift).
- **Round flow:** a "chain" in the classic higher/lower style. The winner stays and a new challenger comes in.
- **Input:** tap the left or right card. A **Tie** button is always there for Speed, because speed ties decide games.
- **Layers:**
  - L1 compares base stats.
  - L2 compares final Lv 50 stats from usage sets, including Choice Scarf (×1.5 Spe) and Assault Vest (×1.5 SpD).
  - L3 asks **"Who moves first?"** with Tailwind ×2, Trick Room (order reversed), paralysis, Icy Wind −1, and Intimidate on Atk.
- **Difficulty knob:** the gap between the two values. Easy ≥ 15%, Standard 4–15%, Hard ≤ 4% including exact ties.
- **Feedback:** both values and the gap. L2/L3 also show the formula line.
- **Data:** `species.baseStats`, `sets[]` (SP, nature, item), modifier table.
- **Example (L2, Hard):** 32 SP +Spe Garchomp **169** vs 32 SP neutral Latias **162**, so Garchomp is faster by 7.

#### 2. KO or Not · *¿Hace KO?* (the user's "guess the damage")
- **Skill:** Damage, Types · **Phase:** MVP
- **Pitch:** attacker, move, defender and field. Does it KO?
- **Shown:** the attacker's set (SP summary, nature arrows, item, ability) and move. The defender's set and **current HP %**. A field strip (spread or single target, weather, terrain, screens, Intimidate, Helping Hand).
- **Answers:**
  - Easy: two buttons (**KO** / **Survives**), and only clear-cut cases are generated.
  - Standard: three buttons (**KO** / **Survives** / **It's a roll**).
  - Hard: adds crit and chance-to-KO brackets, and HP after chip damage (30–100%).
- **Generator:** a usage-weighted attacker, one of its common damaging moves, and a usage-weighted defender. The field is drawn from common team context (for example rain when rain setters are common in the regulation). Answer mix around 40/40/20.
- **Feedback:** calc string, modifier chain, and the HP bar with min–max painted on it.
- **Data:** damage engine, `sets[]`, field priors from teammates data.
- **Example:** `32+ Atk Garchomp Earthquake (spread) vs 32 HP / 0 Def Heatran` gives 268–316 damage (135.4–159.6%), a guaranteed KO. That is a hand calculation with the presumed formula, still to be checked against the engine, *unless it holds Air Balloon*. The ability and item on the card are part of the read.

#### 3. Turn Order · *Orden de Turno* (new)
- **Skill:** Speed · **Phase:** MVP (L2), v2 (L3 with priority)
- **Pitch:** a doubles board with 4 Pokémon (2 on your side, 2 on the opponent's). Drag them into the order they move.
- **Considers:** final Speed, Tailwind (by side), Trick Room, Choice Scarf, paralysis, stat stages, and **priority brackets** (Protect +4, Fake Out +3, Extreme Speed +2, Sucker Punch +1, Prankster) once a move is chosen.
- **Scoring:** correctly ordered pairs out of 6 (×100/6), plus a +50 bonus for a perfect order. Speed ties are shown as one slot marked "tie".
- **Example (L3):** your Incineroar (Fake Out, +3); your Heatran (32 SP neutral, 129 → **258** under Tailwind); the opponent's Garchomp (169) and Latias (162). Order: Incineroar → Heatran → Garchomp → Latias.
- **Why it's valuable:** speed control *is* the VGC metagame, and no existing tool makes you practise ordering a doubles board.

#### 4. Type Blitz · *Tipos Relámpago* (new)
- **Skill:** Types · **Phase:** MVP
- **Pitch:** 60 seconds. A move (or just its type) against a defender. Tap the multiplier: **×0, ×¼, ×½, ×1, ×2, ×4**.
- **Layers:**
  - L1: types only.
  - L2: abilities and items that change effectiveness (Levitate, Flash Fire, Water Absorb, Storm Drain, Thick Fat, Air Balloon) and Mega type or ability changes.
  - L3: a **spread view**, one move hitting both foes (and your partner, for Earthquake).
- **Example:** Heat Wave → Heatran (Flash Fire) = **×0** · Earthquake → Latias (Levitate) = **×0** · Ice → Garchomp = **×4**.
- **Role:** a fast warm-up, and the base that KO or Not builds on.

#### 5. Daily Calc · *Calc del Día* (new)
- **Skill:** mixed · **Phase:** MVP
- **Pitch:** 5 questions taken from the MVP games. Same questions for everyone, per regulation, one attempt per day.
- **Share text (Wordle style):**
  ```
  Calcademy · Daily Calc #14 · M-D
  🟩🟩🟥🟩🟨  4/5 · 41s
  calcademy.github.io/d/14
  ```
  🟨 means partly right (Turn Order, Roll Range).
- **Determinism:** the daily sets for the whole regulation are generated when the site is built, so everyone gets the same questions even if the engine is updated mid-season. No server.
- **Streak:** count of consecutive days played.

### v2

#### 6. Roll Range · *Rango de Daño* (the user's advanced mode)
- **Skill:** Damage · **Phase:** v2
- **Pitch:** the KO or Not card, but you **drag two handles on the defender's HP bar** to set the min–max damage %.
- **Scoring:** 100 × overlap/union of your range and the true one. Both ends within ±2 points earns a **"Sniper"** bonus. Easy mode: pick one of 4 narrow ranges.
- **Example:** true range 38–45%, your guess 36–44% → overlap 6 / union 9 → **67 points**.
- **Feedback:** your band and the true band laid over the HP bar.

#### 7. Number Sense · *Ojo Clínico* (new)
- **Skill:** Speed, Building · **Phase:** v2
- **Pitch:** "Garchomp's base Speed?" Set the number on a slider.
- **Scoring:** 100 − 5 × |error|. An exact answer is a "Bullseye".
- **L2 version:** guess the *final Lv 50 stat* of a set ("32 SP +Spe Garchomp Speed?" → 169). This builds instant speed-tier recall.

#### 8. Team Preview · *Vista Previa* (new)
- **Skill:** Speed, Meta · **Phase:** v2
- **Pitch:** a simulation of the real 90-second team preview. You see the opponent's six (built from usage and teammate co-usage) and answer 5 rapid questions before the timer runs out.
- **Question types:** fastest and slowest (Trick Room check), likely Mega holder, who has Fake Out or redirection, who threatens *your* Pokémon (with Bring Your Team), likely Tailwind or Trick Room setter.
- **Why it's valuable:** this is where the knowledge pays off in a real match.

#### 9. Meta Duel · *Duelo de Meta* (new)
- **Skill:** Meta · **Phase:** v2
- **Pitch:** higher/lower on **usage** in the current regulation ("Which is used more in M-D?"), plus item and move variants ("Is Sitrus Berry or Assault Vest more common on Incineroar?").
- **Data:** Smogon monthly stats for the selected regulation. The data month and rating cutoff are shown on the card.

#### 10. What's It Carrying? · *¿Qué Lleva?* (new)
- **Skill:** Meta · **Phase:** v2
- **Pitch:** a Pokémon from the regulation. Call its most common **item**, **ability** or **nature arrows**, or pick its **4 moves out of 8**.
- **Feedback:** the top 5 for each slot, with percentages.
- **Daily-friendly variant:** guess the set in 6 tries, with feedback on each slot.

#### 11. Legal Check · *¿Es Legal?* (new)
- **Skill:** Meta · **Phase:** v2
- **Pitch:** a fast yes/no ("Is Mega Latias legal in M-C?" → **No**, it was added in M-D) and "Which regulation added Heatran?"
- **Most useful at regulation changes**, together with the New Arrivals filter.

#### Cross-game additions in v2
- **L3 In-Battle layer** for Stat Duel, KO or Not and Turn Order.
- **Bring Your Team:** paste a Showdown export. It is stored only in the browser. Every game can then put your Pokémon on side A ("my team against the meta").
- **New Arrivals:** a filter that limits any game to what the regulation added. This is the launch hook at every regulation change.
- **Mega Shift:** a Stat Duel option comparing Mega and base forms, or which stat a Mega gains most.

### v3

#### 12. Benchmark · *Benchmark* (new)
- **Skill:** Building · **Phase:** v3
- **Pitch:** a reverse calc. "Your Incineroar has 32 HP SP and a +Def nature. What is the **minimum Def SP** to always survive +Atk 32 SP Garchomp's spread Earthquake after Intimidate?" Answer with a 0–32 stepper, or **Not possible**.
- **Speed benchmarks:** "Minimum Spe SP for neutral-nature Heatran to outspeed X under Tailwind?"
- **Scoring:** points go down with the distance from the true minimum.
- **Why it's valuable:** it teaches the spread thinking that ladder players copy without understanding.

#### 13. KO Race · *Carrera de KO* (new)
- **Skill:** Damage, Speed · **Phase:** v3
- **Pitch:** two sets, 1v1 from full HP, each using its best move. Who wins? Answers: **A** / **B** / **Depends on the roll or the speed tie**.

#### 14. Multiplier · *Multiplicadores* (new)
- **Skill:** Damage · **Phase:** v3
- **Pitch:** flashcards of the numbers behind every calc: spread ×0.75, STAB ×1.5, Life Orb ×1.3, Helping Hand ×1.5, −1 stage ×2/3, +2 stage ×2, Tailwind ×2, Choice Scarf ×1.5, screens in doubles ≈×0.667, sun or rain ×1.5 / ×0.5, paralysis Speed ×0.5 (**VERIFY** in Champions).
- **Input:** a multiplier pad (×0.25 … ×2).

#### 15. Win This Turn · *Gana Este Turno* (new)
- **Skill:** everything · **Phase:** v3
- **Pitch:** chess-style puzzles. A board state is given (4 Pokémon, HP, field). Choose the moves and targets for your two Pokémon that win, or secure the KO, *whatever the opponent does*.
- **Content:** written by hand, not generated. Puzzle packs are JSON files that the community **contributes through GitHub pull requests**, with the calc engine checking every solution in CI. This suits a hobby open-source project.

---

## Part 3: Priorities

| # | Game | Main skill | Value for a ladder climber | Build effort | Depends on | Phase |
|---|---|---|---|---|---|---|
| 1 | Stat Duel | Speed | High | Low | Packs | **MVP** |
| 2 | KO or Not | Damage | **Very high** | Medium | Packs + damage engine | **MVP** |
| 3 | Turn Order | Speed | **Very high** | Medium | Packs | **MVP** |
| 4 | Type Blitz | Types | Medium (warm-up) | Low | Type chart | **MVP** |
| 5 | Daily Calc | Mixed | High (habit) | Low | MVP games | **MVP** |
| 6 | Roll Range | Damage | High | Low (reuses #2) | #2 | v2 |
| 7 | Number Sense | Speed | Medium | Low | Packs | v2 |
| 8 | Team Preview | Meta, Speed | **Very high** | High | Teammates data, Bring Your Team | v2 |
| 9 | Meta Duel | Meta | Medium | Low | Usage data | v2 |
| 10 | What's It Carrying? | Meta | High | Low | Usage data | v2 |
| 11 | Legal Check | Meta | Medium (at regulation changes) | Low | Packs | v2 |
| 12 | Benchmark | Building | High | Medium | Damage engine | v3 |
| 13 | KO Race | Damage | Medium | Medium | Damage engine | v3 |
| 14 | Multiplier | Damage | Medium | Low | Static content | v3 |
| 15 | Win This Turn | Everything | High (grinders) | High (content) | Damage engine + authoring | v3 |

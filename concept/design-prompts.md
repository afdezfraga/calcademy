# Calcademy: design brief and prompts for a design AI

> **How to use this file.** The chosen direction is **"Rotom Dex" (§0)**. Paste its **master prompt (§0.8)** first. Then use the **screen prompts** (§6) one at a time. Each screen prompt starts with `[STYLE CAPSULE]`: replace that line with the capsule in §0.7, or drop it if your design tool keeps the conversation context. §1–§5 document the earlier "Arcade Esports" direction, which stays available as a fallback. Every prompt includes real English and Spanish strings, so layouts are tested against longer Spanish text from the start.

---

## 0. Chosen direction: "Rotom Dex" ⭐ (decided 16 Dec 2026)

> **Use this section first.** For this direction, paste the **master prompt in §0.8** (not §5) and the **style capsule in §0.7** (not §4). The screen prompts in §6 still define the content and states of each screen; §0.9 says what Rotom does on each one. §1–§5 describe the earlier "Arcade Esports" exploration, kept as a fallback.
>
> Reference mockups: the "Rotom Dex" row of the Calcademy design canvas (Hub, playable Stat Duel, playable KO or Not, Results, and a sheet of the 8 face states).

### 0.1 Idea
- **The phone is a Rotom Dex.** A red device shell frames every screen. **Rotom's face** (a dark visor with two big cyan eyes) sits at the top and **reacts to every answer**. The game itself plays on an **inset screen**, and the answers are **chunky hardware buttons** on the shell.
- **Rotom talks.** The question and the verdict appear in Rotom's **speech bubble**, so the mascot *is* the feedback system rather than decoration.
- **Pokémon-native layouts.** The Hub lists the games as **Dex entries** ("No. 001 Stat Duel"). Pokémon appear as **Dex cards** (number, sprite on an oval platform, type badges, item, readout). Damage games use the **battle-screen layout** every player knows: foe's HP box top-left, foe top-right, your Pokémon bottom-left facing right, your box bottom-right.
- **Why:** the user wants the suite to feel like Pokémon, not a generic "cool" app. A reacting face also makes right and wrong answers more memorable than glow effects do.

### 0.2 Colour tokens

| Token | Hex | Use |
|---|---|---|
| shell | `#CF2F22` | Device body, page background. White text on it passes AA (5.1:1). |
| shell-shadow | `#A3221A` | 4–5 px "pressable" shadow under the visor, bubble and primary buttons |
| hw-button | `#8F1F16` (shadow `#5E130D`) | Secondary hardware buttons, unanswered options, future progress LEDs |
| bezel | `#3A0E0A` | 5 px border around the inset screen |
| visor / visor-rim | `#121722` / `#2B3140` | Rotom's face, LCD strips |
| eye-cyan / eye-ring / shine | `#3FD2FF` / `#0B4F7D` / `#FFFFFF` | Rotom's eyes and mouth |
| bolt | `#9BEFFF` → gold `#FFD84D` | Rotom's lightning bolts; gold on correct, streak and celebrate |
| primary | `#FFCC33`, text `#1E1A12` | Main action (Next, Play), multiplier pill, points pill |
| bubble / text / sub | `#FFFFFF` / `#14212E` / `#4E6072` | Speech bubble |
| info blue | `#0A6FA0` | Chips and bars on white (layer chip "Built · L2", XP bar) |
| dex-number red | `#B8281C` | "No. 001" on white |
| LCD / LCD text | `#13202E` / `#7FE3FF` | Stat readouts, calc strings, timer |
| correct / wrong | `#0E9549` / `#D1293B` (light screen), `#34E39A` / `#FF6B78` (dark screen) | Borders and big numbers. Tags with white text: `#0B7A3B` / `#C62536` |

**Inset screen, light (default):** bg `#EAF2F7` with an 18 px grid in `rgba(20,70,110,0.07)`, cards `#FFFFFF`, borders `#C6D5E2`, sprite platforms `#D6E6F1`.
**Inset screen, dark (setting):** bg `#0E1824`, cards `#15263A`, borders `#26405A`, platforms `#1F3550`, text `#EAF3FF` / `#9DB3C9`.

### 0.3 Typography (free, SIL Open Font License, on Google Fonts)
- **Fredoka** 600/700: titles, Pokémon names, big stat numbers, buttons. Rounded and friendly, close to the feel of the games without copying their fonts.
- **Nunito** 600–800: UI and body text.
- **JetBrains Mono**: calc strings, formula lines, Dex numbers, LCD labels.

### 0.4 Screen anatomy (phone 390×844)
1. **Top bar on the shell** (44 px): quit, game name + "Question 4 of 10", multiplier pill (yellow), score.
2. **Progress LEDs:** 10 small pills (done = white, current = yellow, to come = dark red).
3. **Rotom face:** visor about 270×116 px with bolts either side. A compact 150×100 face can sit *beside* the bubble when the screen needs the height (KO or Not).
4. **Speech bubble** (white, tail pointing at the face): the question with its layer chip, then the verdict with the points.
5. **Inset screen** (5 px dark bezel, grid texture): the game board.
6. **LCD strip:** the timer before answering, the calc or formula line after.
7. **Hardware buttons** in the thumb zone: primary yellow, secondary dark red, both with a 4 px bottom shadow that disappears when pressed.

### 0.5 Rotom's face
- **Our own drawing from simple shapes**, never game art or 3D models: a dark rounded visor; two tall ellipse eyes (dark-blue ring, cyan iris, white shine at top-left) tilted 10° toward each other; a small cyan mouth; two lightning bolts beside the visor.
- **One state at a time. The eye shape alone must tell the state apart**, so it still works with motion off and for colour-blind players.
- **Rotom never mocks the player.** A wrong answer gets a wince, not a laugh.

| # | State | When | Eyes · mouth | Motion |
|---|---|---|---|---|
| 1 | Idle | Waiting for an answer | Open ovals · small smile | Blinks every 4–6 s (random); bolts flicker |
| 2 | Looking | Finger or keyboard focus on a card | Irises shift 5 px toward it | 180 ms ease-out; the card gets a cyan border and halo |
| 3 | Thinking | Under 3 s left on the timer | Lids half-closed · flat mouth | Bolts flicker faster |
| 4 | Correct | Right answer | ^ ^ arcs · open smile | Face hops 9 px (600 ms); bolts turn gold; points pill pops in |
| 5 | Wrong | Wrong answer or time out | > < chevrons · zigzag mouth | Inset screen shakes 8 px (450 ms); the right card is highlighted |
| 6 | On a streak | 3+ right in a row (×1.5 and up) | Open eyes, more slanted | Visor rim and bolts gold, glowing, until the streak breaks |
| 7 | Scanning | Loading a regulation pack or a round | Spinning ring eyes · small "o" | A scan line sweeps the screen; over 800 ms, show a progress bar |
| 8 | Celebrating | Results with a personal best | Star-shine eyes · open smile | Hops twice; sparkles twinkle around the visor |

### 0.6 Interaction and motion spec
- **Hover or focus a card:** Rotom looks at it (state 2). Tap or click answers at once: there is no separate confirm step.
- **Reveal (≤ 600 ms):** input locks, the hidden "???" readouts pop into numbers (scale 0.4 → 1.15 → 1, 400 ms), the winner gets a "FASTER" or "OHKO" tag, the bubble switches to the verdict, the face switches state.
- **Wrong answers are queued for a rematch automatically.** The secondary button shows "In rematch ✓" and can be toggled. On correct answers it reads "Add to rematch".
- **Hints cost points:** "Show modifiers (−50)" reveals the modifier line on the LCD before answering.
- **Hardware buttons:** on press, move down 4 px and drop the shadow (80 ms). On mobile, a short haptic tick on correct answers (optional).
- **Sound:** off by default. Short "bzzt" blips, never needed to understand anything.
- **Settings → "Rotom reactions": Full / Calm (no hop or shake) / Off (static face).** Reduced motion forces Calm: states swap instantly, with no hop, shake, flicker, spin or scan line.
- **Keyboard:** 1 / 2 pick the left or right card, T = tie, Enter = Next. Focus moves Rotom's eyes the same way as hover.

### 0.7 Style capsule (Rotom Dex)
```text
STYLE CAPSULE: Calcademy, "Rotom Dex" style. The phone screen is a Rotom Dex: red device shell #CF2F22 (white text), Rotom's face at the top (dark visor #121722 with rim #2B3140, two tall cyan eyes #3FD2FF with dark-blue ring #0B4F7D and white shine, small cyan mouth, two light-cyan lightning bolts #9BEFFF beside it). Rotom speaks through a white speech bubble (text #14212E / #4E6072) holding the question, then the verdict. The game plays on an inset screen with a 5 px bezel #3A0E0A and a faint 18 px grid: light by default (#EAF2F7, white cards, borders #C6D5E2), dark as a setting (#0E1824, cards #15263A). Answers are chunky hardware buttons with a 4 px bottom shadow: primary yellow #FFCC33 with dark text, secondary dark red #8F1F16. Stat readouts are small dark LCDs (#13202E, cyan #7FE3FF labels) showing "???" until the reveal. Pokémon appear as Dex cards: "No. 0445", sprite on an oval platform, name, type badges, item icon, nature + SP line. Damage games use the classic battle layout. Fonts: Fredoka (display, numbers, buttons), Nunito (UI), JetBrains Mono (calc strings, Dex numbers). Correct #0E9549, wrong #D1293B, gold #FFD84D for streaks and points. Mobile-first 390x844, thumb-zone buttons. Spanish strings are ~30% longer. WCAG AA. No Pokémon logo or wordmark, no Poké Ball shapes, no official fonts; Rotom is drawn from simple shapes, never copied game art.
```

### 0.8 Master prompt (Rotom Dex)
```text
You are designing the complete UI for "Calcademy", a free, non-commercial, fan-made web app with short arcade-style training games for competitive Pokémon doubles players (VGC, played in the game "Pokémon Champions", Level 50). The tagline is "Know the numbers before turn one." Players open it between ranked matches or on a phone for 1–5 minutes, play 60–120 second rounds, and learn speed tiers, damage calculations, type matchups and the current metagame. Every answer reveals the real numbers and a one-line explanation.

PRIMARY USER: a ladder climber. Plays ranked doubles weekly, knows the basics, wants faster, more confident reads. Secondary: newcomers (Easy tier) and tournament grinders (Hard tier).

CONCEPT, "Rotom Dex": the phone screen IS a Rotom Dex. A red device shell frames every screen. Rotom's face sits at the top of each screen and reacts to the player; Rotom asks each question and gives each verdict in a speech bubble. The game plays on an inset screen inside the shell, and answers are chunky hardware buttons in the thumb zone. It must feel unmistakably Pokémon while staying precise and fast for competitive players.

ROTOM'S FACE (draw it from simple shapes; never copy game art): a dark rounded visor (#121722, rim #2B3140); two tall elliptical eyes tilted 10° toward each other, each with a dark-blue ring #0B4F7D, a cyan iris #3FD2FF and a white shine at the top left; a small cyan mouth; two light-cyan lightning bolts #9BEFFF beside the visor. Eight states, told apart by eye shape alone: Idle (open eyes, blinks), Looking (irises shift 5 px toward the card under the finger or focus), Thinking (half-closed lids, timer under 3 s), Correct (^ ^ arcs, open smile, 9 px hop, bolts turn gold), Wrong (> < chevrons, zigzag mouth, the inset screen shakes), On a streak (gold rim and bolts), Scanning (spinning ring eyes while loading), Celebrating (star-shine eyes, hops twice, sparkles). Rotom never mocks the player.

VOICE: Rotom opens a line with at most one "Bzzt!", then leads with the number: "Bzzt! Clean read. Garchomp outspeeds Latias by 7." Wrong answers state the right numbers and that the question is queued for a rematch.

VISUAL TOKENS: shell #CF2F22 (white text), shell shadow #A3221A, hardware button #8F1F16 (shadow #5E130D), screen bezel #3A0E0A, primary button and points pill yellow #FFCC33 with text #1E1A12, speech bubble #FFFFFF with text #14212E / #4E6072, info blue #0A6FA0, Dex-number red #B8281C, LCD #13202E with cyan text #7FE3FF, correct #0E9549 (tags #0B7A3B), wrong #D1293B (tags #C62536), gold #FFD84D. Inset screen: light by default (#EAF2F7 with a faint 18 px grid, white cards, borders #C6D5E2, sprite platforms #D6E6F1); dark as a setting (#0E1824, cards #15263A, borders #26405A).

TYPOGRAPHY: Fredoka 600/700 for titles, Pokémon names, big numbers and buttons; Nunito 600–800 for UI; JetBrains Mono for calc strings, formula lines, Dex numbers and LCD labels.

LAYOUT PATTERNS: in-game top bar on the shell (quit, game name + "Question 4 of 10", yellow multiplier pill, score); 10 progress LEDs; Rotom's face; speech bubble; inset screen; a dark LCD strip (timer before answering, formula after); hardware buttons. Stat Duel shows two Dex cards side by side (number, sprite on an oval platform, name, type badges, item icon, nature + SP line, an LCD readout showing "???" until the reveal). KO or Not uses the battle layout: move banner on top, foe's HP box top-left, foe top-right, the attacker bottom-left facing right, the attacker's box bottom-right; after the reveal the HP bar shows the damage band and an "OHKO" tag. The Hub lists games as Dex entries ("No. 001 Stat Duel", sprite in a circle, mastery bar).

MOTION: reveals within 600 ms (readouts pop 0.4 → 1.15 → 1); hardware buttons sink 4 px when pressed; a "Rotom reactions" setting with Full / Calm / Off; reduced motion = instant state swaps with no hop, shake, flicker or spin.

DOMAIN VOCABULARY (use exactly): "Stat Points (SP)", 0–32 per stat, 66 total. Natures as the nature name plus arrows (↑Spe ↓SpA). Never write "EV" or "IV". Regulations "M-A", "M-B", "M-C", "M-D" (current). Knowledge layers: L1 "Base", L2 "Built", L3 "In-Battle". Difficulty: Easy / Standard / Hard. Modes: Classic (10 questions), Streak, Blitz (60 s), Daily.

GLOBAL UI ELEMENTS: Hub header with the "Calcademy" wordmark, regulation pill ("Reg M-D"), language switcher (EN / ES). After every answer: the revealed numbers, a one-line verdict in Rotom's bubble, and the calc string or formula on the LCD, e.g. "(102+20+32)×1.1 = 169". Footer on hub and settings: "Unofficial fan project. Not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company."

INTERNATIONALIZATION: every screen works in English and Spanish. Spanish strings are ~30% longer; Spanish numbers use a decimal comma and a space before % ("45,3 %"). No fixed-width text containers; buttons may wrap to two lines.

ACCESSIBILITY: WCAG AA contrast (white on the shell red passes), 44 px touch targets, answer buttons in the bottom third, full keyboard play on desktop (1/2 = left/right, T = tie, Enter = next), timers can be turned off, no colour-only signals.

DO NOT: use the Pokémon logo or wordmark, Poké Ball shapes, official fonts (e.g., Pokémon Solid), ripped game models or traced official art for Rotom, or the Pokémon Showdown interface. Do not add ads, coins, gems, loot boxes, energy or lives that block play.

DELIVERABLES: start with a compact design system page (colour tokens, type scale, Rotom's face in all 8 states, speech bubble, Dex card, battle HP box with damage band, LCD readout, hardware buttons, progress LEDs, Dex-entry row), then I will request screens one by one. For each screen show mobile 390x844 (primary) and desktop 1440x900 (the shell becomes a wide device with the face top-left and the screen filling the rest), light inset screen first, plus the key states I list.
```

### 0.9 What Rotom does on each screen (adds to the §6 screen prompts)

| Screen | Face | Bubble (EN / ES) |
|---|---|---|
| S0 First run | Scanning ("booting up"), then Idle | "Bzzt! I'm Rotom. Let's learn the numbers." / "¡Bzzt! Soy Rotom. Vamos a aprender los números." |
| S1 Hub | Idle, glancing down at the Daily | "Bzzt! Daily's charged up." + streak and XP / "¡Bzzt! El Calc del Día está listo." |
| S2 Game setup | Looking at the highlighted option | The option's one-line explanation |
| S3 Stat Duel | Looking → Correct / Wrong | "Higher Speed?" → "Bzzt! Clean read." / "¿Más Velocidad?" → "¡Bzzt! Bien leído." |
| S4 KO or Not | Compact face beside the bubble | "Does it KO?" → "Bzzt! Guaranteed OHKO." / "¿Hace KO?" → "¡Bzzt! OHKO asegurado." |
| S5 Roll Range | Eyes follow the handle being dragged; Thinking near the end of the timer | "Call the roll." / "Adivina la tirada." |
| S6 Turn Order | Eyes follow the row being dragged | "Who moves first?" / "¿Quién mueve primero?" |
| S7 Type Blitz | On a streak most of the time; Thinking under 3 s | The current multiplier streak |
| S8 Results | Celebrating on a personal best, otherwise Idle with a smile | "Bzzt-tastic! New best!" / "¡Bzzt! ¡Nuevo récord!" |
| S9 Progress | Idle; mastery shown as Dex completion per skill | "Speed: 62% of the Dex." / "Velocidad: 62 % de la Dex." |
| S10 Settings | Idle | Adds "Rotom reactions: Full / Calm / Off" and "Screen: Light / Dark" |
| S11 Team Preview | Scanning when the opponent's six appear | "Six incoming. 90 seconds." / "Seis a la vista. 90 segundos." |

### 0.10 IP note for this direction
- This direction **knowingly relaxes** the earlier "no character art" rule. This was the user's decision (16 Dec 2026), after choosing sprites for the mockups. See research.md §6.
- **Still in force:** non-commercial forever; no "Pokémon", "Poké" or "Dex" in the product name, domain or logo; no Pokémon logo or wordmark; no Poké Ball shapes; no official fonts; the fan disclaimer.
- **Rotom is drawn from simple shapes, never traced or ripped from the games, and the face is one swappable component**, so a neutral "device spirit" could replace it quickly if ever asked.
- **The logo and app icon stay free of Rotom**, so the brand survives a skin swap.
- **Type badges:** the mockups use game badges for speed. The app should draw its own chips (colour + glyph + localized label), which also removes the need for one image per language.

---

## 1. Earlier style directions (before Rotom Dex)

### A. "Arcade Esports" (the earlier recommendation; now the fallback)
- **Idea:** the energy of a VGC tournament broadcast overlay, crossed with the instant feedback of an arcade game. Dark-first, big tabular numbers, versus-split cards, side colours (you = cyan, opponent = magenta), sharp but friendly.
- **Why:** it matches the competitive identity of the ladder player. Numbers are the hero, which is literally the product. It also looks good in share cards and screenshots.
- **Keywords:** broadcast HUD, scoreboard, versus split, glow accents, tabular numerals, snappy, confident.
- **Moodboard image prompt:**
  ```text
  UI moodboard for a competitive strategy training game, esports broadcast HUD aesthetic, deep navy background, electric cyan and magenta accents, huge tabular numbers, versus split cards, horizontal HP bars with highlighted damage range segment, geometric sans-serif typography, subtle glow, clean grid, mobile and desktop screens, no characters, no creatures, no logos, no text other than numbers --ar 16:9
  ```

### B. "Training Lab"
- **Idea:** a scientist's notebook. Light background, graph-paper grid, ink and highlighter colours, handwritten annotations on the calcs, tool-like dials.
- **Choose it if:** you want a calm, studious, "academy" mood rather than a competitive one.
- **Moodboard image prompt:**
  ```text
  UI moodboard for a study app, laboratory notebook aesthetic, off-white graph paper background, navy ink lines, neon highlighter accents in yellow and mint, handwritten margin notes, precise instrument-like sliders and gauges, monospaced numbers, flat illustrations of charts, no characters, no logos --ar 16:9
  ```

### C. "Pop Card Game"
- **Idea:** chunky trading-card layouts, bold flat colours, thick outlines, bouncy animation, rewarding chimes. Closer to Duolingo or Balatro.
- **Choose it if:** you want to aim younger or more casual. It is less aligned with the ladder-climber persona.
- **Moodboard image prompt:**
  ```text
  UI moodboard for a casual card-based quiz game, bold flat colors, thick dark outlines, chunky rounded cards with stat bars, playful bouncy buttons, confetti feedback, high saturation palette, rounded geometric typography, no characters, no logos --ar 16:9
  ```

---

## 2. Design foundations (direction A)

### 2.1 Colour tokens
| Token | Dark (default) | Light |
|---|---|---|
| `bg` | `#0A0E1A` | `#F5F7FC` |
| `surface-1` | `#11172A` | `#FFFFFF` |
| `surface-2` | `#19213A` | `#EEF1F8` |
| `surface-3` | `#222C4A` | `#E3E8F3` |
| `border` | `#2C3858` | `#D5DBEA` |
| `text-1` | `#F3F6FF` | `#0E1324` |
| `text-2` | `#A7B1CC` | `#4A5475` |
| `text-3` | `#6E7898` | `#7A84A3` |
| `primary` / `side-you` (Volt Cyan) | `#2EE6FF` | `#0091B5` |
| `side-opp` (Magenta) | `#FF4FB8` | `#C7278A` |
| `correct` | `#34E39A` | `#0F9D63` |
| `wrong` | `#FF5A6E` | `#D9364B` |
| `roll` (uncertain or partial) | `#FFB627` | `#B7791F` |
| `xp` (gold) | `#FFD84D` | `#B8860B` |

### 2.2 Type colours (an original palette; every chip **always** has a 3-letter label and a glyph as well)
| Type | Hex | EN | ES | | Type | Hex | EN | ES |
|---|---|---|---|---|---|---|---|---|
| Normal | `#B8B6A8` | NOR | NOR | | Psychic | `#FF6FA6` | PSY | PSÍ |
| Fire | `#FF7A3D` | FIR | FUE | | Bug | `#9DC43B` | BUG | BIC |
| Water | `#4C9BFF` | WAT | AGU | | Rock | `#C1A75C` | ROC | ROC |
| Grass | `#45C46A` | GRA | PLA | | Ghost | `#8173D6` | GHO | FAN |
| Electric | `#FFD23F` | ELE | ELÉ | | Dragon | `#6F5CFF` | DRA | DRA |
| Ice | `#74DDE6` | ICE | HIE | | Dark | `#8F7E72` | DAR | SIN |
| Fighting | `#E5525C` | FIG | LUC | | Steel | `#93B5CB` | STE | ACE |
| Poison | `#B36BE3` | POI | VEN | | Fairy | `#F6A0E1` | FAI | HAD |
| Ground | `#DCA65A` | GRO | TIE | | Flying | `#93A9FF` | FLY | VOL |

Glyphs are **original** simple geometric marks (flame, droplet, leaf, bolt, snowflake, fist, drop, mound, wing, eye, beetle dot, faceted stone, wisp, claw, crescent, hex nut, sparkle, ring). They are **not** copies of the official type icons.

### 2.3 Typography (free fonts under the SIL Open Font License)
| Role | Font | Use |
|---|---|---|
| Display | **Chakra Petch** 600–700 | Game titles, big headings, rank names |
| UI and body | **Inter** 400–600 | Everything else |
| Numbers | **JetBrains Mono** 500–700, tabular | Stats, damage %, scores, timers, calc strings |
| CJK fallback (later) | Noto Sans JP / KR / SC | Future languages |

Scale: Display 40/48 · H1 28/34 · H2 22/28 · Body 16/24 · Small 13/18 · **Stat reveal 56–72 px mono**.

### 2.4 Layout, shape, motion
- **Breakpoints:** mobile 390×844 (primary), tablet 834, desktop 1440×900. Maximum content width 1200 px.
- **4-pt grid.** Radii 10 (chips) / 16 (cards) / 24 (sheets). In dark mode, elevation comes from **glow and borders, not drop shadows**.
- **Motion:** number count-up (400 ms, ease-out) then a "slam" (scale 1.15 → 1, 120 ms). Correct answer = glow pulse in `correct`. Wrong answer = 6 px shake in `wrong`. Card swap 250 ms. With `prefers-reduced-motion`, everything becomes a fade.
- **Touch targets** ≥ 44 px. Answer buttons sit in the thumb zone (bottom third on mobile).

### 2.5 The "Mon Token" (works without sprites)
Pokémon are shown as **tokens** rather than official art:
- A circle with a **2-letter monogram** of the name ("Ga" for Garchomp) in Chakra Petch.
- A **ring in the type colours**, split **vertically** (left half = first type, right half = second type). **Never** split horizontally, and no centre button, so it can never look like a Poké Ball.
- A Mega form gets a small "M" badge and a soft outer glow.
- An **optional sprite slot** shows a community sprite inside the ring when the player turns sprites on. The design must look **complete and attractive with sprites off** (the default).

---

## 3. Component inventory
- **Mon Card** (compact and expanded): Mon Token, name, type chips, set line (SP summary such as `32 Spe · 32 Atk · 2 HP`, nature arrows `↑Spe ↓SpA`, item, ability), a hidden or revealed stat value.
- **Stat Bar** (6 stats, labelled, with values), **HP Bar** (current HP, damage band from min to max, KO line at 0, overflow past 0 shown as a hatched area).
- **Versus Split** with a "VS" badge. **Answer buttons:** Higher / Lower / Tie, KO / Survives / It's a roll, a multiplier pad (×0 ×¼ ×½ ×1 ×2 ×4).
- **Field Strip** chips: Tailwind (per side, turns left), Trick Room (turns left), weather, terrain, Reflect and Light Screen, Helping Hand, stat stages (+1 / −1), Spread ×0.75, Intimidate.
- **Move Pill:** name, type colour, base power, spread or single target, priority badge (+3).
- **Turn Order List:** draggable, numbered rows with side colour on each.
- **Range Slider:** two handles on an HP bar.
- **Timer ring and bar**, **streak multiplier badge** (×1.5), **score counter**, **XP bar**, **rank badge**, **mastery rings** (Speed, Damage, Types, Meta, Building).
- **Regulation pill and switcher** (M-D · Current), **language switcher** (EN / ES).
- **"Why?" drawer:** calc string in mono plus modifier chips plus a formula line.
- **Toasts, empty states, bottom sheets, share card** (1080×1350 and 1200×630), **fan disclaimer footer**.

---

## 4. Style capsule, direction A (for Rotom Dex use §0.7)
```text
STYLE CAPSULE: Calcademy, "Arcade Esports" style. Dark-first UI (bg #0A0E1A, surfaces #11172A/#19213A, borders #2C3858, text #F3F6FF/#A7B1CC). Accents: Volt Cyan #2EE6FF (player side / primary), Magenta #FF4FB8 (opponent side), green #34E39A correct, red #FF5A6E wrong, amber #FFB627 uncertain/partial, gold #FFD84D XP. Fonts: Chakra Petch (display), Inter (UI), JetBrains Mono tabular (all numbers). Numbers are the hero: big, mono, count-up then slam on reveal. Pokémon appear as "Mon Tokens": circle with 2-letter monogram and a ring split vertically into type colors (never horizontally, never resembling a Poké Ball); sprites optional and off by default. Type chips always show color + 3-letter label + original glyph. Elevation by glow and borders, not drop shadows. Mobile-first 390x844 with thumb-zone answer buttons; also show desktop 1440x900. Spanish strings are ~30% longer; layouts must fit them. WCAG AA contrast. No official Pokémon logos, fonts, Poké Balls, type icons or character art.
```

---

## 5. Master prompt, direction A (for Rotom Dex use §0.8)
```text
You are designing the complete UI for "Calcademy", a free, non-commercial, fan-made web app with short arcade-style training games for competitive Pokémon doubles players (VGC, played in the game "Pokémon Champions", Level 50). The tagline is "Know the numbers before turn one." Players open it between ranked matches or on a phone for 1–5 minutes, play 60–120 second rounds, and learn speed tiers, damage calculations, type matchups and the current metagame. Every answer reveals the real numbers and a one-line explanation.

PRIMARY USER: a ladder climber. Plays ranked doubles weekly, knows the basics, wants faster, more confident reads. Secondary: newcomers (Easy tier) and tournament grinders (Hard tier).

BRAND PERSONALITY: a sharp, slightly cheeky coach with the energy of an esports caster. Precise, short, competitive and encouraging, never childish.

VISUAL DIRECTION, "Arcade Esports":
- Dark-first (with a light theme). Tokens: bg #0A0E1A; surface-1 #11172A; surface-2 #19213A; surface-3 #222C4A; border #2C3858; text-1 #F3F6FF; text-2 #A7B1CC; text-3 #6E7898; primary/side-you Volt Cyan #2EE6FF; side-opp Magenta #FF4FB8; correct #34E39A; wrong #FF5A6E; roll/partial amber #FFB627; xp gold #FFD84D. Light theme: bg #F5F7FC, surface #FFFFFF, text #0E1324, primary #0091B5, side-opp #C7278A, correct #0F9D63, wrong #D9364B.
- Typography: Chakra Petch (display, 600–700), Inter (UI), JetBrains Mono tabular (every number: stats, %, scores, timers, calc strings). Stat reveals are 56–72 px mono.
- Broadcast-HUD energy: versus-split cards with a "VS" badge, scoreboard-like top bar, thin glowing borders, elevation by glow rather than drop shadows. 4-pt grid; radii 10/16/24.
- Motion: number count-up (400 ms) then "slam" (scale 1.15→1); correct = green glow pulse; wrong = small red shake; reduced-motion falls back to fades.

POKÉMON REPRESENTATION (important): do not use official artwork. Each Pokémon is a "Mon Token": a circle with a 2-letter monogram of its name (e.g., "Ga" for Garchomp) and a ring split VERTICALLY into its one or two type colors. Never split horizontally and never add a center button (it must not resemble a Poké Ball). Megas get a small "M" badge and an outer glow. There is an optional sprite slot, but the design must look complete with sprites OFF.

TYPE CHIPS: original palette. Normal #B8B6A8, Fire #FF7A3D, Water #4C9BFF, Grass #45C46A, Electric #FFD23F, Ice #74DDE6, Fighting #E5525C, Poison #B36BE3, Ground #DCA65A, Flying #93A9FF, Psychic #FF6FA6, Bug #9DC43B, Rock #C1A75C, Ghost #8173D6, Dragon #6F5CFF, Dark #8F7E72, Steel #93B5CB, Fairy #F6A0E1. Every chip shows color + 3-letter label (EN: FIR, WAT…; ES: FUE, AGU…) + an original geometric glyph. Never rely on color alone.

DOMAIN VOCABULARY (use exactly): "Stat Points (SP)", 0–32 per stat, 66 total. Natures are shown as arrows (↑Spe ↓SpA), with the nature name as secondary text. Never write "EV" or "IV". Regulations are named "M-A", "M-B", "M-C", "M-D" (current). Knowledge layers: L1 "Base", L2 "Built", L3 "In-Battle". Difficulty: Easy / Standard / Hard. Modes: Classic (10 questions), Streak, Blitz (60 s), Daily.

GLOBAL UI ELEMENTS:
- Header: "Calcademy" wordmark, regulation pill ("M-D · Current" / "M-D · Actual"), language switcher (EN / ES), settings.
- In-game top bar: game name, progress (4/10), streak multiplier badge (×1.5), score, pause.
- After every answer: the revealed number(s), a one-line explanation, and a "Why?" drawer with the calc string in mono, modifier chips (STAB ×1.5, Spread ×0.75, Intimidate −1…) and a formula line, e.g. "(102 + 20 + 32) × 1.1 = 169".
- Footer on hub/settings: the fan disclaimer, "Unofficial fan project. Not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company."

INTERNATIONALIZATION: every screen must work in English and Spanish. Spanish strings are ~30% longer; Spanish numbers use a decimal comma and a space before % ("45,3 %"). Avoid fixed-width text containers; allow wrapping to two lines on buttons.

ACCESSIBILITY: WCAG AA contrast, 44 px touch targets, answer buttons in the bottom third on mobile, full keyboard play on desktop (1/2 = left/right, T = tie), timers can be turned off.

DO NOT: use Pokémon logos, the Pokémon wordmark, Poké Ball shapes or motifs, official type icons, official fonts (e.g., Pokémon Solid), official character art, or the Pokémon Showdown interface. Do not add ads, coins, gems, loot boxes, energy or lives that block play.

DELIVERABLES: start by producing a compact design system page (colors, type scale, Mon Token, type chips, buttons, cards, HP bar with damage band, field chips, mastery rings), then I will request screens one by one. For each screen show mobile 390x844 (primary) and desktop 1440x900, dark theme first, and the key states I list.
```

---

## 6. Screen prompts

### S0. First run (onboarding)
```text
[STYLE CAPSULE]
Design the 3-step first-run flow for Calcademy, then the transition into a 5-question placement round.
Step 1, language: "Choose your language" / "Elige tu idioma". Options: English, Español, plus a muted "More coming soon" / "Más idiomas pronto".
Step 2, regulation: "Which regulation do you play?" / "¿Qué reglamento juegas?". A list of cards: "M-D · Current · 2 Dec 2026 – 3 Mar 2027" (preselected, cyan border), "M-C · Archived", "M-B · Archived (Worlds 2026)", "M-A · Archived". ES: "Actual", "Archivado".
Step 3, level (sets the default difficulty): "New to VGC" / "Nuevo en VGC" (Easy), "I play ranked" / "Juego ranked" (Standard, preselected), "I compete in tournaments" / "Compito en torneos" (Hard).
Primary CTA: "Start placement (5 questions)" / "Empezar prueba de nivel (5 preguntas)". Secondary: "Skip" / "Saltar".
Show a progress dot row and a big wordmark on step 1. Mobile and desktop.
```

### S1. Hub / home
```text
[STYLE CAPSULE]
Design the Calcademy home hub.
Header: wordmark, regulation pill "M-D · Current" (ES "M-D · Actual"), EN/ES switcher, settings icon.
Hero card, "Daily Calc #14": "5 questions · ~2 min · same for everyone" / "Calc del Día #14 · 5 preguntas · ~2 min · igual para todos". Shows a day-streak counter "6-day streak" / "Racha de 6 días", and a big CTA "Play daily" / "Jugar el del día". If already played: show the result row 🟩🟩🟥🟩🟨 and "Come back in 9h 12m" / "Vuelve en 9 h 12 min".
Chip: "7 to rematch" / "7 revanchas pendientes" → opens a Rematch round.
Player strip: rank badge "Analyst · Lv 12" / "Analista · Nv. 12", XP bar "1,240 / 2,000 XP" (ES "1240 / 2000 XP"), five mastery rings: Speed 62%, Damage 41%, Types 88%, Meta 30%, Building 12% (ES: Velocidad, Daño, Tipos, Meta, Preparación).
Games grid (cards with name, one-line subtitle, skill icon, personal best, optional "NEW" badge):
- Stat Duel / Duelo de Stats: "Two Pokémon. One stat. Who's higher?" / "Dos Pokémon. Una stat. ¿Cuál es mayor?"
- KO or Not / ¿Hace KO?: "Read the calc before you click." / "Lee el calc antes de pulsar."
- Turn Order / Orden de Turno: "Four Pokémon. Who moves first?" / "Cuatro Pokémon. ¿Quién mueve primero?"
- Type Blitz / Tipos Relámpago: "60 seconds of multipliers." / "60 segundos de multiplicadores."
- Locked-looking "Coming soon" cards: Roll Range / Rango de Daño, Team Preview / Vista Previa.
A "New in M-D: 24 Pokémon" / "Novedades del M-D: 24 Pokémon" banner with a "Drill new arrivals" / "Entrenar novedades" action.
Footer: fan disclaimer. Desktop: two-column layout (hero + player strip left, games grid right).
```

### S2. Game setup sheet
```text
[STYLE CAPSULE]
Design the bottom sheet (mobile) / modal (desktop) shown after tapping a game card, using Stat Duel as the example.
Title "Stat Duel" with subtitle. Controls:
- Mode (segmented): Classic (10) / Streak / Blitz 60s. ES: Clásico (10) / Racha / Relámpago 60 s.
- Layer (3 cards with one-line explanations): Base ("base stats only" / "solo stats base"), Built ("real sets: SP, nature, item" / "sets reales: SP, naturaleza, objeto"), In-Battle ("Tailwind, Trick Room, boosts…" / "Viento Afín, Espacio Raro, cambios de stats…").
- Difficulty: Easy / Standard / Hard (ES: Fácil / Estándar / Difícil).
- Stat picker chips: Speed, HP, Atk, Def, SpA, SpD, BST, Physical bulk, Special bulk, Mega gain. ES: Velocidad, PS, Ataque, Defensa, At. Esp., Def. Esp., Total, Aguante físico, Aguante especial, Mejora Mega.
- Pool: "Weighted by usage" / "Ponderado por uso" (default) vs "Uniform" / "Uniforme", with an info tooltip "Common threats appear more often".
- Filters: toggle "New in M-D only" / "Solo novedades del M-D"; toggle "Use my team" / "Usar mi equipo" (disabled, with hint "Import a team in Settings" / "Importa un equipo en Ajustes").
- Big CTA "Start" / "Empezar", and "Challenge a friend" / "Retar a un amigo" (creates a link).
```

### S3. Stat Duel (the user's Higher/Lower)
```text
[STYLE CAPSULE]
Design the Stat Duel gameplay screen (higher/lower chain: the winner stays, a new challenger comes in).
Top bar: "Stat Duel", "4/10", streak badge "×1.5", score "1,350", pause.
Prompt line: "Higher Speed?" / "¿Más Velocidad?" with a layer chip "Built" / "Preparado".
Two Mon Cards in a versus split (stacked with a center VS badge on mobile, side by side on desktop):
- Left/top: Mon Token "Ga" (Dragon/Ground ring), "Garchomp", chips DRA GRO, set line "32 Spe · 32 Atk · 2 HP · ↑Spe ↓SpA · Life Orb", stat value hidden as "???".
- Right/bottom: Mon Token "La" (Dragon/Psychic ring), "Latias", chips DRA PSY, set line "32 Spe · 32 SpA · 2 HP · neutral · Sitrus Berry", value "???".
Below, in the thumb zone: tap a card to choose, plus a "Tie" / "Empate" button between them.
States to show:
1) Before answering.
2) Correct: chosen card glows green, both numbers count up and slam: Garchomp 169, Latias 162; line "Clean read. Garchomp outspeeds by 7." / "Bien leído. Garchomp es más rápido por 7."; "+150"; formula line "(102 + 20 + 32) × 1.1 = 169".
3) Wrong: red shake, correct card highlighted, "Queued for a rematch" / "Añadido a tus revanchas".
4) Transition: the loser slides out, a new challenger slides in on the loser's side.
```

### S4. KO or Not (the user's "guess the damage")
```text
[STYLE CAPSULE]
Design the KO or Not gameplay screen.
Top: attacker Mon Card (cyan side), "Garchomp", "32 Atk ↑Atk · Choice Scarf · Rough Skin" (ES "Pañuelo Elección · Piel Tosca").
Middle: Move Pill "Earthquake" (Ground color) · "100 BP" · "Spread" badge. ES: "Terremoto" · "100 de potencia" · "Área".
Bottom: defender Mon Card (magenta side), "Heatran", chips FIR STE, "32 HP · 0 Def · ↑SpA · Flash Fire", and a large HP bar at 100% (also show a variant at 64% HP after chip damage).
Field Strip chips: "Spread ×0.75", "Doubles". Optional chips: "Intimidate −1 Atk", "Sun", "Reflect".
Answer buttons (thumb zone, three equal buttons): "KO", "Survives" / "Aguanta", "It's a roll" / "Depende de la tirada".
Reveal state: the HP bar fills with a damage band from min to max; when it passes 0, the overflow is hatched; readout in mono "135.4 – 159.6 %" (ES "135,4 – 159,6 %"); verdict "Guaranteed OHKO" / "OHKO asegurado"; calc string in mono: "32+ Atk Garchomp Earthquake (spread) vs. 32 HP / 0 Def Heatran: 268–316 (135.4–159.6%)"; modifier chips: STAB ×1.5, Type ×4, Spread ×0.75. A "Why?" drawer handle. Also show the "It's a roll" verdict style in amber: "62.5% chance to KO" / "62,5 % de probabilidad de KO".
(Numbers are sample data.)
```

### S5. Roll Range (the user's advanced mode)
```text
[STYLE CAPSULE]
Design the Roll Range screen: same attacker/move/defender header as KO or Not (compressed), then a large horizontal defender HP bar (0–100%+) with two draggable handles to set the predicted damage range. Live readout in mono: "36% – 44%" (ES "36 % – 44 %"). CTA "Lock in" / "Fijar".
Reveal: the true range band (38–45%) overlays the player's band; the overlapping part glows green, missed parts in amber; score "67" with breakdown "Overlap 6 / 9" / "Solape 6 / 9"; if both ends are within ±2, show a "Sniper" / "Francotirador" badge.
Also show the Easy variant: four range chips to choose from instead of handles ("25–33%", "34–42%", "43–51%", "52–60%").
```

### S6. Turn Order
```text
[STYLE CAPSULE]
Design the Turn Order screen (doubles board: who moves first?).
Field Strip: "Tailwind · your side · 3 turns" / "Viento Afín · tu lado · 3 turnos" (cyan), "Trick Room: off" / "Espacio Raro: no".
Four compact Mon Cards in a draggable list, each with a side-color edge (cyan = yours, magenta = opponent), the chosen move with a priority badge when relevant, Speed hidden:
- Yours: Incineroar · "Fake Out" / "Sorpresa" · badge "+3"
- Yours: Heatran · "Heat Wave" / "Onda Ígnea" · "32 Spe · neutral"
- Opponent: Garchomp · "Earthquake" · "32 Spe ↑Spe"
- Opponent: Latias · "Draco Meteor" / "Cometa Draco" · "32 Spe · neutral"
Rows are numbered 1–4 with drag handles; on desktop also allow arrow keys. CTA "Lock order" / "Fijar orden".
Reveal: the correct order animates into place with speeds shown in mono: Incineroar (priority +3), Heatran 129 → 258 (annotated "×2 Tailwind"), Garchomp 169, Latias 162. Score "5/6 pairs" / "5/6 pares" and a "Perfect!" / "¡Perfecto!" variant. Show a "speed tie" grouping style (two rows bracketed together, label "Tie: random" / "Empate: aleatorio").
```

### S7. Type Blitz
```text
[STYLE CAPSULE]
Design the Type Blitz screen: a 60-second timer ring at the top, combo counter "×7", score.
Center: a big Move Pill "Heat Wave · Fire" (ES "Onda Ígnea · Fuego") pointing at a defender Mon Card "Heatran · FIR STE · Flash Fire" (ES ability "Absorbe Fuego").
Bottom: a 3×2 multiplier pad: ×0, ×¼, ×½, ×1, ×2, ×4, large mono labels.
Feedback flash per answer (green or red edge flash, 300 ms) with a tiny explanation "Flash Fire: immune" / "Absorbe Fuego: inmune".
Show the L3 "spread" variant: one move hitting two foes, two answer pads side by side.
End-of-blitz summary panel.
```

### S8. Results and share
```text
[STYLE CAPSULE]
Design the round results screen and the share assets.
Results: big score in mono, accuracy "8/10", best streak "6", "+420 XP" filling the XP bar with a rank-up moment ("New rank: Strategist" / "Nuevo rango: Estratega"), mastery ring deltas (Speed +3%). A list of the 10 questions with ✓/✗, each wrong one tagged "Rematch" / "Revancha" and expandable to its explanation.
Actions: "Play again" / "Otra vez", "Share" / "Compartir" (copy text, share image), "Challenge a friend" / "Retar a un amigo" (copies a link: "Same questions, beat my score").
Daily share text preview in mono:
"Calcademy · Daily Calc #14 · M-D
🟩🟩🟥🟩🟨  4/5 · 41s"
Share image designs: 1080x1350 (portrait) and 1200x630 (link preview), showing the wordmark, game, regulation, score, the emoji row, rank badge, and the URL. No Pokémon art; Mon Tokens are allowed.
```

### S9. Progress / profile
```text
[STYLE CAPSULE]
Design the Progress screen (all data is stored on the device; no accounts).
Top: rank badge and level, XP bar, a regulation season switcher "M-D (current)" / "M-C (archived)"…
Mastery: five rings (Speed, Damage, Types, Meta, Building) with a sparkline of accuracy over the last 10 sessions each, and a "Weakest skill → train it" / "Tu punto débil → entrénalo" CTA.
Personal bests table per game × mode (Classic / Streak / Blitz).
Rematch queue: count, the next items, CTA "Start rematch round" / "Empezar revanchas".
Achievements grid (earned and locked): "Sniper", "Clockwork", "New Kid", "7-day streak".
Small note: "Progress lives on this device. Export it in Settings." / "Tu progreso se guarda en este dispositivo. Expórtalo en Ajustes."
```

### S10. Settings
```text
[STYLE CAPSULE]
Design the Settings screen.
Sections:
- Regulation / Reglamento: radio list with dates and badges: "M-D · Current · 2 Dec 2026 – 3 Mar 2027", "M-C · Archived", "M-B · Archived · Worlds 2026", "M-A · Archived".
- Language / Idioma: English, Español, "More coming" / "Más próximamente".
- Term display / Términos: Official / Official + English / English jargon (ES: Oficial / Oficial + inglés / Jerga en inglés), with a live preview line: "Viento Afín" → "Viento Afín (Tailwind)" → "Tailwind".
- Theme / Tema: Dark / Light / System.
- Sprites: toggle "Show community sprites" / "Mostrar sprites de la comunidad", off by default, with a note "Sprites are © their owners; Calcademy works fully without them."
- Gameplay: default difficulty, timers on/off, reduced motion, sound.
- My team / Mi equipo: "Import Showdown team" / "Importar equipo de Showdown" (textarea), stored on this device.
- Data / Datos: Export progress, Import progress, Reset (destructive, with confirm).
- About / Acerca de: version, "Data pack M-D · 2026.12" / "Paquete de datos M-D · 2026.12", "Usage data: Smogon, Nov 2026 (1630+)", credits (Pokémon Showdown, MIT; Smogon), the full fan disclaimer, a "Report a wrong answer" link.
```

### S11. Team Preview (v2)
```text
[STYLE CAPSULE]
Design the Team Preview game: a 90-second timer bar across the top (turns amber at 30 s, red at 10 s). The opponent's six Mon Cards in a 3×2 grid (magenta side), each with types, item and a hint line of common moves. Bottom: a question card with 4 options, e.g. "Who's the fastest?" / "¿Quién es el más rápido?", "Likely Mega?" / "¿Mega probable?", "Who can set Trick Room?" / "¿Quién puede poner Espacio Raro?". 5 questions per preview; progress dots. Reveal: correct option glows, a one-line reason. Optional strip "Your team" (cyan Mon Tokens) when a team has been imported.
```

### S12. Templates for the other games (v2/v3)
The remaining games reuse the patterns above. When one of them comes up, ask the design AI for a variant:

| Game | Base it on | What changes |
|---|---|---|
| Number Sense / *Ojo Clínico* | S5 (slider) | One-handle slider 1–255 on a stat bar. "Bullseye" badge |
| Meta Duel / *Duelo de Meta* | S3 (versus) | Values are usage % with a "Smogon · Dec 2026 · 1630+" source chip |
| What's It Carrying? / *¿Qué Lleva?* | S7 (answer pad) | 4 option chips (item, ability or move icons + names). Reveal shows a top-5 bar list |
| Legal Check / *¿Es Legal?* | S7 (answer pad) | Two big buttons "Legal" / "Not legal" ("Legal" / "No legal") plus a regulation timeline strip M-A → M-D |
| KO Race / *Carrera de KO* | S4 (calc card) | Two attackers facing each other, each with an HP bar; answers A / B / "Depends" ("Depende") |
| Benchmark | S4 + stepper | A 0–32 SP stepper on the defender card, plus a "Not possible" / "Imposible" option |
| Multiplier / *Multiplicadores* | S7 (pad) | Flashcard prompt plus a multiplier pad ×0.25 … ×2 |
| Win This Turn / *Gana Este Turno* | S6 (board) | A 2v2 board with HP bars; pick a move and target for each of your Pokémon; "Check line" / "Comprobar jugada" |

---

## 7. Logo prompt
```text
Design a logo for "Calcademy", a free fan-made training app for competitive Pokémon players (tagline: "Know the numbers before turn one"). Deliver: (1) a wordmark in a geometric, slightly technical sans with "calc" emphasized by weight or color; (2) a monogram: a letter "C" formed by a circular HP ring that is partly drained, with the drained arc highlighted as a "damage range" segment in Volt Cyan #2EE6FF on deep navy #0A0E1A. The circle must NOT have a horizontal band or a center button (it must never resemble a Poké Ball). It must work in one color, at 16 px as a favicon, and on dark and light backgrounds. Show app-icon (rounded square), favicon, social-avatar and horizontal lockup variants. No Pokémon characters, no official logos or fonts.
```

---

## 8. Global "do not" list (repeat if the tool drifts)
- No Pokémon logo or wordmark, no Poké Ball shapes, no official fonts, no copies of the Showdown interface.
- Rotom Dex direction: Rotom is drawn from simple shapes, never traced or ripped from the games, and stays out of the logo and app icon. Pokémon sprites come from the open sets listed in research.md, with credit. Directions A–C: no character art at all.
- In the app, draw our own type chips (colour + glyph + localized label) rather than the games' type badges.
- No "EV" or "IV" wording (Champions uses **Stat Points**).
- No ads, coins, gems, loot boxes, energy, or lives that block play.
- No colour-only signals (type, correct/wrong, side): always add a label, icon or pattern.
- No fixed-width text boxes: Spanish must fit.

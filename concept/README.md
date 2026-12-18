# Calcademy: product concept

*Working name. A free, non-commercial, fan-made suite of training games for Pokémon VGC, played in **Pokémon Champions** under Regulations M-A → M-D.*

> **Know the numbers before turn one.** · *Domina los números antes del primer turno.*

## The idea in one paragraph
VGC is decided by numbers you need to know instantly: who outspeeds whom under Tailwind, whether a spread move KOs through Intimidate, what a common threat is holding. Today players **look these numbers up** in damage calculators and speed-tier tables, which are reference tools and don't build memory. **Calcademy turns that knowledge into short arcade games** (60–120 seconds). The games are built from the **real legal pool and usage data of the regulation you play**. Every answer is explained with the actual numbers, and the questions you miss come back until you get them right. It runs entirely in the browser, free, in **English and Spanish** from day one, and is built so more languages can be added.

## Decisions so far
| Topic | Decision |
|---|---|
| Game and format | Pokémon Champions, VGC doubles, Lv 50. **Regulations M-A, M-B, M-C, M-D (current)** can be switched, and each new M-x arrives as a data pack |
| Stat system | Champions **Stat Points** (66 total, ≤32 per stat), plus natures. Never "EVs" in the UI |
| Money | **Pure hobby.** Free, no ads, no donations, no accounts. Static hosting (€0) |
| Primary player | **Ladder climbers.** Easy tier for newcomers, Hard tier for grinders |
| Languages | EN + ES at launch. FR, DE, IT, JA, KO, ZH possible later (names come from PokeAPI) |
| Name | **Calcademy** (recommended; alternatives in [brand.md](brand.md)) |
| Visual style | **"Rotom Dex"** (chosen 16 Dec 2026): the phone is a Rotom Dex whose face reacts to every answer. Prompts and the interaction spec are in [design-prompts.md](design-prompts.md) §0; "Arcade Esports" stays as a fallback |

## What's in this folder
| File | Written for | Contents |
|---|---|---|
| [research.md](research.md) | You | The key questions, the facts collected (regulations, Champions mechanics, data sources, competitors, IP, Spanish terms), what still needs checking, sources |
| [product.md](product.md) | You | Vision, personas, principles, positioning, Knowledge Layers, gamification, metrics, roadmap, risks, non-goals |
| [brand.md](brand.md) | You | Name shortlist and recommendation, taglines EN/ES, voice and tone, rank titles, game names, logo direction, disclaimer |
| [games.md](games.md) | You and future developers | The shared game framework plus 15 game specs, with priorities |
| [design-prompts.md](design-prompts.md) | **The design AI** | The chosen "Rotom Dex" direction (tokens, face states, interaction and motion spec, master prompt), the earlier directions, components, 12 screen prompts plus templates for the remaining games, a logo prompt |
| [platform.md](platform.md) | You and future developers | Regulation packs, data pipeline, game engine, dailies without a backend, storage, i18n, regulation update routine, hosting |

## The suite at a glance
The user's original ideas are marked **(you)**.

| Phase | Games |
|---|---|
| **MVP** | **Stat Duel** (you: higher/lower) · **KO or Not** (you: guess the damage) · Turn Order · Type Blitz · Daily Calc |
| **v2** | **Roll Range** (you: guess the range) · Number Sense · Team Preview · Meta Duel · What's It Carrying? · Legal Check, plus the In-Battle layer, Bring Your Team, New Arrivals |
| **v3** | Benchmark · KO Race · Multiplier · Win This Turn (community puzzle packs) |

**The idea that ties it together, Knowledge Layers:** your three Higher/Lower modes (base, effective, in-game) become **L1 Base → L2 Built → L3 In-Battle**, and apply to every game.

## What surprised us in the research
1. **VGC moved to Pokémon Champions in 2026**, and Champions **replaced EVs and IVs with Stat Points**. The "effective" mode is therefore modelled on SP and natures.
2. **Regulation pools only grow:** each M-x adds to the previous one. Switching regulation is a data filter, and each change (about every 3 months) is the best moment to launch or promote.
3. **The data is open:** Showdown has the Champions formats (MIT), and Smogon publishes usage per regulation every month. That makes usage-weighted, realistic questions possible.
4. **Only one real competitor** (the Pikalytics Calc Quiz: one game, broad brackets). Nobody covers speed or turn order, progression, or Spanish.

## Next steps
1. **Choose the name.** Check the domain, GitHub organisation and social handles, and do a trademark search (research V10).
2. **Run the design prompts:** Rotom Dex master prompt (§0.8) → design system → S1 Hub → S3 Stat Duel → S4 KO or Not → S6 Turn Order → S8 Results.
3. **Verification spike (about a weekend):** confirm Champions support in `@smogon/calc`, the stat formula order, and the Smogon spread format (research V1, V2, V8).
4. **Validate with players:** a 3-question poll in r/VGC and Spanish-speaking VGC Discord servers. What do you misjudge most: speed, KOs, types, or the meta? (research V11)
5. **Build the data pipeline and the M-D pack before any UI**, then the MVP. Aim to launch at the **start of M-E (around 3 Mar 2027)**.

---
*Unofficial fan project. Pokémon and all related names are trademarks of Nintendo, Creatures Inc., GAME FREAK inc. and The Pokémon Company.*

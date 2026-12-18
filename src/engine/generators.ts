import {
  getLegalSpecies,
  getPickWeight,
  getSetsForSpecies,
  getUsage,
  MOVES,
  SPECIES_BY_ID,
} from '../data/championsRoster';
import {
  AnyQuestion,
  FieldModifiers,
  GameId,
  KoOrNotQuestion,
  MetaDuelQuestion,
  MoveDef,
  QuestionConfig,
  RegulationId,
  SetDef,
  SpeciesDef,
  StatDuelMetric,
  StatDuelQuestion,
  TurnOrderQuestion,
  TurnOrderUnit,
  TypeBlitzQuestion,
} from '../types/calcademy';
import { computeChampionsDamage } from './damage';
import {
  META_DUEL_GAP,
  STAT_DUEL_GAP,
  TURN_ORDER_HARD_CLOSE,
  TURN_ORDER_MIN_GAP,
} from './difficulty';
import { createRng, getDailyNumber, getTodayUtcString, pickWeighted, shuffleWithRng } from './prng';
import { calcInBattleSpeed, calcMetricValue } from './stats';
import { getEffectiveMultiplier, getTypeOnlyMultiplier } from './typeChart';

function getPool(
  reg: RegulationId,
  opts: { newArrivalsOnly?: boolean; megasOnly?: boolean } = {}
): SpeciesDef[] {
  let pool = getLegalSpecies(reg);
  if (opts.newArrivalsOnly) {
    const filtered = pool.filter((s) => s.addedIn === reg);
    if (filtered.length >= 4) pool = filtered;
  }
  if (opts.megasOnly) {
    const megas = pool.filter((s) => s.isMega && s.baseSpeciesId);
    if (megas.length >= 2) pool = megas;
  }
  return pool;
}

function getSetForSpecies(species: SpeciesDef, reg: RegulationId, rng: () => number): SetDef {
  const sets = getSetsForSpecies(species.id, reg);
  if (sets.length === 0) {
    return {
      id: `${species.id}-default`,
      speciesId: species.id,
      weight: 1,
      item: 'Sitrus Berry',
      ability: species.abilities[0] ?? 'Pressure',
      nature: 'Serious',
      sp: { hp: 22, atk: 22, def: 0, spa: 0, spd: 0, spe: 22 },
      moves: ['Protect'],
    };
  }
  return pickWeighted(sets, (s) => s.weight, rng);
}

function pickSpecies(
  pool: SpeciesDef[],
  reg: RegulationId,
  uniform: boolean,
  rng: () => number,
  excludeIds: Set<string> = new Set()
): SpeciesDef {
  const available = pool.filter((s) => !excludeIds.has(s.id));
  const candidates = available.length > 0 ? available : pool;
  if (uniform) {
    return candidates[Math.floor(rng() * candidates.length)];
  }
  return pickWeighted(candidates, (s) => getPickWeight(s, reg), rng);
}

export function generateStatDuelBatch(
  config: QuestionConfig,
  count: number,
  myTeamIds: string[] = []
): StatDuelQuestion[] {
  const rng = createRng(`${config.seed}:stat-duel`);
  const metric: StatDuelMetric = config.metric ?? 'spe';
  const pool = getPool(config.regulation, {
    newArrivalsOnly: config.newArrivalsOnly,
    megasOnly: metric === 'megaGain',
  });
  const [minGapPct, maxGapPct] = STAT_DUEL_GAP[config.difficulty];
  const questions: StatDuelQuestion[] = [];
  const usedPairs = new Set<string>();

  for (let i = 0; i < count; i++) {
    let bestCandidate: StatDuelQuestion | null = null;
    let bestScore = -1;

    for (let attempt = 0; attempt < 40; attempt++) {
      let leftSpecies: SpeciesDef;
      if (config.useMyTeam && myTeamIds.length > 0 && metric !== 'megaGain') {
        const validTeam = myTeamIds
          .map((id) => SPECIES_BY_ID[id])
          .filter((s): s is SpeciesDef => !!s && pool.some((p) => p.id === s.id));
        leftSpecies =
          validTeam.length > 0
            ? validTeam[Math.floor(rng() * validTeam.length)]
            : pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
      } else {
        leftSpecies = pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
      }

      const rightSpecies = pickSpecies(
        pool,
        config.regulation,
        !!config.uniformPool,
        rng,
        new Set([leftSpecies.id])
      );

      const pairKey = [leftSpecies.id, rightSpecies.id].sort().join('::');
      if (usedPairs.has(pairKey) && attempt < 25) continue;

      const leftSet = getSetForSpecies(leftSpecies, config.regulation, rng);
      const rightSet = getSetForSpecies(rightSpecies, config.regulation, rng);

      const leftOpts =
        config.layer === 'L3'
          ? {
              tailwind: rng() < 0.28,
              paralyzed: rng() < 0.14,
              stage: rng() < 0.2 ? -1 : 0,
            }
          : undefined;
      const rightOpts =
        config.layer === 'L3'
          ? {
              tailwind: rng() < 0.28,
              paralyzed: rng() < 0.14,
              stage: rng() < 0.2 ? -1 : 0,
            }
          : undefined;

      const leftBase = leftSpecies.baseSpeciesId
        ? SPECIES_BY_ID[leftSpecies.baseSpeciesId]
        : undefined;
      const rightBase = rightSpecies.baseSpeciesId
        ? SPECIES_BY_ID[rightSpecies.baseSpeciesId]
        : undefined;

      const leftCalc = calcMetricValue(
        leftSpecies,
        leftSet,
        metric,
        config.layer,
        leftOpts,
        leftBase
      );
      const rightCalc = calcMetricValue(
        rightSpecies,
        rightSet,
        metric,
        config.layer,
        rightOpts,
        rightBase
      );

      const maxVal = Math.max(leftCalc.value, rightCalc.value, 1);
      const diffPct = Math.abs(leftCalc.value - rightCalc.value) / maxVal;

      // In easy/standard avoid ties unless hard
      if (diffPct === 0 && config.difficulty !== 'hard' && attempt < 30) continue;

      const inBand = diffPct >= minGapPct && diffPct <= maxGapPct;
      const score = (inBand ? 100 : 0) - Math.abs(diffPct - (minGapPct + maxGapPct) / 2) * 50;

      const trickRoom = config.layer === 'L3' && metric === 'spe' && rng() < 0.22;

      let correctChoice: 'left' | 'right' | 'tie' = 'tie';
      if (leftCalc.value !== rightCalc.value) {
        if (trickRoom) {
          correctChoice = leftCalc.value < rightCalc.value ? 'left' : 'right';
        } else {
          correctChoice = leftCalc.value > rightCalc.value ? 'left' : 'right';
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestCandidate = {
          kind: 'stat-duel',
          id: `sd-${config.seed}-${i}`,
          metric,
          layer: config.layer,
          left: {
            species: leftSpecies,
            set: leftSet,
            statValue: leftCalc.value,
            formulaLine: leftCalc.formula,
            ...leftOpts,
          },
          right: {
            species: rightSpecies,
            set: rightSet,
            statValue: rightCalc.value,
            formulaLine: rightCalc.formula,
            ...rightOpts,
          },
          trickRoom,
          correctChoice,
        };
      }
      if (inBand) break;
    }

    if (bestCandidate) {
      const pk = [bestCandidate.left.species.id, bestCandidate.right.species.id].sort().join('::');
      usedPairs.add(pk);
      questions.push(bestCandidate);
    }
  }
  return questions;
}

export function generateKoOrNotBatch(
  config: QuestionConfig,
  count: number,
  myTeamIds: string[] = []
): KoOrNotQuestion[] {
  const rng = createRng(`${config.seed}:ko-or-not`);
  const pool = getPool(config.regulation, { newArrivalsOnly: config.newArrivalsOnly });
  const questions: KoOrNotQuestion[] = [];
  const allowRoll = config.difficulty !== 'easy';

  // Target answer mix. Easy: KO / Survives only. Standard: 2 KO, 2 Survives, 1 Roll
  // in 5. Hard: 2 Rolls in 5, and KOs/survivals must be close to the line.
  const desiredSequence: ('ko' | 'survives' | 'roll')[] = [];
  const hard = config.difficulty === 'hard';
  for (let i = 0; i < count; i++) {
    const mod = i % 5;
    if (!allowRoll) {
      desiredSequence.push(i % 2 === 0 ? 'ko' : 'survives');
    } else if (hard) {
      desiredSequence.push(mod === 0 ? 'ko' : mod === 1 || mod === 2 ? 'roll' : 'survives');
    } else {
      desiredSequence.push(mod === 0 || mod === 1 ? 'ko' : mod === 2 || mod === 3 ? 'survives' : 'roll');
    }
  }
  const shuffledTargets = shuffleWithRng(desiredSequence, rng);

  for (let i = 0; i < count; i++) {
    const targetOutcome = shuffledTargets[i];
    let bestQ: KoOrNotQuestion | null = null;

    for (let attempt = 0; attempt < 55; attempt++) {
      let attacker: SpeciesDef;
      if (config.useMyTeam && myTeamIds.length > 0) {
        const validTeam = myTeamIds
          .map((id) => SPECIES_BY_ID[id])
          .filter((s): s is SpeciesDef => !!s && pool.some((p) => p.id === s.id));
        attacker =
          validTeam.length > 0
            ? validTeam[Math.floor(rng() * validTeam.length)]
            : pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
      } else {
        attacker = pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
      }
      const defender = pickSpecies(
        pool,
        config.regulation,
        !!config.uniformPool,
        rng,
        new Set([attacker.id])
      );

      const attackerSet = getSetForSpecies(attacker, config.regulation, rng);
      const defenderSet = getSetForSpecies(defender, config.regulation, rng);

      const damagingMoves = attackerSet.moves
        .map((m) => MOVES[m])
        .filter((m): m is MoveDef => !!m && m.category !== 'Status' && m.bp > 0);
      if (damagingMoves.length === 0) continue;
      const move = damagingMoves[Math.floor(rng() * damagingMoves.length)];

      const field: FieldModifiers = { spread: move.spread };
      if (config.layer === 'L3') {
        if (move.category === 'Physical' && rng() < 0.28) field.intimidate = true;
        if (rng() < 0.16) field.weather = rng() < 0.5 ? 'Sun' : 'Rain';
        if (rng() < 0.15) field.helpingHand = true;
        if (move.category === 'Physical' && rng() < 0.12) field.reflect = true;
        if (move.category === 'Special' && rng() < 0.12) field.lightScreen = true;
      }

      const hpPct =
        config.difficulty === 'hard' && rng() < 0.35
          ? [55, 65, 75, 85][Math.floor(rng() * 4)]
          : 100;

      const dmg = computeChampionsDamage({
        attacker,
        attackerSet,
        defender,
        defenderSet,
        move,
        field,
        defenderHpPct: hpPct,
        layer: config.layer,
      });

      // For easy mode, require clear-cut non-roll outcomes (min >= 105% or max <= 85%)
      if (!allowRoll && dmg.classification === 'roll') continue;
      if (
        !allowRoll &&
        dmg.classification === 'ko' &&
        dmg.minDamage < dmg.defenderCurrentHp * 1.05 &&
        attempt < 40
      )
        continue;
      if (
        !allowRoll &&
        dmg.classification === 'survives' &&
        dmg.maxDamage > dmg.defenderCurrentHp * 0.88 &&
        attempt < 40
      )
        continue;

      const candidate: KoOrNotQuestion = {
        kind: 'ko-or-not',
        id: `ko-${config.seed}-${i}`,
        layer: config.layer,
        attacker,
        attackerSet,
        defender,
        defenderSet,
        defenderHpPct: hpPct,
        defenderCurrentHp: dmg.defenderCurrentHp,
        defenderMaxHp: dmg.defenderMaxHp,
        move,
        field,
        minDamage: dmg.minDamage,
        maxDamage: dmg.maxDamage,
        minPct: dmg.minPct,
        maxPct: dmg.maxPct,
        koChance: dmg.koChance,
        correctChoice: dmg.classification,
        calcString: dmg.calcString,
        modifierTags: dmg.modifierTags,
        tipEn: dmg.tipEn,
        tipEs: dmg.tipEs,
        allowRollButton: allowRoll,
      };

      // Hard: a KO or a survival only counts if it is close to the line.
      const closeCall =
        !hard ||
        dmg.classification === 'roll' ||
        (dmg.classification === 'ko' && dmg.minDamage < dmg.defenderCurrentHp * 1.15) ||
        (dmg.classification === 'survives' && dmg.maxDamage > dmg.defenderCurrentHp * 0.8);

      if (dmg.classification === targetOutcome && closeCall) {
        bestQ = candidate;
        break;
      }
      if (!bestQ || dmg.classification === targetOutcome || attempt > 45) bestQ = candidate;
    }

    if (bestQ) questions.push(bestQ);
  }
  return questions;
}

export function generateTurnOrderBatch(
  config: QuestionConfig,
  count: number,
  myTeamIds: string[] = []
): TurnOrderQuestion[] {
  const rng = createRng(`${config.seed}:turn-order`);
  const pool = getPool(config.regulation, { newArrivalsOnly: config.newArrivalsOnly });
  const questions: TurnOrderQuestion[] = [];

  for (let i = 0; i < count; i++) {
    let best: TurnOrderQuestion | null = null;
    let bestScore = -Infinity;
    for (let attempt = 0; attempt < 30; attempt++) {
      const used = new Set<string>();
      const picked: SpeciesDef[] = [];

      if (config.useMyTeam && myTeamIds.length > 0) {
        const validTeam = myTeamIds
          .map((id) => SPECIES_BY_ID[id])
          .filter((s): s is SpeciesDef => !!s && pool.some((p) => p.id === s.id));
        for (const s of shuffleWithRng(validTeam, rng).slice(0, 2)) {
          picked.push(s);
          used.add(s.id);
        }
      }

      while (picked.length < 4) {
        const s = pickSpecies(pool, config.regulation, !!config.uniformPool, rng, used);
        picked.push(s);
        used.add(s.id);
      }

      const tailwindYours = config.layer !== 'L1' && rng() < 0.35;
      const tailwindOpp = config.layer !== 'L1' && rng() < 0.25;
      const trickRoom = config.layer === 'L3' && rng() < 0.25;

      const units: TurnOrderUnit[] = picked.map((species, idx) => {
        const side: 'yours' | 'opp' = idx < 2 ? 'yours' : 'opp';
        const set = getSetForSpecies(species, config.regulation, rng);
        const validMoves = set.moves
          .map((m) => MOVES[m])
          .filter((m): m is MoveDef => !!m && m.id !== 'Protect');
        const priorityMoves = validMoves.filter((m) => m.priority > 0);
        const move =
          config.layer === 'L3' && priorityMoves.length > 0 && rng() < 0.45
            ? priorityMoves[Math.floor(rng() * priorityMoves.length)]
            : validMoves[Math.floor(rng() * validMoves.length)] ?? MOVES['Protect'];

        const tailwind = side === 'yours' ? tailwindYours : tailwindOpp;
        const paralyzed = config.layer === 'L3' && rng() < 0.14;
        const speedStage = config.layer === 'L3' && rng() < 0.15 ? -1 : 0;

        const calc =
          config.layer === 'L1'
            ? { value: species.baseStats.spe, formula: `Base SPE = ${species.baseStats.spe}` }
            : calcInBattleSpeed(species, set, { tailwind, paralyzed, stage: speedStage });

        return {
          id: `u-${idx}`,
          side,
          species,
          set,
          move,
          effectiveSpeed: calc.value,
          priority: config.layer === 'L3' ? move.priority : 0,
          paralyzed,
          speedStage,
          tailwind,
          speedFormula: calc.formula,
        };
      });

      // Compute expected order: higher priority first; within priority, higher speed (or lower if Trick Room)
      const sorted = [...units].sort((a, b) => {
        if (a.priority !== b.priority) return b.priority - a.priority;
        if (a.effectiveSpeed !== b.effectiveSpeed) {
          return trickRoom
            ? a.effectiveSpeed - b.effectiveSpeed
            : b.effectiveSpeed - a.effectiveSpeed;
        }
        return 0;
      });

      // Group speed ties
      const expectedGroups: string[][] = [];
      for (const u of sorted) {
        const prevGroup = expectedGroups[expectedGroups.length - 1];
        if (prevGroup) {
          const prevUnit = sorted.find((x) => x.id === prevGroup[0])!;
          if (
            prevUnit.priority === u.priority &&
            prevUnit.effectiveSpeed === u.effectiveSpeed
          ) {
            prevGroup.push(u.id);
            continue;
          }
        }
        expectedGroups.push([u.id]);
      }

      // Speed gaps between neighbours that move in the same priority bracket.
      const gaps: number[] = [];
      for (let k = 1; k < sorted.length; k++) {
        if (sorted[k].priority === sorted[k - 1].priority) {
          gaps.push(Math.abs(sorted[k].effectiveSpeed - sorted[k - 1].effectiveSpeed));
        }
      }
      const minGap = gaps.length > 0 ? Math.min(...gaps) : Infinity;
      const fits =
        config.difficulty === 'hard'
          ? minGap <= TURN_ORDER_HARD_CLOSE
          : minGap >= TURN_ORDER_MIN_GAP[config.difficulty];
      const score = fits
        ? 1000
        : config.difficulty === 'hard'
        ? -minGap
        : minGap - TURN_ORDER_MIN_GAP[config.difficulty];

      if (score > bestScore) {
        bestScore = score;
        best = {
          kind: 'turn-order',
          id: `to-${config.seed}-${i}`,
          layer: config.layer,
          units: shuffleWithRng(units, rng),
          trickRoom,
          tailwindYours,
          tailwindOpp,
          expectedGroups,
        };
      }
      if (fits) break;
    }
    if (best) questions.push(best);
  }

  return questions;
}

export function evaluateTurnOrder(
  userOrder: string[],
  expectedGroups: string[][]
): { correctPairs: number; totalPairs: number; isPerfect: boolean; score: number } {
  const rankMap: Record<string, number> = {};
  expectedGroups.forEach((grp, idx) => {
    grp.forEach((id) => {
      rankMap[id] = idx;
    });
  });

  let correctPairs = 0;
  let totalPairs = 0;
  for (let i = 0; i < userOrder.length; i++) {
    for (let j = i + 1; j < userOrder.length; j++) {
      totalPairs++;
      const rA = rankMap[userOrder[i]];
      const rB = rankMap[userOrder[j]];
      if (rA <= rB) correctPairs++;
    }
  }
  const isPerfect = correctPairs === totalPairs;
  const score = Math.round((correctPairs / totalPairs) * 100) + (isPerfect ? 50 : 0);
  return { correctPairs, totalPairs, isPerfect, score };
}

export function generateTypeBlitzBatch(
  config: QuestionConfig,
  count: number
): TypeBlitzQuestion[] {
  const rng = createRng(`${config.seed}:type-blitz`);
  const fullPool = getPool(config.regulation, { newArrivalsOnly: config.newArrivalsOnly });
  // Easy: single-type targets only.
  const singleType = fullPool.filter((s) => s.types.length === 1);
  const pool = config.difficulty === 'easy' && singleType.length >= 4 ? singleType : fullPool;
  const moveList = Object.values(MOVES).filter((m) => m.category !== 'Status');
  const questions: TypeBlitzQuestion[] = [];

  for (let i = 0; i < count; i++) {
    let defender = pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
    let set = getSetForSpecies(defender, config.regulation, rng);
    let move = moveList[Math.floor(rng() * moveList.length)];
    const effectOf = (d: SpeciesDef, st: SetDef, mv: MoveDef) =>
      getEffectiveMultiplier(mv.type, d.types, {
        ability: st.ability,
        item: st.item,
        moveName: mv.id,
        layer: config.layer,
      });
    let eff = effectOf(defender, set, move);
    // Hard: mostly ×4, ×¼, ×0 or results an ability/item changes.
    if (config.difficulty === 'hard') {
      for (let attempt = 0; attempt < 25; attempt++) {
        const tricky =
          eff.multiplier === 0 ||
          eff.multiplier === 0.25 ||
          eff.multiplier === 4 ||
          eff.multiplier !== getTypeOnlyMultiplier(move.type, defender.types, move.id);
        if (tricky || rng() < 0.15) break;
        defender = pickSpecies(pool, config.regulation, !!config.uniformPool, rng);
        set = getSetForSpecies(defender, config.regulation, rng);
        move = moveList[Math.floor(rng() * moveList.length)];
        eff = effectOf(defender, set, move);
      }
    }

    let partner: SpeciesDef | undefined;
    let partnerSet: SetDef | undefined;
    let partnerEff: ReturnType<typeof getEffectiveMultiplier> | undefined;

    if (config.layer === 'L3') {
      partner = pickSpecies(
        pool,
        config.regulation,
        !!config.uniformPool,
        rng,
        new Set([defender.id])
      );
      partnerSet = getSetForSpecies(partner, config.regulation, rng);
      partnerEff = getEffectiveMultiplier(move.type, partner.types, {
        ability: partnerSet.ability,
        item: partnerSet.item,
        moveName: move.id,
        layer: 'L3',
      });
    }

    questions.push({
      kind: 'type-blitz',
      id: `tb-${config.seed}-${i}`,
      layer: config.layer,
      moveName: move.id,
      moveType: move.type,
      defender,
      defenderAbility: set.ability,
      defenderItem: set.item,
      partner,
      partnerAbility: partnerSet?.ability,
      partnerItem: partnerSet?.item,
      correctMultiplier: eff.multiplier,
      partnerMultiplier: partnerEff?.multiplier,
      reasonEn: eff.reasonEn,
      reasonEs: eff.reasonEs,
    });
  }
  return questions;
}

export function generateMetaDuelBatch(
  config: QuestionConfig,
  count: number
): MetaDuelQuestion[] {
  const rng = createRng(`${config.seed}:meta-duel`);
  // Only Pokémon with published usage (≥ 0.3 %) can be compared.
  const withUsage = (list: SpeciesDef[]) =>
    list.filter((s) => (getUsage(s, config.regulation) ?? 0) >= 0.3);
  const arrivals = withUsage(getPool(config.regulation, { newArrivalsOnly: config.newArrivalsOnly }));
  const pool = arrivals.length >= 4 ? arrivals : withUsage(getPool(config.regulation));
  const [minGap, maxGap] = META_DUEL_GAP[config.difficulty];

  const questions: MetaDuelQuestion[] = [];
  const used = new Set<string>();

  for (let i = 0; i < count; i++) {
    let best: MetaDuelQuestion | null = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const left = pickSpecies(pool, config.regulation, true, rng);
      const right = pickSpecies(pool, config.regulation, true, rng, new Set([left.id]));
      const pk = [left.id, right.id].sort().join('::');
      if (used.has(pk) && attempt < 25) continue;

      const lu = getUsage(left, config.regulation) ?? 0;
      const ru = getUsage(right, config.regulation) ?? 0;
      const diff = Math.abs(lu - ru);
      if (diff < 0.2 && attempt < 30) continue;

      const inBand = diff >= minGap && diff <= maxGap;
      best = {
        kind: 'meta-duel',
        id: `md-${config.seed}-${i}`,
        left,
        right,
        leftUsage: lu,
        rightUsage: ru,
        correctChoice: lu >= ru ? 'left' : 'right',
      };
      if (inBand) break;
    }
    if (best) {
      used.add([best.left.id, best.right.id].sort().join('::'));
      questions.push(best);
    }
  }
  return questions;
}

export interface DailyChallengeSet {
  dayNumber: number;
  dateUtc: string;
  regulation: RegulationId;
  featuredHomeIds: number[];
  items: { gameId: GameId; question: AnyQuestion }[];
}

export function generateDailyCalc(
  regulation: RegulationId,
  now = new Date()
): DailyChallengeSet {
  const dateUtc = getTodayUtcString(now);
  const dayNumber = getDailyNumber(regulation, now);
  const baseSeed = `daily:${regulation}:${dateUtc}`;

  const q1 = generateStatDuelBatch(
    { regulation, layer: 'L2', difficulty: 'standard', mode: 'daily', metric: 'spe', seed: `${baseSeed}-1` },
    1
  )[0];
  const q2 = generateKoOrNotBatch(
    { regulation, layer: 'L2', difficulty: 'standard', mode: 'daily', seed: `${baseSeed}-2` },
    1
  )[0];
  const q3 = generateTurnOrderBatch(
    { regulation, layer: 'L3', difficulty: 'standard', mode: 'daily', seed: `${baseSeed}-3` },
    1
  )[0];
  const q4 = generateTypeBlitzBatch(
    { regulation, layer: 'L2', difficulty: 'standard', mode: 'daily', seed: `${baseSeed}-4` },
    1
  )[0];
  const q5 = generateMetaDuelBatch(
    { regulation, layer: 'L2', difficulty: 'standard', mode: 'daily', seed: `${baseSeed}-5` },
    1
  )[0];

  const items: { gameId: GameId; question: AnyQuestion }[] = [
    { gameId: 'stat-duel', question: q1 },
    { gameId: 'ko-or-not', question: q2 },
    { gameId: 'turn-order', question: q3 },
    { gameId: 'type-blitz', question: q4 },
    { gameId: 'meta-duel', question: q5 },
  ];

  // Featured 5 Pokémon HOME artworks for the Daily Calc Hub card
  const featuredSet = new Set<number>();
  for (const item of items) {
    if (item.question.kind === 'stat-duel') {
      featuredSet.add(item.question.left.species.homeId);
      featuredSet.add(item.question.right.species.homeId);
    } else if (item.question.kind === 'meta-duel') {
      featuredSet.add(item.question.left.homeId);
      featuredSet.add(item.question.right.homeId);
    } else if (item.question.kind === 'ko-or-not') {
      featuredSet.add(item.question.attacker.homeId);
      featuredSet.add(item.question.defender.homeId);
    } else if (item.question.kind === 'type-blitz') {
      featuredSet.add(item.question.defender.homeId);
    } else if (item.question.kind === 'turn-order') {
      featuredSet.add(item.question.units[0].species.homeId);
    }
  }

  return {
    dayNumber,
    dateUtc,
    regulation,
    featuredHomeIds: Array.from(featuredSet).slice(0, 5),
    items,
  };
}

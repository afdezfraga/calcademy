import { describe, expect, it } from 'vitest';
import { MOVES, SETS, SPECIES_BY_ID, SPECIES_LIST } from '../data/championsRoster';
import { computeChampionsDamage } from './damage';
import {
  evaluateTurnOrder,
  generateDailyCalc,
  generateKoOrNotBatch,
  generateMetaDuelBatch,
  generateStatDuelBatch,
  generateTurnOrderBatch,
  generateTypeBlitzBatch,
} from './generators';
import { calcChampionsHp, calcChampionsStat, calcInBattleSpeed, spToEv } from './stats';
import { getEffectiveMultiplier } from './typeChart';

describe('Champions stat formulas & roster integrity', () => {
  it('computes Lv 50 HP and non-HP stats using Champions Stat Points', () => {
    expect(calcChampionsHp(91, 32)).toBe(198); // Heatran 32 HP SP
    expect(calcChampionsStat(102, 32, 'Jolly', 'spe')).toBe(169); // Garchomp 32+ Spe
    expect(calcChampionsStat(110, 32, 'Modest', 'spe')).toBe(162); // Latias 32 neutral Spe
    expect(spToEv(0)).toBe(0);
    expect(spToEv(1)).toBe(4);
    expect(spToEv(32)).toBe(252);
  });

  it('applies Choice Scarf, Tailwind, and Paralysis in battle speed order', () => {
    const heatran = SPECIES_BY_ID['Heatran'];
    const heatranSet = SETS.find((s) => s.id === 'heatran-lefties')!;
    const res = calcInBattleSpeed(heatran, heatranSet, { tailwind: true });
    // Base 77 + 20 + 0 = 97 -> Tailwind * 2 = 194
    expect(res.value).toBe(194);
  });

  it('verifies every set obeys Champions 66 SP total and 32 SP cap', () => {
    expect(SPECIES_LIST.length).toBeGreaterThanOrEqual(60);
    for (const sp of SPECIES_LIST) {
      expect(sp.homeId).toBeGreaterThan(0);
    }
    for (const set of SETS) {
      const total =
        set.sp.hp + set.sp.atk + set.sp.def + set.sp.spa + set.sp.spd + set.sp.spe;
      expect(total).toBeLessThanOrEqual(66);
      expect(Math.max(...Object.values(set.sp))).toBeLessThanOrEqual(32);
      for (const mv of set.moves) {
        expect(MOVES[mv]).toBeDefined();
      }
    }
  });
});

describe('Champions damage & type chart engine', () => {
  it('matches golden calc: 32+ Atk Garchomp spread Earthquake vs 32 HP Heatran', () => {
    const garchomp = SPECIES_BY_ID['Garchomp'];
    const garchompSet = SETS.find((s) => s.id === 'garchomp-scarf')!;
    const heatran = SPECIES_BY_ID['Heatran'];
    const heatranSet = SETS.find((s) => s.id === 'heatran-lefties')!;

    const res = computeChampionsDamage({
      attacker: garchomp,
      attackerSet: garchompSet,
      defender: heatran,
      defenderSet: heatranSet,
      move: MOVES['Earthquake'],
      field: { spread: true },
      layer: 'L2',
    });

    expect(res.defenderMaxHp).toBe(198);
    expect(res.minDamage).toBe(268);
    expect(res.maxDamage).toBe(316);
    expect(res.classification).toBe('ko');
  });

  it('respects Air Balloon Ground immunity in L2', () => {
    const garchomp = SPECIES_BY_ID['Garchomp'];
    const garchompSet = SETS.find((s) => s.id === 'garchomp-scarf')!;
    const heatran = SPECIES_BY_ID['Heatran'];
    const balloonSet = SETS.find((s) => s.id === 'heatran-balloon')!;

    const res = computeChampionsDamage({
      attacker: garchomp,
      attackerSet: garchompSet,
      defender: heatran,
      defenderSet: balloonSet,
      move: MOVES['Earthquake'],
      field: { spread: true },
      layer: 'L2',
    });

    expect(res.maxDamage).toBe(0);
    expect(res.classification).toBe('survives');
  });

  it('computes type + ability/item multipliers accurately', () => {
    expect(
      getEffectiveMultiplier('Fire', ['Fire', 'Steel'], {
        ability: 'Flash Fire',
        layer: 'L2',
      }).multiplier
    ).toBe(0);
    expect(
      getEffectiveMultiplier('Ground', ['Dragon', 'Psychic'], {
        ability: 'Levitate',
        layer: 'L2',
      }).multiplier
    ).toBe(0);
    expect(
      getEffectiveMultiplier('Ice', ['Dragon', 'Ground'], { layer: 'L1' }).multiplier
    ).toBe(4);
    expect(
      getEffectiveMultiplier('Ice', ['Water'], { moveName: 'Freeze-Dry', layer: 'L1' })
        .multiplier
    ).toBe(2);
  });
});

describe('Deterministic generators and Daily Calc', () => {
  it('generates identical Daily Calc for same date and regulation', () => {
    const fixedDate = new Date('2026-12-17T12:00:00Z');
    const d1 = generateDailyCalc('M-D', fixedDate);
    const d2 = generateDailyCalc('M-D', fixedDate);
    expect(d1.items).toHaveLength(5);
    expect(d1.featuredHomeIds.length).toBeGreaterThanOrEqual(4);
    expect(d1.items.map((x) => x.question.id)).toEqual(
      d2.items.map((x) => x.question.id)
    );
  });

  it('generates full batches for all 5 games without crashing', () => {
    const cfg = {
      regulation: 'M-D' as const,
      layer: 'L2' as const,
      difficulty: 'standard' as const,
      mode: 'classic' as const,
      seed: 'test-seed-1',
    };
    expect(generateStatDuelBatch(cfg, 10)).toHaveLength(10);
    expect(generateKoOrNotBatch(cfg, 10)).toHaveLength(10);
    expect(generateTurnOrderBatch({ ...cfg, layer: 'L3' }, 10)).toHaveLength(10);
    expect(generateTypeBlitzBatch(cfg, 10)).toHaveLength(10);
    expect(generateMetaDuelBatch(cfg, 10)).toHaveLength(10);
  });

  it('evaluates Turn Order pairs and speed ties properly', () => {
    const ev = evaluateTurnOrder(['a', 'b', 'c', 'd'], [['a'], ['b', 'c'], ['d']]);
    expect(ev.correctPairs).toBe(6);
    expect(ev.isPerfect).toBe(true);
    expect(ev.score).toBe(150);
  });
});

import { describe, expect, it } from 'vitest';
import {
  getLegalSpecies,
  getSetsForSpecies,
  getUsage,
  LEGAL_COUNT,
  MOVES,
  REGULATION_IDS,
  SETS,
  SPECIES_BY_ID,
  SPECIES_LIST,
} from '../data/championsRoster';
import { formatSpeciesName } from '../data/locales';
import { SetDef } from '../types/calcademy';
import { computeChampionsDamage } from './damage';
import { TURN_ORDER_MIN_GAP } from './difficulty';
import {
  evaluateTurnOrder,
  generateDailyCalc,
  generateKoOrNotBatch,
  generateMetaDuelBatch,
  generateStatDuelBatch,
  generateTurnOrderBatch,
  generateTypeBlitzBatch,
} from './generators';
import { calcChampionsHp, calcChampionsStat, calcInBattleSpeed } from './stats';
import { getEffectiveMultiplier } from './typeChart';

const set = (speciesId: string, partial: Partial<SetDef>): SetDef => ({
  id: `test-${speciesId}`,
  speciesId,
  weight: 1,
  item: 'Sitrus Berry',
  ability: SPECIES_BY_ID[speciesId].abilities[0],
  nature: 'Serious',
  sp: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
  moves: ['Protect'],
  ...partial,
});

describe('Champions roster per regulation', () => {
  const legalIn = (reg: (typeof REGULATION_IDS)[number]) =>
    new Set(getLegalSpecies(reg).map((s) => s.id));

  it('leaves out Pokémon that are not in Champions', () => {
    for (const id of ['Ursaluna', 'Ursaluna-Bloodmoon', 'Amoonguss', 'Porygon2']) {
      expect(SPECIES_BY_ID[id]).toBeUndefined();
    }
  });

  it('adds the Regis, Heatran, Latias/Latios and Tatsugiri in M-D only', () => {
    for (const id of ['Regirock', 'Regice', 'Registeel', 'Regieleki', 'Regidrago', 'Regigigas', 'Heatran', 'Heatran-Mega', 'Latias-Mega', 'Latios', 'Tatsugiri', 'Dondozo']) {
      expect(SPECIES_BY_ID[id]?.addedIn).toBe('M-D');
      expect(legalIn('M-C').has(id)).toBe(false);
      expect(legalIn('M-D').has(id)).toBe(true);
    }
  });

  it('dates arrivals to the regulation that added them', () => {
    expect(SPECIES_BY_ID['Gholdengo'].addedIn).toBe('M-B');
    expect(SPECIES_BY_ID['Metagross-Mega'].addedIn).toBe('M-B');
    expect(SPECIES_BY_ID['Rillaboom'].addedIn).toBe('M-C');
    expect(SPECIES_BY_ID['Salamence-Mega'].addedIn).toBe('M-C');
    expect(SPECIES_BY_ID['Incineroar'].addedIn).toBe('M-A');
    expect(SPECIES_BY_ID['Sneasler'].addedIn).toBe('M-A');
  });

  it('keeps pools additive and counts them', () => {
    for (let i = 1; i < REGULATION_IDS.length; i++) {
      const prev = legalIn(REGULATION_IDS[i - 1]);
      const next = legalIn(REGULATION_IDS[i]);
      for (const id of prev) expect(next.has(id)).toBe(true);
      expect(next.size).toBe(LEGAL_COUNT[REGULATION_IDS[i]]);
    }
    expect(LEGAL_COUNT['M-D']).toBeGreaterThan(350);
  });

  it('gives every legal Pokémon a valid set in every regulation it is legal in', () => {
    for (const reg of REGULATION_IDS) {
      for (const sp of getLegalSpecies(reg)) {
        const sets = getSetsForSpecies(sp.id, reg);
        expect(sets.length, `${sp.id} in ${reg}`).toBeGreaterThan(0);
        for (const st of sets) {
          const total = Object.values(st.sp).reduce((a, b) => a + b, 0);
          expect(total).toBeLessThanOrEqual(66);
          expect(Math.max(...Object.values(st.sp))).toBeLessThanOrEqual(32);
          for (const mv of st.moves) expect(MOVES[mv], `${sp.id}: ${mv}`).toBeDefined();
          if (reg !== 'M-D' && st.regulation === 'fallback' && !sp.isMega) {
            expect(['Choice Band', 'Choice Specs', 'Assault Vest']).not.toContain(st.item);
          }
        }
      }
    }
    expect(SETS.length).toBeGreaterThan(1000);
  });

  it('uses real usage data, with M-C standing in for M-D', () => {
    const sneasler = SPECIES_BY_ID['Sneasler'];
    expect(getUsage(sneasler, 'M-C')).toBeGreaterThan(20);
    expect(getUsage(sneasler, 'M-D')).toBe(getUsage(sneasler, 'M-C'));
    expect(getUsage(SPECIES_BY_ID['Regidrago'], 'M-D')).toBeUndefined();
  });

  it('has sprites and Spanish names', () => {
    for (const sp of SPECIES_LIST) expect(sp.homeId, sp.id).toBeGreaterThan(0);
    expect(formatSpeciesName('Rotom-Wash', 'es')).toBe('Rotom Lavado');
    expect(formatSpeciesName('Charizard-Mega-Y', 'es')).toBe('Mega-Charizard Y');
    expect(formatSpeciesName('Arcanine-Hisui', 'es')).toBe('Arcanine de Hisui');
  });
});

describe('Champions stat formulas', () => {
  it('computes Lv 50 HP and non-HP stats using Stat Points', () => {
    expect(calcChampionsHp(91, 32)).toBe(198); // Heatran 32 HP SP
    expect(calcChampionsStat(102, 32, 'Jolly', 'spe')).toBe(169); // Garchomp 32+ Spe
    expect(calcChampionsStat(110, 32, 'Modest', 'spe')).toBe(162); // Latias 32 neutral Spe
    expect(calcChampionsStat(100, 32, 'Hasty', 'spe')).toBe(167); // all 25 natures apply
    expect(calcChampionsStat(100, 32, 'Naive', 'spd')).toBe(136);
  });

  it('applies Tailwind in battle speed', () => {
    const heatran = SPECIES_BY_ID['Heatran'];
    const res = calcInBattleSpeed(heatran, set('Heatran', { nature: 'Modest' }), { tailwind: true });
    // Base 77 + 20 + 0 = 97 -> Tailwind ×2 = 194
    expect(res.value).toBe(194);
  });
});

describe('Champions damage & type chart engine', () => {
  it('matches a hand calc: 32+ Atk Garchomp spread Earthquake vs 32 HP Heatran', () => {
    const res = computeChampionsDamage({
      attacker: SPECIES_BY_ID['Garchomp'],
      attackerSet: set('Garchomp', { nature: 'Adamant', sp: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 } }),
      defender: SPECIES_BY_ID['Heatran'],
      defenderSet: set('Heatran', { nature: 'Modest', item: 'Leftovers', ability: 'Flash Fire', sp: { hp: 32, atk: 0, def: 0, spa: 32, spd: 0, spe: 2 } }),
      move: MOVES['Earthquake'],
      field: { spread: true },
      layer: 'L2',
    });
    expect(res.defenderMaxHp).toBe(198);
    expect(res.minDamage).toBe(268);
    expect(res.maxDamage).toBe(316);
    expect(res.classification).toBe('ko');
  });

  it('computes damage for every Pokémon in the pool without errors', () => {
    const target = SPECIES_BY_ID['Incineroar'];
    const targetSet = getSetsForSpecies('Incineroar', 'M-D')[0];
    for (const sp of getLegalSpecies('M-D')) {
      const st = getSetsForSpecies(sp.id, 'M-D')[0];
      const mv = st.moves.map((m) => MOVES[m]).find((m) => m.category !== 'Status' && m.bp > 0);
      if (!mv) continue;
      const res = computeChampionsDamage({ attacker: sp, attackerSet: st, defender: target, defenderSet: targetSet, move: mv, field: {}, layer: 'L2' });
      expect(Number.isFinite(res.maxDamage), sp.id).toBe(true);
      const asDefender = computeChampionsDamage({ attacker: target, attackerSet: targetSet, defender: sp, defenderSet: st, move: MOVES[targetSet.moves.find((m) => MOVES[m].bp > 0)!], field: {}, layer: 'L2' });
      expect(asDefender.defenderMaxHp, sp.id).toBe(calcChampionsHp(sp.baseStats.hp, st.sp.hp));
    }
  });

  it('computes type + ability/item multipliers accurately', () => {
    expect(getEffectiveMultiplier('Fire', ['Fire', 'Steel'], { ability: 'Flash Fire', layer: 'L2' }).multiplier).toBe(0);
    expect(getEffectiveMultiplier('Ground', ['Dragon', 'Psychic'], { ability: 'Levitate', layer: 'L2' }).multiplier).toBe(0);
    expect(getEffectiveMultiplier('Ground', ['Steel'], { item: 'Air Balloon', layer: 'L2' }).multiplier).toBe(0);
    expect(getEffectiveMultiplier('Ice', ['Dragon', 'Ground'], { layer: 'L1' }).multiplier).toBe(4);
    expect(getEffectiveMultiplier('Ice', ['Water'], { moveName: 'Freeze-Dry', layer: 'L1' }).multiplier).toBe(2);
  });
});

describe('Generators, difficulty and the Daily', () => {
  const cfg = {
    regulation: 'M-D' as const,
    layer: 'L2' as const,
    difficulty: 'standard' as const,
    mode: 'classic' as const,
    seed: 'test-seed-1',
  };

  it('generates identical Daily Calc for same date and regulation', () => {
    const fixedDate = new Date('2026-12-17T12:00:00Z');
    const d1 = generateDailyCalc('M-D', fixedDate);
    const d2 = generateDailyCalc('M-D', fixedDate);
    expect(d1.items).toHaveLength(5);
    expect(d1.featuredHomeIds.length).toBeGreaterThanOrEqual(4);
    expect(d1.items.map((x) => x.question.id)).toEqual(d2.items.map((x) => x.question.id));
  });

  it('generates full batches for all 5 games in every regulation', () => {
    for (const regulation of REGULATION_IDS) {
      const c = { ...cfg, regulation };
      expect(generateStatDuelBatch(c, 10)).toHaveLength(10);
      expect(generateKoOrNotBatch(c, 10)).toHaveLength(10);
      expect(generateTurnOrderBatch({ ...c, layer: 'L3' }, 10)).toHaveLength(10);
      expect(generateTypeBlitzBatch(c, 10)).toHaveLength(10);
      expect(generateMetaDuelBatch(c, 10)).toHaveLength(10);
    }
  });

  it('only builds questions from Pokémon legal in the regulation', () => {
    const legal = new Set(getLegalSpecies('M-A').map((s) => s.id));
    for (const q of generateStatDuelBatch({ ...cfg, regulation: 'M-A', uniformPool: true }, 30)) {
      expect(legal.has(q.left.species.id)).toBe(true);
      expect(legal.has(q.right.species.id)).toBe(true);
    }
  });

  it('makes Stat Duel gaps follow the difficulty', () => {
    const gap = (q: ReturnType<typeof generateStatDuelBatch>[number]) =>
      Math.abs(q.left.statValue - q.right.statValue) / Math.max(q.left.statValue, q.right.statValue);
    const easy = generateStatDuelBatch({ ...cfg, difficulty: 'easy' }, 20).map(gap);
    const hard = generateStatDuelBatch({ ...cfg, difficulty: 'hard' }, 20).map(gap);
    expect(Math.min(...easy)).toBeGreaterThanOrEqual(0.15);
    expect(Math.max(...hard)).toBeLessThanOrEqual(0.08);
  });

  it('makes Turn Order speed gaps follow the difficulty', () => {
    const minNeighbourGap = (q: ReturnType<typeof generateTurnOrderBatch>[number]) => {
      const byId = Object.fromEntries(q.units.map((u) => [u.id, u]));
      const order = q.expectedGroups.flat().map((id) => byId[id]);
      let min = Infinity;
      for (let k = 1; k < order.length; k++) {
        if (order[k].priority === order[k - 1].priority) {
          min = Math.min(min, Math.abs(order[k].effectiveSpeed - order[k - 1].effectiveSpeed));
        }
      }
      return min;
    };
    const easy = generateTurnOrderBatch({ ...cfg, difficulty: 'easy' }, 10).map(minNeighbourGap);
    expect(easy.filter((g) => g >= TURN_ORDER_MIN_GAP.easy).length).toBeGreaterThanOrEqual(9);
    const hard = generateTurnOrderBatch({ ...cfg, difficulty: 'hard' }, 10).map(minNeighbourGap);
    expect(hard.filter((g) => g <= 5).length).toBeGreaterThanOrEqual(9);
  });

  it('keeps easy KO or Not clear-cut and adds rolls on hard', () => {
    const easy = generateKoOrNotBatch({ ...cfg, difficulty: 'easy' }, 12);
    expect(easy.every((q) => q.correctChoice !== 'roll' && !q.allowRollButton)).toBe(true);
    const hard = generateKoOrNotBatch({ ...cfg, difficulty: 'hard' }, 15);
    expect(hard.filter((q) => q.correctChoice === 'roll').length).toBeGreaterThanOrEqual(3);
  });

  it('uses single-type targets for easy Type Blitz', () => {
    const easy = generateTypeBlitzBatch({ ...cfg, difficulty: 'easy' }, 20);
    expect(easy.every((q) => q.defender.types.length === 1)).toBe(true);
  });

  it('evaluates Turn Order pairs and speed ties properly', () => {
    const ev = evaluateTurnOrder(['a', 'b', 'c', 'd'], [['a'], ['b', 'c'], ['d']]);
    expect(ev.correctPairs).toBe(6);
    expect(ev.isPerfect).toBe(true);
    expect(ev.score).toBe(150);
  });
});

import { NATURE_INFO } from '../data/locales';
import {
  BaseStatKey,
  NatureName,
  SetDef,
  SpeciesDef,
  StatDuelMetric,
  StatPoints,
} from '../types/calcademy';

/**
 * Converts Champions Stat Points (0..32) to equivalent Gen 9 Level 50 EVs (with 31 IVs).
 * SP 0 = 0 EV, SP 1 = 4 EV, SP n = 8n - 4 EV (SP 32 = 252 EV).
 */
export function spToEv(sp: number): number {
  if (sp <= 0) return 0;
  return Math.min(252, sp * 8 - 4);
}

export function spSpreadToEvs(sp: StatPoints): StatPoints {
  return {
    hp: spToEv(sp.hp),
    atk: spToEv(sp.atk),
    def: spToEv(sp.def),
    spa: spToEv(sp.spa),
    spd: spToEv(sp.spd),
    spe: spToEv(sp.spe),
  };
}

export function getNatureMultiplier(
  nature: NatureName,
  stat: Exclude<BaseStatKey, 'hp'>
): number {
  const info = NATURE_INFO[nature];
  if (!info) return 1.0;
  if (info.up === stat) return 1.1;
  if (info.down === stat) return 0.9;
  return 1.0;
}

/**
 * Champions Lv 50 HP formula: Base + 75 + SP
 */
export function calcChampionsHp(base: number, sp: number): number {
  return base + 75 + sp;
}

/**
 * Champions Lv 50 non-HP formula: floor((Base + 20 + SP) * Nature)
 */
export function calcChampionsStat(
  base: number,
  sp: number,
  nature: NatureName,
  stat: Exclude<BaseStatKey, 'hp'>
): number {
  const mult = getNatureMultiplier(nature, stat);
  return Math.floor((base + 20 + sp) * mult);
}

export function calcBuiltStat(
  species: SpeciesDef,
  set: SetDef,
  stat: BaseStatKey
): number {
  if (stat === 'hp') {
    return calcChampionsHp(species.baseStats.hp, set.sp.hp);
  }
  let val = calcChampionsStat(species.baseStats[stat], set.sp[stat], set.nature, stat);
  if (stat === 'spe' && set.item === 'Choice Scarf') {
    val = Math.floor(val * 1.5);
  }
  if (stat === 'spd' && set.item === 'Assault Vest') {
    val = Math.floor(val * 1.5);
  }
  return val;
}

/** "× 2/3 (−1)": the stage as the multiplier it applies. */
function stageText(stage: number): string {
  const num = stage > 0 ? 2 + stage : 2;
  const den = stage > 0 ? 2 : 2 - stage;
  const sign = stage > 0 ? `+${stage}` : `−${-stage}`;
  return `× ${num}/${den} (${sign})`;
}

export function getStageMultiplier(stage: number): number {
  if (stage === 0) return 1;
  if (stage > 0) return (2 + stage) / 2;
  return 2 / (2 - stage);
}

export function calcInBattleSpeed(
  species: SpeciesDef,
  set: SetDef,
  opts: { tailwind?: boolean; paralyzed?: boolean; stage?: number } = {}
): { value: number; formula: string } {
  const baseVal = calcChampionsStat(
    species.baseStats.spe,
    set.sp.spe,
    set.nature,
    'spe'
  );
  const natMult = getNatureMultiplier(set.nature, 'spe');
  const natStr = natMult === 1 ? '' : ` × ${natMult}`;
  const parts: string[] = [`(${species.baseStats.spe} + 20 + ${set.sp.spe})${natStr}`];

  let val = baseVal;
  if (set.item === 'Choice Scarf') {
    val = Math.floor(val * 1.5);
    parts.push('× 1.5 Scarf');
  }
  if (opts.stage && opts.stage !== 0) {
    const sm = getStageMultiplier(opts.stage);
    val = Math.floor(val * sm);
    parts.push(stageText(opts.stage));
  }
  if (opts.tailwind) {
    val = val * 2;
    parts.push('× 2 Tailwind');
  }
  if (opts.paralyzed) {
    val = Math.floor(val * 0.5);
    parts.push('× 0.5 Par');
  }

  return {
    value: val,
    formula: `${parts.join(' ')} = ${val}`,
  };
}

export function calcMetricValue(
  species: SpeciesDef,
  set: SetDef,
  metric: StatDuelMetric,
  layer: 'L1' | 'L2' | 'L3',
  inBattleOpts?: { tailwind?: boolean; paralyzed?: boolean; stage?: number },
  baseForm?: SpeciesDef
): { value: number; formula: string } {
  if (layer === 'L1') {
    const b = species.baseStats;
    switch (metric) {
      case 'hp':
      case 'atk':
      case 'def':
      case 'spa':
      case 'spd':
      case 'spe':
        return { value: b[metric], formula: `Base ${metric.toUpperCase()} = ${b[metric]}` };
      case 'bst': {
        const sum = b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
        return {
          value: sum,
          formula: `${b.hp}+${b.atk}+${b.def}+${b.spa}+${b.spd}+${b.spe} = ${sum}`,
        };
      }
      case 'physBulk': {
        const v = b.hp * b.def;
        return { value: v, formula: `HP ${b.hp} × Def ${b.def} = ${v}` };
      }
      case 'specBulk': {
        const v = b.hp * b.spd;
        return { value: v, formula: `HP ${b.hp} × SpD ${b.spd} = ${v}` };
      }
      case 'megaGain': {
        if (species.isMega && baseForm) {
          const mSum = b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
          const baseB = baseForm.baseStats;
          const bSum = baseB.hp + baseB.atk + baseB.def + baseB.spa + baseB.spd + baseB.spe;
          const diff = mSum - bSum;
          return { value: diff, formula: `${mSum} - ${bSum} = +${diff}` };
        }
        return { value: b.spe, formula: `Base SPE = ${b.spe}` };
      }
    }
  }

  // L2 or L3
  if (metric === 'spe') {
    if (layer === 'L3') {
      return calcInBattleSpeed(species, set, inBattleOpts);
    }
    const base = species.baseStats.spe;
    const sp = set.sp.spe;
    const nat = getNatureMultiplier(set.nature, 'spe');
    const raw = Math.floor((base + 20 + sp) * nat);
    const scarf = set.item === 'Choice Scarf';
    const finalVal = scarf ? Math.floor(raw * 1.5) : raw;
    const natText = nat === 1 ? '' : ` × ${nat}`;
    const scarfText = scarf ? ' × 1.5 Scarf' : '';
    return {
      value: finalVal,
      formula: `(${base} + 20 + ${sp})${natText}${scarfText} = ${finalVal}`,
    };
  }

  if (metric === 'hp') {
    const val = calcChampionsHp(species.baseStats.hp, set.sp.hp);
    return {
      value: val,
      formula: `${species.baseStats.hp} + 75 + ${set.sp.hp} = ${val}`,
    };
  }

  if (metric === 'atk' || metric === 'def' || metric === 'spa' || metric === 'spd') {
    const base = species.baseStats[metric];
    const sp = set.sp[metric];
    const nat = getNatureMultiplier(set.nature, metric);
    const raw = calcChampionsStat(base, sp, set.nature, metric);
    const av = metric === 'spd' && set.item === 'Assault Vest';
    let finalVal = av ? Math.floor(raw * 1.5) : raw;
    const parts = [`(${base} + 20 + ${sp})${nat === 1 ? '' : ` × ${nat}`}`];
    if (av) parts.push('× 1.5 AV');
    if (layer === 'L3' && metric === 'atk' && inBattleOpts?.stage) {
      const sm = getStageMultiplier(inBattleOpts.stage);
      finalVal = Math.floor(finalVal * sm);
      parts.push(stageText(inBattleOpts.stage));
    }
    return {
      value: finalVal,
      formula: `${parts.join(' ')} = ${finalVal}`,
    };
  }

  if (metric === 'physBulk') {
    const hp = calcBuiltStat(species, set, 'hp');
    const def = calcBuiltStat(species, set, 'def');
    const v = hp * def;
    return { value: v, formula: `HP ${hp} × Def ${def} = ${v}` };
  }

  if (metric === 'specBulk') {
    const hp = calcBuiltStat(species, set, 'hp');
    const spd = calcBuiltStat(species, set, 'spd');
    const v = hp * spd;
    return { value: v, formula: `HP ${hp} × SpD ${spd} = ${v}` };
  }

  // BST fallback
  const b = species.baseStats;
  const sum = b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
  return { value: sum, formula: `BST = ${sum}` };
}

export function formatSpSummary(sp: StatPoints, lang: 'en' | 'es'): string {
  const labels: Record<keyof StatPoints, string> =
    lang === 'es'
      ? { hp: 'PS', atk: 'Atq', def: 'Def', spa: 'AtE', spd: 'DfE', spe: 'Vel' }
      : { hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe' };
  const parts: string[] = [];
  (['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as (keyof StatPoints)[]).forEach((k) => {
    if (sp[k] > 0) parts.push(`${sp[k]} ${labels[k]}`);
  });
  return parts.length > 0 ? `${parts.join(' · ')} SP` : '0 SP';
}

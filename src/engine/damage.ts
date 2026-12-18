import { calculate, Field, Generations, Move, Pokemon, Side, toID } from '@smogon/calc';
import { NATURE_INFO } from '../data/locales';
import { FieldModifiers, MoveDef, SetDef, SpeciesDef } from '../types/calcademy';
import { getEffectiveMultiplier, formatMult } from './typeChart';

// The calc's Champions generation: Lv 50, Stat Points instead of EVs/IVs, and
// Champions move changes (e.g. Psyshield Bash 90 BP). Its data predates some M-D
// arrivals (Regis, Mega Heatran...), so those borrow their Scarlet/Violet entry.
const champions = Generations.get(0);
const sv = Generations.get(9);

function speciesOverrides(id: string) {
  return champions.species.get(toID(id)) ? undefined : sv.species.get(toID(id));
}

function championsMove(name: string): Move {
  const overrides = champions.moves.get(toID(name)) ? undefined : sv.moves.get(toID(name));
  return new Move(champions, name, overrides ? { overrides } : undefined);
}

const NO_SP = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };

export interface DamageCalcOutput {
  minDamage: number;
  maxDamage: number;
  minPct: number;
  maxPct: number;
  defenderMaxHp: number;
  defenderCurrentHp: number;
  koChance: number;
  classification: 'ko' | 'survives' | 'roll';
  calcString: string;
  modifierTags: string[];
  tipEn: string;
  tipEs: string;
}

export function computeChampionsDamage(params: {
  attacker: SpeciesDef;
  attackerSet: SetDef;
  defender: SpeciesDef;
  defenderSet: SetDef;
  move: MoveDef;
  field: FieldModifiers;
  defenderHpPct?: number;
  layer?: 'L1' | 'L2' | 'L3';
}): DamageCalcOutput {
  const {
    attacker,
    attackerSet,
    defender,
    defenderSet,
    move,
    field,
    defenderHpPct = 100,
    layer = 'L2',
  } = params;

  // In the Champions generation `evs` are Stat Points (0–32 each).
  const atkPokemon = new Pokemon(champions, attacker.id, {
    nature: layer === 'L1' ? 'Serious' : attackerSet.nature,
    evs: layer === 'L1' ? NO_SP : attackerSet.sp,
    item: layer === 'L1' ? undefined : attackerSet.item,
    ability: layer === 'L1' ? attacker.abilities[0] : attackerSet.ability,
    boosts: field.intimidate && move.category === 'Physical' ? { atk: -1 } : undefined,
    overrides: speciesOverrides(attacker.id),
  });

  const defOptions = {
    nature: layer === 'L1' ? 'Serious' : defenderSet.nature,
    evs: layer === 'L1' ? NO_SP : defenderSet.sp,
    item: layer === 'L1' ? undefined : defenderSet.item,
    ability: layer === 'L1' ? defender.abilities[0] : defenderSet.ability,
    overrides: speciesOverrides(defender.id),
  };
  const maxHp = new Pokemon(champions, defender.id, defOptions).maxHP();
  const currentHp = Math.max(1, Math.round((maxHp * defenderHpPct) / 100));
  const defPokemon = new Pokemon(champions, defender.id, { ...defOptions, curHP: currentHp });

  const calcMove = championsMove(move.id);
  const calcField = new Field({
    gameType: 'Doubles',
    weather: field.weather,
    terrain: field.terrain,
    attackerSide: new Side({
      isHelpingHand: !!field.helpingHand,
    }),
    defenderSide: new Side({
      isReflect: !!field.reflect,
      isLightScreen: !!field.lightScreen,
    }),
  });

  const result = calculate(champions, atkPokemon, defPokemon, calcMove, calcField);
  const [rawMin, rawMax] = result.range();
  const minPct = Number(((rawMin / maxHp) * 100).toFixed(1));
  const maxPct = Number(((rawMax / maxHp) * 100).toFixed(1));

  // Compute exact KO chance from the 16 damage rolls against currentHp
  let koChance = 0;
  const rolls = Array.isArray(result.damage)
    ? result.damage
    : typeof result.damage === 'number'
    ? [result.damage]
    : [rawMin];
  const flatRolls = rolls.map((r) => (Array.isArray(r) ? r[0] : r));
  if (flatRolls.length > 0) {
    const koCount = flatRolls.filter((d) => d >= currentHp).length;
    koChance = Number(((koCount / flatRolls.length) * 100).toFixed(1));
  } else {
    koChance = rawMin >= currentHp ? 100 : rawMax < currentHp ? 0 : 50;
  }

  let classification: 'ko' | 'survives' | 'roll' = 'survives';
  if (rawMin >= currentHp) {
    // Check Focus Sash at 100% HP
    if (layer !== 'L1' && defenderSet.item === 'Focus Sash' && defenderHpPct === 100) {
      classification = 'survives';
      koChance = 0;
    } else {
      classification = 'ko';
      koChance = 100;
    }
  } else if (rawMax >= currentHp) {
    classification = 'roll';
  }

  // Format clean SP calc string (never "EVs" or "252")
  const atkStatKey = move.category === 'Special' ? 'spa' : 'atk';
  const defStatKey = move.category === 'Special' ? 'spd' : 'def';
  const atkSp = layer === 'L1' ? 0 : attackerSet.sp[atkStatKey];
  const defHpSp = layer === 'L1' ? 0 : defenderSet.sp.hp;
  const defStatSp = layer === 'L1' ? 0 : defenderSet.sp[defStatKey];
  const atkNatInfo = NATURE_INFO[attackerSet.nature];
  const defNatInfo = NATURE_INFO[defenderSet.nature];
  const atkPlus = layer !== 'L1' && atkNatInfo?.up === atkStatKey ? '+' : '';
  const defPlus = layer !== 'L1' && defNatInfo?.up === defStatKey ? '+' : '';
  const atkStatLbl = atkStatKey === 'spa' ? 'SpA' : 'Atk';
  const defStatLbl = defStatKey === 'spd' ? 'SpD' : 'Def';
  const spreadTxt = move.spread ? ' (spread)' : '';
  const intimTxt = field.intimidate && move.category === 'Physical' ? '-1 ' : '';
  const calcString = `${intimTxt}${atkSp}${atkPlus} ${atkStatLbl} ${attacker.id} ${move.id}${spreadTxt} vs. ${defHpSp} HP / ${defStatSp}${defPlus} ${defStatLbl} ${defender.id}: ${rawMin}–${rawMax} (${minPct.toFixed(1)}–${maxPct.toFixed(1)}%)`;

  // Build modifier tags
  const modifierTags: string[] = [];
  if (attacker.types.includes(move.type)) modifierTags.push('STAB ×1.5');
  const eff = getEffectiveMultiplier(move.type, defender.types, {
    ability: layer === 'L1' ? undefined : defenderSet.ability,
    item: layer === 'L1' ? undefined : defenderSet.item,
    moveName: move.id,
    layer,
  });
  modifierTags.push(`Type ×${formatMult(eff.multiplier)}`);
  if (move.spread) modifierTags.push('Spread ×0.75');
  if (field.intimidate && move.category === 'Physical') modifierTags.push('Intimidate −1 (×0.67)');
  if (field.weather === 'Sun' && move.type === 'Fire') modifierTags.push('Sun ×1.5');
  if (field.weather === 'Rain' && move.type === 'Water') modifierTags.push('Rain ×1.5');
  if (field.weather === 'Sun' && move.type === 'Water') modifierTags.push('Sun ×0.5');
  if (field.weather === 'Rain' && move.type === 'Fire') modifierTags.push('Rain ×0.5');
  if (field.helpingHand) modifierTags.push('Helping Hand ×1.5');
  if (field.reflect && move.category === 'Physical') modifierTags.push('Reflect ×0.67');
  if (field.lightScreen && move.category === 'Special') modifierTags.push('Light Screen ×0.67');
  if (layer !== 'L1' && attackerSet.item === 'Life Orb') modifierTags.push('Life Orb ×1.3');
  if (layer !== 'L1' && attackerSet.item === 'Choice Band' && move.category === 'Physical')
    modifierTags.push('Choice Band ×1.5');
  if (layer !== 'L1' && attackerSet.item === 'Choice Specs' && move.category === 'Special')
    modifierTags.push('Choice Specs ×1.5');
  if (layer !== 'L1' && defenderSet.item === 'Assault Vest' && move.category === 'Special')
    modifierTags.push('Assault Vest ×1.5 SpD');
  if (layer !== 'L1' && defenderSet.item === 'Focus Sash' && defenderHpPct === 100)
    modifierTags.push('Focus Sash (1 HP)');

  // Contextual learning tip
  let tipEn = `At Lv 50, ${defender.id} has ${currentHp}/${maxHp} HP.`;
  let tipEs = `Al Nv 50, ${defender.id} tiene ${currentHp}/${maxHp} PS.`;
  if (eff.multiplier === 0) {
    tipEn = eff.reasonEn;
    tipEs = eff.reasonEs;
  } else if (defenderSet.item === 'Focus Sash' && defenderHpPct === 100) {
    tipEn = 'Focus Sash guarantees survival at 1 HP from full.';
    tipEs = 'La Banda Focus garantiza aguantar a 1 PS desde el 100 %.';
  } else if (defender.id === 'Heatran' && move.type === 'Ground') {
    tipEn = 'Watch the item: Air Balloon turns ×4 Ground into ×0.';
    tipEs = 'Ojo al objeto: Globo Helio convierte un ×4 de Tierra en ×0.';
  } else if (move.spread) {
    tipEn = 'Spread moves deal ×0.75 damage in Doubles when hitting 2+ foes.';
    tipEs = 'Los movimientos de área hacen ×0,75 en Dobles al golpear a 2+ objetivos.';
  } else if (field.intimidate && move.category === 'Physical') {
    tipEn = 'Intimidate drops Attack by 1 stage (×2/3 physical output).';
    tipEs = 'Intimidación baja el Ataque 1 nivel (×2/3 de daño físico).';
  }

  return {
    minDamage: rawMin,
    maxDamage: rawMax,
    minPct,
    maxPct,
    defenderMaxHp: maxHp,
    defenderCurrentHp: currentHp,
    koChance,
    classification,
    calcString,
    modifierTags,
    tipEn,
    tipEs,
  };
}

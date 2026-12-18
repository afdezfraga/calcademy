/**
 * Pokémon Champions roster, per-regulation legality, usage and sets.
 *
 * Everything here is loaded from ./generated/champions-data.json, which
 * scripts/build-champions-data.mjs builds from pinned public sources
 * (Showdown legality per regulation, Smogon usage stats, @smogon/calc, PokeAPI).
 * Do not edit the JSON by hand: rerun `npm run data:build`.
 */
import rawData from './generated/champions-data.json';
import {
  MoveDef,
  NatureName,
  PokemonType,
  RegulationId,
  SetDef,
  SpeciesDef,
} from '../types/calcademy';

interface RawSpecies {
  id: string;
  num: number;
  homeId: number;
  types: string[];
  bs: number[];
  abilities: string[];
  addedIn: RegulationId;
  mega?: 1;
  base?: string;
  es?: string;
  usage: Partial<Record<RegulationId, number>>;
}

interface RawSet {
  s: string;
  r: RegulationId | 'fallback';
  w: number;
  item: string;
  ability: string;
  nature: string;
  sp: number[];
  moves: string[];
}

interface RawMove {
  t: string;
  bp: number;
  c: 'Physical' | 'Special' | 'Status';
  p: number;
  s: 0 | 1;
}

interface ChampionsData {
  sources: Record<string, unknown>;
  usageMeta: Partial<Record<RegulationId, { month: string; cutoff: number; battles: number }>>;
  mdOnlyItems: string[];
  itemFirstSeen: Record<string, RegulationId>;
  legalCount: Record<RegulationId, number>;
  species: RawSpecies[];
  sets: RawSet[];
  moves: Record<string, RawMove>;
  es: {
    moves: Record<string, string>;
    items: Record<string, string>;
    abilities: Record<string, string>;
  };
}

const data = rawData as unknown as ChampionsData;

export const REGULATION_IDS: RegulationId[] = ['M-A', 'M-B', 'M-C', 'M-D'];

const REG_ORDER: Record<RegulationId, number> = {
  'M-A': 1,
  'M-B': 2,
  'M-C': 3,
  'M-D': 4,
};

export const SPECIES_LIST: SpeciesDef[] = data.species.map((s) => ({
  id: s.id,
  dexNum: s.num,
  homeId: s.homeId,
  types: s.types as SpeciesDef['types'],
  baseStats: { hp: s.bs[0], atk: s.bs[1], def: s.bs[2], spa: s.bs[3], spd: s.bs[4], spe: s.bs[5] },
  abilities: s.abilities,
  addedIn: s.addedIn,
  ...(s.mega ? { isMega: true } : {}),
  ...(s.base ? { baseSpeciesId: s.base } : {}),
  ...(s.es ? { nameEs: s.es } : {}),
  usage: s.usage,
}));

export const SPECIES_BY_ID: Record<string, SpeciesDef> = Object.fromEntries(
  SPECIES_LIST.map((s) => [s.id, s])
);

/** Number of distinct Pokémon (Megas and stat-changing formes count separately) legal in each regulation. */
export const LEGAL_COUNT = data.legalCount;

export function isSpeciesLegalInReg(species: SpeciesDef, reg: RegulationId): boolean {
  return REG_ORDER[species.addedIn] <= REG_ORDER[reg];
}

export function getLegalSpecies(reg: RegulationId): SpeciesDef[] {
  return SPECIES_LIST.filter((s) => isSpeciesLegalInReg(s, reg));
}

export const MOVES: Record<string, MoveDef> = Object.fromEntries(
  Object.entries(data.moves).map(([id, m]) => [
    id,
    { id, type: m.t as PokemonType, bp: m.bp, category: m.c, priority: m.p, spread: m.s === 1 },
  ])
);

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const SETS: SetDef[] = data.sets.map((s, i) => ({
  id: `${slug(s.s)}-${s.r.toLowerCase()}-${i}`,
  speciesId: s.s,
  regulation: s.r,
  weight: s.w,
  item: s.item,
  ability: s.ability,
  nature: s.nature as NatureName,
  sp: { hp: s.sp[0], atk: s.sp[1], def: s.sp[2], spa: s.sp[3], spd: s.sp[4], spe: s.sp[5] },
  moves: s.moves,
}));

export const SETS_BY_SPECIES: Record<string, SetDef[]> = {};
for (const s of SETS) {
  (SETS_BY_SPECIES[s.speciesId] ??= []).push(s);
}

/** First regulation where an item shows up in usage data (M-D-only items from the M-C banlist). */
const ITEM_FIRST_SEEN = data.itemFirstSeen;

function withLegalItem(set: SetDef, reg: RegulationId): SetDef {
  const first = ITEM_FIRST_SEEN[set.item];
  if (!first || REG_ORDER[first] <= REG_ORDER[reg] || SPECIES_BY_ID[set.speciesId]?.isMega) return set;
  return { ...set, item: set.item.startsWith('Choice') ? 'Choice Scarf' : 'Sitrus Berry' };
}

/**
 * Sets a player would bring in `reg`: that regulation's Smogon usage sets, else the
 * latest earlier regulation's, else curated fallback sets, else the nearest later
 * regulation's. Items that were not legal yet in `reg` are swapped out.
 */
export function getSetsForSpecies(speciesId: string, reg: RegulationId): SetDef[] {
  const all = SETS_BY_SPECIES[speciesId] ?? [];
  const fromReg = (r: RegulationId) => all.filter((s) => s.regulation === r);
  for (let i = REG_ORDER[reg]; i >= 1; i--) {
    const hit = fromReg(REGULATION_IDS[i - 1]);
    if (hit.length > 0) return hit;
  }
  let picked = all.filter((s) => s.regulation === 'fallback');
  for (let i = REG_ORDER[reg] + 1; picked.length === 0 && i <= REGULATION_IDS.length; i++) {
    picked = fromReg(REGULATION_IDS[i - 1]);
  }
  return picked.map((s) => withLegalItem(s, reg));
}

/** Regulation whose published Smogon usage stands in for `reg`. M-D has no full month yet. */
export const USAGE_SOURCE: Record<RegulationId, RegulationId> = {
  'M-A': 'M-A',
  'M-B': 'M-B',
  'M-C': 'M-C',
  'M-D': 'M-C',
};

export const USAGE_META = data.usageMeta;

/** Smogon usage % for `species` in `reg` (or its stand-in), undefined if it has none. */
export function getUsage(species: SpeciesDef, reg: RegulationId): number | undefined {
  return species.usage[USAGE_SOURCE[reg]];
}

/**
 * Weight for usage-weighted picks: what you'd face on ladder. New arrivals without
 * data yet get a mid-table weight so they show up while you learn them.
 */
export function getPickWeight(species: SpeciesDef, reg: RegulationId): number {
  const u = getUsage(species, reg);
  if (u === undefined) return species.addedIn === reg ? 4 : 0.15;
  return u + 0.15;
}

/** Official Spanish names for moves, items and abilities in use. */
export const TERMS_ES = data.es;

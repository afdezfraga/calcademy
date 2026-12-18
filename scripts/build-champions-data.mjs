#!/usr/bin/env node
/**
 * Builds src/data/generated/champions-data.json: the Pokémon Champions roster per
 * regulation, Smogon usage, usage-derived sets, move data and official Spanish names.
 *
 * Sources (all pinned, so a rebuild gives the same file):
 *  - Pokémon Showdown: legality per regulation (data/mods/champions/formats-data.ts at a
 *    commit inside each regulation) and Champions doubles sets (fallback sets).
 *  - Smogon monthly usage stats (chaos JSON, 1630+ ladder) for M-A, M-B and M-C.
 *    M-D has no published month yet; the app shows M-C usage for it and says so.
 *  - @smogon/calc (installed): base stats, types, abilities, Champions move data.
 *  - PokeAPI CSV data: sprite ids, dex numbers and official Spanish names.
 *
 * Usage: node scripts/build-champions-data.mjs [--cache <dir>]
 * Downloads are cached (default: node_modules/.cache/calcademy-data). They are only
 * parsed as text/JSON, never executed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import calcPkg from '@smogon/calc';

const { Generations, toID } = calcPkg;
const g0 = Generations.get(0); // Champions
const g9 = Generations.get(9); // Scarlet/Violet + Z-A Megas (has the M-D arrivals g0 lacks)

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = join(ROOT, 'src/data/generated/champions-data.json');

const REGS = ['M-A', 'M-B', 'M-C', 'M-D'];

const SHOWDOWN_RAW = 'https://raw.githubusercontent.com/smogon/pokemon-showdown';
const LEGALITY = {
  'M-A': { sha: '3f1798ee9032eaa68448ca8637aed591edf55b0e', note: 'last change before Reg M-B (Champions 1.1.0, 17 Jun 2026)' },
  'M-B': { sha: 'eea85e7de3cb00fc8b4b988cc0cc9d63b4b6a23c', note: 'last change before Reg M-C (9 Sep 2026)' },
  'M-C': { sha: 'cbdc8519ef95661201aff116d6b6e4c338e086cd', note: 'during Reg M-C (Oct 2026)' },
  'M-D': { sha: '1fef617d25e38b56f009e64377d5460810616525', note: 'Reg M-D (Champions 1.3.0, Dec 2026)' },
};
const DOUBLES_SETS_SHA = '71f3f3178ae50583272f9686a29c6c3a877f3e6f';

const USAGE = {
  'M-A': { month: '2026-05', format: 'gen9championsvgc2026regma', cutoff: 1630 },
  'M-B': { month: '2026-08', format: 'gen9championsvgc2026regmb', cutoff: 1630 },
  'M-C': { month: '2026-11', format: 'gen9championsvgc2026regmc', cutoff: 1630 },
};

const POKEAPI_SHA = 'b5b860c21d16c158c53cf5a26bc576fac17ea1e9';
const POKEAPI_CSV = `https://raw.githubusercontent.com/PokeAPI/pokeapi/${POKEAPI_SHA}/data/v2/csv`;
const LANG_ES = '7';
const LANG_EN = '9';

// Items the M-C banlist names: they first became legal in M-D.
const M_D_ONLY_ITEMS = [
  'Adrenaline Orb', 'Assault Vest', 'Choice Band', 'Choice Specs', 'Flame Orb', 'Heatranite',
  'Latiasite', 'Latiosite', 'Mirror Herb', 'Tatsugirinite', 'Toxic Orb', 'Weakness Policy',
];

// Battle-only formes are not team choices.
const SKIP_FORMES = new Set(['aegislashblade', 'castformrainy', 'castformsnowy', 'castformsunny']);

const POKEAPI_NAME = {
  Indeedee: 'indeedee-male',
  'Indeedee-F': 'indeedee-female',
  Basculegion: 'basculegion-male',
  'Basculegion-F': 'basculegion-female',
  Meowstic: 'meowstic-male',
  'Meowstic-M-Mega': 'meowstic-male-mega',
  'Meowstic-F-Mega': 'meowstic-female-mega',
  Lycanroc: 'lycanroc-midday',
  Gourgeist: 'gourgeist-average',
  Aegislash: 'aegislash-shield',
  Mimikyu: 'mimikyu-disguised',
  Morpeko: 'morpeko-full-belly',
  Toxtricity: 'toxtricity-amped',
  'Tauros-Paldea-Combat': 'tauros-paldea-combat-breed',
  'Tauros-Paldea-Blaze': 'tauros-paldea-blaze-breed',
  'Tauros-Paldea-Aqua': 'tauros-paldea-aqua-breed',
  Palafin: 'palafin-zero',
  Squawkabilly: 'squawkabilly-green-plumage',
  Tatsugiri: 'tatsugiri-curly',
  'Greninja-Bond': 'greninja-battle-bond',
  Pyroar: 'pyroar-male',
  Maushold: 'maushold-family-of-four',
};

// Official Spanish names PokeAPI lacks or words differently from the games.
const SPECIES_ES = {
  'Indeedee-F': 'Indeedee ♀',
  'Basculegion-F': 'Basculegion ♀',
  'Tauros-Paldea-Combat': 'Tauros de Paldea (Raza Combatiente)',
  'Tauros-Paldea-Blaze': 'Tauros de Paldea (Raza Ardiente)',
  'Tauros-Paldea-Aqua': 'Tauros de Paldea (Raza Acuática)',
  'Aegislash-Shield': 'Aegislash',
};
const TERMS_ES = { items: { Leek: 'Puerro', 'Roseli Berry': 'Baya Hibis' } };

const MEGA_STONES = {
  'Heatran-Mega': 'Heatranite',
  'Latias-Mega': 'Latiasite',
  'Latios-Mega': 'Latiosite',
  'Tatsugiri-Curly-Mega': 'Tatsugirinite',
};

const TYPE_BOOST = {
  Normal: 'Silk Scarf', Fire: 'Charcoal', Water: 'Mystic Water', Electric: 'Magnet',
  Grass: 'Miracle Seed', Ice: 'Never-Melt Ice', Fighting: 'Black Belt', Poison: 'Poison Barb',
  Ground: 'Soft Sand', Flying: 'Sharp Beak', Psychic: 'Twisted Spoon', Bug: 'Silver Powder',
  Rock: 'Hard Stone', Ghost: 'Spell Tag', Dragon: 'Dragon Fang', Dark: 'Black Glasses',
  Steel: 'Metal Coat', Fairy: 'Fairy Feather',
};

const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

// ---------------------------------------------------------------- downloads

function argValue(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const CACHE = resolve(argValue('--cache') ?? join(ROOT, 'node_modules/.cache/calcademy-data'));
mkdirSync(CACHE, { recursive: true });

async function download(url, name) {
  const file = join(CACHE, name);
  if (!existsSync(file)) {
    process.stdout.write(`fetch ${url}\n`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return readFileSync(file, 'utf8');
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.length > 1 || r[0]);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

/** Parses a Showdown formats-data.ts as text: returns the ids legal in that build. */
function legalIds(source) {
  const ids = [];
  const re = /^\t([a-z0-9]+): \{([\s\S]*?)^\t\},/gm;
  let m;
  while ((m = re.exec(source))) {
    const body = m[2];
    if (/isNonstandard: "/.test(body)) continue;
    const tier = body.match(/\btier: "([^"]+)"/);
    if (tier && (tier[1] === 'Illegal' || tier[1] === 'Unreleased')) continue;
    ids.push(m[1]);
  }
  return ids;
}

// ---------------------------------------------------------------- helpers

// Showdown ids the calc names differently.
const CALC_ALIAS = { aegislash: 'aegislashshield' };
const calcSpecies = (id) => g0.species.get(CALC_ALIAS[id] ?? id) ?? g9.species.get(CALC_ALIAS[id] ?? id);
const calcMove = (name) => g0.moves.get(toID(name)) ?? g9.moves.get(toID(name));
const nameOf = (table0, table9, id) => (table0.get(id) ?? table9.get(id))?.name;
const sameStats = (a, b) =>
  STAT_KEYS.every((k) => a.baseStats[k] === b.baseStats[k]) && a.types.join('/') === b.types.join('/');
const share = (obj) => {
  const entries = Object.entries(obj ?? {}).filter(([k]) => k && k !== 'nothing');
  const total = entries.reduce((s, [, w]) => s + w, 0) || 1;
  return entries.map(([k, w]) => [k, w / total]).sort((a, b) => b[1] - a[1]);
};
const pokeapiIdentifier = (name) =>
  POKEAPI_NAME[name] ??
  name
    .toLowerCase()
    .replace(/[.'’:]/g, '')
    .replace(/é/g, 'e')
    .replace(/\s+/g, '-');
const termIdentifier = (name) =>
  name
    .toLowerCase()
    .replace(/[.'’:]/g, '')
    .replace(/é/g, 'e')
    .replace(/\s+/g, '-');

// ---------------------------------------------------------------- main

async function main() {
  // 1. Legality per regulation
  const legalByReg = {};
  for (const reg of REGS) {
    const { sha } = LEGALITY[reg];
    const text = await download(
      `${SHOWDOWN_RAW}/${sha}/data/mods/champions/formats-data.ts`,
      `showdown-${sha.slice(0, 10)}-formats-data.ts`
    );
    legalByReg[reg] = new Set(legalIds(text));
  }
  for (let i = 1; i < REGS.length; i++) {
    const lost = [...legalByReg[REGS[i - 1]]].filter((id) => !legalByReg[REGS[i]].has(id));
    if (lost.length) console.warn(`! ${REGS[i]} drops ${lost.join(', ')} (pools were expected to be additive)`);
  }

  // 2. Canonical species list (dedupe cosmetic formes that share stats and types with their base)
  const addedIn = {};
  for (const reg of [...REGS].reverse()) for (const id of legalByReg[reg]) addedIn[id] = reg;
  const mergedInto = {}; // forme id -> canonical id
  const species = [];
  for (const id of Object.keys(addedIn)) {
    if (SKIP_FORMES.has(id)) continue;
    const sp = calcSpecies(id);
    if (!sp) {
      console.warn(`! no calc data for ${id}`);
      continue;
    }
    const baseName = sp.baseSpecies && sp.baseSpecies !== sp.name ? sp.baseSpecies : undefined;
    const isMega = /-Mega(-[XYZ])?$/.test(sp.name);
    if (baseName && !isMega) {
      const base = calcSpecies(toID(baseName));
      if (base && addedIn[toID(baseName)] && sameStats(sp, base)) {
        mergedInto[id] = toID(baseName);
        continue;
      }
    }
    species.push({ id, sp, isMega, baseName });
  }
  // Mega Tatsugiri formes are cosmetic too: keep one.
  for (const forme of ['tatsugiridroopymega', 'tatsugiristretchymega']) {
    const i = species.findIndex((s) => s.id === forme);
    if (i >= 0) {
      mergedInto[forme] = 'tatsugiricurlymega';
      species.splice(i, 1);
    }
  }
  const canonical = (id) => mergedInto[id] ?? id;
  const byId = Object.fromEntries(species.map((s) => [s.id, s]));
  const keyOfName = Object.fromEntries(species.map((s) => [s.sp.name, s.id])); // display name -> Showdown id

  // 3. PokeAPI: sprite ids, dex numbers, Spanish names
  const csv = async (name) => parseCsv(await download(`${POKEAPI_CSV}/${name}.csv`, `pokeapi-${name}.csv`));
  const pokemonRows = await csv('pokemon');
  const pokemonByIdent = Object.fromEntries(pokemonRows.map((r) => [r.identifier, r]));
  const speciesNamesEs = {};
  for (const r of await csv('pokemon_species_names')) {
    if (r.local_language_id === LANG_ES) speciesNamesEs[r.pokemon_species_id] = r.name;
  }
  const defaultFormByPokemon = {};
  for (const r of await csv('pokemon_forms')) {
    if (r.is_default === '1') defaultFormByPokemon[r.pokemon_id] = r.id;
  }
  const formNamesEs = {};
  for (const r of await csv('pokemon_form_names')) {
    if (r.local_language_id === LANG_ES) formNamesEs[r.pokemon_form_id] = r;
  }
  const termTable = async (kind, idCol) => {
    const plural = kind === 'ability' ? 'abilities' : `${kind}s`;
    const idents = Object.fromEntries((await csv(plural)).map((r) => [r.identifier, r.id]));
    const es = {};
    const en = {};
    for (const r of await csv(`${kind}_names`)) {
      if (r.local_language_id === LANG_ES) es[r[idCol]] = r.name;
      if (r.local_language_id === LANG_EN) en[r[idCol]] = r.name;
    }
    return {
      es: (name) => es[idents[termIdentifier(name)]],
      en: (id) => {
        const hit = Object.entries(idents).find(([ident]) => ident.replace(/-/g, '') === id);
        return hit ? en[hit[1]] : undefined;
      },
    };
  };
  const moveNames = await termTable('move', 'move_id');
  const itemNames = await termTable('item', 'item_id');
  const abilityNames = await termTable('ability', 'ability_id');

  const spanishSpeciesName = (name, row) => {
    if (SPECIES_ES[name]) return SPECIES_ES[name];
    const baseEs = speciesNamesEs[row.species_id];
    if (row.is_default === '1') return baseEs;
    const form = formNamesEs[defaultFormByPokemon[row.id]];
    if (form?.pokemon_name) return form.pokemon_name;
    const suffix = name.slice(name.indexOf('-') + 1);
    const mega = suffix.match(/(?:^|-)Mega(?:-([XYZ]))?$/);
    if (mega) return `Mega-${baseEs}${mega[1] ? ` ${mega[1]}` : ''}`;
    const region = suffix.match(/^(Alola|Galar|Hisui|Paldea)$/);
    if (region) return `${baseEs} de ${region[1]}`;
    if (form?.form_name) {
      // "Rotom Lavado" already carries the species name; "Forma de Alola" reads "de Alola".
      if (form.form_name.startsWith(baseEs)) return form.form_name;
      return `${baseEs} ${form.form_name.replace(/^Forma de /, 'de ')}`;
    }
    return undefined;
  };

  // 4. Usage + sets from Smogon chaos stats
  const usage = {}; // canonical id -> { reg: pct }
  const sets = [];
  const usageMeta = {};
  const itemFirstSeen = {}; // item -> first regulation where anyone used it
  const unresolved = new Set();
  const itemName = (id) => nameOf(g0.items, g9.items, id) ?? itemNames.en(id) ?? id;
  const abilityName = (id) => nameOf(g0.abilities, g9.abilities, id) ?? abilityNames.en(id) ?? id;
  const moveName = (id) => calcMove(id)?.name ?? moveNames.en(id) ?? id;
  // The calc leaves `category` off status moves.
  const isDamaging = (name) => {
    const cat = calcMove(name)?.category;
    return cat === 'Physical' || cat === 'Special';
  };

  for (const reg of Object.keys(USAGE)) {
    const { month, format, cutoff } = USAGE[reg];
    const chaos = JSON.parse(
      await download(`https://www.smogon.com/stats/${month}/chaos/${format}-${cutoff}.json`, `smogon-${format}-${month}-${cutoff}.json`)
    );
    usageMeta[reg] = { month, cutoff, battles: chaos.info['number of battles'] };
    for (const [name, entry] of Object.entries(chaos.data)) {
      const id = canonical(toID(name));
      if (!byId[id]) {
        unresolved.add(`${name} (${reg})`);
        continue;
      }
      if (!legalByReg[reg].has(toID(name))) console.warn(`! ${name} has ${reg} usage but is not legal in ${reg}`);
      usage[id] ??= {};
      usage[id][reg] = Math.round(((usage[id][reg] ?? 0) + entry.usage * 100) * 100) / 100;
      for (const [it, w] of Object.entries(entry.Items ?? {})) {
        if (w > 0 && it !== 'nothing') itemFirstSeen[itemName(it)] ??= reg;
      }

      if (id !== toID(name) && sets.some((s) => s.r === reg && keyOfName[s.s] === id)) continue;
      const spreads = share(entry.Spreads)
        .map(([key, w]) => {
          const [nature, values] = key.split(':');
          const sp = values.split('/').map(Number);
          const ok = sp.length === 6 && sp.every((v) => v >= 0 && v <= 32) && sp.reduce((a, b) => a + b, 0) <= 66;
          return ok ? { nature, sp, w } : null;
        })
        .filter(Boolean);
      if (!spreads.length) continue;
      const items = share(entry.Items);
      const abilities = share(entry.Abilities);
      const moves = share(entry.Moves).map(([m]) => moveName(m)).filter((m) => calcMove(m));
      const chosen = moves.slice(0, 4);
      if (!chosen.some(isDamaging)) {
        const dmg = moves.find(isDamaging);
        if (!dmg) continue;
        chosen[Math.min(3, chosen.length)] = dmg;
      }
      const picks = [spreads[0]];
      if (spreads[1] && spreads[1].w >= 0.12) picks.push(spreads[1]);
      picks.forEach((spread, i) => {
        const item = i === 1 && items[1] && items[1][1] >= 0.2 ? items[1][0] : items[0]?.[0];
        sets.push({
          s: byId[id].sp.name,
          r: reg,
          w: Math.round(spread.w * 1000) / 1000,
          item: item ? itemName(item) : 'Sitrus Berry',
          ability: abilities[0] ? abilityName(abilities[0][0]) : byId[id].sp.abilities[0],
          nature: spread.nature,
          sp: spread.sp,
          moves: chosen,
        });
      });
    }
  }
  if (unresolved.size) console.warn(`! usage entries with no legal species: ${[...unresolved].join(', ')}`);

  // 5. Fallback sets (Showdown Champions doubles sets) for species with no usage data
  const doublesSets = JSON.parse(
    await download(
      `${SHOWDOWN_RAW}/${DOUBLES_SETS_SHA}/data/random-battles/champions/doubles-sets.json`,
      `showdown-${DOUBLES_SETS_SHA.slice(0, 10)}-doubles-sets.json`
    )
  );
  const withSets = new Set(sets.map((s) => keyOfName[s.s]));
  const megaStoneFromStats = {};
  for (const s of sets) if (byId[keyOfName[s.s]]?.isMega) megaStoneFromStats[s.s] = s.item;
  const noSets = [];
  for (const { id, sp, isMega, baseName } of species) {
    if (withSets.has(id)) continue;
    if (id === 'ditto') {
      // Only move is Transform, so no source builds it a set.
      sets.push({ s: sp.name, r: 'fallback', w: 1, item: 'Choice Scarf', ability: 'Imposter', nature: 'Relaxed', sp: [32, 0, 17, 0, 17, 0], moves: ['Transform'] });
      continue;
    }
    const entry = doublesSets[id] ?? (baseName ? doublesSets[toID(baseName)] : undefined);
    if (!entry) {
      noSets.push(sp.name);
      continue;
    }
    entry.sets.slice(0, 2).forEach((rs, i) => {
      const pool = rs.movepool.filter((m) => calcMove(m));
      const scored = pool
        .filter(isDamaging)
        .map((m) => {
          const mv = calcMove(m);
          const stab = sp.types.includes(mv.type) ? 1.5 : 1;
          const spread = mv.target === 'allAdjacentFoes' || mv.target === 'allAdjacent' ? 1.1 : 1;
          return { m, mv, score: (mv.basePower || 60) * stab * spread };
        })
        .sort((a, b) => b.score - a.score);
      const chosen = scored.slice(0, 3).map((x) => x.m);
      if (pool.includes('Protect')) chosen.push('Protect');
      for (const m of pool) if (chosen.length < 4 && !chosen.includes(m)) chosen.push(m);
      if (!chosen.some(isDamaging)) return;

      const cats = scored.slice(0, 3).map((x) => x.mv.category);
      const physical = cats.filter((c) => c === 'Physical').length >= cats.filter((c) => c === 'Special').length;
      const off = physical ? 1 : 3;
      const sp6 = [0, 0, 0, 0, 0, 0];
      let nature;
      const trickRoom = pool.includes('Trick Room') && sp.baseStats.spe <= 55;
      if (trickRoom) {
        nature = physical ? 'Brave' : 'Quiet';
        sp6[0] = 32; sp6[off] = 32; sp6[2] = 2;
      } else if (rs.role === 'Doubles Support') {
        nature = physical ? 'Careful' : 'Calm';
        sp6[0] = 32; sp6[2] = 16; sp6[4] = 18;
      } else if (rs.role === 'Doubles Fast Attacker' || sp.baseStats.spe >= 85) {
        nature = physical ? 'Jolly' : 'Timid';
        sp6[0] = 2; sp6[off] = 32; sp6[5] = 32;
      } else {
        nature = physical ? 'Adamant' : 'Modest';
        sp6[0] = 32; sp6[off] = 32; sp6[5] = 2;
      }

      let item;
      if (isMega) item = megaStoneFromStats[sp.name] ?? MEGA_STONES[sp.name] ?? `${baseName}ite`;
      else if (rs.role === 'Choice Item user') item = physical ? 'Choice Band' : 'Choice Specs';
      else if (['Doubles Support', 'Doubles Bulky Attacker', 'Doubles Bulky Setup'].includes(rs.role)) item = 'Sitrus Berry';
      else if (rs.role === 'Doubles Fast Attacker') item = 'Focus Sash';
      else item = TYPE_BOOST[scored[0]?.mv.type] ?? 'Sitrus Berry';
      if (isMega && !MEGA_STONES[sp.name] && !megaStoneFromStats[sp.name]) console.warn(`! guessed stone ${item} for ${sp.name}`);

      sets.push({
        s: sp.name,
        r: 'fallback',
        w: i === 0 ? 1 : 0.5,
        item,
        ability: (isMega ? sp.abilities[0] : rs.abilities[0]) ?? sp.abilities[0],
        nature,
        sp: sp6,
        moves: chosen,
      });
    });
  }
  if (noSets.length) console.warn(`! no set source for: ${noSets.join(', ')}`);

  // 6. Moves used anywhere
  const moves = {};
  const addMove = (name) => {
    const mv = calcMove(name);
    if (!mv || moves[mv.name]) return;
    moves[mv.name] = {
      t: mv.type,
      bp: mv.basePower ?? 0,
      c: mv.category ?? 'Status',
      p: mv.priority ?? 0,
      s: mv.target === 'allAdjacentFoes' || mv.target === 'allAdjacent' ? 1 : 0,
    };
  };
  addMove('Protect');
  for (const s of sets) s.moves.forEach(addMove);

  // 7. Spanish names for every term in use
  const es = { moves: {}, items: {}, abilities: {} };
  for (const m of Object.keys(moves)) {
    const n = moveNames.es(m);
    if (n && n !== m) es.moves[m] = n;
  }
  const items = new Set(sets.map((s) => s.item).concat(M_D_ONLY_ITEMS, Object.values(TYPE_BOOST), ['Sitrus Berry', 'Focus Sash', 'Choice Scarf']));
  for (const it of items) {
    const n = TERMS_ES.items[it] ?? itemNames.es(it);
    if (n && n !== it) es.items[it] = n;
  }
  const abilities = new Set(sets.map((s) => s.ability));
  for (const s of species) Object.values(s.sp.abilities).forEach((a) => abilities.add(a));
  for (const a of abilities) {
    const n = abilityNames.es(a);
    if (n && n !== a) es.abilities[a] = n;
  }

  // 8. Species records
  const missingSprites = [];
  const out = species.map(({ id, sp, isMega, baseName }) => {
    const row = pokemonByIdent[pokeapiIdentifier(sp.name)] ?? pokemonByIdent[pokeapiIdentifier(baseName ?? sp.name)];
    if (!row || pokeapiIdentifier(sp.name) !== row.identifier) missingSprites.push(sp.name);
    const nameEs = row ? spanishSpeciesName(sp.name, row) : undefined;
    let base;
    if (isMega && baseName) {
      if (byId[toID(baseName)]) base = baseName;
      else if (byId[toID(`${baseName}-Eternal`)]) base = `${baseName}-Eternal`;
    }
    return {
      id: sp.name,
      num: Number(row?.species_id ?? 0),
      homeId: Number(row?.id ?? 0),
      types: sp.types,
      bs: STAT_KEYS.map((k) => sp.baseStats[k]),
      abilities: Object.values(sp.abilities),
      addedIn: addedIn[id],
      ...(isMega ? { mega: 1 } : {}),
      ...(base ? { base } : {}),
      ...(nameEs && nameEs !== sp.name ? { es: nameEs } : {}),
      usage: usage[id] ?? {},
    };
  });
  if (missingSprites.length) console.warn(`! no exact PokeAPI entry (used base sprite) for: ${missingSprites.join(', ')}`);
  out.sort((a, b) => a.num - b.num || a.id.localeCompare(b.id));

  const data = {
    version: 1,
    sources: {
      legality: Object.fromEntries(REGS.map((r) => [r, `smogon/pokemon-showdown@${LEGALITY[r].sha.slice(0, 10)} (${LEGALITY[r].note})`])),
      usage: Object.fromEntries(Object.entries(USAGE).map(([r, u]) => [r, `smogon.com/stats/${u.month}/chaos/${u.format}-${u.cutoff}.json`])),
      fallbackSets: `smogon/pokemon-showdown@${DOUBLES_SETS_SHA.slice(0, 10)} data/random-battles/champions/doubles-sets.json`,
      names: `PokeAPI/pokeapi@${POKEAPI_SHA.slice(0, 10)} data/v2/csv`,
      stats: '@smogon/calc (Champions generation, SV data for species it lacks)',
    },
    usageMeta,
    mdOnlyItems: M_D_ONLY_ITEMS,
    itemFirstSeen: { ...itemFirstSeen, ...Object.fromEntries(M_D_ONLY_ITEMS.map((it) => [it, 'M-D'])) },
    legalCount: Object.fromEntries(REGS.map((r) => [r, out.filter((s) => REGS.indexOf(s.addedIn) <= REGS.indexOf(r)).length])),
    species: out,
    sets,
    moves,
    es,
  };
  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, `${JSON.stringify(data)}\n`);
  console.log(
    `wrote ${OUT_FILE}: ${out.length} species (${REGS.map((r) => `${r} ${data.legalCount[r]}`).join(', ')}), ` +
      `${sets.length} sets, ${Object.keys(moves).length} moves`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

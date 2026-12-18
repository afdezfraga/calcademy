import {
  Language,
  NatureName,
  PokemonType,
  StatDuelMetric,
  TermDisplay,
} from '../types/calcademy';
import { SPECIES_BY_ID, TERMS_ES } from './championsRoster';

export interface TypeStyle {
  hex: string;
  en: string;
  es: string;
  shortEn: string;
  shortEs: string;
}

export const TYPE_STYLES: Record<PokemonType, TypeStyle> = {
  Normal: { hex: '#908E7E', en: 'Normal', es: 'Normal', shortEn: 'NOR', shortEs: 'NOR' },
  Fire: { hex: '#E85D2A', en: 'Fire', es: 'Fuego', shortEn: 'FIR', shortEs: 'FUE' },
  Water: { hex: '#2D7FE8', en: 'Water', es: 'Agua', shortEn: 'WAT', shortEs: 'AGU' },
  Grass: { hex: '#2B9D53', en: 'Grass', es: 'Planta', shortEn: 'GRA', shortEs: 'PLA' },
  Electric: { hex: '#D9A310', en: 'Electric', es: 'Eléctrico', shortEn: 'ELE', shortEs: 'ELÉ' },
  Ice: { hex: '#38A8B8', en: 'Ice', es: 'Hielo', shortEn: 'ICE', shortEs: 'HIE' },
  Fighting: { hex: '#C63842', en: 'Fighting', es: 'Lucha', shortEn: 'FIG', shortEs: 'LUC' },
  Poison: { hex: '#954CC9', en: 'Poison', es: 'Veneno', shortEn: 'POI', shortEs: 'VEN' },
  Ground: { hex: '#B97E34', en: 'Ground', es: 'Tierra', shortEn: 'GRO', shortEs: 'TIE' },
  Flying: { hex: '#637EE6', en: 'Flying', es: 'Volador', shortEn: 'FLY', shortEs: 'VOL' },
  Psychic: { hex: '#E04682', en: 'Psychic', es: 'Psíquico', shortEn: 'PSY', shortEs: 'PSÍ' },
  Bug: { hex: '#7AA31F', en: 'Bug', es: 'Bicho', shortEn: 'BUG', shortEs: 'BIC' },
  Rock: { hex: '#9B843D', en: 'Rock', es: 'Roca', shortEn: 'ROC', shortEs: 'ROC' },
  Ghost: { hex: '#6858B8', en: 'Ghost', es: 'Fantasma', shortEn: 'GHO', shortEs: 'FAN' },
  Dragon: { hex: '#5541E0', en: 'Dragon', es: 'Dragón', shortEn: 'DRA', shortEs: 'DRA' },
  Dark: { hex: '#6B5C52', en: 'Dark', es: 'Siniestro', shortEn: 'DAR', shortEs: 'SIN' },
  Steel: { hex: '#6B8CA3', en: 'Steel', es: 'Acero', shortEn: 'STE', shortEs: 'ACE' },
  Fairy: { hex: '#D462B8', en: 'Fairy', es: 'Hada', shortEn: 'FAI', shortEs: 'HAD' },
};

export const NATURE_INFO: Record<
  NatureName,
  { up?: 'atk' | 'def' | 'spa' | 'spd' | 'spe'; down?: 'atk' | 'def' | 'spa' | 'spd' | 'spe'; es: string }
> = {
  Hardy: { es: 'Fuerte' },
  Lonely: { up: 'atk', down: 'def', es: 'Huraña' },
  Brave: { up: 'atk', down: 'spe', es: 'Audaz' },
  Adamant: { up: 'atk', down: 'spa', es: 'Firme' },
  Naughty: { up: 'atk', down: 'spd', es: 'Pícara' },
  Bold: { up: 'def', down: 'atk', es: 'Osada' },
  Docile: { es: 'Dócil' },
  Relaxed: { up: 'def', down: 'spe', es: 'Plácida' },
  Impish: { up: 'def', down: 'spa', es: 'Agitada' },
  Lax: { up: 'def', down: 'spd', es: 'Floja' },
  Timid: { up: 'spe', down: 'atk', es: 'Miedosa' },
  Hasty: { up: 'spe', down: 'def', es: 'Activa' },
  Serious: { es: 'Seria' },
  Jolly: { up: 'spe', down: 'spa', es: 'Alegre' },
  Naive: { up: 'spe', down: 'spd', es: 'Ingenua' },
  Modest: { up: 'spa', down: 'atk', es: 'Modesta' },
  Mild: { up: 'spa', down: 'def', es: 'Afable' },
  Quiet: { up: 'spa', down: 'spe', es: 'Mansa' },
  Bashful: { es: 'Tímida' },
  Rash: { up: 'spa', down: 'spd', es: 'Alocada' },
  Calm: { up: 'spd', down: 'atk', es: 'Serena' },
  Gentle: { up: 'spd', down: 'def', es: 'Amable' },
  Sassy: { up: 'spd', down: 'spe', es: 'Grosera' },
  Careful: { up: 'spd', down: 'spa', es: 'Cauta' },
  Quirky: { es: 'Rara' },
};

export const STAT_LABELS: Record<StatDuelMetric, { en: string; es: string; shortEn: string; shortEs: string }> = {
  hp: { en: 'HP', es: 'PS', shortEn: 'HP', shortEs: 'PS' },
  atk: { en: 'Attack', es: 'Ataque', shortEn: 'ATK', shortEs: 'ATQ' },
  def: { en: 'Defense', es: 'Defensa', shortEn: 'DEF', shortEs: 'DEF' },
  spa: { en: 'Sp. Atk', es: 'At. Esp.', shortEn: 'SPA', shortEs: 'ATE' },
  spd: { en: 'Sp. Def', es: 'Def. Esp.', shortEn: 'SPD', shortEs: 'DFE' },
  spe: { en: 'Speed', es: 'Velocidad', shortEn: 'SPE', shortEs: 'VEL' },
  bst: { en: 'Base Stat Total', es: 'Total Stats', shortEn: 'BST', shortEs: 'BST' },
  physBulk: { en: 'Physical Bulk', es: 'Aguante físico', shortEn: 'PBK', shortEs: 'AFÍ' },
  specBulk: { en: 'Special Bulk', es: 'Aguante especial', shortEn: 'SBK', shortEs: 'AES' },
  megaGain: { en: 'Mega Gain', es: 'Mejora Mega', shortEn: 'MGA', shortEs: 'MGA' },
};

export const ITEM_ES: Record<string, string> = {
  'Choice Scarf': 'Pañuelo Elección',
  'Choice Band': 'Cinta Elección',
  'Choice Specs': 'Gafas Elección',
  'Life Orb': 'Vidasfera',
  'Sitrus Berry': 'Baya Zidra',
  Leftovers: 'Restos',
  'Air Balloon': 'Globo Helio',
  'Assault Vest': 'Chaleco Asalto',
  'Focus Sash': 'Banda Focus',
  'Rocky Helmet': 'Casco Dentado',
  'Covert Cloak': 'Capa Furtiva',
  'Light Clay': 'Refleluz',
  'Flame Orb': 'Llamasfera',
  'Throat Spray': 'Espray Bucal',
  'Psychic Seed': 'Semilla Psíquica',
  'Clear Amulet': 'Amuleto Puro',
  'Safety Goggles': 'Gafa Protectora',
  'Loaded Dice': 'Dado Trucado',
  'Miracle Seed': 'Semilla Milagro',
  Charcoal: 'Carbón',
  Eviolite: 'Mineral Evol.',
  Garchompite: 'Garchompita',
  Latiasite: 'Latiasita',
  Latiosite: 'Latiosita',
  Heatranite: 'Heatranita',
  Tatsugirite: 'Tatsugirita',
  Dragoniteite: 'Dragonitita',
  Kangaskhanite: 'Kangaskhanita',
  'Charizardite Y': 'Charizardita Y',
  Salamencite: 'Salamencita',
  Metagrossite: 'Metagrossita',
  Tyranitarite: 'Tyranitarita',
  Gardevoirite: 'Gardevoirita',
  Gengarite: 'Gengarita',
  Scizorite: 'Scizorita',
  Lucarionite: 'Lucarita',
  Gyaradosite: 'Gyaradosita',
  Excadrite: 'Excadrillita',
  Chandelurite: 'Chandelurita',
  Clefabite: 'Clefablita',
  Hawluchanite: 'Hawluchanita',
  Froslassite: 'Froslassita',
};

export const ABILITY_ES: Record<string, string> = {
  'Rough Skin': 'Piel Tosca',
  'Sand Force': 'Poder Arena',
  Levitate: 'Levitación',
  'Flash Fire': 'Absorbe Fuego',
  Unaware: 'Ignorante',
  Commander: 'Comandante',
  Intimidate: 'Intimidación',
  'Grassy Surge': 'Herbogénesis',
  Regenerator: 'Regeneración',
  Prankster: 'Bromista',
  Drizzle: 'Llovizna',
  Stamina: 'Firmeza',
  'Good as Gold': 'Cuerpo Áureo',
  Defiant: 'Competitivo',
  'Inner Focus': 'Foco Interno',
  Multiscale: 'Multiescamas',
  'Parental Bond': 'Amor Filial',
  Drought: 'Sequía',
  Aerilate: 'Piel Celeste',
  'Tough Claws': 'Garra Dura',
  'Sand Stream': 'Chorro Arena',
  Pixilate: 'Piel Feérica',
  'Shadow Tag': 'Sombra Trampa',
  Technician: 'Experto',
  Adaptability: 'Adaptable',
  'Mold Breaker': 'Rompemoldes',
  'Sand Rush': 'Ímpetu Arena',
  'Piercing Drill': 'Taladro Perforador',
  Infiltrator: 'Allanamiento',
  'Magic Bounce': 'Espejo Mágico',
  Limber: 'Flexibilidad',
  'Snow Warning': 'Nevada',
  Guts: 'Agallas',
  "Mind's Eye": 'Ojo Mental',
  'Armor Tail': 'Cola Armadura',
  'Psychic Surge': 'Psicogénesis',
  'Thermal Exchange': 'Termoconversión',
  Hospitality: 'Hospitalidad',
  'Gale Wings': 'Alas Vendaval',
  'Friend Guard': 'Compiescolta',
  'Clear Body': 'Cuerpo Puro',
  'Flame Body': 'Cuerpo Llama',
  Download: 'Descarga',
  Sharpness: 'Cortante',
  Disguise: 'Disfraz',
  Competitive: 'Tenacidad',
};

export const MOVE_ES: Record<string, string> = {
  Earthquake: 'Terremoto',
  'Dragon Claw': 'Garra Dragón',
  'Stomping Tantrum': 'Pataleta',
  Protect: 'Protección',
  'Draco Meteor': 'Cometa Draco',
  'Mist Ball': 'Bola Neblina',
  'Luster Purge': 'Resplandor',
  Psychic: 'Psíquico',
  'Heat Wave': 'Onda Ígnea',
  'Magma Storm': 'Lluvia Ígnea',
  'Flash Cannon': 'Foco Resplandor',
  'Earth Power': 'Tierra Viva',
  'Wave Crash': 'Envite Acuático',
  'Muddy Water': 'Agua Lodosa',
  'Order Up': 'Oído Cocina',
  'Flare Blitz': 'Envite Ígneo',
  'Knock Off': 'Desarme',
  'Fake Out': 'Sorpresa',
  'Parting Shot': 'Última Palabra',
  'Grassy Glide': 'Fitoimpulso',
  'Wood Hammer': 'Mazazo',
  'Pollen Puff': 'Bola de Polen',
  Moonblast: 'Fuerza Lunar',
  Tailwind: 'Viento Afín',
  Hurricane: 'Vendaval',
  'Weather Ball': 'Meteorobola',
  'Electro Shot': 'Electrorrayo',
  'Body Press': 'Plancha Corporal',
  'Make It Rain': 'Fiebre Dorada',
  'Shadow Ball': 'Bola Sombra',
  'Kowtow Cleave': 'Genuflexión',
  'Sucker Punch': 'Golpe Bajo',
  'Iron Head': 'Cabeza de Hierro',
  'Rage Fist': 'Puño Furia',
  'Drain Punch': 'Puño Drenaje',
  'Extreme Speed': 'Velocidad Extrema',
  'Ice Spinner': 'Pirueta Helada',
  'Hyper Voice': 'Vozarrón',
  Overheat: 'Sofoco',
  'Rock Slide': 'Avalancha',
  'Dazzling Gleam': 'Brillo Mágico',
  'Sludge Bomb': 'Bomba Lodo',
  'Bullet Punch': 'Puño Bala',
  'Close Combat': 'A Bocajarro',
  Waterfall: 'Cascada',
  'Glaive Rush': 'Asalto Espadón',
  'Icicle Crash': 'Chuzos',
  'Blood Moon': 'Luna Roja',
  Blizzard: 'Ventisca',
  'Freeze-Dry': 'Liofilización',
  Eruption: 'Estallido',
  'Expanding Force': 'Vasta Fuerza',
  'Matcha Gotcha': 'Cañón Matcha',
  'Hydro Pump': 'Hidrobomba',
  Thunderbolt: 'Rayo',
  'Brave Bird': 'Pájaro Osado',
  'Dragon Darts': 'Dracoflechas',
  'Ice Beam': 'Rayo Hielo',
  'Icy Wind': 'Viento Hielo',
  'Dark Pulse': 'Pulso Umbrío',
  Flamethrower: 'Lanzallamas',
  'Play Rough': 'Carantoña',
  Scald: 'Escaldar',
  'Shadow Claw': 'Garra Umbría',
};

export function formatTerm(
  enTerm: string,
  esOfficial: string,
  lang: Language,
  termDisplay: TermDisplay
): string {
  if (lang === 'en') return enTerm;
  if (termDisplay === 'en') return enTerm;
  if (termDisplay === 'mixed' && esOfficial !== enTerm) {
    return `${esOfficial} (${enTerm})`;
  }
  return esOfficial;
}

// Official Spanish names come from the generated data (PokeAPI); the hand-written
// tables above only fill gaps.
export function formatItem(item: string, lang: Language, termDisplay: TermDisplay): string {
  const es = TERMS_ES.items[item] ?? ITEM_ES[item] ?? item;
  return formatTerm(item, es, lang, termDisplay);
}

export function formatAbility(ability: string, lang: Language, termDisplay: TermDisplay): string {
  const es = TERMS_ES.abilities[ability] ?? ABILITY_ES[ability] ?? ability;
  return formatTerm(ability, es, lang, termDisplay);
}

export function formatMove(move: string, lang: Language, termDisplay: TermDisplay): string {
  const es = TERMS_ES.moves[move] ?? MOVE_ES[move] ?? move;
  return formatTerm(move, es, lang, termDisplay);
}

export function formatSpeciesName(id: string, lang: Language): string {
  if (lang === 'en') return id === 'Aegislash-Shield' ? 'Aegislash' : id;
  return SPECIES_BY_ID[id]?.nameEs ?? id;
}

export function formatNature(nature: NatureName, lang: Language): string {
  if (lang === 'en') return nature;
  return NATURE_INFO[nature]?.es ?? nature;
}

export function formatNatureShort(nature: NatureName, lang: Language): string {
  const info = NATURE_INFO[nature];
  const name = formatNature(nature, lang);
  if (!info.up || !info.down) return name;
  const upLabel = lang === 'es' ? STAT_LABELS[info.up].shortEs : STAT_LABELS[info.up].shortEn;
  const downLabel = lang === 'es' ? STAT_LABELS[info.down].shortEs : STAT_LABELS[info.down].shortEn;
  return `${name} (↑${upLabel} ↓${downLabel})`;
}

export function formatPercent(val: number, lang: Language, decimals = 1): string {
  const numStr = val.toFixed(decimals);
  if (lang === 'es') {
    return `${numStr.replace('.', ',')} %`;
  }
  return `${numStr}%`;
}

export function formatNumber(val: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US').format(val);
}

export function formatDexNumber(dexNum: number): string {
  return `No. ${String(dexNum).padStart(4, '0')}`;
}

export const RANK_BANDS = [
  { minLevel: 1, en: 'Apprentice', es: 'Aprendiz' },
  { minLevel: 5, en: 'Student', es: 'Estudiante' },
  { minLevel: 10, en: 'Analyst', es: 'Analista' },
  { minLevel: 20, en: 'Strategist', es: 'Estratega' },
  { minLevel: 35, en: 'Specialist', es: 'Especialista' },
  { minLevel: 50, en: 'Calc Legend', es: 'Leyenda del Calc' },
];

export function getRankInfo(xp: number, lang: Language) {
  // 200 XP per level up to Lv 10, 250 XP afterwards for smooth pacing
  const xpPerLevel = 250;
  const level = Math.max(1, Math.floor(xp / xpPerLevel) + 1);
  const currentLevelXp = xp % xpPerLevel;
  let band = RANK_BANDS[0];
  for (const b of RANK_BANDS) {
    if (level >= b.minLevel) band = b;
  }
  return {
    level,
    title: lang === 'es' ? band.es : band.en,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
  };
}

export const UI_STRINGS: Record<Language, Record<string, string>> = {
  en: {
    tagline: 'Know the numbers before turn one.',
    navTrain: 'Train',
    navProgress: 'Progress',
    navSettings: 'Settings',
    dailyGreeting: "Bzzt! Daily's charged up.",
    dailyDoneGreeting: 'Bzzt! Daily Calc done for today.',
    streakLabel: '{count}-day streak',
    dailyBadge: 'DAILY #{num}',
    resetsIn: 'Resets in {time}',
    dailyTitle: 'Daily Calc',
    dailySubtitle: 'Five questions. Same for everyone. Reg {reg}.',
    playDaily: "Play today's 5",
    dailyCompletedLabel: 'Come back in {time}',
    rematchCount: '{count} to rematch',
    rematchZero: 'Rematch queue clear',
    rematchSub: 'Misses come back until you nail them.',
    rematchEmptySub: 'Wrong answers appear here for spaced repetition.',
    gamesHeader: 'GAMES',
    gamesUnlocked: '5 of 5 MVP unlocked',
    newArrivalsBanner: 'New in {reg}: {count} Pokémon',
    drillNewArrivals: 'Drill new arrivals',
    disclaimer:
      'Calcademy is an unofficial, non-commercial fan project. Pokémon and all related names are trademarks of Nintendo, Creatures Inc., GAME FREAK inc. and The Pokémon Company. Official Pokémon HOME artwork via PokeAPI.',
    // Setup
    setupMode: 'Mode',
    modeClassic: 'Classic (10)',
    modeStreak: 'Streak',
    modeBlitz: 'Blitz',
    setupLayer: 'Knowledge Layer',
    layerL1: 'Base',
    layerL1Desc: 'Base stats & types only',
    layerL2: 'Built',
    layerL2Desc: 'SP spreads, natures, items & abilities',
    layerL3: 'In-Battle',
    layerL3Desc: 'Tailwind, Trick Room, Intimidate & stages',
    setupDifficulty: 'Difficulty',
    setupLayerHelp: 'What is in play: base stats, full builds, or battle effects.',
    setupDifficultyHelp: 'How close the calls are, how long you get, and how much a right answer pays.',
    diffRuleStat_easy: 'Gaps of 15%+',
    diffRuleStat_standard: '4–22% apart',
    diffRuleStat_hard: 'Within 8%, ties count',
    diffRuleKo_easy: 'Clear KO or survive',
    diffRuleKo_standard: 'Adds Roll answers',
    diffRuleKo_hard: 'More rolls & close calls, hurt targets',
    diffRuleTurn_easy: 'Speeds 10+ apart',
    diffRuleTurn_standard: 'Speeds 3+ apart',
    diffRuleTurn_hard: 'Near-ties & speed ties',
    diffRuleType_easy: 'Single-type targets',
    diffRuleType_standard: 'Any target',
    diffRuleType_hard: 'Mostly ×4, ×¼, ×0 & ability tricks',
    diffRuleMeta_easy: 'Usage gaps of 8+ pts',
    diffRuleMeta_standard: '3–15 pt gaps',
    diffRuleMeta_hard: 'Within 4 pts',
    diffTimerPerQuestion: '{s} s per question',
    diffTimerRound: '{s} s round',
    diffTimerOff: 'No timer',
    diffPoints: 'Points ×{mult}',
    metaDuelHintProxy: 'Reg {source} usage · Smogon {month} · {cutoff}+ (M-D stats arrive in January)',
    diffEasy: 'Easy',
    diffStandard: 'Standard',
    diffHard: 'Hard',
    setupMetric: 'Stat to duel',
    setupPool: 'Pool',
    poolWeighted: 'Weighted by usage',
    poolUniform: 'Uniform',
    filterNewArrivals: 'New in {reg} only',
    filterMyTeam: 'Use my team',
    filterMyTeamHint: 'Import a team in Settings first',
    startGame: 'Start',
    challengeFriend: 'Challenge a friend',
    challengeCopied: 'Challenge link copied!',
    // Gameplay common
    questionProgress: 'Question {current} of {total}',
    streakQuestion: 'Streak · Question {current}',
    blitzLabel: 'Blitz · {current} answered',
    rematchModeLabel: 'Rematch · {current} of {total}',
    dailyModeLabel: 'Daily #{num} · {current} of 5',
    timeLabel: 'TIME',
    addToRematch: 'Add to rematch',
    inRematch: 'In rematch ✓',
    nextQuestion: 'Next',
    finishRound: 'See results',
    showHint: 'Show modifiers (−50)',
    // Stat Duel
    higherPrompt: 'Higher {stat}?',
    fasterPrompt: 'Who moves first?',
    statDuelHint: 'Tap the Pokémon with the higher number.',
    speedTieBtn: "It's a speed tie",
    tieBtn: "It's a tie",
    fasterTag: 'FASTER',
    higherTag: 'HIGHER',
    tieTag: 'TIE',
    // KO or Not
    koPrompt: 'Does it KO?',
    koHint: 'Read the set, item, and field modifiers.',
    btnKo: 'KO',
    btnSurvives: 'Survives',
    btnRoll: "It's a roll",
    spreadLabel: 'Spread',
    singleLabel: 'Single',
    ohkoTag: 'OHKO',
    survivesTag: 'SURVIVES',
    rollTag: 'ROLL',
    // Turn Order
    turnOrderPrompt: 'Who moves first?',
    turnOrderHint: 'Reorder 1 (fastest) to 4 (slowest), then lock it in.',
    lockOrder: 'Lock order',
    tailwindYours: 'Tailwind · your side',
    tailwindOpp: 'Tailwind · foe side',
    trickRoomOn: 'Trick Room: ON',
    trickRoomOff: 'Trick Room: off',
    sideYours: 'YOURS',
    sideOpp: 'FOE',
    // Type Blitz
    typeBlitzPrompt: 'Tap the multiplier!',
    typeBlitzSpreadPrompt: 'Tap the multiplier for each foe!',
    // Meta Duel
    metaDuelPrompt: 'Higher usage in {reg}?',
    metaDuelHint: 'Smogon {month} · {cutoff}+ rating',
    // Results
    roundComplete: 'Round complete',
    newBestTitle: 'Bzzt-tastic! New best!',
    roundDoneTitle: 'Bzzt! Session logged.',
    scoreLabel: 'SCORE',
    accuracyLabel: 'Accuracy',
    bestStreakLabel: 'Best streak',
    timeStatLabel: 'Time',
    xpLabel: 'XP',
    mvpRead: 'MVP READ',
    missesQueued: '{count} misses, queued for a rematch',
    perfectRound: 'Clean sweep! Zero misses this round.',
    shareBtn: 'Share',
    shareCopied: 'Result copied!',
    playAgain: 'Play again',
    backToHub: 'Back to Hub',
    // Progress
    progressTitle: 'Analyst Profile',
    masteryTitle: 'Skill Mastery',
    weakestCta: 'Train weakest skill ({skill})',
    bestsTitle: 'Personal Bests',
    rematchQueueTitle: 'Rematch Queue',
    startRematch: 'Start rematch round',
    achievementsTitle: 'Achievements',
    localNote: 'All progress lives on this device. Export or back it up in Settings.',
    // Settings
    settingsTitle: 'Settings',
    regSection: 'Regulation',
    langSection: 'Language',
    termSection: 'Term display',
    themeSection: 'Inset screen',
    themeLight: 'Light',
    themeDark: 'Dark',
    rotomSection: 'Rotom reactions',
    rotomFull: 'Full',
    rotomCalm: 'Calm',
    rotomOff: 'Off',
    gameplaySection: 'Gameplay',
    timersToggle: 'Turn timers',
    soundToggle: 'Rotom sound blips',
    myTeamSection: 'Bring Your Team',
    myTeamPlaceholder: 'Paste a Showdown team export (e.g. Garchomp @ Life Orb...)',
    saveTeam: 'Save team',
    savedTeamCount: '{count} Pokémon detected in your team.',
    dataSection: 'Data & Backup',
    exportData: 'Export progress JSON',
    importData: 'Import progress JSON',
    resetData: 'Reset all progress',
    resetConfirm: 'Tap again to confirm reset',
    // Onboarding
    welcomeGreeting: "Bzzt! I'm Rotom. Let's learn the numbers.",
    stepLang: 'Choose your language',
    stepReg: 'Which regulation do you play?',
    stepDiff: 'Pick your starting tier',
    diffEasySub: 'Big gaps, clear calls, 20 s per question',
    diffStandardSub: 'Close calls, 14 s, points ×1.25 (recommended)',
    diffHardSub: 'Near-ties & rolls, 9 s, points ×1.5',
    enterCalcademy: 'Enter Calcademy',
  },
  es: {
    tagline: 'Domina los números antes del primer turno.',
    navTrain: 'Entrenar',
    navProgress: 'Progreso',
    navSettings: 'Ajustes',
    dailyGreeting: '¡Bzzt! El Calc del Día está listo.',
    dailyDoneGreeting: '¡Bzzt! Calc del Día completado.',
    streakLabel: 'Racha de {count} días',
    dailyBadge: 'DIARIO #{num}',
    resetsIn: 'Reinicia en {time}',
    dailyTitle: 'Calc del Día',
    dailySubtitle: 'Cinco preguntas. Igual para todos. Reg {reg}.',
    playDaily: 'Jugar las 5 de hoy',
    dailyCompletedLabel: 'Vuelve en {time}',
    rematchCount: '{count} revanchas pendientes',
    rematchZero: 'Sin revanchas pendientes',
    rematchSub: 'Los fallos vuelven hasta que los claves.',
    rematchEmptySub: 'Tus fallos aparecerán aquí para repasarlos.',
    gamesHeader: 'JUEGOS',
    gamesUnlocked: '5 de 5 MVP desbloqueados',
    newArrivalsBanner: 'Novedades en {reg}: {count} Pokémon',
    drillNewArrivals: 'Entrenar novedades',
    disclaimer:
      'Calcademy es un proyecto fan no oficial y sin ánimo de lucro. Pokémon y todos los nombres relacionados son marcas registradas de Nintendo, Creatures Inc., GAME FREAK inc. y The Pokémon Company. Arte oficial de Pokémon HOME vía PokeAPI.',
    setupMode: 'Modo',
    modeClassic: 'Clásico (10)',
    modeStreak: 'Racha',
    modeBlitz: 'Relámpago',
    setupLayer: 'Capa de conocimiento',
    layerL1: 'Base',
    layerL1Desc: 'Solo estadísticas base y tipos',
    layerL2: 'Preparado',
    layerL2Desc: 'SP reales, naturalezas, objetos y habilidades',
    layerL3: 'En combate',
    layerL3Desc: 'Viento Afín, Espacio Raro, Intimidación y cambios',
    setupDifficulty: 'Dificultad',
    setupLayerHelp: 'Qué entra en juego: stats base, sets completos o efectos de combate.',
    setupDifficultyHelp: 'Lo ajustadas que son las preguntas, el tiempo que tienes y cuánto puntúa acertar.',
    diffRuleStat_easy: 'Diferencias del 15 %+',
    diffRuleStat_standard: 'Entre 4 y 22 %',
    diffRuleStat_hard: 'Dentro del 8 %, hay empates',
    diffRuleKo_easy: 'KO o aguante claros',
    diffRuleKo_standard: 'Añade respuestas Roll',
    diffRuleKo_hard: 'Más rolls y casos al límite, rivales tocados',
    diffRuleTurn_easy: 'Velocidades a 10+',
    diffRuleTurn_standard: 'Velocidades a 3+',
    diffRuleTurn_hard: 'Casi empates y empates',
    diffRuleType_easy: 'Rivales de un solo tipo',
    diffRuleType_standard: 'Cualquier rival',
    diffRuleType_hard: 'Sobre todo ×4, ×¼, ×0 y habilidades',
    diffRuleMeta_easy: 'Diferencias de 8+ puntos',
    diffRuleMeta_standard: 'De 3 a 15 puntos',
    diffRuleMeta_hard: 'Dentro de 4 puntos',
    diffTimerPerQuestion: '{s} s por pregunta',
    diffTimerRound: 'Ronda de {s} s',
    diffTimerOff: 'Sin tiempo',
    diffPoints: 'Puntos ×{mult}',
    metaDuelHintProxy: 'Uso de Reg {source} · Smogon {month} · {cutoff}+ (los datos de M-D llegan en enero)',
    diffEasy: 'Fácil',
    diffStandard: 'Estándar',
    diffHard: 'Difícil',
    setupMetric: 'Stat del duelo',
    setupPool: 'Pool',
    poolWeighted: 'Ponderado por uso',
    poolUniform: 'Uniforme',
    filterNewArrivals: 'Solo novedades de {reg}',
    filterMyTeam: 'Usar mi equipo',
    filterMyTeamHint: 'Importa un equipo en Ajustes primero',
    startGame: 'Empezar',
    challengeFriend: 'Retar a un amigo',
    challengeCopied: '¡Enlace de reto copiado!',
    questionProgress: 'Pregunta {current} de {total}',
    streakQuestion: 'Racha · Pregunta {current}',
    blitzLabel: 'Relámpago · {current} respuestas',
    rematchModeLabel: 'Revancha · {current} de {total}',
    dailyModeLabel: 'Diario #{num} · {current} de 5',
    timeLabel: 'TIEMPO',
    addToRematch: 'Añadir a revancha',
    inRematch: 'En revancha ✓',
    nextQuestion: 'Siguiente',
    finishRound: 'Ver resultados',
    showHint: 'Ver modificadores (−50)',
    higherPrompt: '¿Más {stat}?',
    fasterPrompt: '¿Quién mueve primero?',
    statDuelHint: 'Pulsa el Pokémon con la cifra más alta.',
    speedTieBtn: 'Es empate de velocidad',
    tieBtn: 'Es empate',
    fasterTag: 'MÁS RÁPIDO',
    higherTag: 'MAYOR',
    tieTag: 'EMPATE',
    koPrompt: '¿Hace KO?',
    koHint: 'Revisa el set, el objeto y el campo.',
    btnKo: 'KO',
    btnSurvives: 'Aguanta',
    btnRoll: 'Depende del roll',
    spreadLabel: 'Área',
    singleLabel: 'Individual',
    ohkoTag: 'OHKO',
    survivesTag: 'AGUANTA',
    rollTag: 'ROLL',
    turnOrderPrompt: '¿Quién mueve primero?',
    turnOrderHint: 'Ordena del 1 (más rápido) al 4 (más lento) y fija el orden.',
    lockOrder: 'Fijar orden',
    tailwindYours: 'Viento Afín · tu lado',
    tailwindOpp: 'Viento Afín · rival',
    trickRoomOn: 'Espacio Raro: SÍ',
    trickRoomOff: 'Espacio Raro: no',
    sideYours: 'TUYO',
    sideOpp: 'RIVAL',
    typeBlitzPrompt: '¡Pulsa el multiplicador!',
    typeBlitzSpreadPrompt: '¡Pulsa el multiplicador para cada rival!',
    metaDuelPrompt: '¿Más usado en {reg}?',
    metaDuelHint: 'Smogon {month} · {cutoff}+ elo',
    roundComplete: 'Ronda completada',
    newBestTitle: '¡Bzzt! ¡Nuevo récord!',
    roundDoneTitle: '¡Bzzt! Sesión guardada.',
    scoreLabel: 'PUNTOS',
    accuracyLabel: 'Precisión',
    bestStreakLabel: 'Mejor racha',
    timeStatLabel: 'Tiempo',
    xpLabel: 'XP',
    mvpRead: 'LECTURA MVP',
    missesQueued: '{count} fallos añadidos a revanchas',
    perfectRound: '¡Pleno! Cero fallos en esta ronda.',
    shareBtn: 'Compartir',
    shareCopied: '¡Resultado copiado!',
    playAgain: 'Jugar otra vez',
    backToHub: 'Volver al inicio',
    progressTitle: 'Perfil de Analista',
    masteryTitle: 'Maestría por habilidad',
    weakestCta: 'Entrenar punto débil ({skill})',
    bestsTitle: 'Récords personales',
    rematchQueueTitle: 'Cola de revanchas',
    startRematch: 'Empezar revanchas',
    achievementsTitle: 'Logros',
    localNote: 'Tu progreso vive en este dispositivo. Expórtalo en Ajustes.',
    settingsTitle: 'Ajustes',
    regSection: 'Reglamento',
    langSection: 'Idioma',
    termSection: 'Mostrar términos',
    themeSection: 'Pantalla interior',
    themeLight: 'Clara',
    themeDark: 'Oscura',
    rotomSection: 'Reacciones de Rotom',
    rotomFull: 'Completas',
    rotomCalm: 'Suaves',
    rotomOff: 'Sin animación',
    gameplaySection: 'Partida',
    timersToggle: 'Temporizadores',
    soundToggle: 'Sonidos de Rotom',
    myTeamSection: 'Trae tu equipo',
    myTeamPlaceholder: 'Pega un equipo de Showdown (ej. Garchomp @ Life Orb...)',
    saveTeam: 'Guardar equipo',
    savedTeamCount: '{count} Pokémon detectados en tu equipo.',
    dataSection: 'Datos y copia',
    exportData: 'Exportar progreso JSON',
    importData: 'Importar progreso JSON',
    resetData: 'Borrar todo el progreso',
    resetConfirm: 'Pulsa otra vez para confirmar',
    welcomeGreeting: '¡Bzzt! Soy Rotom. Vamos a aprender los números.',
    stepLang: 'Elige tu idioma',
    stepReg: '¿Qué reglamento juegas?',
    stepDiff: 'Elige tu nivel inicial',
    diffEasySub: 'Diferencias grandes, 20 s por pregunta',
    diffStandardSub: 'Preguntas ajustadas, 14 s, puntos ×1,25 (recomendado)',
    diffHardSub: 'Casi empates y rolls, 9 s, puntos ×1,5',
    enterCalcademy: 'Entrar en Calcademy',
  },
};

export function tr(
  lang: Language,
  key: string,
  vars?: Record<string, string | number>
): string {
  let str = UI_STRINGS[lang][key] ?? UI_STRINGS.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export type RegulationId = 'M-A' | 'M-B' | 'M-C' | 'M-D';

export type KnowledgeLayer = 'L1' | 'L2' | 'L3';

export type Difficulty = 'easy' | 'standard' | 'hard';

export type PlayMode = 'classic' | 'streak' | 'blitz' | 'daily' | 'rematch';

export type GameId =
  | 'stat-duel'
  | 'ko-or-not'
  | 'turn-order'
  | 'type-blitz'
  | 'meta-duel';

export type SkillCategory = 'speed' | 'damage' | 'types' | 'meta' | 'building';

export type Language = 'en' | 'es';

export type TermDisplay = 'official' | 'mixed' | 'en';

export type InsetTheme = 'light' | 'dark';

export type RotomReactionMode = 'full' | 'calm' | 'off';

export type RotomFaceState =
  | 'idle'
  | 'looking'
  | 'thinking'
  | 'correct'
  | 'wrong'
  | 'streak'
  | 'scanning'
  | 'celebrating';

export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export type BaseStatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';

export type StatDuelMetric =
  | BaseStatKey
  | 'bst'
  | 'physBulk'
  | 'specBulk'
  | 'megaGain';

export type NatureName =
  | 'Hardy'
  | 'Lonely'
  | 'Brave'
  | 'Adamant'
  | 'Naughty'
  | 'Bold'
  | 'Docile'
  | 'Relaxed'
  | 'Impish'
  | 'Lax'
  | 'Timid'
  | 'Hasty'
  | 'Serious'
  | 'Jolly'
  | 'Naive'
  | 'Modest'
  | 'Mild'
  | 'Quiet'
  | 'Bashful'
  | 'Rash'
  | 'Calm'
  | 'Gentle'
  | 'Sassy'
  | 'Careful'
  | 'Quirky';

export interface StatPoints {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface SpeciesDef {
  id: string; // Showdown/calc name, e.g. "Garchomp" or "Heatran-Mega"
  dexNum: number; // National Dex number for display "No. 0445"
  homeId: number; // PokeAPI sprite ID for HOME artwork
  types: [PokemonType] | [PokemonType, PokemonType];
  baseStats: BaseStats;
  abilities: string[];
  addedIn: RegulationId;
  isMega?: boolean;
  baseSpeciesId?: string;
  nameEs?: string; // official Spanish name when it differs from the English one
  usage: Partial<Record<RegulationId, number>>; // Smogon usage, 0..100 (%); absent = no published data
}

export interface SetDef {
  id: string;
  speciesId: string;
  regulation?: RegulationId | 'fallback'; // usage month it comes from, or a curated fallback
  weight: number;
  item: string;
  ability: string;
  nature: NatureName;
  sp: StatPoints;
  moves: string[];
}

export interface MoveDef {
  id: string; // Display/calc name e.g. "Earthquake"
  type: PokemonType;
  bp: number;
  category: 'Physical' | 'Special' | 'Status';
  priority: number;
  spread: boolean;
}

export interface RegulationMeta {
  id: RegulationId;
  status: 'current' | 'archived';
  datesEn: string;
  datesEs: string;
  startDateUtc: string; // YYYY-MM-DD
  highlightEn: string;
  highlightEs: string;
  smogonCutoff: number;
  smogonMonth: string;
  usageSource: RegulationId; // regulation whose published usage stands in (M-D: M-C until January)
}

export interface FieldModifiers {
  spread?: boolean;
  weather?: 'Sun' | 'Rain' | 'Sand' | 'Snow';
  terrain?: 'Electric' | 'Grassy' | 'Psychic' | 'Misty';
  reflect?: boolean;
  lightScreen?: boolean;
  helpingHand?: boolean;
  intimidate?: boolean;
  tailwindA?: boolean;
  tailwindB?: boolean;
  trickRoom?: boolean;
}

export interface QuestionConfig {
  regulation: RegulationId;
  layer: KnowledgeLayer;
  difficulty: Difficulty;
  mode: PlayMode;
  metric?: StatDuelMetric;
  uniformPool?: boolean;
  newArrivalsOnly?: boolean;
  useMyTeam?: boolean;
  seed: string;
}

export interface StatDuelParticipant {
  species: SpeciesDef;
  set: SetDef;
  statValue: number;
  formulaLine: string;
  stage?: number;
  paralyzed?: boolean;
  tailwind?: boolean;
}

export interface StatDuelQuestion {
  kind: 'stat-duel';
  id: string;
  metric: StatDuelMetric;
  layer: KnowledgeLayer;
  left: StatDuelParticipant;
  right: StatDuelParticipant;
  trickRoom?: boolean;
  correctChoice: 'left' | 'right' | 'tie';
}

export interface KoOrNotQuestion {
  kind: 'ko-or-not';
  id: string;
  layer: KnowledgeLayer;
  attacker: SpeciesDef;
  attackerSet: SetDef;
  defender: SpeciesDef;
  defenderSet: SetDef;
  defenderHpPct: number; // 30..100
  defenderCurrentHp: number;
  defenderMaxHp: number;
  move: MoveDef;
  field: FieldModifiers;
  minDamage: number;
  maxDamage: number;
  minPct: number;
  maxPct: number;
  koChance: number; // 0..100
  correctChoice: 'ko' | 'survives' | 'roll';
  calcString: string;
  modifierTags: string[];
  tipEn: string;
  tipEs: string;
  allowRollButton: boolean;
}

export interface TurnOrderUnit {
  id: string;
  side: 'yours' | 'opp';
  species: SpeciesDef;
  set: SetDef;
  move: MoveDef;
  effectiveSpeed: number;
  priority: number;
  paralyzed: boolean;
  speedStage: number;
  tailwind: boolean;
  speedFormula: string;
}

export interface TurnOrderQuestion {
  kind: 'turn-order';
  id: string;
  layer: KnowledgeLayer;
  units: TurnOrderUnit[]; // initial shuffled display order (4 items)
  trickRoom: boolean;
  tailwindYours: boolean;
  tailwindOpp: boolean;
  expectedGroups: string[][]; // ordered fastest -> slowest; ties share a group
}

export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 2 | 4;

export interface TypeBlitzQuestion {
  kind: 'type-blitz';
  id: string;
  layer: KnowledgeLayer;
  moveName: string;
  moveType: PokemonType;
  defender: SpeciesDef;
  defenderAbility: string;
  defenderItem: string;
  partner?: SpeciesDef;
  partnerAbility?: string;
  partnerItem?: string;
  correctMultiplier: EffectivenessValue;
  partnerMultiplier?: EffectivenessValue;
  reasonEn: string;
  reasonEs: string;
}

export interface MetaDuelQuestion {
  kind: 'meta-duel';
  id: string;
  left: SpeciesDef;
  right: SpeciesDef;
  leftUsage: number;
  rightUsage: number;
  correctChoice: 'left' | 'right';
}

export type AnyQuestion =
  | StatDuelQuestion
  | KoOrNotQuestion
  | TurnOrderQuestion
  | TypeBlitzQuestion
  | MetaDuelQuestion;

export interface AnswerRecord {
  questionId: string;
  gameId: GameId;
  summaryTitle: string;
  summaryDetail: string;
  leftHomeId?: number;
  rightHomeId?: number;
  outcome: 'correct' | 'partial' | 'wrong';
  points: number;
  question: AnyQuestion;
}

export interface RematchEntry {
  id: string;
  gameId: GameId;
  regulation: RegulationId;
  layer: KnowledgeLayer;
  question: AnyQuestion;
  summaryTitle: string;
  summaryDetail: string;
  addedAt: number;
  sessionsUntilDue: number;
  consecutiveCorrect: number;
}

export interface UserSettings {
  language: Language;
  termDisplay: TermDisplay;
  regulation: RegulationId;
  insetTheme: InsetTheme;
  rotomReactions: RotomReactionMode;
  timerEnabled: boolean;
  soundEnabled: boolean;
  defaultDifficulty: Difficulty;
  myTeamText: string;
  myTeamSpecies: string[];
  onboarded: boolean;
}

export interface RegulationProgress {
  xp: number;
  bestScores: Record<string, number>; // `${gameId}:${mode}` -> score
  skillAccuracy: Record<SkillCategory, number>; // 0..100
  skillSamples: Record<SkillCategory, number>;
  dailyCompleted: Record<
    string,
    {
      dayNumber: number;
      emojis: ('green' | 'yellow' | 'red')[];
      score: number;
      correctCount: number;
      elapsedSeconds: number;
    }
  >;
  rematchQueue: RematchEntry[];
  achievements: string[];
  gamesPlayed: number;
  seenNewArrivals: string[];
}

export interface AppProgressStore {
  dailyStreak: number;
  lastDailyDateUtc: string | null;
  byRegulation: Record<RegulationId, RegulationProgress>;
}

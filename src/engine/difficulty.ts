import { Difficulty, GameId } from '../types/calcademy';

/**
 * What a difficulty changes, in one place. The question generators, the session
 * timer, scoring and the setup sheet all read from here, so the text players see
 * always matches what the game does.
 */
export interface DifficultyProfile {
  /** Per-question clock when the timer setting is on. */
  questionSeconds: number;
  /** Whole-round clock in Blitz. */
  blitzSeconds: number;
  /** Points for a correct answer are multiplied by this. */
  pointsMultiplier: number;
}

export const DIFFICULTY_PROFILES: Record<Difficulty, DifficultyProfile> = {
  easy: { questionSeconds: 20, blitzSeconds: 75, pointsMultiplier: 1 },
  standard: { questionSeconds: 14, blitzSeconds: 60, pointsMultiplier: 1.25 },
  hard: { questionSeconds: 9, blitzSeconds: 45, pointsMultiplier: 1.5 },
};

/** Stat Duel: gap between the two values, as a fraction of the larger one. */
export const STAT_DUEL_GAP: Record<Difficulty, [number, number]> = {
  easy: [0.15, 0.99],
  standard: [0.04, 0.22],
  hard: [0, 0.08],
};

/** Turn Order: smallest speed difference allowed between neighbours in the true order. */
export const TURN_ORDER_MIN_GAP: Record<Difficulty, number> = {
  easy: 10,
  standard: 3,
  hard: 0,
};
/** Turn Order (hard): at least one pair of neighbours must be this close or tied. */
export const TURN_ORDER_HARD_CLOSE = 5;

/** Meta Duel: gap in usage points between the two Pokémon. */
export const META_DUEL_GAP: Record<Difficulty, [number, number]> = {
  easy: [8, 60],
  standard: [3, 15],
  hard: [0.3, 4],
};

/** Which generator rule a game applies; the setup sheet shows one line per difficulty. */
export const DIFFICULTY_RULE_KEY: Record<GameId, string> = {
  'stat-duel': 'diffRuleStat',
  'ko-or-not': 'diffRuleKo',
  'turn-order': 'diffRuleTurn',
  'type-blitz': 'diffRuleType',
  'meta-duel': 'diffRuleMeta',
};

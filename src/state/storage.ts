import { SPECIES_BY_ID } from '../data/championsRoster';
import {
  AnswerRecord,
  AppProgressStore,
  Difficulty,
  GameId,
  KnowledgeLayer,
  PlayMode,
  RegulationId,
  RegulationProgress,
  RematchEntry,
  SkillCategory,
  StatDuelMetric,
  UserSettings,
} from '../types/calcademy';

const SETTINGS_KEY = 'calcademy_settings_v1';
const PROGRESS_KEY = 'calcademy_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  termDisplay: 'official',
  regulation: 'M-D',
  insetTheme: 'light',
  rotomReactions: 'full',
  timerEnabled: true,
  soundEnabled: false,
  defaultDifficulty: 'standard',
  myTeamText: '',
  myTeamSpecies: [],
  onboarded: true, // Start right in Hub like the PDF, with an option to revisit welcome/settings
};

function createEmptyRegProgress(): RegulationProgress {
  return {
    xp: 0,
    bestScores: {},
    skillAccuracy: {
      speed: 0,
      damage: 0,
      types: 0,
      meta: 0,
      building: 0,
    },
    skillSamples: {
      speed: 0,
      damage: 0,
      types: 0,
      meta: 0,
      building: 0,
    },
    dailyCompleted: {},
    rematchQueue: [],
    achievements: [],
    gamesPlayed: 0,
    seenNewArrivals: [],
  };
}

export function createDefaultProgress(): AppProgressStore {
  return {
    dailyStreak: 0,
    lastDailyDateUtc: null,
    byRegulation: {
      'M-A': createEmptyRegProgress(),
      'M-B': createEmptyRegProgress(),
      'M-C': createEmptyRegProgress(),
      'M-D': createEmptyRegProgress(),
    },
  };
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): AppProgressStore {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as AppProgressStore;
    const def = createDefaultProgress();
    return {
      dailyStreak: parsed.dailyStreak ?? 0,
      lastDailyDateUtc: parsed.lastDailyDateUtc ?? null,
      byRegulation: {
        'M-A': { ...def.byRegulation['M-A'], ...(parsed.byRegulation?.['M-A'] ?? {}) },
        'M-B': { ...def.byRegulation['M-B'], ...(parsed.byRegulation?.['M-B'] ?? {}) },
        'M-C': { ...def.byRegulation['M-C'], ...(parsed.byRegulation?.['M-C'] ?? {}) },
        'M-D': { ...def.byRegulation['M-D'], ...(parsed.byRegulation?.['M-D'] ?? {}) },
      },
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(store: AppProgressStore): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export function resetAllProgress(): AppProgressStore {
  const empty = createDefaultProgress();
  saveProgress(empty);
  return empty;
}

export function getSkillForGame(gameId: GameId): SkillCategory {
  switch (gameId) {
    case 'stat-duel':
    case 'turn-order':
      return 'speed';
    case 'ko-or-not':
      return 'damage';
    case 'type-blitz':
      return 'types';
    case 'meta-duel':
      return 'meta';
  }
}

export function parseShowdownTeam(paste: string): string[] {
  const found: string[] = [];
  const lines = paste.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('-') || line.includes(':')) continue;
    // Line looks like: "Garchomp @ Life Orb" or "Nickname (Heatran) (M) @ Leftovers"
    const beforeAt = line.split('@')[0].trim();
    let candidate = beforeAt;
    const parenMatch = beforeAt.match(/\(([^()]+)\)\s*(?:\([MF]\))?$/);
    if (parenMatch && parenMatch[1] !== 'M' && parenMatch[1] !== 'F') {
      candidate = parenMatch[1].trim();
    } else {
      candidate = beforeAt.replace(/\s*\([MF]\)\s*$/, '').trim();
    }
    if (SPECIES_BY_ID[candidate] && !found.includes(candidate)) {
      found.push(candidate);
    } else {
      // Case-insensitive match
      const lower = candidate.toLowerCase();
      const match = Object.keys(SPECIES_BY_ID).find((k) => k.toLowerCase() === lower);
      if (match && !found.includes(match)) found.push(match);
    }
  }
  return found.slice(0, 6);
}

export function queueOrUpdateRematch(
  queue: RematchEntry[],
  entry: Omit<RematchEntry, 'addedAt' | 'sessionsUntilDue' | 'consecutiveCorrect'>
): RematchEntry[] {
  const existingIdx = queue.findIndex((q) => q.id === entry.id);
  if (existingIdx >= 0) {
    const updated = [...queue];
    updated[existingIdx] = {
      ...updated[existingIdx],
      sessionsUntilDue: 0,
      consecutiveCorrect: 0,
    };
    return updated;
  }
  return [
    {
      ...entry,
      addedAt: Date.now(),
      sessionsUntilDue: 0,
      consecutiveCorrect: 0,
    },
    ...queue,
  ].slice(0, 40);
}

export function recordSessionResults(
  store: AppProgressStore,
  params: {
    regulation: RegulationId;
    gameId: GameId | 'daily' | 'rematch';
    mode: PlayMode;
    records: AnswerRecord[];
    totalScore: number;
    xpEarned: number;
    dailyMeta?: { dateUtc: string; dayNumber: number; elapsedSeconds: number };
    manualRematchIds: Set<string>;
  }
): { nextStore: AppProgressStore; isNewBest: boolean; unlockedAchievements: string[] } {
  const next = structuredClone(store);
  const regProg = next.byRegulation[params.regulation];
  regProg.gamesPlayed += 1;
  regProg.xp += params.xpEarned;

  // Age existing rematch items
  regProg.rematchQueue = regProg.rematchQueue.map((item) => ({
    ...item,
    sessionsUntilDue: Math.max(0, item.sessionsUntilDue - 1),
  }));

  // Update skill accuracies & rematch queue
  for (const rec of params.records) {
    const skill = getSkillForGame(rec.gameId);
    const prevN = regProg.skillSamples[skill];
    const prevAcc = regProg.skillAccuracy[skill];
    const scoreVal = rec.outcome === 'correct' ? 100 : rec.outcome === 'partial' ? 50 : 0;
    const newN = prevN + 1;
    // Weighted moving blend so early games move fast and later ones stay responsive
    const weight = Math.min(20, newN);
    regProg.skillAccuracy[skill] = Math.round(
      (prevAcc * (weight - 1) + scoreVal) / weight
    );
    regProg.skillSamples[skill] = newN;

    if (params.mode === 'rematch') {
      const idx = regProg.rematchQueue.findIndex((q) => q.id === rec.questionId);
      if (idx >= 0) {
        if (rec.outcome === 'correct') {
          const nextConsec = regProg.rematchQueue[idx].consecutiveCorrect + 1;
          if (nextConsec >= 2) {
            regProg.rematchQueue.splice(idx, 1);
          } else {
            regProg.rematchQueue[idx].consecutiveCorrect = nextConsec;
            regProg.rematchQueue[idx].sessionsUntilDue = 1;
          }
        } else {
          regProg.rematchQueue[idx].consecutiveCorrect = 0;
          regProg.rematchQueue[idx].sessionsUntilDue = 0;
        }
      }
    } else if (rec.outcome === 'wrong' || params.manualRematchIds.has(rec.questionId)) {
      regProg.rematchQueue = queueOrUpdateRematch(regProg.rematchQueue, {
        id: rec.questionId,
        gameId: rec.gameId,
        regulation: params.regulation,
        layer: 'L2',
        question: rec.question,
        summaryTitle: rec.summaryTitle,
        summaryDetail: rec.summaryDetail,
      });
    }
  }

  let isNewBest = false;
  if (params.gameId !== 'daily' && params.gameId !== 'rematch') {
    const key = `${params.gameId}:${params.mode}`;
    const prevBest = regProg.bestScores[key] ?? 0;
    if (params.totalScore > prevBest && params.totalScore > 0) {
      regProg.bestScores[key] = params.totalScore;
      isNewBest = true;
    }
  }

  if (params.dailyMeta) {
    const emojis = params.records.map((r) =>
      r.outcome === 'correct' ? 'green' : r.outcome === 'partial' ? 'yellow' : 'red'
    );
    const correctCount = params.records.filter((r) => r.outcome === 'correct').length;
    regProg.dailyCompleted[params.dailyMeta.dateUtc] = {
      dayNumber: params.dailyMeta.dayNumber,
      emojis,
      score: params.totalScore,
      correctCount,
      elapsedSeconds: params.dailyMeta.elapsedSeconds,
    };

    if (next.lastDailyDateUtc !== params.dailyMeta.dateUtc) {
      if (next.lastDailyDateUtc) {
        const prevMs = Date.parse(`${next.lastDailyDateUtc}T00:00:00Z`);
        const curMs = Date.parse(`${params.dailyMeta.dateUtc}T00:00:00Z`);
        const diffDays = Math.round((curMs - prevMs) / 86400000);
        next.dailyStreak = diffDays === 1 ? next.dailyStreak + 1 : 1;
      } else {
        next.dailyStreak = 1;
      }
      next.lastDailyDateUtc = params.dailyMeta.dateUtc;
    }
  }

  // Achievements check
  const unlocked: string[] = [];
  const grant = (id: string) => {
    if (!regProg.achievements.includes(id)) {
      regProg.achievements.push(id);
      unlocked.push(id);
    }
  };

  if (regProg.gamesPlayed >= 1) grant('first-drill');
  if (
    params.records.length >= 10 &&
    params.records.every((r) => r.outcome === 'correct')
  ) {
    grant('perfect-10');
  }
  if (params.gameId === 'turn-order' && params.records.some((r) => r.outcome === 'correct')) {
    grant('clockwork');
  }
  if (next.dailyStreak >= 3) grant('streak-3');
  if (next.dailyStreak >= 7) grant('streak-7');
  if (params.dailyMeta) grant('daily-player');

  return { nextStore: next, isNewBest, unlockedAchievements: unlocked };
}

export interface ChallengePayload {
  gameId: GameId;
  regulation: RegulationId;
  layer: KnowledgeLayer;
  difficulty: Difficulty;
  mode: PlayMode;
  metric?: StatDuelMetric;
  seed: string;
}

export function buildChallengeUrl(payload: ChallengePayload): string {
  const url = new URL(window.location.href);
  url.searchParams.set('c', '1');
  url.searchParams.set('g', payload.gameId);
  url.searchParams.set('r', payload.regulation);
  url.searchParams.set('l', payload.layer);
  url.searchParams.set('d', payload.difficulty);
  url.searchParams.set('m', payload.mode);
  if (payload.metric) url.searchParams.set('st', payload.metric);
  url.searchParams.set('s', payload.seed);
  return url.toString();
}

export function parseChallengeUrl(): ChallengePayload | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('c') !== '1') return null;
    const g = params.get('g') as GameId | null;
    const r = params.get('r') as RegulationId | null;
    const l = params.get('l') as KnowledgeLayer | null;
    const d = params.get('d') as Difficulty | null;
    const m = params.get('m') as PlayMode | null;
    const s = params.get('s');
    const st = (params.get('st') as StatDuelMetric | null) ?? undefined;
    if (!g || !r || !l || !d || !m || !s) return null;
    return { gameId: g, regulation: r, layer: l, difficulty: d, mode: m, metric: st, seed: s };
  } catch {
    return null;
  }
}

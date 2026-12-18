import { RegulationId } from '../types/calcademy';
import { REGULATION_MAP } from '../data/regulations';

export function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seedStr: string): () => number {
  let a = hashSeed(seedStr) || 1;
  return function mulberry32() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeedNonce(): string {
  return Math.floor(Math.random() * 0xffffff)
    .toString(36)
    .padStart(5, '0');
}

export function pickWeighted<T>(
  items: T[],
  weightFn: (item: T) => number,
  rng: () => number
): T {
  const weights = items.map((item) => Math.max(0.0001, weightFn(item)));
  const total = weights.reduce((acc, w) => acc + w, 0);
  let roll = rng() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTodayUtcString(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyNumber(reg: RegulationId, now = new Date()): number {
  const meta = REGULATION_MAP[reg];
  const start = Date.parse(`${meta.startDateUtc}T00:00:00Z`);
  const todayStr = getTodayUtcString(now);
  const today = Date.parse(`${todayStr}T00:00:00Z`);
  const diffDays = Math.floor((today - start) / 86400000) + 1;
  // Fallback offset if viewing before start date or archived
  return Math.max(1, diffDays);
}

export function getDailyResetCountdown(now = new Date()): string {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const ms = Math.max(0, nextMidnight - now.getTime());
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) return `${hours} h ${mins} m`;
  return `${mins} m`;
}

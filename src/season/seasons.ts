import { watchLocalDay } from '../utils/dayWatcher';

export type Season = 'hujan' | 'gugur' | 'semi' | 'salju' | 'panas';

export const SEASONS: Season[] = ['hujan', 'gugur', 'semi', 'salju', 'panas'];

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleFisherYates<T>(array: T[], random: () => number): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getCycleOrder(cycle: number): Season[] {
  const seed = (cycle * 2654435761) ^ 0x9e3779b9;
  const random = mulberry32(seed);
  return shuffleFisherYates(SEASONS, random);
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function seasonFor(date: Date): Season {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const dayNumber = Math.floor(Date.UTC(year, month, day) / 86400000);
  const cycle = Math.floor(dayNumber / 5);
  const pos = mod(dayNumber, 5);

  const order = getCycleOrder(cycle);

  if (cycle > 0) {
    const prevOrder = getCycleOrder(cycle - 1);
    if (order[0] === prevOrder[4]) {
      [order[0], order[1]] = [order[1], order[0]];
    }
  }

  return order[pos];
}

export function resolveSeason(date: Date = new Date()): Season {
  return seasonFor(date);
}

export function applySeason(season: Season): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.season = season;
  }
}

export function initializeSeasonSystem(): () => void {
  const refresh = () => applySeason(resolveSeason());
  refresh();
  return watchLocalDay(refresh);
}

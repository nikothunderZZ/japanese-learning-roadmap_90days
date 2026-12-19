import type { CandleData, TaskCompletion } from '../types';
import { getDayEndTimestamp } from './storage';
import { tasks } from '../materi';

const normalizeTaskData = (dayData: number[] | TaskCompletion[]): TaskCompletion[] => {
  if (dayData.length === 0) return [];
  if (typeof dayData[0] === 'number') {
    return (dayData as number[]).map(taskIndex => ({
      taskIndex,
      completedAt: Date.now()
    }));
  }
  return dayData as TaskCompletion[];
};

export interface DayStatus {
  isComplete: boolean;
  status: CandleData['status'];
  change: number;
}

export const computeDayStatus = (
  day: number,
  currentDay: number,
  rawDone: number[] | TaskCompletion[],
  startDate: string
): DayStatus => {
  const dayTasks = tasks(day);
  const completed = normalizeTaskData(rawDone);
  const isComplete = completed.length >= dayTasks.length;

  if (day > currentDay) {
    return { isComplete: false, status: 'future', change: 0 };
  }

  const dayEndTime = getDayEndTimestamp(startDate, day);
  const now = Date.now();
  const isPast = now > dayEndTime;
  const isToday = day === currentDay;

  if (!isComplete && !isPast && !isToday) {
    return { isComplete: false, status: 'future', change: 0 };
  } else if (!isComplete && (isPast || isToday)) {
    if (isPast) {
      return { isComplete: false, status: 'red', change: -1 };
    } else {
      return { isComplete: false, status: 'pending', change: 0 };
    }
  } else {
    const allOnTime = completed.every(t => t.completedAt <= dayEndTime);
    if (allOnTime) {
      return { isComplete: true, status: 'green', change: 1 };
    } else {
      return { isComplete: true, status: 'yellow', change: 0.5 };
    }
  }
};

export interface CandleInput {
  startDate: string;
  currentDay: number;
  done: Record<number, number[] | TaskCompletion[]>;
}

export const generateCandleData = ({
  startDate,
  currentDay,
  done
}: CandleInput): CandleData[] => {
  if (!startDate) return [];

  const candles: CandleData[] = [];
  let cumulativeValue = 0;

  for (let day = 1; day <= 90; day++) {
    const open = cumulativeValue;
    const rawDone = done[day] || [];
    const { status, change } = computeDayStatus(day, currentDay, rawDone, startDate);

    cumulativeValue += change;
    const close = cumulativeValue;
    const high = Math.max(open, close);
    const low = Math.min(open, close);

    candles.push({ day, open, close, high, low, status });
  }

  return candles;
};

export const getVisibleCandles = (candles: CandleData[], currentDay: number, count: number): CandleData[] => {
  const endIndex = Math.min(currentDay, candles.length);
  const startIndex = Math.max(0, endIndex - count);
  return candles.slice(startIndex, endIndex);
};

export const getCandlesForModal = (candles: CandleData[], currentDay: number, offset: number, perView: number): CandleData[] => {
  const endIndex = Math.min(currentDay, candles.length);
  const startIndex = Math.max(0, endIndex - perView - offset);
  const actualStart = Math.max(0, startIndex);
  return candles.slice(actualStart, actualStart + perView);
};

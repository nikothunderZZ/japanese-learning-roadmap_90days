export interface Task {
  t: string;
  m: number;
  s: string[];
  c: Chip[];
}

export interface Chip {
  k: 'yt' | 'gg' | 'ai';
  q: string;
}

export interface TaskCompletion {
  taskIndex: number;
  completedAt: number;
}

export interface DayData {
  [day: number]: number[] | TaskCompletion[];
}

export interface SaveData {
  start: string;
  done: DayData;
}

export interface WeekTheme {
  0: string;
  1: string;
}

export interface MonthGoal {
  0: string;
  1: string;
}

export interface CandleData {
  day: number;
  open: number;
  close: number;
  high: number;
  low: number;
  status: 'green' | 'yellow' | 'red' | 'pending' | 'future';
}

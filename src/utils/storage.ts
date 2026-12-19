import type { SaveData } from '../types';

const STORAGE_KEY = 'jp90';
const BACKUP_KEY = 'jp90_backup';
const RUSAK_PREFIX = 'jp90-rusak-';
const RUSAK_MAX = 3;

const backupRusak = (raw: string): void => {
  try {
    const key = RUSAK_PREFIX + Date.now();
    localStorage.setItem(key, raw);
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(RUSAK_PREFIX)) keys.push(k);
    }
    keys.sort((a, b) => Number(a.slice(RUSAK_PREFIX.length)) - Number(b.slice(RUSAK_PREFIX.length)));
    while (keys.length > RUSAK_MAX) {
      const oldest = keys.shift();
      if (oldest) localStorage.removeItem(oldest);
    }
  } catch (e) {
    console.error('Failed to backup corrupt data:', e);
  }
};

export const loadData = (): SaveData => {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to load data:', e);
  }
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object') {
        return parsed as SaveData;
      }
      backupRusak(stored);
    } catch (e) {
      console.error('Failed to load data:', e);
      backupRusak(stored);
    }
  }
  return {
    start: '',
    done: {}
  };
};

export const saveData = (data: SaveData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save data:', e);
  }
};

export interface BackupInfo {
  filename: string;
  exportedAt: string;
}

export const getBackupInfo = (): BackupInfo | null => {
  try {
    const stored = localStorage.getItem(BACKUP_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load backup info:', e);
  }
  return null;
};

export const setBackupInfo = (info: BackupInfo): void => {
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(info));
  } catch (e) {
    console.error('Failed to save backup info:', e);
  }
};

export const clearBackupInfo = (): void => {
  try {
    localStorage.removeItem(BACKUP_KEY);
  } catch (e) {
    console.error('Failed to clear backup info:', e);
  }
};

const calendarDay = (d: Date): number => {
  const t = new Date(0);
  t.setUTCFullYear(d.getFullYear(), d.getMonth(), d.getDate());
  return t.getTime();
};

export const localDateString = (d: Date = new Date()): string => {
  const y = String(d.getFullYear()).padStart(4, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const today = (startDate: string): number => {
  if (!startDate) return 1;
  const start = new Date(startDate + 'T00:00:00');
  const daysPassed = Math.round((calendarDay(new Date()) - calendarDay(start)) / 86400000) + 1;
  return Math.min(90, Math.max(1, daysPassed));
};

export const formatDate = (startDate: string, day: number): string => {
  if (!startDate) return 'Pilih tanggal mulai untuk melihat tanggal';
  const start = new Date(startDate + 'T00:00:00');
  if (isNaN(start.getTime())) return 'Pilih tanggal mulai untuk melihat tanggal';
  const target = new Date(start);
  target.setDate(start.getDate() + day - 1);
  if (isNaN(target.getTime())) return 'Pilih tanggal mulai untuk melihat tanggal';
  return target.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
};

export const getDayEndTimestamp = (startDate: string, day: number): number => {
  const start = new Date(startDate + 'T00:00:00');
  const dayEnd = new Date(start);
  dayEnd.setDate(start.getDate() + day);
  dayEnd.setHours(0, 0, 0, 0);
  return dayEnd.getTime();
};

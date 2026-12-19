import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { SaveData, TaskCompletion } from '../types';
import { loadData, saveData, today } from '../utils/storage';
import { generateCandleData, computeDayStatus, type DayStatus } from '../utils/candleData';
import { watchLocalDay } from '../utils/dayWatcher';

export const useRoadmap = () => {
  const [data, setData] = useState<SaveData>(loadData);
  const [currentDay, setCurrentDay] = useState<number>(() => today(data.start));
  const [selectedDay, setSelectedDay] = useState<number>(() => today(data.start));
  const latestRef = useRef({ start: data.start, currentDay });

  useEffect(() => {
    latestRef.current = { start: data.start, currentDay };
  }, [data.start, currentDay]);

  useEffect(() => {
    return watchLocalDay(() => {
      const { start, currentDay: prevDay } = latestRef.current;
      const nextDay = today(start);
      if (nextDay === prevDay) return;
      setCurrentDay(nextDay);
      setSelectedDay(sel => (sel === prevDay ? nextDay : sel));
    });
  }, []);

  useEffect(() => {
    saveData(data);
  }, [data]);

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

  const getDayStatus = useCallback((day: number): DayStatus => {
    const rawDone = data.done[day] || [];
    return computeDayStatus(day, currentDay, rawDone, data.start);
  }, [data.done, currentDay, data.start]);

  const toggleTask = (day: number, taskIndex: number) => {
    if (day > currentDay) return;
    
    setData(prev => {
      const rawDone = prev.done[day] || [];
      const done = normalizeTaskData(rawDone);
      const isChecked = done.some(t => t.taskIndex === taskIndex);
      
      const newDone: TaskCompletion[] = isChecked
        ? done.filter(t => t.taskIndex !== taskIndex)
        : [...done, { taskIndex, completedAt: Date.now() }];
      
      return {
        ...prev,
        done: {
          ...prev.done,
          [day]: newDone
        }
      };
    });
  };

  const resetProgress = () => {
    setData({ start: '', done: {} });
  };

  const restoreData = (newData: SaveData) => {
    setData(newData);
    const newToday = today(newData.start);
    setCurrentDay(newToday);
    setSelectedDay(newToday);
  };

  const setStartDate = (date: string) => {
    setData(prev => ({ ...prev, start: date }));
    const newToday = today(date);
    setCurrentDay(newToday);
    setSelectedDay(newToday);
  };

  const goToToday = () => {
    const newToday = today(data.start);
    setCurrentDay(newToday);
    setSelectedDay(newToday);
  };

  const isTaskDone = (day: number, taskIndex: number): boolean => {
    const rawDone = data.done[day] || [];
    const done = normalizeTaskData(rawDone);
    return done.some(t => t.taskIndex === taskIndex);
  };

  const isDayComplete = (day: number): boolean => {
    if (day > currentDay) return false;
    return getDayStatus(day).isComplete;
  };

  const getCompletedTasksCount = (day: number): number => {
    const rawDone = data.done[day] || [];
    return normalizeTaskData(rawDone).length;
  };

  const getStreak = (): number => {
    let streak = 0;
    let checkDay = currentDay;
    
    if (!isDayComplete(checkDay)) {
      checkDay--;
    }
    
    while (checkDay > 0 && isDayComplete(checkDay)) {
      streak++;
      checkDay--;
    }
    
    return streak;
  };

  const getTotalCompletedDays = (): number => {
    let count = 0;
    for (let d = 1; d <= currentDay; d++) {
      if (isDayComplete(d)) count++;
    }
    return count;
  };

  const candles = useMemo(() => generateCandleData({
    startDate: data.start,
    currentDay,
    done: data.done
  }), [data.start, currentDay, data.done]);

  return {
    data,
    currentDay,
    selectedDay,
    setSelectedDay,
    toggleTask,
    resetProgress,
    restoreData,
    setStartDate,
    goToToday,
    isTaskDone,
    isDayComplete,
    getCompletedTasksCount,
    getStreak,
    getTotalCompletedDays,
    candles,
    getDayStatus
  };
};

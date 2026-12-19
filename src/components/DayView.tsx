import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { tasks } from '../materi';
import { formatDate } from '../utils/storage';
import { W } from '../weekThemes';
import { TaskCard } from './TaskCard';
import { ProgressBar } from './ProgressBar';
import { SeasonDecor } from '../season/SeasonDecor';
import type { DayStatus } from '../utils/candleData';

interface DayViewProps {
  selectedDay: number;
  currentDay: number;
  startDate: string;
  onPrevDay: () => void;
  onNextDay: () => void;
  setSelectedDay: (day: number) => void;
  isTaskDone: (taskIndex: number) => boolean;
  onToggleTask: (taskIndex: number) => void;
  getDayStatus: (day: number) => DayStatus;
  goToToday: () => void;
}

const getStatusLabel = (status: DayStatus['status'], day: number, currentDay: number): { text: string; class: string } => {
  if (status === 'green') return { text: 'Selesai', class: 'nav-status-selesai' };
  if (status === 'yellow') return { text: 'Selesai terlambat', class: 'nav-status-terlambat' };
  if (status === 'red') return { text: 'Terlewat', class: 'nav-status-terlewat' };
  if (status === 'pending' && day === currentDay) return { text: 'Hari ini', class: 'nav-status-hari-ini' };
  return { text: 'Terkunci', class: 'nav-status-terkunci' };
};

const getIndicatorClass = (status: DayStatus['status']): string => {
  if (status === 'green') return 'nav-day-indicator-green';
  if (status === 'yellow') return 'nav-day-indicator-yellow';
  if (status === 'red') return 'nav-day-indicator-red';
  if (status === 'pending') return 'nav-day-indicator-pending';
  return 'nav-day-indicator-future';
};

export const DayView = ({
  selectedDay,
  currentDay,
  startDate,
  onPrevDay,
  onNextDay,
  setSelectedDay,
  isTaskDone,
  onToggleTask,
  getDayStatus,
  goToToday
}: DayViewProps) => {
  const dayTasks = tasks(selectedDay);
  const weekIndex = Math.floor((selectedDay - 1) / 7);
  const weekTheme = W[weekIndex];
  const completedTasks = dayTasks.filter((_, i) => isTaskDone(i)).length;
  const percentage = dayTasks.length > 0 ? (completedTasks / dayTasks.length) * 100 : 0;
  const isFutureDay = selectedDay > currentDay;
  const dayStatus = getDayStatus(selectedDay);
  const { text: statusText, class: statusClass } = getStatusLabel(dayStatus.status, selectedDay, currentDay);

  const weekStart = Math.floor((selectedDay - 1) / 7) * 7 + 1;
  const weekDays = Array.from({ length: 7 }, (_, i) => weekStart + i);

  const prevSelectedDayRef = useRef(selectedDay);
  const slideDirection = selectedDay > prevSelectedDayRef.current ? 'right' : 'left';
  prevSelectedDayRef.current = selectedDay;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      const isTyping = activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement;
      const modalOpen = document.querySelector('[role="dialog"]') !== null;
      
      if (isTyping || modalOpen) return;
      
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrevDay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNextDay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrevDay, onNextDay]);

  const renderNavCard = () => (
    <motion.div
      key={selectedDay}
      initial={{ opacity: 0, x: slideDirection === 'right' ? 20 : -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: slideDirection === 'right' ? -20 : 20 }}
      transition={{ duration: 0.2, ease: [0.2, 0.9, 0.3, 1] }}
      className="nav-card"
    >
      <div className="nav-header">
        <button
          onClick={onPrevDay}
          disabled={selectedDay <= 1}
          aria-label="Hari sebelumnya"
          className="nav-arrow"
        >
          ‹
        </button>

        <div className="nav-center">
          <div className="nav-title">
            {selectedDay === currentDay ? `Hari ${selectedDay}: tugas hari ini` : `Hari ${selectedDay}`}
          </div>
          <div className={`nav-status ${statusClass}`}>
            {statusText}
          </div>
          <div className="nav-meta">
            <span>{formatDate(startDate, selectedDay)}</span>
            <span>•</span>
            <span>Minggu {weekIndex + 1}: {weekTheme}</span>
          </div>
        </div>

        <button
          onClick={onNextDay}
          disabled={selectedDay >= 90}
          aria-label="Hari berikutnya"
          className="nav-arrow"
        >
          ›
        </button>
      </div>

      <div className="nav-progress">
        <ProgressBar
          percentage={percentage}
          completed={completedTasks}
          total={dayTasks.length}
          delay={0.06}
        />
      </div>

        <div className="nav-week-strip">
          <div className="nav-week-block">
            {weekDays.map((day) => {
              if (day > 90) return null;
              const status = getDayStatus(day);
              const isSelected = day === selectedDay;
              const isFuture = day > currentDay;
              
              return (
                <button
                  key={day}
                  onClick={() => !isFuture && setSelectedDay(day)}
                  disabled={day > 90 || isFuture}
                  className={`nav-day-box ${isSelected ? 'nav-day-box-selected' : ''} ${isFuture ? 'opacity-50' : ''}`}
                  aria-label={`Hari ${day}`}
                  aria-current={isSelected ? 'true' : 'false'}
                  aria-disabled={isFuture}
                >
                  <span className="nav-day-num">H{day}</span>
                  <span className={`nav-day-indicator ${getIndicatorClass(status.status)}`} />
                </button>
              );
            })}
          </div>
          {(selectedDay !== currentDay && startDate) && (
            <button
              onClick={goToToday}
              className="nav-goto-today"
            >
              Ke hari ini
            </button>
          )}
        </div>
        <SeasonDecor seed="nav-card" />
    </motion.div>
  );

  const handleLastTaskCompleted = () => {
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {renderNavCard()}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 1.1, 0.3, 1] }}
        className="task-list"
      >
        {dayTasks.map((task, index) => (
          <TaskCard
            key={index}
            task={task}
            taskIndex={index}
            isChecked={isTaskDone(index)}
            onToggle={() => onToggleTask(index)}
            isFutureDay={isFutureDay}
            onLastTaskCompleted={handleLastTaskCompleted}
            totalTasks={dayTasks.length}
          />
        ))}
      </motion.div>
    </>
  );
};
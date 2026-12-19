import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import type { Task as TaskType } from '../types';
import { panduan } from '../panduan';
import { PanduanModal, InfoIcon } from './PanduanModal';
import { SeasonDecor } from '../season/SeasonDecor';

const getTaskTypeClass = (title: string): string => {
  if (title.startsWith('Aksara:')) return 'task-aksara';
  if (title.startsWith('Chunk:')) return 'task-chunk';
  if (title.startsWith('Listening:')) return 'task-listening';
  if (title.startsWith('Reading:')) return 'task-reading';
  if (title.startsWith('Catatan') || title.startsWith('🎯') || title.startsWith('🏆')) return 'task-notes';
  return 'task-notes';
};

const getChipIcon = (kind: string): string => {
  if (kind === 'ai') return '🤖';
  if (kind === 'yt') return '▶';
  return '🔗';
};

export const TaskCard = ({
  task,
  taskIndex,
  isChecked,
  onToggle,
  isFutureDay,
  onLastTaskCompleted,
  totalTasks
}: {
  task: TaskType;
  taskIndex: number;
  isChecked: boolean;
  onToggle: () => void;
  isFutureDay: boolean;
  onLastTaskCompleted?: () => void;
  totalTasks: number;
}) => {
  const [isOpen, setIsOpen] = useState(() => !isChecked);
  const [showCelebration, setShowCelebration] = useState(false);
  const [panduanStep, setPanduanStep] = useState<{ step: string; index: number } | null>(null);
  const prevCheckedRef = useRef(isChecked);
  const taskTypeClass = getTaskTypeClass(task.t);

  useEffect(() => {
    const wasChecked = prevCheckedRef.current;
    const isNowChecked = isChecked;

    if (!wasChecked && isNowChecked && !isFutureDay) {
      if (onLastTaskCompleted && taskIndex === totalTasks - 1) {
        setShowCelebration(true);
        const timer = setTimeout(() => setShowCelebration(false), 2000);
        return () => clearTimeout(timer);
      }
    }

    prevCheckedRef.current = isNowChecked;
  }, [isChecked, isFutureDay, onLastTaskCompleted, taskIndex, totalTasks]);

  const handleHeaderClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.closest('.task-toggle-btn')) {
      return;
    }
    setIsOpen(prev => !prev);
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(prev => !prev);
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (!isFutureDay) {
      onToggle();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const target = e.target as HTMLElement;
      if (target.classList.contains('task-toggle-btn')) {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    }
  };

  const handleStepDoubleClick = (e: React.MouseEvent, stepIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const step = task.s[stepIndex];
    if (step.startsWith('🎯')) return;
    const p = panduan(step, task.t);
    if (p) {
      setPanduanStep({ step, index: stepIndex });
    }
  };

  const handleInfoClick = (e: React.MouseEvent, stepIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const step = task.s[stepIndex];
    const p = panduan(step, task.t);
    if (p) {
      setPanduanStep({ step, index: stepIndex });
    }
  };

  const handleModalClose = () => {
    setPanduanStep(null);
  };

  return (
    <>
        <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: taskIndex * 0.08 }}
        className={`task-card ${taskTypeClass} ${isChecked ? 'completed' : ''} ${isFutureDay ? 'future' : ''}`}
      >
        <SeasonDecor seed={`task-${taskIndex}`} />
        <div
          className="task-card-header"
          onClick={handleHeaderClick}
          style={{ cursor: isFutureDay ? 'default' : 'pointer' }}
        >
          <div className="task-checkbox-wrapper" style={{ cursor: isFutureDay ? 'not-allowed' : 'pointer' }}>
            {isFutureDay ? (
              <span className="task-lock-icon" aria-label="Terkunci - hari mendatang">🔒</span>
            ) : (
              <>
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={isChecked}
                  onChange={handleCheckboxChange}
                  disabled={isFutureDay}
                  aria-label={isChecked ? 'Tandai belum selesai' : 'Tandai selesai'}
                />
                <span className="task-checkbox-icon" aria-hidden="true">✓</span>
              </>
            )}
          </div>

          <h3 className="task-title">{task.t}</h3>

          <span className="task-duration" aria-label={`Durasi ${task.m} menit`}>
            {task.m} mnt
          </span>

          <button
            className="task-toggle-btn"
            onClick={handleToggleClick}
            onKeyDown={handleKeyDown}
            aria-expanded={isOpen}
            aria-controls={`task-content-${taskIndex}`}
            aria-label={isOpen ? 'Tutup detail tugas' : 'Buka detail tugas'}
            disabled={isFutureDay}
          >
            <span className="task-toggle-icon" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} aria-hidden="true">
              ▼
            </span>
          </button>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id={`task-content-${taskIndex}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.9, 0.3, 1] }}
              className="task-content"
            >
              <ol className="task-steps">
                {task.s.map((step, i) => {
                  const isTarget = step.startsWith('🎯');
                  const p = isTarget ? null : panduan(step, task.t);
                  const hasPanduan = !!p;

                  if (isTarget) {
                    return (
                      <li key={i} className="task-step-target-item">
                        <div className="task-target-box">{step}</div>
                      </li>
                    );
                  }

                  return (
                    <li key={i} className="task-step-item" onDoubleClick={e => handleStepDoubleClick(e, i)}>
                      <span className="task-step-text">{step}</span>
                      {hasPanduan && (
                        <button
                          className="task-step-info"
                          onClick={e => handleInfoClick(e, i)}
                          aria-label="Lihat panduan"
                          title="Lihat panduan"
                        >
                          <InfoIcon />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>

              {task.c.length > 0 && (
                <div className="task-chips">
                  {task.c.map((chip, i) => (
                    <a
                      key={i}
                      href={
                        chip.k === 'ai'
                          ? '#'
                          : chip.k === 'yt'
                            ? `https://www.youtube.com/results?search_query=${encodeURIComponent(chip.q)}`
                            : `https://www.google.com/search?q=${encodeURIComponent(chip.q)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="task-chip-btn"
                      onClick={(e) => {
                        if (chip.k === 'ai') {
                          e.preventDefault();
                          navigator.clipboard.writeText(chip.q).then(
                            () => alert('Prompt disalin! Tempel di ChatGPT'),
                            () => prompt('Salin prompt ini:', chip.q)
                          );
                        }
                      }}
                      aria-label={chip.k === 'ai' ? `Salin prompt AI: ${chip.q}` : `${chip.k === 'yt' ? 'YouTube' : 'Google'}: ${chip.q}`}
                    >
                      <span className="task-chip-icon" aria-hidden="true">{getChipIcon(chip.k)}</span>
                      <span>{chip.k === 'ai' ? 'Salin prompt' : chip.k === 'yt' ? `YouTube: ${chip.q}` : `Google: ${chip.q}`}</span>
                    </a>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {showCelebration && (
        <CelebrationAnimation onComplete={() => setShowCelebration(false)} />
      )}

      {panduanStep && (
        <PanduanModal
          isOpen
          onClose={handleModalClose}
          data={panduan(panduanStep.step, task.t)!}
          title={task.t}
        />
      )}
    </>
  );
};

const CelebrationAnimation = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: ['var(--accent)', '#a855f7', '#f97316', '#22c55e', '#f472b6', '#fbbf24'][Math.floor(Math.random() * 6)],
    delay: Math.random() * 0.5,
    duration: 1.5 + Math.random() * 1,
    size: 8 + Math.random() * 8,
    sway: (Math.random() - 0.5) * 100
  }));

  const sakuras = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.8,
    duration: 2 + Math.random() * 1,
    size: 12 + Math.random() * 8,
    rotation: Math.random() * 360
  }));

  const petalStyles = {
    '--petal-opacity': '0.9',
    '--petal-fill': '#fecdd3',
    '--petal-center': '#fda4af',
  } as React.CSSProperties;

  return (
    <div className="celebration-overlay" aria-hidden="true" style={petalStyles}>
      {particles.map(p => (
        <div
          key={p.id}
          className="celebration-particle"
          style={{
            left: `${p.left}%`,
            background: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `translateX(${p.sway}px)`
          }}
        />
      ))}
      {sakuras.map(s => (
        <div
          key={s.id}
          className="celebration-sakura"
          style={{
            left: `${s.left}%`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
            transform: `rotate(${s.rotation}deg)`
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 20 20" style={{ opacity: 'var(--petal-opacity)' }}>
            <path
              d="M10,10 Q8,5 10,2 Q12,5 10,10 Q15,8 18,10 Q15,12 10,10 Q12,15 10,18 Q8,15 10,10 Q5,12 2,10 Q5,8 10,10"
              fill="var(--petal-fill)"
            />
            <circle cx="10" cy="10" r="2.5" fill="var(--petal-center)" />
          </svg>
        </div>
      ))}
    </div>
  );
};
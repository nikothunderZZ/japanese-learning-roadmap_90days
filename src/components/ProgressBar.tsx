import { motion } from 'framer-motion';
import { SeasonDecor } from '../season/SeasonDecor';

interface ProgressBarProps {
  percentage: number;
  completed: number;
  total: number;
  delay?: number;
}

export const ProgressBar = ({ percentage, completed, total, delay = 0 }: ProgressBarProps) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
          {completed} dari {total} tugas
        </span>
        <span className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
          {percentage.toFixed(0)}%
        </span>
      </div>
      <div className="h-3 rounded-[10px] overflow-hidden" style={{ background: 'var(--duration-bg)' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration: 0.5,
            delay,
            ease: [0.2, 0.9, 0.3, 1]
          }}
          className="h-full rounded-[10px] bg-[length:200%_100%] animate-shimmer"
          style={{
            background: 'linear-gradient(90deg, var(--accent), var(--accent-strong), var(--accent))',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2.4s linear infinite'
          }}
        />
      </div>
      <SeasonDecor seed="progress-bar" />
    </div>
  );
};
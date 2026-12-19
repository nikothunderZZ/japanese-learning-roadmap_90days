import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { CandleData } from '../types';
import { getCandlesForModal } from '../utils/candleData';

const CANDLE_COLORS = {
  green: '#16A34A',
  yellow: '#EAB308',
  red: '#DC2626',
  pending: '#94A3B8',
  future: '#94A3B8',
  grid: '#334155',
  text: '#64748b',
  bg: '#1e293b',
  label: '#94a3b8',
  todayRing: '#38BDF8',
};

interface CandlestickModalProps {
  candles: CandleData[];
  currentDay: number;
  onClose: () => void;
}

export const CandlestickModal = ({ candles, currentDay, onClose }: CandlestickModalProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);
  const [dragStartOffset, setDragStartOffset] = useState(0);

  const candlesPerView = 14;
  const maxOffset = useMemo(() => Math.max(0, currentDay - candlesPerView), [currentDay, candlesPerView]);

  useEffect(() => {
    setOffset(maxOffset);
  }, [maxOffset]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 60, right: 60, bottom: 50, left: 20 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.fillStyle = CANDLE_COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    const visibleCandles = getCandlesForModal(candles, currentDay, offset, candlesPerView);
    
    if (visibleCandles.length === 0) return;

    const allValues = visibleCandles
      .filter(c => c.status !== 'future' && c.status !== 'pending')
      .flatMap(c => [c.high, c.low])
      .filter(v => v !== 0);
    const dataMin = allValues.length > 0 ? Math.min(...allValues, 0) : -2;
    const dataMax = allValues.length > 0 ? Math.max(...allValues, 1) : 2;
    
    const minVal = Math.min(-2, Math.floor(dataMin));
    const maxVal = Math.max(2, Math.ceil(dataMax));
    const range = maxVal - minVal;
    const paddingVal = range * 0.1;

    const normalize = (val: number) => {
      return padding.top + ((maxVal + paddingVal - val) / (range + paddingVal * 2)) * chartHeight;
    };

    // Draw grid lines at integer values
    ctx.strokeStyle = CANDLE_COLORS.grid;
    ctx.lineWidth = 0.5;
    for (let val = minVal; val <= maxVal; val++) {
      const y = normalize(val);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = CANDLE_COLORS.text;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(val.toString(), width - padding.right + 8, y + 4);
    }

    const candleWidth = chartWidth / candlesPerView;
    const bodyWidthRatio = 0.6;
    const bodyXOffset = (1 - bodyWidthRatio) / 2;

    visibleCandles.forEach((candle, i) => {
      const x = padding.left + i * candleWidth;
      const centerX = x + candleWidth / 2;

      if (candle.status === 'pending') {
        const y = normalize(candle.open);
        ctx.strokeStyle = CANDLE_COLORS.pending;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(centerX, y - 8);
        ctx.lineTo(centerX, y + 8);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Day label
        ctx.fillStyle = CANDLE_COLORS.label;
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        const label = candle.day === currentDay ? 'H' : `H${candle.day}`;
        ctx.fillText(label, centerX, height - padding.bottom + 20);
        return;
      }

      if (candle.status === 'future') {
        // Thin line for future
        ctx.strokeStyle = CANDLE_COLORS.future;
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.moveTo(centerX, padding.top + 10);
        ctx.lineTo(centerX, height - padding.bottom - 10);
        ctx.stroke();
        
        ctx.fillStyle = CANDLE_COLORS.label;
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        const label = `H${candle.day}`;
        ctx.fillText(label, centerX, height - padding.bottom + 20);
        return;
      }

      const bodyTop = normalize(Math.max(candle.open, candle.close));
      const bodyBottom = normalize(Math.min(candle.open, candle.close));
      const bodyHeight = Math.max(bodyBottom - bodyTop, 4);
      const wickTop = normalize(candle.high);
      const wickBottom = normalize(candle.low);

      let color = CANDLE_COLORS.green;
      if (candle.status === 'yellow') color = CANDLE_COLORS.yellow;
      if (candle.status === 'red') color = CANDLE_COLORS.red;

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX, wickTop);
      ctx.lineTo(centerX, wickBottom);
      ctx.stroke();

      // Body with rounded corners (simulated)
      ctx.fillStyle = color;
      const bodyX = x + candleWidth * bodyXOffset;
      const bodyW = candleWidth * bodyWidthRatio;
      const radius = 2;
      ctx.beginPath();
      ctx.moveTo(bodyX + radius, bodyTop);
      ctx.lineTo(bodyX + bodyW - radius, bodyTop);
      ctx.quadraticCurveTo(bodyX + bodyW, bodyTop, bodyX + bodyW, bodyTop + radius);
      ctx.lineTo(bodyX + bodyW, bodyTop + bodyHeight - radius);
      ctx.quadraticCurveTo(bodyX + bodyW, bodyTop + bodyHeight, bodyX + bodyW - radius, bodyTop + bodyHeight);
      ctx.lineTo(bodyX + radius, bodyTop + bodyHeight);
      ctx.quadraticCurveTo(bodyX, bodyTop + bodyHeight, bodyX, bodyTop + bodyHeight - radius);
      ctx.lineTo(bodyX, bodyTop + radius);
      ctx.quadraticCurveTo(bodyX, bodyTop, bodyX + radius, bodyTop);
      ctx.closePath();
      ctx.fill();

      // Today marker ring
      if (candle.day === currentDay) {
        ctx.strokeStyle = CANDLE_COLORS.todayRing;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const ringRadius = Math.max(bodyW, bodyHeight) / 2 + 4;
        ctx.arc(centerX, bodyTop + bodyHeight / 2, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Day label
      ctx.fillStyle = CANDLE_COLORS.label;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const label = candle.day === currentDay ? 'H' : `H${candle.day}`;
      ctx.fillText(label, centerX, height - padding.bottom + 20);
    });
  }, [candles, currentDay, offset, candlesPerView]);

  useEffect(() => {
    drawChart();
  }, [drawChart]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart(e.clientX);
    setDragStartOffset(offset);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = dragStart - e.clientX;
    const candlesMoved = Math.round((diff / window.innerWidth) * candlesPerView);
    const newOffset = Math.max(0, Math.min(maxOffset, dragStartOffset + candlesMoved));
    setOffset(newOffset);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart(e.touches[0].clientX);
      setDragStartOffset(offset);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const diff = dragStart - e.touches[0].clientX;
    const candlesMoved = Math.round((diff / window.innerWidth) * candlesPerView);
    const newOffset = Math.max(0, Math.min(maxOffset, dragStartOffset + candlesMoved));
    setOffset(newOffset);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const legendItems = [
    { color: CANDLE_COLORS.green, label: 'Tepat waktu' },
    { color: CANDLE_COLORS.yellow, label: 'Terlambat' },
    { color: CANDLE_COLORS.red, label: 'Lewat deadline' },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90"
        onClick={onClose}
      >
        <motion.div
          ref={containerRef}
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-[95vw] h-[85vh] bg-slate-900 rounded-lg overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ cursor: isDragging ? 'grabbing' : 'grab', userSelect: 'none' }}
        >
          <div className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
            <h2 className="text-white text-lg font-bold">Progres 90 Hari</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                {legendItems.map((item, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <span
                      style={{
                        display: 'inline-block',
                        width: '10px',
                        height: '10px',
                        borderRadius: '2px',
                        backgroundColor: item.color,
                      }}
                    />
                    {item.label}
                  </span>
                ))}
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center bg-slate-800 hover:bg-slate-700 rounded-lg text-white text-xl transition-colors"
              >
                ×
              </button>
            </div>
          </div>
          <canvas
            ref={canvasRef}
            className="w-full h-full flex-1"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
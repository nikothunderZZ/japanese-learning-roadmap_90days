import { motion } from 'framer-motion';
import type { CandleData } from '../types';

interface CandlestickMiniProps {
  candles: CandleData[];
  currentDay: number;
}

export const CandlestickMini = ({ candles, currentDay }: CandlestickMiniProps) => {
  // Blok minggu: slot 1-7 selalu mewakili hari 1-7 dari minggu yang sedang berjalan
  const weekStart = Math.floor((currentDay - 1) / 7) * 7 + 1;
  const weekEnd = Math.min(weekStart + 6, 90);
  const visible = candles.slice(weekStart - 1, weekEnd);

  // Pad di akhir jika minggu tidak penuh (minggu ke-13: hari 85-90 = 6 hari)
  while (visible.length < 7) {
    visible.push({
      day: 0,
      open: 0,
      close: 0,
      high: 0,
      low: 0,
      status: 'future'
    });
  }

  const allValues = visible.flatMap(c => c.status !== 'future' ? [c.high, c.low] : []).filter(v => v > 0);
  const minVal = allValues.length > 0 ? Math.min(...allValues, 0) : -1;
  const maxVal = allValues.length > 0 ? Math.max(...allValues, 1) : 1;
  const range = maxVal - minVal || 2;
  const padding = range * 0.2;

  const normalize = (val: number) => {
    return ((maxVal + padding - val) / (range + padding * 2)) * 100;
  };

  const paddingLR = 20;
  const usableWidth = 420 - paddingLR * 2;
  const slotWidth = usableWidth / 7;
  const candleWidth = 18;
  const candleOffset = (slotWidth - candleWidth) / 2;
  // currentIndex relatif terhadap minggu: 0-6
  const currentIndex = currentDay - weekStart;

  const getCandleClass = (status: string) => {
    switch (status) {
      case 'green': return 'candle-green';
      case 'yellow': return 'candle-yellow';
      case 'red': return 'candle-red';
      case 'pending': return 'candle-pending';
      case 'future': return 'candle-empty';
      default: return 'candle-empty';
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <svg viewBox="0 0 420 130" className="w-full h-full flex-1" style={{ height: '80px' }}>
        {visible.map((candle, i) => {
          const slotX = paddingLR + i * slotWidth;
          const centerX = slotX + slotWidth / 2;
          const x = slotX + candleOffset;
          const candleClass = getCandleClass(candle.status);
          const labelText = String(i + 1);
          const isFuture = candle.status === 'future' || candle.day === 0;
          const labelColor = isFuture ? 'var(--text-muted)' : (i === currentIndex ? 'var(--text-secondary)' : 'var(--text-muted)');
          const fontWeight = i === currentIndex ? 700 : 400;

          if (candle.status === 'future' || candle.day === 0) {
            return (
              <g key={i}>
                <line
                  x1={centerX}
                  y1={10}
                  x2={centerX}
                  y2={100}
                  className="candle-empty"
                  strokeWidth="0.5"
                />
                <text
                  x={centerX}
                  y={122}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="400"
                  fill={labelColor}
                  fontFamily="system-ui, sans-serif"
                >
                  {labelText}
                </text>
              </g>
            );
          }

          if (candle.status === 'pending') {
            const y = normalize(candle.open);
            return (
              <g key={i}>
                <line
                  x1={centerX}
                  y1={y - 6}
                  x2={centerX}
                  y2={y + 6}
                  className="candle-pending"
                  strokeWidth="0.8"
                  strokeDasharray="1.5,1.5"
                />
                <text
                  x={centerX}
                  y={122}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight={fontWeight}
                  fill={labelColor}
                  fontFamily="system-ui, sans-serif"
                >
                  {labelText}
                </text>
              </g>
            );
          }

          const bodyTop = normalize(Math.max(candle.open, candle.close));
          const bodyBottom = normalize(Math.min(candle.open, candle.close));
          const bodyHeight = Math.max(bodyBottom - bodyTop, 4);
          const wickTop = normalize(candle.high);
          const wickBottom = normalize(candle.low);

          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <line
                x1={centerX}
                y1={wickTop}
                x2={centerX}
                y2={wickBottom}
                className={candleClass}
                strokeWidth="0.6"
              />
              <rect
                x={x}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                className={candleClass}
                rx="2"
              />
              <text
                x={centerX}
                y={122}
                textAnchor="middle"
                fontSize="14"
                fontWeight={fontWeight}
                fill={labelColor}
                fontFamily="system-ui, sans-serif"
              >
                {labelText}
              </text>
            </motion.g>
          );
        })}
      </svg>
      <div className="text-[10px] text-center mt-1 w-full" style={{ color: 'var(--text-muted)' }}>
        Klik untuk memperbesar
      </div>
    </div>
  );
};

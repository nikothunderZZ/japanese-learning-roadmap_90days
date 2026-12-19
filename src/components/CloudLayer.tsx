import { useMemo } from 'react';
import { useSeason } from '../hooks/useSeason';

interface CloudConfig {
  count: number;
  topRange: [number, number];
  sizeRange: [number, number];
  durationRange: [number, number];
  bubbles: number;
  bubbleSizeRange: [number, number];
  className: string;
}

const SEASON_CONFIGS: Record<string, CloudConfig> = {
  hujan: {
    count: 6,
    topRange: [10, 35],
    sizeRange: [140, 220],
    durationRange: [90, 150],
    bubbles: 6,
    bubbleSizeRange: [110, 160],
    className: 'cloud-layer-hujan',
  },
  panas: {
    count: 4,
    topRange: [15, 55],
    sizeRange: [100, 180],
    durationRange: [120, 180],
    bubbles: 5,
    bubbleSizeRange: [30, 70],
    className: 'cloud-layer-panas',
  },
  semi: {
    count: 3,
    topRange: [20, 60],
    sizeRange: [80, 140],
    durationRange: [100, 160],
    bubbles: 3,
    bubbleSizeRange: [25, 55],
    className: 'cloud-layer-semi',
  },
};

function getPseudoRandom(seed: number, max: number): number {
  const x = Math.sin(seed) * 10000;
  return (x - Math.floor(x)) * max;
}

export interface CloudLayerProps {
  context?: 'hero' | 'footer' | 'default';
}

export const CloudLayer = ({ context = 'default' }: CloudLayerProps) => {
  const season = useSeason();

  const config = season ? SEASON_CONFIGS[season] : undefined;

  const clouds = useMemo(() => {
    if (!config || !season) return [];
    const result = [];
    for (let i = 0; i < config.count; i++) {
      const seed = i * 1000 + (season === 'hujan' ? 1 : season === 'panas' ? 2 : 3);
      let top: number;
      if (context === 'footer') {
        top = 72 + getPseudoRandom(seed + i * 7, 20);
      } else if (context === 'hero') {
        top = getPseudoRandom(seed + i * 7, 20);
      } else {
        top = config.topRange[0] + getPseudoRandom(seed + i * 7, config.topRange[1] - config.topRange[0]);
      }
      const left = -30 + getPseudoRandom(seed + i * 13, 120);
      const width = config.sizeRange[0] + getPseudoRandom(seed + i * 17, config.sizeRange[1] - config.sizeRange[0]);
      const duration = config.durationRange[0] + getPseudoRandom(seed + i * 19, config.durationRange[1] - config.durationRange[0]);
      const delay = -getPseudoRandom(seed + i * 23, duration);

      const bubbles = [];
      if (season === 'hujan') {
        // Hujan: 5-7 stacked circles with flat base — arrange horizontally, bottom-aligned
        const numBubbles = config.bubbles; // 6
        const sizes: number[] = [];
        for (let b = 0; b < numBubbles; b++) {
          const bSeed = seed + b * 29;
          const bs = config.bubbleSizeRange[0] + getPseudoRandom(bSeed + 37, config.bubbleSizeRange[1] - config.bubbleSizeRange[0]);
          sizes.push(bs);
        }
        // Sort sizes: largest in middle for classic cloud shape
        sizes.sort((a, b) => b - a);
        // Horizontal positions: spread across width, center-heavy
        for (let b = 0; b < numBubbles; b++) {
          const progress = (b + 0.5) / numBubbles;
          const bx = width * 0.1 + progress * width * 0.8;
          const bs = sizes[b];
          // Flat base: all bottoms aligned at y = width * 0.7 (approx), so top = baseY - size
          const baseY = width * 0.65;
          const by = baseY - bs;
          bubbles.push({ x: bx, y: by, size: bs });
        }
      } else {
        for (let b = 0; b < config.bubbles; b++) {
          const bSeed = seed + b * 29;
          const bx = getPseudoRandom(bSeed, width * 0.8);
          const by = getPseudoRandom(bSeed + 31, width * 0.3);
          const bs = config.bubbleSizeRange[0] + getPseudoRandom(bSeed + 37, config.bubbleSizeRange[1] - config.bubbleSizeRange[0]);
          bubbles.push({ x: bx, y: by, size: bs });
        }
      }

      result.push({
        id: i,
        top: `${top}%`,
        left: `${left}vw`,
        width: `${width}px`,
        duration: `${duration}s`,
        delay: `${delay}s`,
        bubbles,
      });
    }
    return result;
  }, [season, config, context]);

  if (!config) return null;

  return (
    <div className={`cloud-layer ${config.className}`} aria-hidden="true">
      {clouds.map((cloud) => (
        <div
          key={cloud.id}
          className="cloud"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.width,
            animationDuration: cloud.duration,
            animationDelay: cloud.delay,
          } as React.CSSProperties}
          aria-hidden="true"
        >
          {cloud.bubbles.map((b, bi) => (
            <div
              key={bi}
              className="cloud-bubble"
              style={{
                left: `${b.x}px`,
                top: `${b.y}px`,
                width: `${b.size}px`,
                height: `${b.size}px`,
              } as React.CSSProperties}
              aria-hidden="true"
            />
          ))}
        </div>
      ))}
    </div>
  );
};
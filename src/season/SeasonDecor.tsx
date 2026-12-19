import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

type Season = 'hujan' | 'gugur' | 'semi' | 'salju' | 'panas';

interface SeasonDecorProps {
  seed: string;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface DecorSpec {
  id: string;
  baseSize: number;
  colorVar: string;
  fixedSize?: number;
}

const IS_DEV = import.meta.env.DEV;
const MAX_SIZE = 36;
const DENSITY_PER_100PX = 4.5;
const DENSITY_PX_PER_ITEM = 100 / DENSITY_PER_100PX;
const JITTER_FACTOR = 0.35;
const MAX_ITEMS_PER_CARD = 280;
const QUANTIZE_PX = 16;
const ANIM_DURATION = 8;
const DEFAULT_TOTAL_DURATION = 60;
const CORNER_DELAY_RATIO = 0.4;

const CORNER_ANCHORS: Anchor[] = ['tl', 'tr', 'bl', 'br'];

function quantize(n: number): number {
  return Math.round(n / QUANTIZE_PX) * QUANTIZE_PX;
}

function isCornerAnchor(anchor: Anchor): boolean {
  return CORNER_ANCHORS.includes(anchor);
}

const SEASON_SPECS: Record<Season, { day: DecorSpec[]; night: DecorSpec[] }> = {
  hujan: {
    day: [
      { id: 'sd-hujan-bead', baseSize: 16, colorVar: 'var(--decor-hujan-day)' },
      { id: 'sd-hujan-hanging', baseSize: 20, colorVar: 'var(--decor-hujan-day-muted)' },
      { id: 'sd-hujan-streak', baseSize: 18, colorVar: 'var(--decor-hujan-day-muted)' },
    ],
    night: [
      { id: 'sd-hujan-bead', baseSize: 16, colorVar: 'var(--decor-hujan-night)' },
      { id: 'sd-hujan-hanging', baseSize: 20, colorVar: 'var(--decor-hujan-night-muted)' },
      { id: 'sd-hujan-streak', baseSize: 18, colorVar: 'var(--decor-hujan-night-muted)' },
    ],
  },
  gugur: {
    day: [
      { id: 'sd-gugur-momiji', baseSize: 19, colorVar: 'var(--decor-gugur-day)' },
      { id: 'sd-gugur-ginkgo', baseSize: 18, colorVar: 'var(--decor-gugur-day-muted)' },
    ],
    night: [
      { id: 'sd-gugur-momiji', baseSize: 19, colorVar: 'var(--decor-gugur-night)' },
      { id: 'sd-gugur-ginkgo', baseSize: 18, colorVar: 'var(--decor-gugur-night-muted)' },
    ],
  },
  semi: {
    day: [
      { id: 'sd-semi-sakura', baseSize: 20, colorVar: 'var(--decor-semi-day)' },
      { id: 'sd-semi-petal', baseSize: 16, colorVar: 'var(--decor-semi-day-muted)' },
    ],
    night: [
      { id: 'sd-semi-sakura', baseSize: 20, colorVar: 'var(--decor-semi-night)' },
      { id: 'sd-semi-petal', baseSize: 16, colorVar: 'var(--decor-semi-night-muted)' },
    ],
  },
  salju: {
    day: [
      { id: 'sd-salju-crystal', baseSize: 17, colorVar: 'var(--decor-salju-day)' },
      { id: 'sd-salju-flake', baseSize: 15, colorVar: 'var(--decor-salju-day-muted)' },
    ],
    night: [
      { id: 'sd-salju-crystal', baseSize: 17, colorVar: 'var(--decor-salju-night)' },
      { id: 'sd-salju-flake', baseSize: 15, colorVar: 'var(--decor-salju-night-muted)' },
    ],
  },
  panas: {
    day: [
      { id: 'sd-panas-sun', baseSize: 21, colorVar: 'var(--decor-panas-day)' },
      { id: 'sd-panas-tleaf', baseSize: 19, colorVar: 'var(--decor-panas-day-muted)' },
      { id: 'sd-panas-furin', baseSize: 34, colorVar: 'var(--decor-panas-day)', fixedSize: 34 },
    ],
    night: [
      { id: 'sd-panas-sun', baseSize: 21, colorVar: 'var(--decor-panas-night)' },
      { id: 'sd-panas-tleaf', baseSize: 19, colorVar: 'var(--decor-panas-night-muted)' },
      { id: 'sd-panas-furin', baseSize: 34, colorVar: 'var(--decor-panas-night)', fixedSize: 34 },
    ],
  },
};

type Anchor = 'top' | 'right' | 'bottom' | 'left' | 'tl' | 'tr' | 'bl' | 'br';

interface PlacedItem {
  key: string;
  symbolId: string;
  anchor: Anchor;
  along: number;
  offset: number;
  size: number;
  colorVar: string;
  rotation: number;
  delay: number;
}

function generatePlacements(
  seed: string,
  width: number,
  height: number,
  season: Season,
  theme: 'day' | 'night',
  totalDuration: number
): PlacedItem[] {
  const rng = mulberry32(hashString(`${seed}-${season}-${theme}-${width}-${height}`));
  const specs = SEASON_SPECS[season][theme];
  const items: PlacedItem[] = [];
  let counter = 0;

  const pickSpec = (): DecorSpec => specs[Math.floor(rng() * specs.length)];
  const randOffset = (size: number) => {
    const min = Math.max(0, size / 2 - 10);
    return min + rng() * (14 - min);
  };
  const randSize = (base: number, fixed?: number): number => {
    if (fixed !== undefined) return fixed;
    const s = base + (rng() - 0.5) * 8;
    return Math.max(1, Math.min(MAX_SIZE, s));
  };

  const maxDelay = totalDuration - ANIM_DURATION;
  const cornerDelayMax = maxDelay * CORNER_DELAY_RATIO;

  const push = (anchor: Anchor, along: number) => {
    const spec = pickSpec();
    const size = randSize(spec.baseSize, spec.fixedSize);
    const offset = randOffset(size);
    if (IS_DEV && size > MAX_SIZE) {
      console.warn(`[SeasonDecor] decoration exceeds max size: ${symbolName(spec.id)} ${size}px > ${MAX_SIZE}px (seed=${seed})`);
    }
    const itemIndex = counter++;
    const delayRng = mulberry32(hashString(`${seed}-${itemIndex}`));
    const isCorner = isCornerAnchor(anchor);
    const delay = isCorner
      ? delayRng() * cornerDelayMax
      : cornerDelayMax + delayRng() * (maxDelay - cornerDelayMax);

    items.push({
      key: `${seed}-${itemIndex}`,
      symbolId: spec.id,
      anchor,
      along,
      offset,
      size,
      colorVar: spec.colorVar,
      rotation: (rng() - 0.5) * 30,
      delay,
    });
  };

  const edges: { anchor: Anchor; length: number }[] = [
    { anchor: 'top', length: width },
    { anchor: 'right', length: height },
    { anchor: 'bottom', length: width },
    { anchor: 'left', length: height },
  ];

  let totalItems = 0;
  for (const edge of edges) {
    const count = Math.max(1, Math.round(edge.length / DENSITY_PX_PER_ITEM));
    const step = edge.length / count;
    let pos = rng() * step;
    for (let i = 0; i < count; i++) {
      const jitter = (rng() - 0.5) * step * JITTER_FACTOR;
      const placementPos = Math.min(Math.max(0, pos + jitter), edge.length);
      const along = (placementPos / edge.length) * 100;
      push(edge.anchor, along);
      pos += step;
      totalItems++;
      if (totalItems >= MAX_ITEMS_PER_CARD) break;
    }
    if (totalItems >= MAX_ITEMS_PER_CARD) break;
  }

  const corners: { h: Anchor; hAlong: () => number; v: Anchor; vAlong: () => number }[] = [
    { h: 'top',    hAlong: () => rng() * 8,         v: 'left',  vAlong: () => rng() * 14 },
    { h: 'top',    hAlong: () => 100 - rng() * 8,   v: 'right', vAlong: () => rng() * 14 },
    { h: 'bottom', hAlong: () => rng() * 8,         v: 'left',  vAlong: () => 100 - rng() * 14 },
    { h: 'bottom', hAlong: () => 100 - rng() * 8,   v: 'right', vAlong: () => 100 - rng() * 14 },
  ];
  for (const c of corners) {
    for (let i = 0; i < 5; i++) { if (items.length >= MAX_ITEMS_PER_CARD + 40) break; push(c.h, c.hAlong()); }
    for (let i = 0; i < 4; i++) { if (items.length >= MAX_ITEMS_PER_CARD + 40) break; push(c.v, c.vAlong()); }
  }

  return items;
}

function symbolName(id: string): string {
  return id.replace('sd-', '');
}

export const SeasonDecor = ({ seed }: SeasonDecorProps) => {
  const [season, setSeason] = useState<Season>('semi');
  const [theme, setTheme] = useState<'day' | 'night'>('day');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hostSize, setHostSize] = useState({ width: 0, height: 0 });
  const totalDuration = DEFAULT_TOTAL_DURATION;
  const hostRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const updateSeasonTheme = () => {
      const s = root.getAttribute('data-season') as Season | null;
      const t = root.getAttribute('data-theme') as 'day' | 'night' | null;
      if (s) setSeason(s);
      if (t) setTheme(t);
    };
    updateSeasonTheme();

    const observer = new MutationObserver(updateSeasonTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['data-season', 'data-theme'] });

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqHandler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', mqHandler);
    setPrefersReducedMotion(mq.matches);

    const measure = () => {
      const el = hostRef.current?.parentElement;
      if (!el) return;
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setHostSize({ width, height });
      }
    };
    measure();

    return () => {
      observer.disconnect();
      mq.removeEventListener?.('change', mqHandler);
    };
  }, []);

  useEffect(() => {
    const el = hostRef.current?.parentElement;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setHostSize({ width, height });
        }
      }
    });
    ro.observe(el);

    return () => ro.disconnect();
  }, []);

  const quantizedWidth = quantize(hostSize.width);
  const quantizedHeight = quantize(hostSize.height);

  const placements = useMemo<PlacedItem[]>(() => {
    if (hostSize.width <= 0 || hostSize.height <= 0) return [];
    return generatePlacements(seed, quantizedWidth, quantizedHeight, season, theme, totalDuration);
  }, [seed, season, theme, quantizedWidth, quantizedHeight, totalDuration]);

  return (
    <div
      ref={hostRef}
      className="season-decor-wrapper"
      aria-hidden="true"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        outline: 'none',
        outlineOffset: '0',
        '--total-duration': `${totalDuration}s`,
      } as React.CSSProperties & { ['--total-duration']: string }}
    >
      {placements.map((p) => {
        const originX =
          p.anchor === 'left' || p.anchor === 'tl' || p.anchor === 'bl' ? '0%'
            : p.anchor === 'right' || p.anchor === 'tr' || p.anchor === 'br' ? '100%'
            : '50%';
        const originY =
          p.anchor === 'top' || p.anchor === 'tl' || p.anchor === 'tr' ? '100%'
            : p.anchor === 'bottom' || p.anchor === 'bl' || p.anchor === 'br' ? '0%'
            : '50%';

        return (
          <svg
            key={p.key}
            className="season-decor-item"
            data-anchor={p.anchor}
            style={{
              '--along': `${p.along}%`,
              '--offset': `${p.offset}px`,
              '--size': `${p.size}px`,
              '--color': p.colorVar,
              '--rotation': `${p.rotation}deg`,
              '--origin-x': originX,
              '--origin-y': originY,
              '--delay': `${p.delay}s`,
              color: 'var(--color)',
            } as React.CSSProperties}
          >
            <use
              href={`#${p.symbolId}`}
              width={p.size}
              height={p.size}
              style={{
                transformOrigin: `${originX} ${originY}`,
                display: 'block',
              } as React.CSSProperties}
            />
          </svg>
        );
      })}
    </div>
  );
};
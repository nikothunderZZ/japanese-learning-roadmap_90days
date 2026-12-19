import { motion } from 'framer-motion';
import { useEffect, useState, useRef, useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSeason } from '../hooks/useSeason';
import { SeasonBadge } from './SeasonBadge';
import { CloudLayer } from './CloudLayer';

interface Ripple {
  id: number;
  x: number;
  y: number;
  timestamp: number;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

interface Firefly {
  id: number;
  x: number;
  y: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  active: boolean;
  startTime: number;
}

export const Header = () => {
  const { theme, isAnimating, toggleTheme } = useTheme();
  const season = useSeason();
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [sunGlow, setSunGlow] = useState(1);
  const heroRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const targetMousePos = useRef({ x: 0.5, y: 0.5 });
  const targetSunGlow = useRef(1);
  const lastShootingStar = useRef(0);

  const stars = useMemo((): Star[] => Array.from({ length: 70 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 85,
    size: 1 + Math.random() * 2,
    duration: 3 + Math.random() * 4,
    delay: Math.random() * 6
  })), []);

  const fireflies = useMemo((): Firefly[] => Array.from({ length: 8 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 85,
    duration: 5 + Math.random() * 5,
    delay: Math.random() * 4,
    driftX: (Math.random() - 0.5) * 40,
    driftY: (Math.random() - 0.5) * 40
  })), []);

  const [shootingStar, setShootingStar] = useState<ShootingStar | null>(null);

  const moonStrokes = useMemo(() => {
    const count = 14;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      return {
        id: i,
        top: 4 + t * 88,
        width: 42 + t * 110,
        opacity: 0.4 - t * 0.3,
        duration: 3 + (i % 4) * 0.6,
        delay: (i % 5) * 0.4
      };
    });
  }, []);

  const isDay = theme === 'day';
  const celestialAriaLabel = isDay ? 'Klik dua kali untuk mode malam' : 'Klik dua kali untuk mode siang';
  const celestialTitle = celestialAriaLabel;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      targetMousePos.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height
      };

      const sunX = 0.65;
      const sunY = 0.16;
      const distance = Math.sqrt(
        Math.pow(targetMousePos.current.x - sunX, 2) +
        Math.pow(targetMousePos.current.y - sunY, 2)
      );
      targetSunGlow.current = Math.max(0.8, Math.min(1.8, 1.4 - distance * 1.2));

      if (targetMousePos.current.y > 0.72) {
        const now = Date.now();
        setRipples(prev => [...prev.filter(r => now - r.timestamp < 1500), {
          id: now,
          x: targetMousePos.current.x * 100,
          y: (targetMousePos.current.y - 0.72) / 0.28 * 100,
          timestamp: now
        }]);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!heroRef.current || e.touches.length === 0) return;
      const rect = heroRef.current.getBoundingClientRect();
      const touch = e.touches[0];
      targetMousePos.current = {
        x: (touch.clientX - rect.left) / rect.width,
        y: (touch.clientY - rect.top) / rect.height
      };
    };

    const animate = () => {
      setMousePos(prev => {
        const x = prev.x + (targetMousePos.current.x - prev.x) * 0.08;
        const y = prev.y + (targetMousePos.current.y - prev.y) * 0.08;
        return x === prev.x && y === prev.y ? prev : { x, y };
      });

      setSunGlow(prev => prev + (targetSunGlow.current - prev) * 0.1);

      if (theme === 'night' && !isAnimating) {
        const now = Date.now();
        if (!shootingStar && now - lastShootingStar.current > 25000 + Math.random() * 20000) {
          lastShootingStar.current = now;
          setShootingStar({
            id: now,
            x: 10 + Math.random() * 30,
            y: 5 + Math.random() * 25,
            active: true,
            startTime: now
          });
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [theme, isAnimating, shootingStar]);

  useEffect(() => {
    if (shootingStar) {
      const timer = window.setTimeout(() => {
        setShootingStar(null);
      }, 1100);
      return () => clearTimeout(timer);
    }
  }, [shootingStar]);

  const handleCelestialClick = () => {
    if (isAnimating) return;
    toggleTheme();
  };

  const handleCelestialKey = (e: React.KeyboardEvent) => {
    if (isAnimating) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleTheme();
    }
  };

  const parallaxX = (mousePos.x - 0.5) * 20;
  const parallaxY = (mousePos.y - 0.5) * 20;
  const celestialTransform = `translate(-50%, -50%) translate(${parallaxX * 0.2}px, ${parallaxY * 0.2}px)`;

  return (
    <header className="w-full mb-8">
      <div
        ref={heroRef}
        className="hero"
        style={{
          position: 'relative',
          width: '100%',
          height: '70vh',
          minHeight: '480px',
          overflow: 'hidden'
        }}
      >
        <SeasonBadge />
        <div className="hero-japanideco">
          {stars.map(star => (
            <div
              key={star.id}
              className="hero-star"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDuration: `${star.duration}s`,
                animationDelay: `${star.delay}s`
              }}
            />
          ))}
          {fireflies.map(fly => (
            <div
              key={fly.id}
              className="hero-firefly"
              style={{
                left: `${fly.x}%`,
                top: `${fly.y}%`,
                animationDuration: `${fly.duration}s`,
                animationDelay: `${fly.delay}s`,
                '--fly-x': `${fly.driftX}px`,
                '--fly-y': `${fly.driftY}px`
              } as React.CSSProperties}
            />
          ))}
          {shootingStar && (
            <div
              className={`shooting-star ${shootingStar.active ? 'is-active' : ''}`}
              style={{
                left: `${shootingStar.x}%`,
                top: `${shootingStar.y}%`
              }}
            />
          )}
        </div>

        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1600 700"
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          <defs>
            <linearGradient id="skyGradDay" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--sky-0)" />
              <stop offset="35%" stopColor="var(--sky-1)" />
              <stop offset="70%" stopColor="var(--sky-2)" />
              <stop offset="100%" stopColor="var(--sky-3)" />
            </linearGradient>
            <linearGradient id="skyGradNight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#050a1e" />
              <stop offset="35%" stopColor="#0c1638" />
              <stop offset="70%" stopColor="#162656" />
              <stop offset="100%" stopColor="#26407a" />
            </linearGradient>
            <linearGradient id="seaGradDay" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--sea-0)" />
              <stop offset="100%" stopColor="var(--sea-1)" />
            </linearGradient>
            <linearGradient id="seaGradNight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#17306a" />
              <stop offset="100%" stopColor="#0a1736" />
            </linearGradient>
            <radialGradient id="sunReflect" cx="65%" cy="72%" r="15%">
              <stop offset="0%" stopColor="var(--sun-reflect)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--hero-sea-start)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect className="sky-day" width="1600" height="700" />
          <rect className="sky-night" width="1600" height="700" />

          <g style={{ transform: `translate(${parallaxX * 0.3}px, ${parallaxY * 0.3}px)` }}>
            <path
              d="M-100,520 L-100,380 Q50,340 100,320 Q150,300 180,290 L220,170 L260,290 Q300,310 380,350 Q500,400 650,420 Q800,410 950,390 Q1100,400 1250,420 Q1400,430 1500,440 L1700,520 Z"
              className="mountain-fill-1 mountain-ridge"
            />
            <path
              d={season === 'salju' ? 'M220,170 L188,236 L200,222 L210,234 L220,220 L230,234 L240,222 L252,236 Z' : 'M220,170 L200,210 Q205,195 210,190 Q215,185 220,185 Q225,185 230,190 Q235,195 240,210 Z'}
              className="mountain-snow"
            />
          </g>

          <g style={{ transform: `translate(${parallaxX * 0.5}px, ${parallaxY * 0.5}px)` }}>
            <path
              d="M-100,520 L-100,350 Q0,320 80,280 Q120,250 150,220 L220,170 L290,220 Q320,240 380,280 Q480,340 600,380 Q700,400 850,410 Q1000,405 1150,395 Q1300,405 1450,420 L1700,520 Z"
              className="mountain-fill-2 mountain-ridge"
            />
            <path
              d={season === 'salju' ? 'M220,170 L182,245 L196,228 L208,242 L220,226 L232,242 L244,228 L258,245 Z' : 'M220,170 L195,220 Q202,200 210,192 Q218,184 220,184 Q222,184 230,192 Q238,200 245,220 Z'}
              className="mountain-snow"
            />
          </g>

          <g style={{ transform: `translate(${parallaxX * 0.8}px, ${parallaxY * 0.8}px)` }}>
            <path
              d="M-100,520 L-100,450 Q50,420 150,400 Q250,380 350,390 Q450,400 600,410 Q750,405 900,395 Q1000,390 1100,380 Q1150,370 1200,350 L1380,170 L1560,350 Q1600,370 1700,390 L1700,520 Z"
              className="mountain-fill-3 mountain-ridge"
            />
            <path
              d={season === 'salju' ? 'M1380,170 L1345,248 L1362,228 L1375,245 L1380,225 L1385,245 L1398,228 L1415,248 Z' : 'M1380,170 L1350,230 Q1360,205 1370,195 Q1375,185 1380,185 Q1385,185 1390,195 Q1400,205 1410,230 Z'}
              className="mountain-snow"
            />
          </g>

          <g style={{ transform: `translate(${parallaxX * 0.15}px, ${parallaxY * 0.15}px)` }}>
            <path
              d="M-100,520 Q100,430 300,410 Q500,390 700,400 Q900,410 1100,405 Q1300,400 1500,410 Q1650,420 1700,430 L1700,520 Z"
              className="mountain-fill-4 mountain-ridge"
              opacity="0.6"
            />
          </g>

          <rect y="500" width="1600" height="200" className="sea-fill-day" />
          <rect y="500" width="1600" height="200" className="sea-fill-night" />
          <ellipse cx="1040" cy="510" rx="180" ry="40" fill="url(#sunReflect)" className="sun-reflect-ellipse" />

          <g>
            <motion.path
              className="wave-1"
              d="M-400,510 Q-300,505 -200,510 T0,510 T200,510 T400,510 T600,510 T800,510 T1000,510 T1200,510 T1400,510 T1600,510 T1800,510 T2000,510"
              strokeWidth="1.5"
              fill="none"
              animate={{ x: [0, 200] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path
              className="wave-2"
              d="M-400,540 Q-250,535 -100,540 T200,540 T500,540 T800,540 T1100,540 T1400,540 T1700,540 T2000,540"
              strokeWidth="1.2"
              fill="none"
              animate={{ x: [0, -200] }}
              transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path
              className="wave-3"
              d="M-400,580 Q-200,572 0,580 T400,580 T800,580 T1200,580 T1600,580 T2000,580"
              strokeWidth="1"
              fill="none"
              animate={{ x: [0, 150] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
            />
          </g>
        </svg>

        <div className="season-glow" aria-hidden="true" />
        <div className="season-mist" aria-hidden="true" />

        {isDay ? (
          <div
            className="celestial celestial-sun"
            role="button"
            tabIndex={0}
            aria-label={celestialAriaLabel}
            title={celestialTitle}
            onDoubleClick={handleCelestialClick}
            onKeyDown={handleCelestialKey}
            style={{
              transform: celestialTransform
            }}
          >
            <div
              className="hero-sun"
              style={{
                boxShadow: `0 0 ${35 * sunGlow}px ${12 * sunGlow}px rgba(254, 243, 199, ${0.5 * sunGlow}), 0 0 ${70 * sunGlow}px ${25 * sunGlow}px rgba(253, 230, 138, ${0.25 * sunGlow})`,
                transition: 'box-shadow 0.3s ease-out'
              }}
            />
          </div>
        ) : (
          <div
            className="celestial celestial-moon"
            role="button"
            tabIndex={0}
            aria-label={celestialAriaLabel}
            title={celestialTitle}
            onDoubleClick={handleCelestialClick}
            onKeyDown={handleCelestialKey}
            style={{
              transform: celestialTransform
            }}
          >
            <div className="hero-moon" />
            <div className="moon-halo" aria-hidden="true" />
          </div>
        )}

        <div className="moon-reflection" aria-hidden="true">
          {moonStrokes.map(s => (
            <div
              key={s.id}
              className="moon-stroke"
              style={{
                top: `${s.top}%`,
                width: `${s.width}px`,
                '--stroke-opacity': s.opacity,
                animationDuration: `${s.duration}s, ${s.duration + 1}s`,
                animationDelay: `${s.delay}s, ${s.delay}s`
              } as React.CSSProperties}
            />
          ))}
        </div>

        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            className="absolute rounded-full border-2 border-white pointer-events-none"
            style={{
              left: `${ripple.x}%`,
              top: `${72 + ripple.y * 0.28}%`,
              width: 0,
              height: 0,
              zIndex: 15
            }}
            animate={{
              width: ['0px', '50px'],
              height: ['0px', '50px'],
              opacity: [0.5, 0],
              x: [0, -25],
              y: [0, -25]
            }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        ))}

        <CloudLayer context="hero" />

        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none"
          style={{ zIndex: 30 }}
        >
          <h1
            className="font-black tracking-wide mb-2 hero-title"
            style={{
              fontSize: 'clamp(2rem, 6vw, 5rem)',
              color: 'var(--hero-text)',
              textShadow: 'var(--hero-title-shadow)'
            }}
          >
            日本語ロードマップ
          </h1>
          <p
            className="font-bold hero-subtitle"
            style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.4rem)',
              color: 'var(--hero-text)',
              textShadow: 'var(--hero-sub-shadow)'
            }}
          >
            Roadmap Belajar Bahasa Jepang 90 Hari
          </p>
        </div>

        <div className="hero-fade" aria-hidden="true" />
      </div>
    </header>
  );
};
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSeason } from '../hooks/useSeason';
import { CloudLayer } from './CloudLayer';
import { SeasonDecor } from '../season/SeasonDecor';

const cardData = [
  {
    title: "Bersabar Sekarang",
    kotowaza: "石の上にも三年",
    hiragana: "いしのうえにもさんねん",
    message: "Duduk tiga tahun pun membuat batu menjadi hangat. Hasil datang kepada yang bertahan."
  },
  {
    title: "Terus Belajar",
    kotowaza: "継続は力なり",
    hiragana: "けいぞくはちからなり",
    message: "Ketekunan adalah kekuatan. Sedikit setiap hari lebih berarti daripada banyak tetapi sekali saja."
  },
  {
    title: "Waktu Terbatas",
    kotowaza: "光陰矢の如し",
    hiragana: "こういんやのごとし",
    message: "Waktu melesat seperti anak panah. Hari ini tidak akan terulang, jadi pakailah dengan sadar."
  }
];

const closingData = {
  kotowaza: "千里の道も一歩から",
  hiragana: "せんりのみちもいっぽから",
  message: "Perjalanan seribu mil dimulai dari satu langkah."
};

const moonStrokes = Array.from({ length: 14 }, (_, i) => {
  const t = i / 13;
  return {
    id: i,
    top: 4 + t * 88,
    width: 42 + t * 110,
    opacity: 0.4 - t * 0.3,
    duration: 3 + (i % 4) * 0.6,
    delay: (i % 5) * 0.4
  };
});

export const Footer = () => {
  const [isVisible, setIsVisible] = useState(false);
  const season = useSeason();

  useEffect(() => {
    const el = document.querySelector('.footer');
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <footer className={`footer ${isVisible ? 'footer-active' : ''}`}>
      <div className="footer-svg-container">
        <svg
          className="footer-svg"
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
          <div className="season-glow" aria-hidden="true" />
          <div className="season-mist" aria-hidden="true" />

          <path
            d="M-100,520 L-100,380 Q50,340 100,320 Q150,300 180,290 L220,170 L260,290 Q300,310 380,350 Q500,400 650,420 Q800,410 950,390 Q1100,400 1250,420 Q1400,430 1500,440 L1700,520 Z"
            className="mountain-fill-1 mountain-ridge"
          />
          <path
            d={season === 'salju' ? 'M220,170 L188,236 L200,222 L210,234 L220,220 L230,234 L240,222 L252,236 Z' : 'M220,170 L200,210 Q205,195 210,190 Q215,185 220,185 Q225,185 230,190 Q235,195 240,210 Z'}
            className="mountain-snow"
          />

          <path
            d="M-100,520 L-100,350 Q0,320 80,280 Q120,250 150,220 L220,170 L290,220 Q320,240 380,280 Q480,340 600,380 Q700,400 850,410 Q1000,405 1150,395 Q1300,405 1450,420 L1700,520 Z"
            className="mountain-fill-2 mountain-ridge"
          />
          <path
            d={season === 'salju' ? 'M220,170 L182,245 L196,228 L208,242 L220,226 L232,242 L244,228 L258,245 Z' : 'M220,170 L195,220 Q202,200 210,192 Q218,184 220,184 Q222,184 230,192 Q238,200 245,220 Z'}
            className="mountain-snow"
          />

          <path
            d="M-100,520 L-100,450 Q50,420 150,400 Q250,380 350,390 Q450,400 600,410 Q750,405 900,395 Q1000,390 1100,380 Q1150,370 1200,350 L1380,170 L1560,350 Q1600,370 1700,390 L1700,520 Z"
            className="mountain-fill-3 mountain-ridge"
          />
          <path
            d={season === 'salju' ? 'M1380,170 L1345,248 L1362,228 L1375,245 L1380,225 L1385,245 L1398,228 L1415,248 Z' : 'M1380,170 L1350,230 Q1360,205 1370,195 Q1375,185 1380,185 Q1385,185 1390,195 Q1400,205 1410,230 Z'}
            className="mountain-snow"
          />

          <path
            d="M-100,520 Q100,430 300,410 Q500,390 700,400 Q900,410 1100,405 Q1300,400 1500,410 Q1650,420 1700,430 L1700,520 Z"
            className="mountain-fill-4 mountain-ridge"
            style={{ opacity: 0.6 }}
          />

          <rect y="500" width="1600" height="200" className="sea-fill-day" />
          <rect y="500" width="1600" height="200" className="sea-fill-night" />
          <ellipse cx="1040" cy="510" rx="180" ry="40" fill="url(#sunReflect)" className="sun-reflect-ellipse" />

          <motion.path
            className="wave-1"
            d="M-400,510 Q-300,505 -200,510 T0,510 T200,510 T400,510 T600,510 T800,510 T1000,510 T1200,510 T1400,510 T1600,510 T1800,510 T2000,510"
            strokeWidth="1.5"
            fill="none"
            animate={{ x: [0, 200] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            className="wave-2"
            d="M-400,540 Q-250,535 -100,540 T200,540 T500,540 T800,540 T1100,540 T1400,540 T1700,540 T2000,540"
            strokeWidth="1.2"
            fill="none"
            animate={{ x: [0, -200] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            className="wave-3"
            d="M-400,580 Q-200,572 0,580 T400,580 T800,580 T1200,580 T1600,580 T2000,580"
            strokeWidth="1"
            fill="none"
            animate={{ x: [0, 150] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          />
        </svg>
        <CloudLayer context="footer" />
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
      </div>

      <div className="footer-content">
        <div className={`footer-cards ${isVisible ? 'footer-cards-show' : ''}`}>
          {cardData.map((c, i) => (
            <div key={c.title} className="footer-card">
              <h3 className="footer-card-title">{c.title}</h3>
              <div className="footer-card-kotowaza">{c.kotowaza}</div>
              <div className="footer-card-hiragana">{c.hiragana}</div>
              <p className="footer-card-message">{c.message}</p>
              <SeasonDecor seed={`footer-${i}`} />
            </div>
          ))}
        </div>
        <div className="footer-closing">
          <div className="footer-closing-kotowaza">{closingData.kotowaza}</div>
          <div className="footer-closing-hiragana">{closingData.hiragana}</div>
          <p className="footer-closing-message">{closingData.message}</p>
          <SeasonDecor seed="footer-closing" />
        </div>
      </div>
    </footer>
  );
};
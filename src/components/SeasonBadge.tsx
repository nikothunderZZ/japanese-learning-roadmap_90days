import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

type Season = 'hujan' | 'gugur' | 'semi' | 'salju' | 'panas';

const SEASON_DATA: Record<Season, { kanji: string; hiragana: string; label: string }> = {
  hujan: { kanji: '梅雨', hiragana: 'つゆ', label: 'Musim hujan' },
  gugur: { kanji: '秋', hiragana: 'あき', label: 'Musim gugur' },
  semi: { kanji: '春', hiragana: 'はる', label: 'Musim semi' },
  salju: { kanji: '冬', hiragana: 'ふゆ', label: 'Musim salju' },
  panas: { kanji: '夏', hiragana: 'なつ', label: 'Musim panas' },
};

const TIME_DATA = {
  day: { kanji: '昼', hiragana: 'ひる', label: 'Siang' },
  night: { kanji: '夜', hiragana: 'よる', label: 'Malam' },
};

export const SeasonBadge = () => {
  const { theme } = useTheme();
  const [season, setSeason] = useState<Season>(() => {
    const s = document.documentElement.getAttribute('data-season') as Season | null;
    return s ?? 'semi';
  });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const s = document.documentElement.getAttribute('data-season') as Season | null;
    if (s) setSeason(s);
    const observer = new MutationObserver(() => {
      const newSeason = document.documentElement.getAttribute('data-season') as Season | null;
      if (newSeason) setSeason(newSeason);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const seasonInfo = SEASON_DATA[season];
  const timeInfo = TIME_DATA[theme];

  const ariaLabel = `Musim: ${seasonInfo.label}, Waktu: ${timeInfo.label}`;

  return (
    <div
      className="season-badge"
      style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        pointerEvents: 'none',
        zIndex: 25,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-10px)',
        transition: 'opacity 0.8s ease, transform 0.8s ease',
      }}
      aria-label={ariaLabel}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          padding: '8px 16px',
          background: 'rgba(255,255,255,0.18)',
          backdropFilter: 'blur(6px)',
          border: '1px solid rgba(255,255,255,0.35)',
          borderRadius: '999px',
          color: '#fff',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)',
          fontFamily: 'var(--font-japanese)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px', lineHeight: 1 }}>{seasonInfo.kanji}</span>
          <span style={{ fontSize: '12px', opacity: 0.9 }}>{seasonInfo.hiragana}</span>
          <span style={{ fontSize: '13px', opacity: 0.9 }}>{seasonInfo.label}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '4px', marginTop: '2px' }}>
          <span style={{ fontSize: '20px', lineHeight: 1 }}>{timeInfo.kanji}</span>
          <span style={{ fontSize: '12px', opacity: 0.9 }}>{timeInfo.hiragana}</span>
          <span style={{ fontSize: '13px', opacity: 0.9 }}>{timeInfo.label}</span>
        </div>
      </div>
    </div>
  );
};
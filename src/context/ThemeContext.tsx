import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type Theme = 'day' | 'night';

interface ThemeContextValue {
  theme: Theme;
  isAnimating: boolean;
  toggleTheme: () => void;
}

const STORAGE_KEY = 'roadmap-tema';
const TRANSITION_MS = 2200;

const ThemeContext = createContext<ThemeContextValue | null>(null);

const readInitialTheme = (): Theme => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'night' || stored === 'day') return stored;
  } catch {
    /* ignore */
  }
  return 'day';
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [isAnimating, setIsAnimating] = useState(false);
  const animatingRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    if (animatingRef.current) return;
    const next = theme === 'day' ? 'night' : 'day';
    setTheme(next);
    if (prefersReducedMotion()) return;
    animatingRef.current = true;
    setIsAnimating(true);
    window.setTimeout(() => {
      animatingRef.current = false;
      setIsAnimating(false);
    }, TRANSITION_MS);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, isAnimating, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

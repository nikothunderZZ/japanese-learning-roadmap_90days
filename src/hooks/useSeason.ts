import { useEffect, useState } from 'react';

type Season = 'hujan' | 'gugur' | 'semi' | 'salju' | 'panas' | null;

export function useSeason(): Season {
  const [season, setSeason] = useState<Season>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-season') as Season;
    }
    return null;
  });

  useEffect(() => {
    const initial = document.documentElement.getAttribute('data-season') as Season;
    setSeason(initial);

    const observer = new MutationObserver(() => {
      const newSeason = document.documentElement.getAttribute('data-season') as Season;
      setSeason(newSeason);
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });
    return () => observer.disconnect();
  }, []);

  return season;
}
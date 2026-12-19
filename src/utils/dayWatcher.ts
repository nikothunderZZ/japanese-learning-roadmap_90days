const SAFETY_CHECK_MS = 60_000;

const dayKey = (): number => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

/**
 * Memanggil `onChange` setiap kali tanggal kalender lokal berganti.
 * Pemicunya: timer tepat tengah malam, tab kembali terlihat, halaman dipulihkan dari
 * cache, dan pemeriksaan tiap menit (jaring pengaman bila timer tertunda,
 * misalnya setelah komputer tidur).
 */
export function watchLocalDay(onChange: () => void): () => void {
  let lastKey = dayKey();
  let timeoutId: number | undefined;

  const check = () => {
    const key = dayKey();
    if (key !== lastKey) {
      lastKey = key;
      onChange();
    }
  };

  const scheduleMidnight = () => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timeoutId = window.setTimeout(() => {
      check();
      scheduleMidnight();
    }, Math.max(1, nextMidnight.getTime() - now.getTime()));
  };

  const onVisibilityChange = () => {
    if (!document.hidden) check();
  };

  scheduleMidnight();
  const intervalId = window.setInterval(check, SAFETY_CHECK_MS);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pageshow', check);

  return () => {
    window.clearTimeout(timeoutId);
    window.clearInterval(intervalId);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pageshow', check);
  };
}

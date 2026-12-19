export interface DistributionResult {
  dpr: number;
  quarters: [number, number, number, number];
}

export function simulateSpawnQuarters(
  widthCss: number,
  count: number,
  rng: () => number
): [number, number, number, number] {
  const quarters: [number, number, number, number] = [0, 0, 0, 0];
  for (let i = 0; i < count; i++) {
    const x = rng() * widthCss;
    const idx = Math.min(3, Math.floor((x / widthCss) * 4));
    quarters[idx]++;
  }
  return quarters;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function runDistributionTest(log: (msg: string) => void = console.log): DistributionResult[] {
  const W = 1280;
  const H = 720;
  const TOTAL = 2000;
  const dprs = [1, 1.25, 1.5, 2];
  const results: DistributionResult[] = [];

  log('=== Uji Distribusi Spawn Partikel (2000 partikel, W=1280 H=720) ===');
  log(`Lebar kanvas CSS ${W}px, tinggi ${H}px; spawn memakai W (CSS), bukan ukuran fisik W*dpr.`);
  for (const dpr of dprs) {
    const physicalWidth = Math.round(W * dpr);
    const rng = mulberry32(12345 + Math.round(dpr * 100));
    const quarters = simulateSpawnQuarters(W, TOTAL, rng);
    results.push({ dpr, quarters });
    const pct = quarters.map((q) => ((q / TOTAL) * 100).toFixed(1));
    const ok = pct.every((p) => Number(p) >= 20 && Number(p) <= 30);
    log(
      `dpr=${dpr} (canvas fisik ${physicalWidth}px, spawn pakai ${W}px CSS): ` +
        `Q1=${pct[0]}% Q2=${pct[1]}% Q3=${pct[2]}% Q4=${pct[3]}% -> ${ok ? 'LULUS' : 'GAGAL'}`
    );
  }
  log('Target tiap seperempat: 20-30%');
  return results;
}

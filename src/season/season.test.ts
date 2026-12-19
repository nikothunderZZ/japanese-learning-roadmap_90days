import { seasonFor, SEASONS } from './seasons';

function dayNumberOf(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function runTest(): boolean {
  const startDate = new Date(2026, 11, 16);
  let aligned = new Date(startDate);
  while (dayNumberOf(aligned) % 5 !== 0) {
    aligned.setDate(aligned.getDate() + 1);
  }
  const results: string[] = [];
  let prevSeason: string | null = null;
  let consecutiveCount = 0;

  console.log(`Testing 60 days starting from cycle-aligned date ${aligned.toISOString().split('T')[0]} (requested start: 2026-12-16):\n`);

  for (let i = 0; i < 60; i++) {
    const date = new Date(aligned);
    date.setDate(aligned.getDate() + i);
    const season = seasonFor(date);
    results.push(season);

    const dateStr = date.toISOString().split('T')[0];
    console.log(`${dateStr}: ${season}`);

    if (season === prevSeason) {
      consecutiveCount++;
      if (consecutiveCount > 1) {
        console.error(`\nERROR: Consecutive duplicate season "${season}" at day ${i}`);
        return false;
      }
    } else {
      consecutiveCount = 1;
    }
    prevSeason = season;
  }

  console.log('\n--- Block verification (each 5-day cycle-aligned block should contain all 5 seasons) ---');
  let allBlocksValid = true;
  for (let block = 0; block < 12; block++) {
    const blockSeasons = results.slice(block * 5, block * 5 + 5);
    const uniqueSeasons = new Set(blockSeasons);
    const isValid = uniqueSeasons.size === 5 && SEASONS.every(s => uniqueSeasons.has(s));
    console.log(`Block ${block + 1} (days ${block * 5 + 1}-${block * 5 + 5}): ${blockSeasons.join(', ')} ${isValid ? '✓' : '✗'}`);
    if (!isValid) allBlocksValid = false;
  }

  console.log('\n--- No consecutive duplicates check ---');
  let hasConsecutive = false;
  for (let i = 1; i < results.length; i++) {
    if (results[i] === results[i - 1]) {
      console.error(`Consecutive duplicate at index ${i}: ${results[i]}`);
      hasConsecutive = true;
    }
  }
  if (!hasConsecutive) {
    console.log('No consecutive duplicates found ✓');
  }

  if (allBlocksValid && !hasConsecutive) {
    console.log('\n=== ALL TESTS PASSED ===');
    return true;
  } else {
    console.log('\n=== SOME TESTS FAILED ===');
    return false;
  }
}

const passed = runTest();
if (!passed) {
  throw new Error('Tests failed');
}
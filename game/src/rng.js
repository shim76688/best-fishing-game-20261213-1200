// rng.js — a tiny seeded random source so screenshot states and test runs
// can replay the exact same day. mulberry32: fast, good enough for fish.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => Math.floor(lo + next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    // Weighted choice over [{weight, ...}] rows; returns the chosen row.
    weighted(rows) {
      let total = 0;
      for (const row of rows) total += row.weight;
      let roll = next() * total;
      for (const row of rows) {
        roll -= row.weight;
        if (roll <= 0) return row;
      }
      return rows[rows.length - 1];
    },
  };
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : (Date.now() % 2147483647);
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot') || '';
}

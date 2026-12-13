// rng.js — seeded randomness so shot scenes and playtests are reproducible.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function randRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function pickWeighted(rng, items, weightOf) {
  let total = 0;
  for (const item of items) total += Math.max(0, weightOf(item));
  let roll = rng() * total;
  for (const item of items) { roll -= Math.max(0, weightOf(item)); if (roll <= 0) return item; }
  return items[items.length - 1];
}
export function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
export function lerp(a, b, t) { return a + (b - a) * t; }

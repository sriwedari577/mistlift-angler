// logbook.js — every landed catch is counted, weighed, valued and written
// into the day's log; the log total is what the day was worth.
import { valueCoins } from './species.js';
import { SPOTS, TIMES } from './spots.js';
export function recordCatch(state, species, kg) {
  const entry = {
    speciesId: species.id, name: species.name, kg,
    coins: valueCoins(species, kg),
    spot: SPOTS[state.spotIdx].name, time: TIMES[state.timeIdx].name,
    day: state.day, trophy: kg >= species.kg[1] * 0.82, sold: false,
  };
  state.caught.push(entry);
  state.lifetimeCaught++;
  state.bestKg = Math.max(state.bestKg, kg);
  return entry;
}
export function logLines(state, max) {
  return state.caught.slice(-(max || 8)).reverse();
}
export function heaviestCatch(state) {
  return state.caught.reduce((best, c) => (!best || c.kg > best.kg ? c : best), null);
}
export function daySummary(state) {
  const worth = state.caught.reduce((s, c) => s + c.coins, 0); // sold fish stay in the log
  return { count: state.caught.length, worth, heaviest: heaviestCatch(state) };
}

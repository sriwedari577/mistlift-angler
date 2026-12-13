// state.js — one game state object: day, coins, gear, catch log, the cast,
// the bobber, the bite and the fish currently on the line.
import { makeRng } from './rng.js';
export const VIEW = { w: 1280, h: 720, horizon: 318, dockY: 486 };
export function createState(seed) {
  return {
    rng: makeRng(seed || 20261213), seed: seed || 20261213,
    mode: 'title', t: 0, frozen: false, poster: false,
    day: 1, coins: 40, goalCoins: 150,
    spotIdx: 0, timeIdx: 0, gear: { rod: 0, line: 0, lure: 0 },
    owned: { rod: [true, false, false], line: [true, false, false], lure: [true, false, false] },
    castsLeft: 10, caught: [], soldToday: 0, lifetimeCaught: 0, bestKg: 0,
    aim: { x: 820, y: 540 }, power: 0, powerDir: 1,
    lureFlight: null, bobber: null, bite: null, fish: null, landed: null,
    message: '', messageSub: '', messageT: 0,
    ripples: [], splashes: [], shadows: [], birds: [],
    keys: {}, pointer: { x: 820, y: 540, down: false },
    prompt: '', shake: 0,
  };
}
const SAVE_KEY = 'mistlift-angler-save-v1';
export function saveProgress(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      day: state.day, coins: state.coins, gear: state.gear, owned: state.owned,
      lifetimeCaught: state.lifetimeCaught, bestKg: state.bestKg,
    }));
  } catch (err) { /* storage unavailable: play on without saving */ }
}
export function loadProgress(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const save = JSON.parse(raw);
    if (!save || typeof save.day !== 'number' || typeof save.coins !== 'number') return false;
    state.day = Math.max(1, Math.floor(save.day));
    state.coins = Math.max(0, Math.floor(save.coins));
    state.goalCoins = 150 + (state.day - 1) * 90;
    for (const key of ['rod', 'line', 'lure']) {
      if (Array.isArray(save.owned && save.owned[key])) {
        state.owned[key] = [true, !!save.owned[key][1], !!save.owned[key][2]];
      }
      const idx = save.gear && save.gear[key];
      if (idx === 0 || idx === 1 || idx === 2) state.gear[key] = state.owned[key][idx] ? idx : 0;
    }
    state.lifetimeCaught = Math.max(0, Math.floor(save.lifetimeCaught || 0));
    state.bestKg = Math.max(0, Number(save.bestKg) || 0);
    return true;
  } catch (err) { return false; }
}
export function dayWorthCoins(state) {
  return state.caught.reduce((sum, c) => sum + c.coins, 0); // sold fish stay logged
}
export function say(state, message, sub, seconds) {
  state.message = message; state.messageSub = sub || ''; state.messageT = seconds || 2.2;
}
export function addRipple(state, x, y, big) {
  state.ripples.push({ x, y, r: big ? 8 : 4, max: big ? 90 : 44, a: 0.75 });
  if (state.ripples.length > 40) state.ripples.shift();
}
export function addSplash(state, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.5;
    const v = (60 + state.rng() * 170) * (power || 1);
    state.splashes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.55 + state.rng() * 0.4 });
  }
}

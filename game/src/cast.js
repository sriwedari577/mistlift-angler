// cast.js — aim ring, charging power, and the lure's flight to the water.
// Rod reach caps how far the lure can land; far water holds bigger fish.
import { clamp } from './rng.js';
import { currentGear } from './gear.js';
export const ROD_BASE = { x: 238, y: 392 };
export function rodTip(state, bend) {
  const b = bend || 0;
  return { x: 478 - b * 58, y: 232 + b * 84 };
}
export function clampAim(state) {
  const reach = currentGear(state).rod.castReach;
  state.aim.x = clamp(state.aim.x, 470, 470 + 700 * reach);
  state.aim.y = clamp(state.aim.y, 420, 636);
}
export function startCharge(state) {
  state.mode = 'charge'; state.power = 0.08; state.powerDir = 1;
  state.prompt = 'Release to cast — land the lure in the ring';
}
export function updateCharge(state, dt) {
  state.power += state.powerDir * dt * 0.85;
  if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
  if (state.power <= 0.05) { state.power = 0.05; state.powerDir = 1; }
}
export function castLanding(state) {
  // Full power reaches the aim ring; a soft release lands short and shallow.
  const reach = 0.42 + 0.58 * state.power;
  return { x: 470 + (state.aim.x - 470) * reach, y: 452 + (state.aim.y - 452) * (0.55 + 0.45 * state.power) };
}
export function releaseCast(state) {
  const tip = rodTip(state, 0.25);
  const scatter = (1 - state.power) * 18;
  const land = castLanding(state);
  const tx = land.x + (state.rng() - 0.5) * scatter;
  const ty = land.y + (state.rng() - 0.5) * scatter * 0.4;
  state.lureFlight = { x: tip.x, y: tip.y, sx: tip.x, sy: tip.y, tx, ty, t: 0, dur: 0.55 + state.power * 0.45 };
  state.mode = 'flying'; state.prompt = '';
  state.castsLeft = Math.max(0, state.castsLeft - 1);
}
export function updateFlight(state, dt) {
  const f = state.lureFlight; if (!f) return false;
  f.t += dt / f.dur;
  const t = Math.min(1, f.t);
  f.x = f.sx + (f.tx - f.sx) * t;
  f.y = f.sy + (f.ty - f.sy) * t - Math.sin(t * Math.PI) * 150;
  if (f.t >= 1) { state.bobber = { x: f.tx, y: f.ty, dip: 0 }; state.lureFlight = null; return true; }
  return false;
}
export function castDepthBonus(state) {
  // Far, low casts reach deeper water: heavier fish, longer fights.
  const far = state.bobber ? (state.bobber.x - 470) / 700 : 0.4;
  const deep = state.bobber ? (state.bobber.y - 420) / 216 : 0.4;
  return clamp(far * 0.65 + deep * 0.35, 0, 1);
}

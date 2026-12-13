// reel.js — the fight: hold to reel the fish in while tension climbs, ease
// off when it surges. Past the line's cap it snaps; slack for too long and
// the hook shakes free. Reading the surge beats mashing.
import { clamp, randRange } from './rng.js';
import { currentGear } from './gear.js';
export function startFight(state, species, kg) {
  const startX = state.bobber ? state.bobber.x : 860;
  const startY = state.bobber ? state.bobber.y : 540;
  state.fish = {
    species, kg, x: startX, y: startY, homeY: startY,
    dist: clamp((startX - 360) / 760, 0.35, 1), // 1 = far, 0 = at the dock
    tension: 34, slackT: 0, surgeT: randRange(state.rng, 0.8, 1.6),
    surging: 0, leapT: 0, leapPhase: 0, thrash: state.rng() * 9,
    stamina: 0.5 + kg * 0.11 * species.fight,
  };
  state.bobber = null; state.mode = 'fight';
  state.prompt = 'HOLD to reel · RELEASE when it surges — watch the tension';
}
export function tensionZone(state) {
  const cap = currentGear(state).line.tensionCap;
  const f = state.fish ? state.fish.tension / cap : 0;
  return f > 0.86 ? 'danger' : f > 0.62 ? 'tight' : f > 0.22 ? 'good' : 'slack';
}
export function updateFight(state, dt, reeling, events) {
  const f = state.fish; if (!f) return;
  const cap = currentGear(state).line.tensionCap;
  f.thrash += dt * (4 + f.species.fight * 3);
  f.surgeT -= dt;
  if (f.surgeT <= 0 && f.surging <= 0) {
    f.surging = randRange(state.rng, 0.55, 1.05) * f.species.fight;
    // gap starts after the surge ends, or heavy fish surge back-to-back
    f.surgeT = f.surging + randRange(state.rng, 1.1, 2.3) / f.species.fight;
    if (state.rng() < f.species.leap * 0.75) { f.leapT = 0.85; events.leap(); }
    else events.surge();
  }
  if (f.surging > 0) f.surging -= dt;
  if (f.leapT > 0) { f.leapT -= dt; f.leapPhase = 1 - Math.max(0, f.leapT) / 0.85; }
  const surgePull = f.surging > 0 ? 26 * f.species.fight * (0.5 + f.kg * 0.07) : 0;
  if (reeling) {
    f.tension += (30 + surgePull * 1.6) * dt;
    f.dist -= dt * (0.2 / (0.65 + f.kg * 0.07)) * (f.surging > 0 ? 0.45 : 1);
    f.stamina -= dt * 0.035;
    f.slackT = 0;
    if (Math.random() < dt * 9) events.reelClick();
  } else {
    f.tension -= 52 * dt;
    f.dist += dt * (f.surging > 0 ? 0.032 * f.species.fight : 0.008);
    if (f.tension < 12) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt);
  }
  f.tension = clamp(f.tension + surgePull * dt * 0.55, 0, cap + 30);
  f.dist = clamp(f.dist, 0, 1.12);
  const targetX = 400 + f.dist * 720;
  f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
  f.y = f.homeY + Math.sin(f.thrash * 1.7) * 7 - (f.leapT > 0 ? Math.sin(f.leapPhase * Math.PI) * 118 : 0);
  if (f.tension >= cap) { state.fish = null; events.snapped(); return; }
  if (f.slackT > 1.8 || f.dist >= 1.1) { state.fish = null; events.escaped(); return; }
  if (f.dist <= 0.03 || f.stamina <= 0) { const done = f; state.fish = null; events.landed(done); }
}

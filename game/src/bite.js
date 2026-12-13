// bite.js — reading the bite: harmless nibbles dip the bobber, the real take
// splashes with a ring and a "!". Strike on a nibble and you scare the fish;
// strike inside the take window and you are hooked up.
import { SPECIES, rollWeightKg } from './species.js';
import { biteWeight } from './spots.js';
import { currentGear } from './gear.js';
import { pickWeighted, randRange } from './rng.js';
import { castDepthBonus } from './cast.js';
export function scheduleBite(state) {
  const lure = currentGear(state).lure.id;
  const species = pickWeighted(state.rng, SPECIES, (s) => biteWeight(s, state.spotIdx, state.timeIdx, lure));
  const depth = castDepthBonus(state);
  const kg = Math.min(species.kg[1] * 1.12, Math.round((rollWeightKg(state.rng, species) * (0.75 + depth * 0.7)) * 10) / 10);
  state.bite = {
    species, kg, phase: 'waiting',
    waitT: randRange(state.rng, 1.6, 4.2),
    nibblesLeft: 1 + Math.floor(state.rng() * 3),
    nibbleT: randRange(state.rng, 0.8, 1.8), dipT: 0,
    windowT: 0, windowMax: currentGear(state).rod.hookWindow,
    shadowA: state.rng() * Math.PI * 2,
  };
  state.mode = 'waiting';
  state.prompt = 'Watch the bobber — nibbles lie, the splash tells the truth';
}
export function updateBite(state, dt, events) {
  const b = state.bite; if (!b) return;
  b.shadowA += dt * 0.7;
  if (b.dipT > 0) b.dipT -= dt;
  if (b.phase === 'waiting') {
    b.waitT -= dt; b.nibbleT -= dt;
    if (b.nibbleT <= 0 && b.nibblesLeft > 0 && b.waitT > 0.7) {
      b.nibblesLeft--; b.dipT = 0.32; b.nibbleT = randRange(state.rng, 0.9, 1.9);
      events.nibble();
    }
    if (b.waitT <= 0) {
      b.phase = 'take'; b.windowT = b.windowMax; b.dipT = 0.6;
      state.mode = 'bite'; events.take();
    }
  } else if (b.phase === 'take') {
    b.windowT -= dt;
    if (b.windowT <= 0) { state.bite = null; events.missed(); }
  }
}
export function strike(state, events) {
  const b = state.bite;
  if (!b) return;
  if (b.phase === 'take') { events.hooked(b.species, b.kg); state.bite = null; }
  else { state.bite = null; events.scared(); }
}

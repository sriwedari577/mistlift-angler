// shots.js — deterministic seeded scenes for screenshots: the cover leap,
// the dusk bite, the night tension fight, and the logbook + shop day end.
// Each is a real game state rendered by the same code as normal play.
import { speciesById, valueCoins } from './species.js';
import { SPOTS, TIMES } from './spots.js';
function logCatch(state, speciesId, kg, spotIdx, timeIdx) {
  const species = speciesById(speciesId);
  state.caught.push({
    speciesId, name: species.name, kg, coins: valueCoins(species, kg),
    spot: SPOTS[spotIdx].name, time: TIMES[timeIdx].name, day: state.day,
    trophy: kg >= species.kg[1] * 0.82, sold: false,
  });
}
function presetSplash(state, x, y, spread) {
  const drops = [[-46,-38],[-30,-66],[-14,-84],[2,-96],[18,-78],[34,-58],[48,-34],[-58,-16],[60,-14],[-22,-48],[24,-42],[0,-64]];
  for (const [dx, dy] of drops) state.splashes.push({ x: x + dx * spread, y: y + dy * spread, vx: 0, vy: 0, life: 1 });
  state.ripples.push({ x, y, r: 52, max: 90, a: 0.8 }, { x, y, r: 88, max: 120, a: 0.5 });
}
function hookedFish(state, speciesId, kg, x, y, tension, leapPhase) {
  state.fish = {
    species: speciesById(speciesId), kg, x, y, homeY: y + 132,
    dist: 0.68, tension, slackT: 0, surgeT: 9, surging: 1, leapT: 0.4,
    leapPhase, thrash: 2.2, stamina: 1,
  };
}
export function applyShot(state, name) {
  state.frozen = true; state.t = 12.34; state.messageT = 0; state.prompt = '';
  if (name === 'cover') {
    state.poster = true; state.mode = 'fight';
    state.day = 3; state.spotIdx = 0; state.timeIdx = 0; state.coins = 184; state.castsLeft = 2;
    state.goalCoins = 330; state.gear = { rod: 1, line: 1, lure: 0 };
    state.owned = { rod: [true, true, false], line: [true, true, false], lure: [true, false, false] };
    logCatch(state, 'glassbelly', 0.7, 0, 0); logCatch(state, 'prismperch', 1.9, 0, 0);
    logCatch(state, 'mistleaper', 1.6, 0, 0); logCatch(state, 'moonbelly', 1.2, 0, 0);
    logCatch(state, 'thornfin', 1.4, 1, 0); logCatch(state, 'mistleaper', 1.1, 0, 0);
    logCatch(state, 'prismperch', 2.2, 0, 0);
    hookedFish(state, 'mistleaper', 2.4, 848, 402, 92, 0.55);
    state.tag = { x: 848, y: 244, label: 'Mistleaper · 2.4 kg — ON!', sub: 'strike on the splash, ease off on the surge' };
    presetSplash(state, 848, 540, 1.15);
  } else if (name === 'cast') {
    state.mode = 'bite'; state.day = 2; state.spotIdx = 1; state.timeIdx = 2;
    state.coins = 96; state.castsLeft = 6; state.goalCoins = 240;
    logCatch(state, 'reedrunner', 1.8, 1, 2); logCatch(state, 'thornfin', 1.1, 1, 2);
    logCatch(state, 'emberfin', 1.5, 1, 2);
    state.bobber = { x: 848, y: 528, dip: 0 };
    state.bite = { species: speciesById('emberfin'), kg: 1.9, phase: 'take', waitT: 0,
      nibblesLeft: 0, nibbleT: 0, dipT: 0.6, windowT: 0.62, windowMax: 0.85, shadowA: 2.4 };
    state.prompt = 'Reed Bend at dusk — nibbles lie, the splash tells the truth';
    presetSplash(state, 848, 534, 0.8);
  } else if (name === 'fight') {
    state.mode = 'fight'; state.day = 4; state.spotIdx = 3; state.timeIdx = 3;
    state.coins = 231; state.castsLeft = 4; state.goalCoins = 420;
    state.gear = { rod: 1, line: 1, lure: 2 };
    state.owned = { rod: [true, true, false], line: [true, true, false], lure: [true, false, true] };
    logCatch(state, 'moonbelly', 1.4, 3, 3); logCatch(state, 'velvetgloam', 2.8, 3, 3);
    logCatch(state, 'lanterneel', 1.6, 3, 3); logCatch(state, 'emberfin', 1.2, 3, 3);
    logCatch(state, 'moonbelly', 1.7, 3, 3);
    hookedFish(state, 'lanterneel', 2.1, 792, 486, 108, 0.38);
    state.fish.homeY = 512;
    state.tag = { x: 792, y: 352, label: 'Lantern Eel · 2.1 kg', sub: 'surging — release or the line snaps' };
    state.prompt = 'HOLD to reel · RELEASE when it surges — watch the tension';
    presetSplash(state, 792, 522, 0.95);
  } else if (name === 'log') {
    state.mode = 'shop'; state.day = 3; state.spotIdx = 3; state.timeIdx = 2;
    state.coins = 214; state.castsLeft = 0; state.goalCoins = 330;
    state.gear = { rod: 1, line: 1, lure: 1 };
    state.owned = { rod: [true, true, false], line: [true, true, false], lure: [true, true, false] };
    logCatch(state, 'mistleaper', 2.1, 0, 0); logCatch(state, 'prismperch', 1.8, 0, 0);
    logCatch(state, 'reedrunner', 2.4, 1, 2); logCatch(state, 'emberfin', 1.9, 3, 2);
    logCatch(state, 'velvetgloam', 3.2, 3, 2); logCatch(state, 'thornfin', 1.3, 1, 2);
    logCatch(state, 'emberfin', 2.2, 3, 2);
    hookedFish(state, 'emberfin', 2.2, 452, 474, 58, 0.92);
    state.tag = { x: 438, y: 332, label: 'Emberfin · 2.2 kg', sub: 'latest catch — weighed & logged' };
    presetSplash(state, 452, 588, 0.85);
  }
  return state;
}
export const SHOT_NAMES = ['cover', 'cast', 'fight', 'log'];

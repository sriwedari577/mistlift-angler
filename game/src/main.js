// main.js — Mistlift Angler game loop and state machine: title, choose
// spot/time/gear, cast, read the bite, fight the tension, land, log, shop.
import { createState, say, addRipple, addSplash, saveProgress, loadProgress } from './state.js';
import { clampAim, startCharge, updateCharge, releaseCast, updateFlight, rodTip } from './cast.js';
import { scheduleBite, updateBite, strike } from './bite.js';
import { startFight, updateFight } from './reel.js';
import { recordCatch } from './logbook.js';
import { sellAllCatch, buyOrEquip, startNextDay } from './shop.js';
import { attachInput, hitButton } from './input.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';
import { drawSkyAndWater, drawSpotScenery, drawRipplesAndSplashes } from './render-sky-water.js';
import { drawFish, drawFishShadow, fishDisplaySize } from './render-fish.js';
import { drawAnglerAndRod, drawLine, drawBobber } from './render-angler.js';
import {
  hudButtons, drawTopBar, drawTitleBanner, drawChips, drawPrompt, drawMessage,
  drawTensionMeter, drawPowerMeter, drawAimRing, drawBiteMarker, drawFishTag,
  drawLandedCard, drawBottomStrip, drawShopAndLog, drawTitlePanel,
} from './render-hud.js';
import { applyShot } from './shots.js';
import { speciesById } from './species.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = createState(Number(params.get('seed')) || 20261213);
if (params.get('shot')) applyShot(state, params.get('shot'));
else { loadProgress(state); state.bobber = { x: 1085, y: 562, dip: 0 }; }
window.__mistlift = state;

function toReadyOrShop(prompt) {
  state.bobber = null; state.bite = null; state.fish = null; state.landed = null;
  if (state.castsLeft <= 0) {
    state.mode = 'shop'; state.prompt = '';
    say(state, 'Day done — log & shop', 'Sell the catch, buy gear, start tomorrow', 2.6);
  } else {
    state.mode = 'ready';
    state.prompt = prompt || 'Aim with the mouse · HOLD SPACE/click to charge the cast';
  }
}
const biteEvents = {
  nibble() { sfx.nibble(); if (state.bobber) addRipple(state, state.bobber.x, state.bobber.y + 4, false); },
  take() {
    sfx.bite(); state.shake = 5;
    if (state.bobber) { addSplash(state, state.bobber.x, state.bobber.y, 26, 1.1); addRipple(state, state.bobber.x, state.bobber.y + 5, true); }
    state.prompt = '';
  },
  missed() { sfx.escape(); say(state, 'Too slow — it spat the hook', 'Strike inside the splash window', 2.2); toReadyOrShop(); },
  scared() { sfx.escape(); say(state, 'That was a nibble!', 'You scared it off — wait for the splash', 2.2); toReadyOrShop(); },
  hooked(species, kg) {
    sfx.hook(); state.shake = 6;
    if (state.bobber) addSplash(state, state.bobber.x, state.bobber.y, 30, 1.25);
    startFight(state, species, kg);
    say(state, `${species.name} on!`, 'Hold to reel, release on the surge', 1.6);
  },
};
const fightEvents = {
  surge() { if (state.fish) { addRipple(state, state.fish.x, state.fish.homeY, true); } },
  leap() { if (state.fish) { addSplash(state, state.fish.x, state.fish.homeY, 24, 1.15); sfx.plip(); } },
  reelClick() { sfx.reelClick(); },
  snapped() { sfx.snap(); state.shake = 8; say(state, 'Line snapped!', 'Ease off when the tension reddens', 2.4); toReadyOrShop(); },
  escaped() { sfx.escape(); say(state, 'It shook free…', 'Keep some tension on — slack loses fish', 2.4); toReadyOrShop(); },
  landed(fish) {
    sfx.landed(); state.shake = 4;
    const entry = recordCatch(state, fish.species, fish.kg); saveProgress(state);
    state.landed = entry; state.mode = 'landed'; state.prompt = '';
    addSplash(state, 400, 545, 30, 1.2); addRipple(state, 400, 548, true);
  },
};
function cycleOwnedGear(shelfKey) {
  const owned = state.owned[shelfKey];
  for (let step = 1; step <= 3; step++) {
    const idx = (state.gear[shelfKey] + step) % 3;
    if (owned[idx]) { state.gear[shelfKey] = idx; sfx.plip(); return; }
  }
  say(state, 'Only the basic gear owned', 'Buy more in LOG & SHOP', 1.8);
}
function handleButton(id) {
  unlockAudio();
  if (id === 'start') { sfx.plip(); state.bobber = null; toReadyOrShop(); }
  else if (id === 'shop') { state.mode = 'shop'; state.prompt = ''; }
  else if (id === 'closeShop') toReadyOrShop();
  else if (id === 'continue') toReadyOrShop();
  else if (id === 'sell') {
    const total = sellAllCatch(state);
    if (total > 0) { sfx.coin(); say(state, `Sold for ${total} coins`, 'The day was worth it', 2); } else sfx.denied();
    saveProgress(state);
  } else if (id === 'nextDay') {
    sellAllCatch(state);
    startNextDay(state); sfx.buy(); saveProgress(state);
    say(state, `Day ${state.day}`, `Goal ${state.goalCoins}c — spots and times change who bites`, 2.4);
    state.prompt = 'Aim with the mouse · HOLD SPACE/click to charge the cast';
  } else if (id.startsWith('spot:')) { state.spotIdx = Number(id.slice(5)); sfx.plip(); }
  else if (id.startsWith('time:')) { state.timeIdx = Number(id.slice(5)); sfx.plip(); }
  else if (id.startsWith('gear:')) cycleOwnedGear(id.slice(5));
  else if (id.startsWith('buy:')) {
    const [, shelfKey, idx] = id.split(':');
    const result = buyOrEquip(state, shelfKey, Number(idx));
    if (result === 'denied') { sfx.denied(); say(state, 'Not enough coins', 'Sell more catch first', 1.6); }
    else { sfx.buy(); saveProgress(state); }
  }
}
function press(x, y) {
  unlockAudio();
  if (state.frozen) return;
  const btn = hitButton(hudButtons(state), x, y);
  if (btn) { handleButton(btn.id); return; }
  if (state.mode === 'title') handleButton('start');
  else if (state.mode === 'ready') {
    if (state.castsLeft <= 0) { state.mode = 'shop'; return; }
    state.aim.x = x; state.aim.y = y; clampAim(state); startCharge(state);
  } else if (state.mode === 'waiting' || state.mode === 'bite') strike(state, biteEvents);
  else if (state.mode === 'landed') toReadyOrShop();
}
function release() {
  if (state.frozen) return;
  if (state.mode === 'charge') { sfx.cast(); releaseCast(state); }
}
attachInput(canvas, state, {
  move(x, y) {
    if (state.mode === 'ready' || state.mode === 'charge') { state.aim.x = x; state.aim.y = y; clampAim(state); }
  },
  press, release,
  key(code, down) {
    if (state.frozen) return;
    if (code === 'Space') { if (down) press(state.aim.x, state.aim.y); else release(); }
    if (!down) return;
    if (state.mode === 'ready') {
      const spots = ['Digit1', 'Digit2', 'Digit3', 'Digit4'];
      const times = ['KeyQ', 'KeyW', 'KeyE', 'KeyR'];
      if (spots.includes(code)) state.spotIdx = spots.indexOf(code);
      if (times.includes(code)) state.timeIdx = times.indexOf(code);
      const step = 26;
      if (code === 'ArrowLeft') state.aim.x -= step;
      if (code === 'ArrowRight') state.aim.x += step;
      if (code === 'ArrowUp') state.aim.y -= step * 0.6;
      if (code === 'ArrowDown') state.aim.y += step * 0.6;
      clampAim(state);
    }
    if (code === 'KeyB' && state.mode === 'ready') { state.mode = 'shop'; state.prompt = ''; }
    if (code === 'KeyM') say(state, toggleMute() ? 'Sound off' : 'Sound on', '', 1.2);
    if (code === 'Enter' && state.mode === 'title') handleButton('start');
    if (code === 'Enter' && state.mode === 'landed') toReadyOrShop();
  },
});
function update(dt) {
  state.t += dt;
  if (state.messageT > 0) state.messageT -= dt;
  state.shake = Math.max(0, state.shake - dt * 22);
  for (const r of state.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
  state.ripples = state.ripples.filter((r) => r.a > 0.02 && r.r < r.max + 60);
  for (const p of state.splashes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  state.splashes = state.splashes.filter((p) => p.life > 0);
  if (state.mode === 'charge') updateCharge(state, dt);
  else if (state.mode === 'flying') {
    if (updateFlight(state, dt)) {
      sfx.plip(); addSplash(state, state.bobber.x, state.bobber.y, 14, 0.7);
      addRipple(state, state.bobber.x, state.bobber.y + 4, true);
      scheduleBite(state);
    }
  } else if (state.mode === 'waiting' || state.mode === 'bite') updateBite(state, dt, biteEvents);
  else if (state.mode === 'fight') {
    const reeling = state.pointer.down || !!state.keys.Space;
    updateFight(state, dt, reeling, fightEvents);
    if (state.fish && Math.random() < dt * 6) addRipple(state, state.fish.x, state.fish.homeY, false);
  }
  const status = document.getElementById('status');
  const label = state.messageT > 0 ? state.message : state.prompt;
  if (status && status.textContent !== label) status.textContent = label;
}
function rodBend() {
  if (state.fish) return Math.min(1, 0.35 + state.fish.tension / 130);
  if (state.mode === 'charge') return 0.25 + state.power * 0.45;
  if (state.mode === 'flying') return 0.3;
  if (state.mode === 'bite') return 0.42;
  return 0.14 + Math.sin(state.t * 1.6) * 0.03;
}
function render() {
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  drawSkyAndWater(ctx, state);
  drawSpotScenery(ctx, state);
  // ambient / approaching fish shadows under the surface
  if (state.bite && state.bobber) {
    const a = state.bite.shadowA;
    drawFishShadow(ctx, state.bite.species, state.bobber.x + Math.cos(a) * 74, state.bobber.y + Math.sin(a) * 20, 122, state.t);
  } else if (state.mode === 'ready' || state.mode === 'title') {
    drawFishShadow(ctx, speciesById('mistleaper'), 760 + Math.sin(state.t * 0.35) * 130, 566, 96, state.t);
    drawFishShadow(ctx, speciesById('glassbelly'), 1010 + Math.cos(state.t * 0.28) * 90, 612, 70, state.t + 3);
  }
  drawRipplesAndSplashes(ctx, state);
  drawAimRing(ctx, state);
  const bend = rodBend(), tip = rodTip(state, bend);
  let mouth = null;
  if (state.fish) {
    const f = state.fish;
    const angle = f.leapT > 0 ? -0.78 + f.leapPhase * 1.2 : Math.sin(f.thrash) * 0.16;
    mouth = drawFish(ctx, f.species, f.x, f.y, fishDisplaySize(f.kg), angle, true, state.t);
    ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(mouth.mouthX, mouth.mouthY + 4, 6, 0.4, 4.6); ctx.stroke();
  }
  if (state.lureFlight) {
    drawLine(ctx, tip, { x: state.lureFlight.x, y: state.lureFlight.y }, 0.25);
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(state.lureFlight.x, state.lureFlight.y, 5.5, 0, 7); ctx.fill();
  } else if (mouth) {
    const cap = state.fish ? state.fish.tension / 125 : 0.6;
    drawLine(ctx, tip, { x: mouth.mouthX, y: mouth.mouthY }, Math.min(1, cap));
  } else if (state.bobber) {
    drawLine(ctx, tip, { x: state.bobber.x, y: state.bobber.y - 16 }, state.mode === 'bite' ? 0.55 : 0.14);
  }
  drawBobber(ctx, state);
  drawAnglerAndRod(ctx, state, bend);
  drawRipplesAndSplashes(ctx, { ...state, ripples: [], splashes: state.splashes });
  ctx.restore();
  drawTopBar(ctx, state);
  if (state.poster || state.mode === 'title') drawTitleBanner(ctx, state);
  drawChips(ctx, state);
  drawPrompt(ctx, state);
  drawBiteMarker(ctx, state);
  if (state.tag) drawFishTag(ctx, state.tag.x, state.tag.y, state.tag.label, state.tag.sub);
  else if (state.fish && state.mode === 'fight') {
    drawFishTag(ctx, state.fish.x, Math.max(120, state.fish.y - 150),
      `${state.fish.species.name} · ${state.fish.kg.toFixed(1)} kg`,
      state.fish.surging > 0 ? 'surging — release!' : 'hold to reel');
  }
  drawMessage(ctx, state);
  drawTensionMeter(ctx, state);
  drawPowerMeter(ctx, state);
  drawLandedCard(ctx, state);
  drawShopAndLog(ctx, state);
  drawTitlePanel(ctx, state);
  drawBottomStrip(ctx, state);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

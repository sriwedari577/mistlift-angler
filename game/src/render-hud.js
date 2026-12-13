// render-hud.js — interface at the edges, never over the fishing water:
// top status bar, spot/time/gear chips, prompt pill, tension and power
// meters, bite marker, landed card, and the logbook + tackle shop panel.
import { SPOTS, TIMES } from './spots.js';
import { GEAR_SHELVES, currentGear, gearSummary } from './gear.js';
import { dayWorthCoins } from './state.js';
import { castLanding } from './cast.js';
import { unsoldCoins } from './shop.js';
import { logLines, daySummary } from './logbook.js';
import { drawFish, fishDisplaySize } from './render-fish.js';
import { speciesById } from './species.js';
import { tensionZone } from './reel.js';
const INK = '#f7ecd2', DIM = '#c9d4e2', AMBER = '#ffc46b', PANEL = 'rgba(13,24,38,0.9)';
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || PANEL; ctx.strokeStyle = 'rgba(255,196,107,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color || INK; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.font = `${weight || 700} ${size}px ${font || 'Verdana, Geneva, sans-serif'}`;
  ctx.fillText(str, x, y);
}
export function hudButtons(state) {
  const btns = [];
  if (state.mode === 'title') btns.push({ id: 'start', x: 520, y: 566, w: 240, h: 52 });
  if (state.mode === 'ready') {
    SPOTS.forEach((s, i) => btns.push({ id: `spot:${i}`, x: 16 + i * 140, y: 66, w: 132, h: 36 }));
    TIMES.forEach((t, i) => btns.push({ id: `time:${i}`, x: 16 + i * 140, y: 110, w: 132, h: 36 }));
    GEAR_SHELVES.forEach((s, i) => btns.push({ id: `gear:${s.key}`, x: 704 + i * 188, y: 66, w: 180, h: 36 }));
  }
  if (state.mode === 'ready') btns.push({ id: 'shop', x: 1108, y: 660, w: 156, h: 46 });
  if (state.mode === 'shop') {
    btns.push({ id: 'sell', x: 596, y: 512, w: 280, h: 44 });
    btns.push({ id: 'nextDay', x: 596, y: 566, w: 648, h: 50 });
    GEAR_SHELVES.forEach((shelf, si) => shelf.items.forEach((item, ii) =>
      btns.push({ id: `buy:${shelf.key}:${ii}`, x: 900 + ii * 116, y: 196 + si * 104, w: 108, h: 76 })));
    if (state.castsLeft > 0) btns.push({ id: 'closeShop', x: 1156, y: 84, w: 72, h: 36 });
  }
  if (state.mode === 'landed') btns.push({ id: 'continue', x: 530, y: 452, w: 220, h: 48 });
  return btns;
}
function drawButton(ctx, b, label, active, sub) {
  panel(ctx, b.x, b.y, b.w, b.h, active ? 'rgba(146,84,32,0.94)' : PANEL);
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 9 : 0), b.w < 140 ? 15 : 17, active ? '#fff3d6' : INK, 'center');
  if (sub) text(ctx, sub, b.x + b.w / 2, b.y + b.h / 2 + 13, 12, DIM, 'center', 600);
}
export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,18,30,0.92)'; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 56, 1280, 3);
  text(ctx, 'MISTLIFT ANGLER', 18, 29, 21, AMBER, 'left', 900, 'Georgia, serif');
  text(ctx, `${SPOTS[state.spotIdx].name} · ${TIMES[state.timeIdx].name}`, 252, 29, 17, INK);
  text(ctx, `Day ${state.day} · ${state.castsLeft} casts left`, 640, 29, 17, INK, 'center');
  const worth = dayWorthCoins(state);
  text(ctx, `Caught ${state.caught.length}   Coins ${state.coins}   Day worth ${worth}/${state.goalCoins}c`, 1262, 29, 17, AMBER, 'right');
}
export function drawTitleBanner(ctx, state) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,16,28,0.75)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  text(ctx, 'MISTLIFT ANGLER', 34, 108, 52, '#fff3d6', 'left', 900, 'Georgia, serif');
  text(ctx, 'Hook the dawn leapers before the mist lifts —', 38, 150, 22, '#ffe1ae', 'left', 700, 'Georgia, serif');
  text(ctx, 'every catch weighed, logged and sold.', 38, 180, 22, '#ffe1ae', 'left', 700, 'Georgia, serif');
  ctx.restore();
}
export function drawChips(ctx, state) {
  if (state.mode !== 'ready' || state.poster) return;
  const btns = hudButtons(state);
  SPOTS.forEach((s, i) => drawButton(ctx, btns[i], `${i + 1} ${s.name}`, i === state.spotIdx));
  TIMES.forEach((t, i) => drawButton(ctx, btns[4 + i], t.name, i === state.timeIdx));
  const gear = currentGear(state);
  GEAR_SHELVES.forEach((shelf, i) => drawButton(ctx, btns[8 + i], gear[shelf.key].name, false));
  text(ctx, `${SPOTS[state.spotIdx].hint} · ${TIMES[state.timeIdx].hint} — click chips or keys 1-4 / Q W E R, gear chips cycle owned gear`, 16, 164, 15, '#fff3d6');
}
export function drawPrompt(ctx, state) {
  if (!state.prompt || state.mode === 'shop' || state.mode === 'title') return;
  const w = Math.min(880, 30 + state.prompt.length * 9.4);
  const y = state.mode === 'ready' ? 184 : 68; // ready chips own the top rows
  panel(ctx, 640 - w / 2, y, w, 40, 'rgba(13,24,38,0.82)');
  text(ctx, state.prompt, 640, y + 21, 18, '#fff3d6', 'center');
}
export function drawMessage(ctx, state) {
  if (state.messageT <= 0 || !state.message) return;
  ctx.save(); ctx.shadowColor = 'rgba(10,16,28,0.8)'; ctx.shadowBlur = 12;
  text(ctx, state.message, 640, 196, 44, '#fff3d6', 'center', 900, 'Georgia, serif');
  if (state.messageSub) text(ctx, state.messageSub, 640, 236, 20, AMBER, 'center');
  ctx.restore();
}
export function drawTensionMeter(ctx, state) {
  if (state.mode !== 'fight' && !state.poster) return;
  if (!state.fish && !state.poster) return;
  const cap = currentGear(state).line.tensionCap;
  const frac = state.fish ? Math.min(1, state.fish.tension / cap) : 0.78;
  const x = 420, y = 598, w = 440, h = 24;
  panel(ctx, x - 16, y - 32, w + 32, 80, 'rgba(13,24,38,0.84)');
  const zone = state.fish ? tensionZone(state) : 'tight';
  text(ctx, `LINE TENSION — ${zone === 'danger' ? 'EASE OFF!' : zone === 'tight' ? 'SURGE! RELEASE' : zone === 'slack' ? 'TOO SLACK!' : 'HOLD TO REEL'}`, x, y - 17, 17, zone === 'danger' ? '#ff8a7a' : AMBER);
  const zones = [[0, 14 / cap, '#5b8fd6'], [14 / cap, 0.62, '#58b368'], [0.62, 0.86, '#e8a33d'], [0.86, 1, '#d64533']];
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.globalAlpha = 0.45; ctx.fillRect(x + a * w, y, (b - a) * w, h); }
  ctx.globalAlpha = 1;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.62, '#ffc46b'); grad.addColorStop(1, '#ff5a4a');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(x, y, Math.max(8, frac * w), h, 6); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  text(ctx, 'slack = escapes', x, y + h + 12, 12, DIM);
  text(ctx, `snap at ${cap}`, x + w, y + h + 12, 12, DIM, 'right');
  if (state.fish) text(ctx, `${Math.max(0, Math.round(state.fish.dist * 38))} m to the dock`, x + w, y - 17, 14, DIM, 'right');
}
export function drawPowerMeter(ctx, state) {
  if (state.mode !== 'charge') return;
  const x = 400, y = 592, w = 520, h = 26;
  panel(ctx, x - 16, y - 34, w + 32, 72, 'rgba(13,24,38,0.88)');
  text(ctx, 'CAST POWER — full power reaches the ring, soft lands short', x, y - 17, 17, AMBER);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,196,107,0.5)'; ctx.fillRect(x + w * 0.72, y, w * 0.24, h);
  ctx.fillStyle = '#7fd0e0'; ctx.beginPath(); ctx.roundRect(x, y, state.power * w, h, 6); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
export function drawAimRing(ctx, state) {
  if (state.mode !== 'ready' && state.mode !== 'charge') return;
  const { x, y } = state.aim, pulse = 1 + Math.sin(state.t * 4) * 0.08;
  ctx.strokeStyle = 'rgba(255,243,214,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y, 44 * pulse, 15 * pulse, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,196,107,0.9)';
  ctx.beginPath(); ctx.ellipse(x, y, 24 * pulse, 8 * pulse, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  text(ctx, 'aim', x, y - 30, 14, '#fff3d6', 'center');
  if (state.mode === 'charge') { // where this power will actually land
    const land = castLanding(state);
    ctx.strokeStyle = 'rgba(127,208,224,0.95)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(land.x, land.y, 30, 10, 0, 0, 7); ctx.stroke();
    text(ctx, 'landing', land.x, land.y - 24, 13, '#bfeaf2', 'center');
  }
}
export function drawBiteMarker(ctx, state) {
  if (!state.bobber || !state.bite) return;
  const { x, y } = state.bobber;
  if (state.bite.phase === 'take') {
    const bounce = Math.abs(Math.sin(state.t * 10)) * 8;
    ctx.fillStyle = '#d64533'; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y - 74 - bounce, 27, 0, 7); ctx.fill(); ctx.stroke();
    text(ctx, '!', x, y - 73 - bounce, 38, '#fff', 'center', 900);
    panel(ctx, x - 118, y - 138 - bounce, 236, 38, 'rgba(146,32,22,0.94)');
    text(ctx, 'STRIKE!  SPACE / CLICK', x, y - 118 - bounce, 19, '#fff3d6', 'center', 900);
    // shrinking window ring around the bobber
    const f = Math.max(0, state.bite.windowT / state.bite.windowMax);
    ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 30 + f * 46, 10 + f * 15, 0, 0, 7); ctx.stroke();
  } else if (state.bite.dipT > 0) {
    text(ctx, 'nibble…', x + 34, y - 34, 16, 'rgba(255,243,214,0.9)', 'left', 700, 'Georgia, serif');
  }
}
export function drawFishTag(ctx, x, y, label, sub) {
  const w = Math.max(190, label.length * 11 + 36, (sub ? sub.length * 8.4 + 32 : 0));
  panel(ctx, x - w / 2, y, w, sub ? 58 : 40, 'rgba(13,24,38,0.88)');
  text(ctx, label, x, y + (sub ? 19 : 21), 19, '#fff3d6', 'center', 900);
  if (sub) text(ctx, sub, x, y + 42, 15, AMBER, 'center');
}
export function drawLandedCard(ctx, state) {
  if (state.mode !== 'landed' || !state.landed) return;
  const c = state.landed, species = speciesById(c.speciesId);
  panel(ctx, 400, 150, 480, 366);
  text(ctx, c.trophy ? 'TROPHY CATCH!' : 'CAUGHT!', 640, 188, 30, AMBER, 'center', 900, 'Georgia, serif');
  drawFish(ctx, species, 640, 268, fishDisplaySize(c.kg) * 0.92, -0.12, false, state.t);
  text(ctx, c.name, 640, 352, 30, '#fff3d6', 'center', 900, 'Georgia, serif');
  text(ctx, `${c.kg.toFixed(1)} kg   ·   worth ${c.coins} coins`, 640, 390, 22, AMBER, 'center');
  text(ctx, `Logged: catch #${state.caught.length} today · day worth ${dayWorthCoins(state)}c`, 640, 420, 16, DIM, 'center');
  const btn = hudButtons(state).find((b) => b.id === 'continue');
  if (btn) drawButton(ctx, btn, state.castsLeft > 0 ? 'CAST AGAIN' : 'TO THE SHOP', true);
}
export function drawBottomStrip(ctx, state) {
  ctx.fillStyle = 'rgba(10,18,30,0.94)'; ctx.fillRect(0, 648, 1280, 72);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 648, 1280, 3);
  text(ctx, "TODAY'S LOG", 18, 672, 16, AMBER, 'left', 900);
  const summary = daySummary(state);
  text(ctx, `${summary.count} caught · worth ${summary.worth}c${summary.count > (state.mode === 'shop' ? 3 : 4) ? ' · latest shown' : ''}`, 18, 698, 15, DIM);
  const entries = logLines(state, state.mode === 'shop' ? 3 : 4);
  if (!entries.length) text(ctx, 'No catch yet — the mist is waiting.', 280, 684, 17, DIM);
  entries.forEach((c, i) => {
    const x = 280 + i * 198;
    const species = speciesById(c.speciesId);
    drawFish(ctx, species, x + 34, 684, 44, 0, false, state.t + i);
    text(ctx, c.name, x + 76, 672, 15, INK);
    text(ctx, `${c.kg.toFixed(1)} kg · ${c.coins}c`, x + 76, 696, 14, AMBER);
  });
  if (state.mode === 'ready') {
    const btn = hudButtons(state).find((b) => b.id === 'shop');
    if (btn) drawButton(ctx, btn, 'LOG & SHOP', false);
  } else if (state.mode === 'shop' || state.mode === 'title') {
    text(ctx, gearSummary(state), 1262, 684, 15, DIM, 'right');
  }
}
export function drawShopAndLog(ctx, state) {
  if (state.mode !== 'shop') return;
  panel(ctx, 572, 68, 696, 566);
  text(ctx, `Day ${state.day} logbook & tackle shop`, 596, 100, 27, '#fff3d6', 'left', 900, 'Georgia, serif');
  const close = hudButtons(state).find((b) => b.id === 'closeShop');
  if (close) drawButton(ctx, close, 'BACK', false);
  const summary = daySummary(state);
  text(ctx, `${summary.count} caught · day worth ${summary.worth}c · goal ${state.goalCoins}c ${summary.worth >= state.goalCoins ? '— GOAL MET!' : ''} · purse ${state.coins} coins`,
    596, 134, 17, AMBER);
  text(ctx, 'CATCH LOG — weighed & valued', 596, 166, 15, DIM, 'left', 900);
  const entries = logLines(state, 7);
  if (!entries.length) text(ctx, 'Nothing logged yet today.', 596, 202, 16, DIM);
  entries.forEach((c, i) => {
    const y = 196 + i * 42, species = speciesById(c.speciesId);
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)';
    ctx.beginPath(); ctx.roundRect(596, y - 18, 280, 38, 8); ctx.fill();
    drawFish(ctx, species, 632, y + 1, 40, 0, false, state.t + i * 1.3);
    text(ctx, `${c.name}${c.trophy ? ' ★' : ''}`, 668, y - 7, 15, INK);
    text(ctx, `${c.kg.toFixed(1)} kg · ${c.coins}c · ${c.time}${c.sold ? ' · sold' : ''}`, 668, y + 12, 13, AMBER);
  });
  const sell = hudButtons(state).find((b) => b.id === 'sell');
  const unsold = unsoldCoins(state);
  if (sell) drawButton(ctx, sell, unsold ? `SELL CATCH +${unsold}c` : 'CATCH SOLD', unsold > 0);
  text(ctx, 'TACKLE — gear changes the cast', 900, 166, 15, DIM, 'left', 900);
  const btns = hudButtons(state);
  GEAR_SHELVES.forEach((shelf, si) => {
    text(ctx, shelf.label, 900, 184 + si * 104, 13, AMBER, 'left', 900);
    shelf.items.forEach((item, ii) => {
      const b = btns.find((x) => x.id === `buy:${shelf.key}:${ii}`);
      const owned = state.owned[shelf.key][ii], equipped = state.gear[shelf.key] === ii;
      panel(ctx, b.x, b.y, b.w, b.h, equipped ? 'rgba(146,84,32,0.95)' : 'rgba(24,40,60,0.95)');
      const words = item.name.split(' ');
      text(ctx, words.slice(0, -1).join(' ') || item.name, b.x + b.w / 2, b.y + 17, 14, INK, 'center');
      text(ctx, words[words.length - 1], b.x + b.w / 2, b.y + 35, 14, INK, 'center');
      text(ctx, equipped ? 'EQUIPPED' : owned ? 'equip' : `${item.price} coins`, b.x + b.w / 2, b.y + 58, 13,
        equipped ? '#ffe1ae' : owned ? '#9fd6a4' : AMBER, 'center', 900);
    });
  });
  text(ctx, 'Rod=reach+window · Line=tension cap · Lure=who bites', 900, 508, 13, DIM);
  text(ctx, gearSummary(state), 900, 532, 14, INK);
  const next = hudButtons(state).find((b) => b.id === 'nextDay');
  if (next) drawButton(ctx, next, `START DAY ${state.day + 1} — 10 casts, goal ${150 + state.day * 90}c`, true);
}
export function drawTitlePanel(ctx, state) {
  if (state.mode !== 'title') return;
  panel(ctx, 330, 404, 620, 232);
  text(ctx, 'Choose spot, time and gear. Cast into the ring.', 640, 440, 19, INK, 'center');
  text(ctx, 'Nibbles lie — strike only on the splash. Then hold to reel,', 640, 470, 19, INK, 'center');
  text(ctx, 'ease off on the surge, or the line snaps.', 640, 500, 19, INK, 'center');
  text(ctx, 'Mouse aim · hold SPACE/click to cast & reel · 1-4 spots · Q W E R times · M mute', 640, 534, 15, DIM, 'center');
  if (state.lifetimeCaught > 0) text(ctx, `Saved progress: day ${state.day} · ${state.lifetimeCaught} lifetime catches · best ${state.bestKg.toFixed(1)} kg · ${state.coins} coins`, 640, 556, 14, AMBER, 'center');
  const btn = hudButtons(state).find((b) => b.id === 'start');
  if (btn) drawButton(ctx, btn, 'START FISHING', true);
}

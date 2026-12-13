// render-sky-water.js — sky gradient, sun/moon, hills, mist, water with
// reflections and shimmer, plus spot scenery: dock, reeds, stones, lanterns.
import { SPOTS, TIMES } from './spots.js';
import { VIEW } from './state.js';
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function drawSkyAndWater(ctx, state) {
  const time = TIMES[state.timeIdx], spot = SPOTS[state.spotIdx];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 40);
  time.sky.forEach((c, i) => sky.addColorStop(i / (time.sky.length - 1), c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 2);
  if (state.timeIdx === 3) { // stars
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    for (let i = 0; i < 90; i++) { const x = hash(i) * 1280, y = hash(i + 99) * 240; ctx.fillRect(x, y, hash(i + 7) > 0.8 ? 2.4 : 1.4, 1.4); }
  }
  // sun / moon with halo
  const s = time.sun;
  const halo = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.r * 4.2);
  halo.addColorStop(0, 'rgba(255,220,160,0.55)'); halo.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4.2, 0, 7); ctx.fill();
  ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
  if (state.timeIdx === 3) { ctx.fillStyle = 'rgba(190,198,220,0.5)'; ctx.beginPath(); ctx.arc(s.x - 10, s.y - 6, 6, 0, 7); ctx.arc(s.x + 12, s.y + 10, 4, 0, 7); ctx.fill(); }
  // far hills + pine silhouettes
  ctx.fillStyle = state.timeIdx === 1 ? 'rgba(70,110,95,0.75)' : 'rgba(38,44,74,0.85)';
  ctx.beginPath(); ctx.moveTo(0, VIEW.horizon);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, VIEW.horizon - 34 - hash(x) * 74 - Math.sin(x * 0.004) * 22);
  ctx.lineTo(1280, VIEW.horizon); ctx.closePath(); ctx.fill();
  ctx.fillStyle = state.timeIdx === 1 ? 'rgba(44,84,66,0.9)' : 'rgba(24,30,54,0.95)';
  for (let i = 0; i < 46; i++) {
    const x = hash(i + 300) * 1280, h = 26 + hash(i + 301) * 42, y = VIEW.horizon - 4 - hash(i + 302) * 26;
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - h * 0.24, y); ctx.lineTo(x + h * 0.24, y); ctx.closePath(); ctx.fill();
  }
  // birds at dawn/dusk
  if (state.timeIdx === 0 || state.timeIdx === 2) {
    ctx.strokeStyle = 'rgba(30,28,48,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = 560 + i * 74 + Math.sin(state.t * 0.4 + i) * 12, by = 120 + (i % 3) * 26 + Math.sin(state.t * 2 + i * 2) * 4;
      const flap = Math.sin(state.t * 7 + i * 1.7) * 5;
      ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
    }
  }
  // water body
  const water = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  water.addColorStop(0, time.water[0]); water.addColorStop(0.35, spot.waterTint); water.addColorStop(1, time.water[1]);
  ctx.fillStyle = water; ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // sun/moon reflection column
  for (let i = 0; i < 34; i++) {
    const y = VIEW.horizon + 8 + i * 11.5, wob = Math.sin(state.t * 1.6 + i * 1.3) * (6 + i * 0.8);
    const w = 44 + i * 5.2 + hash(i + 500) * 54;
    ctx.fillStyle = state.timeIdx === 3 ? 'rgba(230,238,255,0.13)' : 'rgba(255,205,140,0.20)';
    ctx.beginPath(); ctx.ellipse(s.x + wob, y, w / 2, 2.6, 0, 0, 7); ctx.fill();
  }
  // shimmering wavelets
  ctx.lineWidth = 2;
  for (let i = 0; i < 110; i++) {
    const x = hash(i + 700) * 1280, y = VIEW.horizon + 14 + hash(i + 701) * 360;
    const len = 14 + hash(i + 702) * 42, drift = Math.sin(state.t * 1.2 + i) * 7;
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + hash(i + 703) * 0.13})`;
    ctx.beginPath(); ctx.moveTo(x + drift, y); ctx.lineTo(x + drift + len, y); ctx.stroke();
  }
  // drifting mist bands (dawn especially)
  const mistA = state.timeIdx === 0 ? 0.34 : state.timeIdx === 3 ? 0.14 : 0.1;
  for (let i = 0; i < 4; i++) {
    const y = VIEW.horizon + 6 + i * 44, off = Math.sin(state.t * 0.14 + i * 2.1) * 60;
    const g = ctx.createLinearGradient(0, y - 16, 0, y + 16);
    g.addColorStop(0, 'rgba(255,244,230,0)'); g.addColorStop(0.5, `rgba(255,244,230,${mistA - i * 0.05})`); g.addColorStop(1, 'rgba(255,244,230,0)');
    ctx.fillStyle = g; ctx.fillRect(-80 + off, y - 16, 1440, 32);
  }
}
export function drawSpotScenery(ctx, state) {
  const spot = SPOTS[state.spotIdx];
  if (spot.scenery === 'reeds' || spot.scenery === 'dock') drawReeds(ctx, state, spot.scenery === 'reeds' ? 1 : 0.3);
  if (spot.scenery === 'stones') drawStones(ctx, state);
  if (spot.scenery === 'lanterns') drawLanterns(ctx, state);
  drawDock(ctx, state);
}
function drawReeds(ctx, state, density) {
  ctx.lineCap = 'round';
  const clusters = Math.floor(26 * density) + 6;
  for (let i = 0; i < clusters; i++) {
    const baseX = 430 + hash(i + 900) * 830, baseY = 690 - hash(i + 901) * 60;
    if (baseX > 540 && baseX < 1130 && hash(i + 902) > 0.12) continue; // keep the cast lane open
    for (let j = 0; j < 5; j++) {
      const x = baseX + (j - 2) * 7, h = 90 + hash(i * 7 + j) * 110;
      const sway = Math.sin(state.t * 1.1 + i + j) * 6;
      ctx.strokeStyle = j % 2 ? '#3f6b45' : '#55804e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, baseY); ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h); ctx.stroke();
      ctx.fillStyle = '#7a5a35'; ctx.beginPath(); ctx.ellipse(x + sway, baseY - h - 8, 4.5, 15, sway * 0.02, 0, 7); ctx.fill();
    }
  }
}
function drawStones(ctx, state) {
  for (let i = 0; i < 9; i++) {
    const x = 500 + i * 92 + hash(i + 950) * 30, y = 660 - hash(i + 951) * 46, r = 30 + hash(i + 952) * 34;
    if (i > 1 && i < 7 && hash(i) > 0.4) continue;
    ctx.fillStyle = '#6d7285'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, Math.PI, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.42, r * 0.16, -0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 4, r + 9 + Math.sin(state.t * 2 + i) * 3, 7, 0, 0, 7); ctx.stroke();
  }
}
function drawLanterns(ctx, state) {
  const posts = [470, 1216];
  for (const x of posts) {
    ctx.fillStyle = '#2c2118'; ctx.fillRect(x - 5, 392, 10, 250);
    ctx.fillRect(x - 5, 392, x < 640 ? 58 : -48, 8);
    const lx = x + (x < 640 ? 52 : -52), ly = 428 + Math.sin(state.t * 1.4 + x) * 3;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 88);
    glow.addColorStop(0, 'rgba(255,196,92,0.48)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 88, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.ellipse(lx, ly, 15, 20, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(lx, ly, 15, 20, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 15, ly); ctx.lineTo(lx + 15, ly); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = 'rgba(255,205,120,0.28)';
      ctx.beginPath(); ctx.ellipse(lx + Math.sin(state.t * 2 + i * 2) * 12, 560 + i * 18, 20 - i, 2.4, 0, 0, 7); ctx.fill();
    }
  }
}
function drawDock(ctx, state) {
  const y = VIEW.dockY;
  ctx.fillStyle = 'rgba(10,20,30,0.35)';
  ctx.beginPath(); ctx.ellipse(180, y + 66, 250, 20, 0, 0, 7); ctx.fill();
  for (const px of [36, 150, 264, 352]) {
    ctx.fillStyle = '#4a3626'; ctx.fillRect(px, y + 8, 20, 118);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(px, y + 8, 5, 118);
  }
  for (let i = 0; i < 6; i++) {
    const px = -10 + i * 68;
    ctx.fillStyle = i % 2 ? '#7d5a3c' : '#8a6544';
    ctx.beginPath(); ctx.roundRect(px, y - 4, 64, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(46,30,18,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px + 8, y + 6); ctx.lineTo(px + 56, y + 6); ctx.stroke();
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(px + 10, y + 6, 2.4, 0, 7); ctx.arc(px + 54, y + 6, 2.4, 0, 7); ctx.fill();
  }
  // bucket + tackle box on the dock: the day's tools, always in frame
  ctx.fillStyle = '#b5523c'; ctx.beginPath(); ctx.moveTo(86, y - 34); ctx.lineTo(126, y - 34); ctx.lineTo(120, y - 4); ctx.lineTo(92, y - 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7e3826'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(106, y - 34, 19, Math.PI, 7); ctx.stroke();
  ctx.fillStyle = '#3f6b5a'; ctx.beginPath(); ctx.roundRect(292, y - 30, 58, 26, 5); ctx.fill();
  ctx.fillStyle = '#d9c48a'; ctx.fillRect(314, y - 22, 14, 7);
  // hanging lantern on a dock post
  ctx.fillStyle = '#4a3626'; ctx.fillRect(18, y - 128, 9, 128);
  const glow = ctx.createRadialGradient(52, y - 104, 2, 52, y - 104, 74);
  glow.addColorStop(0, 'rgba(255,196,92,0.5)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(52, y - 104, 74, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.ellipse(52, y - 104, 11, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(52, y - 104, 11, 15, 0, 0, 7); ctx.stroke();
}
export function drawRipplesAndSplashes(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${r.a})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${r.a * 0.55})`;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.19, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,250,255,0.92)';
  for (const p of state.splashes) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.1, 0, 7); ctx.fill(); }
}

// render-angler.js — the angler on the dock, a rod that bends under load,
// and the line: slack lines sag, tight lines straighten and redden.
import { VIEW } from './state.js';
import { ROD_BASE, rodTip } from './cast.js';
export function drawLine(ctx, from, to, tensionFrac) {
  const sag = Math.max(0, 1 - tensionFrac * 1.5) * 90;
  const midX = (from.x + to.x) / 2, midY = (from.y + to.y) / 2 + sag;
  ctx.strokeStyle = tensionFrac > 0.86 ? '#ff5a4a' : tensionFrac > 0.62 ? '#ffb35c' : 'rgba(245,248,255,0.92)';
  ctx.lineWidth = tensionFrac > 0.62 ? 3 : 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y); ctx.stroke();
}
export function drawBobber(ctx, state) {
  const b = state.bobber; if (!b) return;
  const dip = state.bite && state.bite.dipT > 0 ? 7 : Math.sin(state.t * 2.4) * 2.5;
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, 17, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(b.x, b.y + dip, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#d64533'; ctx.beginPath(); ctx.arc(b.x, b.y + dip, 9, Math.PI, 7); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.fillRect(b.x - 1.6, b.y + dip - 20, 3.2, 12);
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(b.x, b.y + dip - 21, 3.6, 0, 7); ctx.fill();
}
export function drawAnglerAndRod(ctx, state, bend) {
  const feetY = VIEW.dockY - 4, hipX = 214, hipY = feetY - 74;
  const lean = bend * 13, shoulderX = hipX + 8 + lean, shoulderY = hipY - 62;
  const headX = shoulderX + 5, headY = shoulderY - 30;
  const tip = rodTip(state, bend);
  const handX = ROD_BASE.x + lean * 0.5, handY = ROD_BASE.y + bend * 14;
  ctx.lineCap = 'round';
  // legs + boots
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(hipX - 4, hipY); ctx.lineTo(hipX - 20, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 8, hipY); ctx.lineTo(hipX + 30, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.roundRect(hipX - 38, feetY - 9, 30, 10, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(hipX + 18, feetY - 9, 32, 10, 4); ctx.fill();
  // coat body
  ctx.fillStyle = '#c95f3a';
  ctx.beginPath();
  ctx.moveTo(hipX - 21, hipY + 16);
  ctx.quadraticCurveTo(hipX - 26, shoulderY + 8, shoulderX - 15, shoulderY - 6);
  ctx.quadraticCurveTo(shoulderX + 16, shoulderY - 12, shoulderX + 20, shoulderY + 12);
  ctx.quadraticCurveTo(hipX + 26, hipY + 4, hipX + 20, hipY + 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a2c'; ctx.fillRect(hipX - 20, hipY + 4, 42, 9);
  ctx.fillStyle = '#f2d492'; ctx.fillRect(shoulderX - 2, shoulderY + 14, 5, 5); ctx.fillRect(shoulderX - 2, shoulderY + 30, 5, 5);
  // scarf
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(shoulderX - 10, shoulderY - 8);
  ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 12 + Math.sin(state.t * 2.2) * 3, shoulderX - 40, shoulderY + 38); ctx.stroke();
  // head + wide hat
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(headX, headY, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath(); ctx.ellipse(headX + 2, headY - 11, 31, 7.5, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(headX + 2, headY - 12, 17, Math.PI, 7); ctx.fill();
  ctx.fillStyle = '#c95f3a'; ctx.fillRect(headX - 15, headY - 16, 34, 6);
  ctx.fillStyle = '#24303e'; ctx.beginPath(); ctx.arc(headX + 10, headY + 1, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,30,0.8)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(headX + 8, headY + 7, 6, 0.3, 1.7); ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#c95f3a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(shoulderX + 8, shoulderY + 8); ctx.quadraticCurveTo(shoulderX + 38, shoulderY + 34, handX - 4, handY - 2); ctx.stroke();
  ctx.strokeStyle = '#b5523c';
  ctx.beginPath(); ctx.moveTo(shoulderX + 2, shoulderY + 18); ctx.quadraticCurveTo(shoulderX + 30, shoulderY + 52, handX - 22, handY + 16); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX - 2, handY - 2, 7.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(handX - 22, handY + 16, 7, 0, 7); ctx.fill();
  // rod: cork grip, reel, blank bending toward the fish
  ctx.strokeStyle = '#8a6544'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(handX - 34, handY + 24); ctx.lineTo(handX + 8, handY - 6); ctx.stroke();
  ctx.fillStyle = '#3a4656'; ctx.beginPath(); ctx.arc(handX - 8, handY + 16, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9c48a'; ctx.beginPath(); ctx.arc(handX - 8, handY + 16, 5, 0, 7); ctx.fill();
  const ctrlX = (handX + tip.x) / 2 + 26, ctrlY = (handY + tip.y) / 2 - 44 + bend * 66;
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(handX + 4, handY - 4); ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(handX + 4, handY - 6); ctx.quadraticCurveTo(ctrlX, ctrlY - 3, tip.x, tip.y - 2); ctx.stroke();
  for (const t of [0.38, 0.62, 0.84]) { // line guides
    const gx = (1 - t) * (1 - t) * (handX + 4) + 2 * (1 - t) * t * ctrlX + t * t * tip.x;
    const gy = (1 - t) * (1 - t) * (handY - 4) + 2 * (1 - t) * t * ctrlY + t * t * tip.y;
    ctx.strokeStyle = '#d9c48a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx, gy + 5, 4.6, 0, 7); ctx.stroke();
  }
  return tip;
}

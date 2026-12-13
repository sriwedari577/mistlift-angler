// render-fish.js — each species drawn from its own silhouette data: body
// depth, tail size, colours and pattern (stripes, spots, band, glow).
// Anatomy pass: tapered snout, forked tail, swept dorsal with fin rays,
// anal + pectoral fins, lateral line, scale arcs, gill plate, real eye.
export function drawFish(ctx, species, x, y, size, angle, flip, t) {
  const L = size * species.len, D = size * species.depth;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.scale(flip ? -1 : 1, 1);
  if (species.pattern === 'glow') {
    const glowR = Math.min(96, L * 0.8);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
    g.addColorStop(0, 'rgba(255,215,106,0.34)'); g.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, glowR, 0, 7); ctx.fill();
  }
  const wag = Math.sin((t || 0) * 9 + x * 0.02) * D * 0.14;
  const tailLen = L * (0.16 + species.tail * 0.42); // forked caudal, not a paddle
  const tailSpread = D * (1.05 + species.tail * 0.55);
  ctx.fillStyle = species.fin;
  // forked tail fin: two lobes with a notch between them
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, -D * 0.16);
  ctx.quadraticCurveTo(-L * 0.44 - tailLen * 0.55, -tailSpread * 0.72 + wag,
    -L * 0.44 - tailLen, -tailSpread + wag);
  ctx.quadraticCurveTo(-L * 0.44 - tailLen * 0.52, -tailSpread * 0.18 + wag * 0.6,
    -L * 0.44 - tailLen * 0.62, wag * 0.5);
  ctx.quadraticCurveTo(-L * 0.44 - tailLen * 0.52, tailSpread * 0.18 + wag * 0.6,
    -L * 0.44 - tailLen, tailSpread + wag);
  ctx.quadraticCurveTo(-L * 0.44 - tailLen * 0.55, tailSpread * 0.72 + wag,
    -L * 0.44, D * 0.16);
  ctx.quadraticCurveTo(-L * 0.4, 0, -L * 0.44, -D * 0.16);
  ctx.fill();
  // tail fin rays
  ctx.strokeStyle = 'rgba(20,26,38,0.28)'; ctx.lineWidth = Math.max(1, size * 0.011);
  for (const f of [-0.78, -0.4, 0.4, 0.78]) {
    ctx.beginPath(); ctx.moveTo(-L * 0.45, wag * 0.4);
    ctx.quadraticCurveTo(-L * 0.44 - tailLen * 0.55, tailSpread * f * 0.7 + wag,
      -L * 0.44 - tailLen * 0.92, tailSpread * f + wag);
    ctx.stroke();
  }
  // swept dorsal fin (low, triangular, raked back — never a blob)
  const dorsalH = D * (species.id === 'thornfin' ? 0.66 : species.id === 'lanterneel' ? 0.22 : 0.36);
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.2, -D * 0.66);
  ctx.quadraticCurveTo(L * 0.02, -D * 0.86 - dorsalH, -L * 0.16, -D * 0.84 - dorsalH * 0.3);
  ctx.quadraticCurveTo(-L * 0.26, -D * 0.6, -L * 0.3, -D * 0.5);
  ctx.quadraticCurveTo(-L * 0.05, -D * 0.8, L * 0.2, -D * 0.66);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,38,0.18)';
  for (let i = 0; i < 4; i++) {
    const fx = L * (0.14 - i * 0.11);
    ctx.beginPath(); ctx.moveTo(fx, -D * 0.74);
    ctx.lineTo(fx - L * 0.07, -D * 0.8 - dorsalH * (0.85 - i * 0.16)); ctx.stroke();
  }
  // anal fin, mirrored small
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.08, D * 0.78);
  ctx.quadraticCurveTo(-L * 0.2, D * 1.18, -L * 0.34, D * 0.62);
  ctx.quadraticCurveTo(-L * 0.18, D * 0.66, -L * 0.08, D * 0.78);
  ctx.fill();
  // body: narrow caudal peduncle, deep mid-body, tapered snout
  const bodyGrad = ctx.createLinearGradient(0, -D, 0, D);
  bodyGrad.addColorStop(0, species.fin);
  bodyGrad.addColorStop(0.34, species.body);
  bodyGrad.addColorStop(0.72, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.47, -D * 0.14);
  ctx.bezierCurveTo(-L * 0.3, -D * 0.86, -L * 0.02, -D * 1.02, L * 0.24, -D * 0.8);
  ctx.bezierCurveTo(L * 0.42, -D * 0.64, L * 0.54, -D * 0.3, L * 0.565, -D * 0.02);
  ctx.bezierCurveTo(L * 0.55, D * 0.3, L * 0.42, D * 0.58, L * 0.24, D * 0.78);
  ctx.bezierCurveTo(-L * 0.04, D * 1.0, -L * 0.32, D * 0.78, -L * 0.47, D * 0.14);
  ctx.quadraticCurveTo(-L * 0.42, 0, -L * 0.47, -D * 0.14);
  ctx.fill();
  // pattern + scales + lateral line, clipped to the body
  ctx.save(); ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = species.fin; ctx.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) {
      const sx = -L * 0.3 + i * L * 0.19;
      ctx.beginPath();
      ctx.moveTo(sx - L * 0.045, -D * 1.1); ctx.lineTo(sx + L * 0.01, -D * 1.1);
      ctx.lineTo(sx + L * 0.075, D * 1.1); ctx.lineTo(sx + L * 0.02, D * 1.1);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = species.fin; ctx.globalAlpha = 0.55;
    const spots = [[-0.3,-0.34,0.15],[-0.08,0.28,0.19],[0.12,-0.44,0.13],[0.3,0.1,0.16],[-0.18,0.52,0.12],[0.0,-0.06,0.14],[-0.36,0.18,0.11]];
    for (const [sx, sy, sr] of spots) { ctx.beginPath(); ctx.arc(sx * L, sy * D, sr * D, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'band') {
    ctx.fillStyle = species.fin; ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(L * 0.1, -D * 1.1); ctx.lineTo(L * 0.19, -D * 1.1);
    ctx.lineTo(L * 0.25, D * 1.1); ctx.lineTo(L * 0.16, D * 1.1);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = '#ffd76a';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-L * 0.36 + i * L * 0.18, Math.sin(i * 2.2) * D * 0.3, D * 0.13, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,215,106,0.9)';
    ctx.beginPath(); ctx.arc(L * 0.44, D * 0.3, D * 0.1, 0, 7); ctx.fill(); // chin lamp
  }
  // scale arcs in offset rows
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = Math.max(1.1, size * 0.013);
  const rows = [-0.45, -0.1, 0.28];
  rows.forEach((ry, ri) => {
    for (let i = 0; i < 5; i++) {
      const cx = -L * 0.34 + i * L * 0.16 + (ri % 2) * L * 0.08;
      ctx.beginPath(); ctx.arc(cx, ry * D, D * 0.23, -1.15, 1.15); ctx.stroke();
    }
  });
  // lateral line
  ctx.strokeStyle = 'rgba(20,26,38,0.22)'; ctx.lineWidth = Math.max(1.2, size * 0.014);
  ctx.setLineDash([size * 0.045, size * 0.035]);
  ctx.beginPath(); ctx.moveTo(-L * 0.44, -D * 0.04);
  ctx.quadraticCurveTo(0, -D * 0.22, L * 0.34, -D * 0.3); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // pectoral fin over the flank, teardrop raked back
  ctx.fillStyle = species.fin; ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(L * 0.22, D * 0.34);
  ctx.quadraticCurveTo(L * 0.04, D * 0.82, -L * 0.06, D * 0.84);
  ctx.quadraticCurveTo(L * 0.06, D * 0.52, L * 0.14, D * 0.3);
  ctx.quadraticCurveTo(L * 0.19, D * 0.26, L * 0.22, D * 0.34);
  ctx.fill(); ctx.globalAlpha = 1;
  // gill plate, eye with highlight, mouth (mouth is where the hook sits)
  ctx.strokeStyle = 'rgba(20,26,38,0.5)'; ctx.lineWidth = Math.max(1.6, size * 0.02);
  ctx.beginPath(); ctx.arc(L * 0.26, -D * 0.02, D * 0.66, -1.12, 1.12); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, size * 0.012);
  ctx.beginPath(); ctx.arc(L * 0.29, -D * 0.02, D * 0.66, -1.12, 1.12); ctx.stroke();
  const eyeR = Math.max(2.4, D * 0.115);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.4, -D * 0.3, eyeR, 0, 7); ctx.fill();
  ctx.fillStyle = '#16202e'; ctx.beginPath(); ctx.arc(L * 0.42, -D * 0.3, eyeR * 0.7, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.445, -D * 0.36, eyeR * 0.26, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,38,0.75)'; ctx.lineWidth = Math.max(1.6, size * 0.02);
  ctx.beginPath(); ctx.arc(L * 0.5, D * 0.1, D * 0.17, 0.5, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(L * 0.565, -D * 0.02); ctx.quadraticCurveTo(L * 0.52, D * 0.06, L * 0.47, D * 0.05); ctx.stroke();
  ctx.restore();
  const mx = (flip ? -1 : 1) * L * 0.565, my = D * 0.05, ca = Math.cos(angle || 0), sa = Math.sin(angle || 0);
  return { mouthX: x + mx * ca - my * sa, mouthY: y + mx * sa + my * ca };
}
export function drawFishShadow(ctx, species, x, y, size, t) {
  ctx.save(); ctx.globalAlpha = 0.52; ctx.translate(x, y + 14); ctx.scale(1, 0.42);
  drawFish(ctx, { ...species, body: '#10222e', belly: '#10222e', fin: '#10222e', pattern: 'plain' }, 0, 0, size, Math.sin(t * 0.9) * 0.08, false, t);
  ctx.restore();
}
export function fishDisplaySize(kg) { return 84 + Math.min(118, kg * 22); }

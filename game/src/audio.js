// audio.js — every sound is synthesized with WebAudio: cast whoosh, bobber
// plip, bite splash, reel clicks, line snap, coin chime, landing thump.
let ctx = null, master = null, muted = false;
export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (err) { ctx = null; }
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
  g.gain.setValueAtTime(gain || 0.12, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g).connect(master); o.start(now); o.stop(now + dur + 0.02);
}
function noiseBurst(dur, gain, filterFreq) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq || 1200;
  const g = ctx.createGain(); g.gain.value = gain || 0.15;
  src.connect(f).connect(g).connect(master); src.start();
}
export function toggleMute() {
  muted = !muted;
  if (master && ctx) master.gain.setValueAtTime(muted ? 0 : 0.9, ctx.currentTime);
  return muted;
}
export const sfx = {
  cast() { noiseBurst(0.35, 0.1, 2400); },
  plip() { tone(520, 0.16, 'sine', 0.12, 180); },
  nibble() { tone(760, 0.07, 'sine', 0.05, 620); },
  bite() { noiseBurst(0.3, 0.22, 900); tone(880, 0.18, 'triangle', 0.14, 1320); },
  hook() { tone(300, 0.14, 'triangle', 0.16, 640); },
  reelClick() { tone(1500, 0.03, 'square', 0.025); },
  snap() { noiseBurst(0.18, 0.25, 3500); tone(1200, 0.25, 'sawtooth', 0.08, 200); },
  escape() { noiseBurst(0.4, 0.14, 700); tone(420, 0.3, 'sine', 0.08, 160); },
  landed() { noiseBurst(0.35, 0.2, 800); tone(392, 0.22, 'triangle', 0.13); setTimeout(() => tone(587, 0.3, 'triangle', 0.13), 110); },
  coin() { tone(1180, 0.09, 'square', 0.06); setTimeout(() => tone(1560, 0.16, 'square', 0.06), 70); },
  buy() { sfx.coin(); setTimeout(() => tone(880, 0.2, 'triangle', 0.1), 150); },
  denied() { tone(180, 0.18, 'square', 0.07, 140); },
};

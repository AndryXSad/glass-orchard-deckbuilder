// Tiny WebAudio synth: no audio files, every sound is an oscillator blip.
let ctx = null;
let muted = false;
export const toggleMute = () => (muted = !muted);
export const isMuted = () => muted;

function tone(freq, dur = 0.12, type = 'triangle', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}
export const sfx = {
  play: () => tone(520, 0.1, 'triangle', 0.07, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(300, 0.12, 'square', 0.05, 60),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.09, -120),
  coin: () => { tone(880, 0.09); setTimeout(() => tone(1320, 0.14), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'sine'), i * 140)),
  turn: () => tone(440, 0.08, 'sine', 0.05, 80),
};

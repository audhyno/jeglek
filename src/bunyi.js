// Bunyi dibuat langsung oleh browser, tanpa berkas suara.
let ac, hidup = true; export const aturSuara = y => { hidup = y; };
const nada = (f, f2, lama, kuat, jenis = 'sine', mulai = 0) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + mulai; o.type = jenis; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + lama); g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + lama); };
const desis = (lama, kuat, saring, mulai = 0) => { const b = ac.createBuffer(1, ac.sampleRate * lama, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = saring; g.gain.value = kuat; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + mulai); };
const DAFTAR = {
  klik: () => { desis(.03, .5, 2600); nada(900, 500, .03, .06, 'square'); }, nyala: () => { desis(.03, .5, 3200); nada(500, 900, .05, .08, 'triangle', .01); },
  jeglek: () => { desis(.05, 1.2, 1800); desis(.09, 1.3, 700, .045); nada(170, 45, .28, .7, 'triangle', .045); nada(420, 60, .5, .12, 'sawtooth', .05); },
  naik: () => { desis(.05, 1, 2200); nada(120, 240, .12, .35, 'triangle', .02); nada(100, 100, .5, .05, 'sawtooth', .1); },
};
export function bunyi(n) { if (!hidup) return; try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); DAFTAR[n](); } catch { /* browser tanpa audio */ } }

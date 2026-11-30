"use client";
// Procedural ambient soundscape: no audio files, nothing to license.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let started = false;

function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  return ctx;
}

function startDrone() {
  const c = ensure();
  if (!c || !master || started) return;
  started = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 700;
  filter.connect(master);
  // A minor-ish suspended chord, slowly detuning
  [55, 82.41, 110, 164.81, 220.0].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? "sine" : "triangle";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0.05 / (i + 1);
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.03;
    const lg = c.createGain();
    lg.gain.value = 0.03 / (i + 1);
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(filter);
    o.start();
    lfo.start();
  });
  const sweep = c.createOscillator();
  sweep.frequency.value = 0.02;
  const sg = c.createGain();
  sg.gain.value = 350;
  sweep.connect(sg).connect(filter.frequency);
  sweep.start();
}

export function setSound(on: boolean) {
  const c = ensure();
  if (!c || !master) return;
  if (on) {
    c.resume();
    startDrone();
    master.gain.setTargetAtTime(0.6, c.currentTime, 0.8);
  } else {
    master.gain.setTargetAtTime(0, c.currentTime, 0.3);
  }
}

export function chime(freq = 880) {
  const c = ensure();
  if (!c || !master || master.gain.value < 0.05) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.15, c.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9);
  o.connect(g).connect(master);
  o.start();
  o.stop(c.currentTime + 1);
}

import { useEffect, useState } from 'react';

const KEY = 'twofold:sound';
const EVENT = 'twofold:sound-change';

let ctx: AudioContext | null = null;

export function soundEnabled() {
  return localStorage.getItem(KEY) !== 'off';
}

export function setSoundEnabled(on: boolean) {
  localStorage.setItem(KEY, on ? 'on' : 'off');
  window.dispatchEvent(new Event(EVENT));
}

export function useSoundEnabled() {
  const [on, setOn] = useState(soundEnabled);
  useEffect(() => {
    const sync = () => setOn(soundEnabled());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return on;
}

function context() {
  if (!soundEnabled()) return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  // Browsers only allow audio after a tap, click or key press; before that the context stays suspended.
  if (!ctx) {
    if (!navigator.userActivation?.hasBeenActive) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx.state === 'closed' ? null : ctx;
}

function bell(ac: AudioContext, freq: number, at: number, gain: number, decay: number) {
  const out = ac.createGain();
  out.gain.setValueAtTime(0, at);
  out.gain.linearRampToValueAtTime(gain, at + 0.012);
  out.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  out.connect(ac.destination);
  [1, 2.76, 5.4].forEach((ratio, i) => {
    const osc = ac.createOscillator();
    const partial = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    partial.gain.value = [1, 0.28, 0.08][i];
    osc.connect(partial).connect(out);
    osc.start(at);
    osc.stop(at + decay + 0.05);
  });
}

export function playDoorway() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime + 0.01;
  const noise = ac.createBuffer(1, ac.sampleRate * 0.9, ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = noise;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(260, t);
  filter.frequency.exponentialRampToValueAtTime(1400, t + 0.8);
  const air = ac.createGain();
  air.gain.setValueAtTime(0, t);
  air.gain.linearRampToValueAtTime(0.035, t + 0.3);
  air.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
  src.connect(filter).connect(air).connect(ac.destination);
  src.start(t);
  bell(ac, 784, t + 0.32, 0.05, 1.6);
  bell(ac, 1175, t + 0.44, 0.03, 1.4);
}

export function playThemeSwitch() {
  const ac = context();
  if (!ac) return;
  const t = ac.currentTime + 0.01;
  bell(ac, 1047, t, 0.04, 0.9);
  bell(ac, 1319, t + 0.09, 0.03, 1);
}

export function playSoft() {
  const ac = context();
  if (!ac) return;
  bell(ac, 880, ac.currentTime + 0.01, 0.022, 0.5);
}

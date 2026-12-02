import type { RpgFloorMusic } from "@/lib/rpg/schema";
import { NOTE_FREQUENCIES } from "./music-presets";

const BGM_MUTE_KEY = "rpg-arcade-bgm-muted";

let bgmCtx: AudioContext | null = null;
let loopTimer: ReturnType<typeof setInterval> | null = null;
let stepIdx = 0;
let activeTrack: RpgFloorMusic | null = null;

function getBgmContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!bgmCtx) bgmCtx = new AudioCtx();
  if (bgmCtx.state === "suspended") {
    bgmCtx.resume().catch(() => {});
  }
  return bgmCtx;
}

export function isMusicMuted(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(BGM_MUTE_KEY) === "1";
}

export function setMusicMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(BGM_MUTE_KEY, muted ? "1" : "0");
  if (muted) {
    stopBgMusic(false);
  } else if (activeTrack) {
    startBgMusic(activeTrack);
  }
}

function playKick(ctx: AudioContext, now: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(135, now);
  osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

function playSnare(ctx: AudioContext, now: number) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(950, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.085);
}

function playStepNote(track: RpgFloorMusic, noteIndex: number) {
  if (isMusicMuted()) return;
  const ctx = getBgmContext();
  if (!ctx) return;

  const step = noteIndex % 8;
  const note = track.notes[noteIndex % track.notes.length];
  const freq = NOTE_FREQUENCIES[note];
  const stepSec = 60 / track.tempoBpm / 2;
  const now = ctx.currentTime;

  // 1. Lead Melody Channel
  if (freq) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = track.waveform;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + stepSec * 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + stepSec);
  }

  // 2. Pro 8-Bit Triangle Sub-Bassline Channel (1 octave below on even steps)
  if (track.bassEnabled && freq && step % 2 === 0) {
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();

    bassOsc.type = "triangle";
    bassOsc.frequency.setValueAtTime(freq * 0.5, now);

    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.048, now + 0.01);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + stepSec * 1.7);

    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);

    bassOsc.start(now);
    bassOsc.stop(now + stepSec * 1.75);
  }

  // 3. Pro Chiptune Percussion Channel
  const pattern = track.drumPattern ?? "none";
  if (pattern === "march") {
    if (step === 0 || step === 4) playKick(ctx, now);
    if (step === 2 || step === 6) playSnare(ctx, now);
  } else if (pattern === "boss_rush") {
    if (step === 0 || step === 3 || step === 4 || step === 7) playKick(ctx, now);
    if (step === 2 || step === 6) playSnare(ctx, now);
  } else if (pattern === "ambient") {
    if (step === 0) playKick(ctx, now);
    if (step === 5) playSnare(ctx, now);
  }
}

export function startBgMusic(track: RpgFloorMusic): void {
  activeTrack = track;
  stopBgMusic(false);
  if (isMusicMuted()) return;

  stepIdx = 0;
  const intervalMs = Math.round((60 / track.tempoBpm / 2) * 1000);
  playStepNote(track, stepIdx);
  stepIdx = (stepIdx + 1) % 8;

  loopTimer = setInterval(() => {
    if (!activeTrack || isMusicMuted()) return;
    playStepNote(activeTrack, stepIdx);
    stepIdx = (stepIdx + 1) % 8;
  }, intervalMs);
}

export function stopBgMusic(clearTrack = true): void {
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  if (clearTrack) {
    activeTrack = null;
  }
}

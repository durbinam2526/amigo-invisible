let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  freq: number,
  duration = 0.09,
  type: OscillatorType = 'triangle',
  gainValue = 0.08,
  muted = false
) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playShotSound(muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  const pitchOffset = 0.92 + Math.random() * 0.16;
  osc.frequency.setValueAtTime(220 * pitchOffset, now);
  osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playHitSound(muted = false) {
  if (muted) return;
  playTone(680 + Math.random() * 90, 0.07, 'sine', 0.1, muted);
}

export function playBoardMoveSound(muted = false) {
  playTone(340, 0.06, 'triangle', 0.07, muted);
}

export function playVictoryFanfare(muted = false) {
  if (muted) return;
  const notes = [440, 554.37, 659.25, 880];
  notes.forEach((n, idx) => {
    setTimeout(() => playTone(n, 0.18, 'triangle', 0.09, muted), idx * 95);
  });
}

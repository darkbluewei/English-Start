// Gentle Web Audio API synthesized sound effects (no external files required)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, volume = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound(enabled = true) {
  if (!enabled) return;
  playTone(540, 0.06, 'sine', 0, 0.04);
}

export function playCorrectSound(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0, 0.08); // C5
  playTone(659.25, 0.14, 'triangle', 0.08, 0.08); // E5
  playTone(783.99, 0.22, 'triangle', 0.16, 0.09); // G5
}

export function playGentleWrongSound(enabled = true) {
  if (!enabled) return;
  // Warm, non-punitive soft wooden tap
  playTone(330, 0.12, 'sine', 0, 0.06);
  playTone(280, 0.16, 'sine', 0.09, 0.05);
}

export function playCelebrationSound(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0, 0.08);
  playTone(659.25, 0.12, 'triangle', 0.09, 0.08);
  playTone(783.99, 0.12, 'triangle', 0.18, 0.08);
  playTone(1046.5, 0.35, 'triangle', 0.27, 0.1);
}

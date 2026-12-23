let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function triggerHaptic(pattern: number | number[] = 120): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked
    }
  }
}

/** Plays a warm retro chime via Web Audio API without external audio files */
export function playChime(type: 'flip' | 'spf' | 'done' | 'start'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notesMap: Record<typeof type, number[]> = {
    start: [440, 554.37],
    flip: [523.25, 659.25, 783.99],
    spf: [587.33, 698.46, 587.33, 880],
    done: [523.25, 659.25, 783.99, 1046.5],
  };

  const notes = notesMap[type];
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.14);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.38);
  });
}

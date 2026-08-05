import { useCallback, useEffect, useRef } from 'react';

/**
 * Tiny Web Audio beeper — no audio assets needed. Respects the mute toggle
 * and dies quietly if the AudioContext is unavailable.
 */
export function useSound(enabled) {
  const ctxRef = useRef(null);
  const enabledRef = useRef(enabled);
  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const beep = useCallback((freq = 880, dur = 0.12, type = 'sine', vol = 0.18) => {
    if (!enabledRef.current) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctxRef.current ??= new AC();
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      /* audio is a nice-to-have; never crash the booth */
    }
  }, []);

  const tick = useCallback(() => beep(760, 0.09, 'sine', 0.15), [beep]);
  const shoot = useCallback(() => beep(1150, 0.28, 'triangle', 0.22), [beep]);
  return { tick, shoot };
}

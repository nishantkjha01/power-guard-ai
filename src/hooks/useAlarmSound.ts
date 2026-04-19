"use client";

import * as React from "react";

/** Repeating subtle beeps while active (e.g. Grid Health). */
export function useRepeatingAlarm(isActive: boolean, muted: boolean) {
  const ctxRef = React.useRef<AudioContext | null>(null);
  const intervalRef = React.useRef<number | null>(null);

  const stop = React.useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (!isActive || muted) {
      stop();
      return;
    }

    const ensureCtx = () => {
      if (!ctxRef.current) ctxRef.current = new AudioContext();
      return ctxRef.current;
    };

    const beepOnce = () => {
      const ctx = ensureCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    };

    beepOnce();
    intervalRef.current = window.setInterval(beepOnce, 1800);
    return stop;
  }, [isActive, muted, stop]);

  return { stop };
}

/** One-shot when `crossed` flips to true (e.g. Comparison crossing 5%). */
export function useOneShotAlarm(crossed: boolean) {
  React.useEffect(() => {
    if (!crossed) return;
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(988, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      window.setTimeout(() => ctx?.close().catch(() => {}), 350);
    } catch {
      ctx?.close().catch(() => {});
    }
  }, [crossed]);
}

/** Repeating siren-style sweeps while theft is active (Comparison module). */
export function useTheftSiren(isActive: boolean, muted: boolean) {
  const ctxRef = React.useRef<AudioContext | null>(null);
  const intervalRef = React.useRef<number | null>(null);

  const stop = React.useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (!isActive || muted) {
      stop();
      return;
    }

    const ensureCtx = () => {
      if (!ctxRef.current) ctxRef.current = new AudioContext();
      return ctxRef.current;
    };

    const sirenOnce = () => {
      const ctx = ensureCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.linearRampToValueAtTime(920, now + 0.35);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    };

    sirenOnce();
    intervalRef.current = window.setInterval(sirenOnce, 1600);
    return stop;
  }, [isActive, muted, stop]);

  return { stop };
}

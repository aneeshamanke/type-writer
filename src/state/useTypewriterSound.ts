"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const MUTE_KEY = "typewriter-muted";

export function useTypewriterSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  mutedRef.current = muted;

  useEffect(() => {
    try {
      setMuted(localStorage.getItem(MUTE_KEY) === "1");
    } catch {}
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      try {
        localStorage.setItem(MUTE_KEY, m ? "0" : "1");
      } catch {}
      return !m;
    });
  }, []);

  /** Must first run inside a user gesture, or the browser keeps audio suspended. */
  const audio = useCallback(() => {
    if (mutedRef.current) return null;
    const ctx = (ctxRef.current ??= new AudioContext());
    if (ctx.state !== "running") void ctx.resume();
    return ctx;
  }, []);

  const sounds = useMemo(() => {
    const envelope = (ctx: AudioContext, at: number, peak: number, decay: number) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(peak, at + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      gain.connect(ctx.destination);
      return gain;
    };

    const tone = (
      ctx: AudioContext,
      type: OscillatorType,
      freq: number,
      peak: number,
      decay: number,
      endFreq?: number,
    ) => {
      const at = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, at);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + decay);
      osc.connect(envelope(ctx, at, peak, decay));
      osc.start(at);
      osc.stop(at + decay + 0.02);
    };

    const burst = (ctx: AudioContext, freq: number, peak: number, decay: number) => {
      if (!noiseRef.current) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noiseRef.current = buffer;
      }
      const at = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = noiseRef.current;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = freq;
      filter.Q.value = 1.1;
      source.connect(filter).connect(envelope(ctx, at, peak, decay));
      source.start(at);
      source.stop(at + decay + 0.02);
    };

    const vary = () => 0.9 + Math.random() * 0.2;

    return {
      clack() {
        navigator.vibrate?.(8);
        const ctx = audio();
        if (!ctx) return;
        const pitch = vary();
        burst(ctx, 1750 * pitch, 0.5, 0.05);
        tone(ctx, "square", 170 * pitch, 0.07, 0.025);
      },
      bell() {
        const ctx = audio();
        if (!ctx) return;
        const pitch = 0.99 + Math.random() * 0.02;
        tone(ctx, "sine", 1318 * pitch, 0.18, 0.5);
        tone(ctx, "sine", 1760 * pitch, 0.1, 0.5);
      },
      thunk() {
        navigator.vibrate?.(35);
        const ctx = audio();
        if (!ctx) return;
        tone(ctx, "sine", 180, 0.8, 0.22, 60);
        burst(ctx, 380, 0.25, 0.07);
      },
      unlock() {
        audio();
      },
    };
  }, [audio]);

  return { ...sounds, muted, toggleMute };
}

export type Sounds = ReturnType<typeof useTypewriterSound>;

"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_MS = 60_000;

export type DictationStatus = "idle" | "starting" | "recording" | "transcribing" | "typing";

/** Records the mic, transcribes it, then feeds the words back one keystroke at a time. */
export function useDictation(type: (ch: string) => boolean) {
  const [status, setStatus] = useState<DictationStatus>("idle");
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const timers = useRef<number[]>([]);
  const alive = useRef(true);
  const typeRef = useRef(type);
  typeRef.current = type;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(window.clearTimeout);
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const typeOut = useCallback((text: string, i = 0) => {
    if (i >= text.length) return setStatus("idle");
    if (!typeRef.current(text[i])) {
      setError("The sheet is full.");
      return setStatus("idle");
    }
    timers.current = [window.setTimeout(() => typeOut(text, i + 1), 40 + Math.random() * 40)];
  }, []);

  const transcribe = useCallback(
    async (audio: Blob) => {
      setStatus("transcribing");
      try {
        const response = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": audio.type || "audio/webm" },
          body: audio,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        if (!alive.current) return;
        if (!data.text) throw new Error("Didn't catch any words.");
        setStatus("typing");
        typeOut(data.text);
      } catch (e) {
        if (!alive.current) return;
        setError((e as Error).message || "Transcription failed.");
        setStatus("idle");
      }
    },
    [typeOut],
  );

  const toggle = useCallback(async () => {
    if (recorder.current?.state === "recording") return recorder.current.stop();
    setError("");
    setStatus("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Couldn't use the microphone. Check the browser's permission.");
      return setStatus("idle");
    }
    const release = () => stream.getTracks().forEach((t) => t.stop());
    if (!alive.current) return release();

    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      release();
      timers.current.forEach(window.clearTimeout);
      if (alive.current) void transcribe(new Blob(chunks, { type: rec.mimeType }));
    };
    recorder.current = rec;
    rec.start();
    setStatus("recording");
    timers.current = [window.setTimeout(() => rec.state === "recording" && rec.stop(), MAX_MS)];
  }, [transcribe]);

  return { status, error, toggle };
}

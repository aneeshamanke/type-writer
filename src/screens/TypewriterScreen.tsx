"use client";
import { motion } from "framer-motion";
import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { PlatenPaper } from "../components/PlatenPaper";
import { keyFor, Typewriter } from "../components/Typewriter";
import { LINE_H } from "../components/TypedText";
import { COLS, fitToSheet, layoutText } from "../lib/layout";
import { useDictation } from "../state/useDictation";
import { useViewport } from "../state/useViewport";
import { Sounds } from "../state/useTypewriterSound";

const STAGE_W = 800;
const STAGE_H = 880;

type Props = {
  text: string;
  sealed: boolean;
  setText: (text: string) => void;
  onExpand: (from: DOMRect) => void;
  sounds: Sounds;
  active: boolean;
};

export function TypewriterScreen({ text, sealed, setText, onExpand, sounds, active }: Props) {
  const input = useRef<HTMLTextAreaElement>(null);
  const paper = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [pressed, setPressed] = useState<string | null>(null);
  const lines = useMemo(() => layoutText(text), [text]);
  const bottom = (lines.length - 1) * LINE_H;
  const [scroll, setScroll] = useState(bottom);
  const view = useViewport();
  const scale = view ? Math.min(view.width / STAGE_W, (view.height - 80) / STAGE_H, 1.1) : 1;

  // typing feeds the paper back to the current line, even after rolling it by hand
  useEffect(() => setScroll(bottom), [text, bottom]);

  useEffect(() => {
    if (!active) return;
    input.current?.focus({ preventScroll: true });
    const refocus = (e: KeyboardEvent) => {
      if (e.target === document.body && !e.metaKey && !e.ctrlKey && e.key !== "Tab") {
        input.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", refocus);
    return () => window.removeEventListener("keydown", refocus);
  }, [active]);

  const press = (key: string) => {
    setPressed(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPressed(null), 110);
  };

  // always the newest text, so dictated characters and typed ones interleave safely
  const latest = useRef(text);
  latest.current = text;

  const commit = (next: string) => {
    if (sealed) return false;
    const text = latest.current;
    const fitted = fitToSheet(next);
    if (fitted === text) return false;
    let same = 0;
    while (same < text.length && text[same] === fitted[same]) same++;
    const added = fitted.slice(same);
    sounds.clack();
    if (added.includes("\n")) sounds.bell();
    press(added ? keyFor(added[added.length - 1]) : "backspace");
    latest.current = fitted;
    setText(fitted);
    return true;
  };

  const spaced = useRef(false);
  const dictation = useDictation((ch) => {
    // keep dictated words from running into what is already on the page
    if (!spaced.current) {
      spaced.current = true;
      if (latest.current && !/\s$/.test(latest.current)) commit(latest.current + " ");
    }
    return commit(latest.current + ch);
  });
  const busy = dictation.status !== "idle";

  const record = () => {
    sounds.unlock();
    spaced.current = false;
    void dictation.toggle();
    input.current?.focus({ preventScroll: true });
  };

  // leaving mid-dictation would drop the words still on their way
  const expand = () => {
    if (!busy && paper.current) onExpand(paper.current.getBoundingClientRect());
  };

  const onKey = (key: string) => {
    sounds.unlock();
    if (key === "backspace") commit(text.slice(0, -1));
    else commit(text + (key === "return" ? "\n" : key === "space" ? " " : key));
  };

  const column = lines[lines.length - 1].length;

  return (
    <div className="screen type-screen">
      <div style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div
          className="stage"
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
          // keep the hidden input focused (and the mobile keyboard up) while touching the machine
          onPointerDown={(e) => {
            e.preventDefault();
            sounds.unlock();
            input.current?.focus({ preventScroll: true });
          }}
        >
          <Typewriter pressed={pressed} onKey={onKey} />
          <motion.div
            className="carriage"
            initial={{ x: (COLS / 2 - column) * 1.5, rotate: -2.5, y: 24 }}
            animate={{ x: (COLS / 2 - column) * 1.5, rotate: 0, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <PlatenPaper
              ref={paper}
              lines={lines}
              scroll={scroll}
              onScroll={setScroll}
              sealed={sealed}
              onExpand={expand}
            />
          </motion.div>
        </div>
      </div>

      <div className="actions">
        <button
          type="button"
          className={dictation.status === "recording" ? "button primary" : "button"}
          onClick={record}
          disabled={sealed || (busy && dictation.status !== "recording")}
        >
          {
            {
              idle: "Speak",
              starting: "Starting mic…",
              recording: "Stop recording",
              transcribing: "Transcribing…",
              typing: "Typing…",
            }[dictation.status]
          }
        </button>
        <button type="button" className="button" onClick={expand} disabled={busy}>
          View sheet
        </button>
      </div>
      {dictation.error && <p className="error" role="alert">{dictation.error}</p>}

      <textarea
        ref={input}
        className="hidden-input"
        value={text}
        readOnly={sealed}
        aria-label="Type your note"
        autoCapitalize="sentences"
        autoComplete="off"
        spellCheck={false}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => commit(e.target.value)}
        // a typewriter only writes at the end of the line
        onSelect={(e) => {
          const el = e.currentTarget;
          if (el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
        }}
      />
    </div>
  );
}

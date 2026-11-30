"use client";
import { forwardRef, PointerEvent, useRef } from "react";
import { Cell, MAX_LINES } from "../lib/layout";
import { PaperSheet, SHEET_PAD_TOP } from "./PaperSheet";
import { LINE_H, TypedText } from "./TypedText";

/** Height of the paper visible above the roller. */
const WINDOW_H = 330;
export const MAX_SCROLL = (MAX_LINES - 1) * LINE_H;
const clamp = (v: number) => Math.min(MAX_SCROLL, Math.max(0, v));

type Props = {
  lines: Cell[][];
  scroll: number;
  onScroll: (scroll: number) => void;
  onExpand: () => void;
  sealed: boolean;
};

export const PlatenPaper = forwardRef<HTMLButtonElement, Props>(function PlatenPaper(
  { lines, scroll, onScroll, onExpand, sealed },
  ref,
) {
  const drag = useRef<{ y: number; scroll: number; scale: number } | null>(null);

  // the line being typed sits just above the roller
  const offset = WINDOW_H - 44 - SHEET_PAD_TOP - LINE_H - scroll;

  const start = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    drag.current = { y: e.clientY, scroll, scale: box.height / e.currentTarget.offsetHeight };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (d) onScroll(clamp(d.scroll + (d.y - e.clientY) / d.scale));
  };
  const end = () => (drag.current = null);

  return (
    <>
      <button ref={ref} type="button" className="paper-window" onClick={onExpand} aria-label="Expand the sheet">
        <div className="paper-roll" style={{ transform: `translateY(${offset}px)` }}>
          <PaperSheet>
            <TypedText lines={lines} caret={!sealed} />
            {sealed && <div className="sealed-mark">sealed</div>}
          </PaperSheet>
        </div>
      </button>

      <div className="platen" />
      <div className="knob knob-left" />
      <div
        className="knob knob-right"
        role="slider"
        tabIndex={0}
        aria-label="Roll the paper"
        aria-valuemin={0}
        aria-valuemax={MAX_SCROLL}
        aria-valuenow={Math.round(scroll)}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          onScroll(clamp(scroll + (e.key === "ArrowUp" ? LINE_H : -LINE_H)));
        }}
      >
        <div className="knob-face" style={{ transform: `rotate(${scroll * 2}deg)` }} />
      </div>
    </>
  );
});

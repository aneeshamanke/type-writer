"use client";
import { toBlob } from "html-to-image";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PaperSheet, SHEET_H, SHEET_W } from "../components/PaperSheet";
import { Todo, TodoList } from "../components/TodoList";
import { TypedText } from "../components/TypedText";
import { IMPACT_MS, WaxSeal } from "../components/WaxSeal";
import { layoutText } from "../lib/layout";
import { useViewport } from "../state/useViewport";
import { Sounds } from "../state/useTypewriterSound";

type Props = {
  text: string;
  sealed: boolean;
  from: DOMRect | null;
  items?: Todo[];
  onItems: (items: Todo[]) => void;
  onSeal: () => void;
  onClose: () => void;
  onFreshSheet: () => void;
  sounds: Sounds;
};

export function NoteScreen({ text, sealed, from, items, onItems, onSeal, onClose, onFreshSheet, sounds }: Props) {
  const lines = useMemo(() => layoutText(text), [text]);
  const exportRef = useRef<HTMLDivElement>(null);
  const blob = useRef<Promise<Blob> | null>(null);
  const [dropping, setDropping] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [sorting, setSorting] = useState(false);
  const [showTodos, setShowTodos] = useState(false);
  const view = useViewport();
  const scale = view ? Math.min((view.width - 32) / SHEET_W, (view.height - 150) / SHEET_H, 1.1) : 1;

  const render = useCallback(async () => {
    const node = exportRef.current!;
    await document.fonts.ready;
    const options = { pixelRatio: 2, width: SHEET_W, height: SHEET_H };
    await toBlob(node, options); // Safari drops fonts and textures on the first pass
    const result = await toBlob(node, options);
    if (!result) throw new Error("empty image");
    return result;
  }, []);

  // render ahead of the tap: the share sheet only opens straight from a user gesture
  useEffect(() => {
    if (!sealed) return;
    const t = window.setTimeout(() => {
      blob.current = render();
      blob.current.catch(() => (blob.current = null));
    }, 700);
    return () => window.clearTimeout(t);
  }, [sealed, render]);

  const seal = () => {
    sounds.unlock();
    setDropping(true);
    onSeal();
    window.setTimeout(sounds.thunk, IMPACT_MS);
  };

  const share = async () => {
    setError("");
    try {
      const image = await (blob.current ?? render());
      const file = new File([image], "typewriter-note.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return; // closed the share sheet
        }
      }
      const url = URL.createObjectURL(file);
      const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Couldn't make the image. Try again.");
    }
  };

  const sort = async () => {
    setError("");
    if (items) return setShowTodos(true);
    setSorting(true);
    try {
      const response = await fetch("/api/categorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onItems(data.items);
      setShowTodos(true);
    } catch (e) {
      setError((e as Error).message || "Couldn't sort the note.");
    } finally {
      setSorting(false);
    }
  };

  // start where the paper sat in the machine, then zoom up to full size
  const initial =
    from && view
      ? {
          x: from.left + from.width / 2 - view.width / 2,
          y: from.top + from.height / 2 - view.height / 2,
          scale: from.width / (SHEET_W * scale),
          opacity: 0.4,
        }
      : { opacity: 0, scale: 0.9 };

  const page = (strong: boolean, animateSeal: boolean) => (
    <PaperSheet strong={strong}>
      <TypedText lines={lines} />
      {sealed && <WaxSeal animate={animateSeal} />}
    </PaperSheet>
  );

  return (
    <motion.div className="screen note-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" className="button close" onClick={onClose}>
        Close
      </button>

      <motion.div
        initial={initial}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0, y: -40 }}
        transition={{ type: "spring", stiffness: 190, damping: 24 }}
      >
        <div className="note-frame" style={{ width: SHEET_W * scale, height: SHEET_H * scale }}>
          <div style={{ width: SHEET_W, height: SHEET_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            {page(false, dropping)}
          </div>
        </div>
      </motion.div>

      <div className="actions">
        {!sealed ? (
          <button type="button" className="button primary" onClick={seal} disabled={!text.trim()}>
            Seal it
          </button>
        ) : (
          <>
            <button type="button" className="button primary" onClick={share}>
              Share
            </button>
            <button type="button" className="button" onClick={() => (confirming ? onFreshSheet() : setConfirming(true))}>
              {confirming ? "Discard this one?" : "New sheet"}
            </button>
          </>
        )}
        <button type="button" className="button" onClick={sort} disabled={!text.trim() || sorting}>
          {sorting ? "Sorting…" : "To-dos"}
        </button>
      </div>
      {showTodos && items && <TodoList items={items} onClose={() => setShowTodos(false)} />}
      {error && <p className="error" role="alert">{error}</p>}

      {/* unscaled copy with heavier grain, used only for the exported image */}
      {sealed && (
        <div className="export-stage" aria-hidden>
          <div ref={exportRef} style={{ width: SHEET_W, height: SHEET_H }}>
            {page(true, false)}
          </div>
        </div>
      )}
    </motion.div>
  );
}

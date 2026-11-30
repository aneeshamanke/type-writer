"use client";
import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { NoteScreen } from "./screens/NoteScreen";
import { TypewriterScreen } from "./screens/TypewriterScreen";
import { useNote } from "./state/useNote";
import { useTypewriterSound } from "./state/useTypewriterSound";

export default function App() {
  const { note, setText, seal, setItems, freshSheet } = useNote();
  const sounds = useTypewriterSound();
  const [screen, setScreen] = useState<"type" | "note">("type");
  const [from, setFrom] = useState<DOMRect | null>(null);

  if (!note) return null;

  return (
    <main>
      <div inert={screen === "note"}>
        <TypewriterScreen
          key={note.id}
          text={note.text}
          sealed={note.sealed}
          setText={setText}
          sounds={sounds}
          active={screen === "type"}
          onExpand={(rect) => {
            setFrom(rect);
            setScreen("note");
          }}
        />
      </div>

      <AnimatePresence>
        {screen === "note" && (
          <NoteScreen
            text={note.text}
            sealed={note.sealed}
            from={from}
            items={note.items}
            onItems={setItems}
            onSeal={seal}
            onClose={() => setScreen("type")}
            onFreshSheet={() => {
              freshSheet();
              setScreen("type");
            }}
            sounds={sounds}
          />
        )}
      </AnimatePresence>

      <button type="button" className="button mute" onClick={sounds.toggleMute} aria-pressed={sounds.muted}>
        {sounds.muted ? "Sound off" : "Sound on"}
      </button>
    </main>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import type { Todo } from "../components/TodoList";
import { fitToSheet } from "../lib/layout";

export type Note = { id: string; text: string; createdAt: string; sealed: boolean; items?: Todo[] };

const KEY = "typewriter-note";

const blank = (): Note => ({
  id: Math.random().toString(36).slice(2, 12),
  text: "",
  createdAt: new Date().toISOString(),
  sealed: false,
});

function load(): Note {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && typeof saved.text === "string") {
      return { ...blank(), ...saved, text: fitToSheet(saved.text), sealed: !!saved.sealed };
    }
  } catch {
    // unreadable or blocked storage: start with a fresh sheet
  }
  return blank();
}

export function useNote() {
  // null until loaded on the client, so the server render never overwrites a saved note
  const [note, setNote] = useState<Note | null>(null);

  useEffect(() => setNote(load()), []);

  useEffect(() => {
    if (!note) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(note));
    } catch {
      // storage full or blocked: the note still works for this session
    }
  }, [note]);

  const setText = useCallback(
    (text: string) => setNote((n) => (n && !n.sealed ? { ...n, text, items: undefined } : n)),
    [],
  );
  const seal = useCallback(() => setNote((n) => n && { ...n, sealed: true }), []);
  const setItems = useCallback((items: Todo[]) => setNote((n) => n && { ...n, items }), []);
  const freshSheet = useCallback(() => setNote(blank()), []);

  return { note, setText, seal, setItems, freshSheet };
}

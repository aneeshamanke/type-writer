"use client";
import { ReactNode, useEffect, useState } from "react";
import { paperTextures } from "../lib/texture";

export const SHEET_W = 600;
export const SHEET_H = 800;
export const SHEET_PAD_X = 60;
export const SHEET_PAD_TOP = 64;

export function PaperSheet({ children, strong }: { children?: ReactNode; strong?: boolean }) {
  const [textures, setTextures] = useState<ReturnType<typeof paperTextures> | null>(null);
  useEffect(() => setTextures(paperTextures()), []);

  return (
    <div className={strong ? "sheet sheet-strong" : "sheet"}>
      {textures && (
        <>
          <div className="sheet-layer sheet-fiber" style={{ backgroundImage: `url(${textures.fiber})` }} />
          <div className="sheet-layer sheet-blotch" style={{ backgroundImage: `url(${textures.blotch})` }} />
        </>
      )}
      {children}
      <div className="sheet-layer sheet-vignette" />
    </div>
  );
}

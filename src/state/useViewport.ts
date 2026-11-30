"use client";
import { useEffect, useState } from "react";

/** Visible area, which shrinks when a mobile keyboard is up. */
export function useViewport() {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const update = () =>
      setSize({ width: vv?.width ?? window.innerWidth, height: vv?.height ?? window.innerHeight });
    update();
    const target = vv ?? window;
    target.addEventListener("resize", update);
    return () => target.removeEventListener("resize", update);
  }, []);
  return size;
}

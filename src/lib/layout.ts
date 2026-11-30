export const COLS = 40;
export const MAX_LINES = 24;

export type Cell = { ch: string; index: number };

/** Word-wraps text onto a fixed-width carriage. Always returns at least one line. */
export function layoutText(text: string, cols = COLS): Cell[][] {
  const lines: Cell[][] = [[]];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    let line = lines[lines.length - 1];
    if (ch === "\n") {
      lines.push([]);
      continue;
    }
    if (line.length >= cols) {
      let carried: Cell[] = [];
      if (ch !== " ") {
        const space = line.map((c) => c.ch).lastIndexOf(" ");
        if (space >= 0) carried = line.splice(space + 1);
      }
      lines.push(carried);
      line = carried;
      // the space that caused the wrap is swallowed by the carriage return
      if (ch === " ") continue;
    }
    line.push({ ch, index: i });
  }
  // a full last line moves the carriage on to the next one
  if (lines[lines.length - 1].length >= cols) lines.push([]);
  return lines;
}

/** Trims input to what physically fits on one sheet. */
export function fitToSheet(text: string): string {
  let out = text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ");
  while (out && layoutText(out).length > MAX_LINES) out = out.slice(0, -1);
  return out;
}

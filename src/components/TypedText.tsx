import { memo } from "react";
import { Cell } from "../lib/layout";
import { seeded } from "../lib/random";

export const CELL_W = 12;
export const LINE_H = 28;

const Glyph = memo(function Glyph({ ch, index }: Cell) {
  const rotate = (seeded(index, 1) - 0.5) * 3;
  const x = (seeded(index, 2) - 0.5) * 0.9;
  const y = (seeded(index, 3) - 0.5) * 1.2;
  return (
    <span
      className="glyph"
      style={{
        opacity: 0.78 + seeded(index, 4) * 0.22,
        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
      }}
    >
      {ch}
    </span>
  );
});

export function TypedText({ lines, caret }: { lines: Cell[][]; caret?: boolean }) {
  return (
    <div className="typed">
      {lines.map((line, row) => (
        <div className="typed-line" key={row}>
          {line.map((cell) => (
            <Glyph key={cell.index} {...cell} />
          ))}
          {caret && row === lines.length - 1 && <span className="caret" />}
        </div>
      ))}
    </div>
  );
}

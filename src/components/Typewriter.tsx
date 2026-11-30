import { KeyCap } from "./KeyCap";

const ROWS = ["1234567890-", "qwertyuiop", "asdfghjkl;", "zxcvbnm,.?"];

const SHIFTED: Record<string, string> = {
  "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8",
  "(": "9", ")": "0", _: "-", ":": ";", "'": ";", '"': ";", "<": ",", ">": ".", "/": "?",
};

/** Which key on the machine a typed character belongs to. */
export const keyFor = (ch: string) =>
  ch === "\n" ? "return" : ch === " " ? "space" : (SHIFTED[ch] ?? ch.toLowerCase());

type Props = { pressed: string | null; onKey: (key: string) => void };

export function Typewriter({ pressed, onKey }: Props) {
  const key = (id: string, label: string, x: number, y: number, width?: number) => (
    <KeyCap key={id} x={x} y={y} width={width} label={label} pressed={pressed === id} onPress={() => onKey(id)} />
  );

  return (
    <svg className="machine" viewBox="0 0 800 540" width="800" height="540">
      <path d="M92 20 H708 Q742 20 750 56 L784 486 Q788 524 748 524 H52 Q12 524 16 486 L50 56 Q58 20 92 20Z" fill="#9aa392" />
      <path d="M92 22 H708 Q738 22 747 52" fill="none" stroke="#c6cdbd" strokeWidth="3" strokeLinecap="round" />
      <path d="M17 470 Q400 500 783 470 L784 486 Q788 524 748 524 H52 Q12 524 16 486Z" fill="#848d7d" />

      {/* type basket and type bars */}
      <path d="M250 38 H550 Q540 160 400 168 Q260 160 250 38Z" fill="#2a2a27" />
      {Array.from({ length: 23 }, (_, i) => {
        const a = (Math.PI * (i + 1)) / 24;
        return (
          <line key={i} x1={400 - Math.cos(a) * 128} y1={42 + Math.sin(a) * 108} x2={400 - Math.cos(a) * 28} y2={42 + Math.sin(a) * 20} stroke="#8d887b" strokeWidth="2" />
        );
      })}
      <rect x="382" y="34" width="36" height="14" rx="4" fill="#c9c2b0" />
      {[150, 650].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="94" r="46" fill="#2a2a27" />
          <circle cx={cx} cy="94" r="30" fill="none" stroke="#c9c2b0" strokeWidth="4" />
          <circle cx={cx} cy="94" r="8" fill="#c9c2b0" />
        </g>
      ))}
      <text x="400" y="195" textAnchor="middle" fontSize="18" letterSpacing="6" fill="#4d5447">TYPEWRITER</text>

      <rect x="52" y="210" width="696" height="262" rx="22" fill="#5f675a" />
      {ROWS.map((row, r) =>
        [...row].map((ch, i) => key(ch, ch.toUpperCase(), 400 + (i - (row.length - 1) / 2) * 56 + (r - 1.5) * 8, 240 + r * 50)),
      )}
      {key("backspace", "⌫", 724, 240)}
      {key("return", "RETURN", 714, 340, 68)}
      {key("space", "", 400, 440, 320)}
    </svg>
  );
}

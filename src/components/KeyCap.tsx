type Props = {
  x: number;
  y: number;
  label: string;
  width?: number;
  pressed: boolean;
  onPress: () => void;
};

export function KeyCap({ x, y, label, width = 44, pressed, onPress }: Props) {
  return (
    <g transform={`translate(${x} ${y})`} className="key" onPointerDown={onPress}>
      <rect x={-width / 2 + 3} y={-14} width={width - 6} height={40} rx={12} fill="#00000030" />
      <g className={pressed ? "keytop pressed" : "keytop"}>
        <rect x={-width / 2} y={-22} width={width} height={44} rx={22} fill="#c9c2b0" />
        <rect x={-width / 2 + 3} y={-19} width={width - 6} height={38} rx={19} fill="#f3ead3" />
        <text y={6} textAnchor="middle" fontSize={label.length > 1 ? 12 : 18} fill="#2b2620">
          {label}
        </text>
      </g>
    </g>
  );
}

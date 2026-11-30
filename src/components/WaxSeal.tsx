"use client";
import { motion } from "framer-motion";
import { seeded } from "../lib/random";

export const IMPACT_MS = 240;

function lumpy(radius: number) {
  const points = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const r = radius + (seeded(i, 11) - 0.5) * 9;
    return [70 + Math.cos(angle) * r, 70 + Math.sin(angle) * r];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(points[points.length - 1], points[0]);
  return (
    `M${start}` +
    points.map((p, i) => ` Q${p} ${mid(p, points[(i + 1) % points.length])}`).join("") +
    "Z"
  );
}

const OUTLINE = lumpy(55);

export function WaxSeal({ animate }: { animate: boolean }) {
  return (
    <motion.div
      className="seal"
      initial={animate ? { opacity: 0, y: -70, scaleX: 1.6, scaleY: 1.6 } : false}
      animate={{
        opacity: 1,
        y: 0,
        scaleX: animate ? [1.6, 1.14, 0.95, 1] : 1,
        scaleY: animate ? [1.6, 0.86, 1.06, 1] : 1,
      }}
      transition={{
        duration: 0.55,
        times: [0, IMPACT_MS / 550, 0.72, 1],
        opacity: { duration: 0.12 },
        y: { duration: IMPACT_MS / 1000, ease: "easeIn" },
      }}
    >
      <svg viewBox="0 0 140 140" width="140" height="140" aria-label="Wax seal">
        <defs>
          <radialGradient id="wax" cx="42%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#a93d32" />
            <stop offset="55%" stopColor="#8c2f27" />
            <stop offset="100%" stopColor="#571a15" />
          </radialGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <path d={OUTLINE} fill="#3b1a10" opacity="0.28" transform="translate(2 4)" filter="url(#soft)" />
        <path d={OUTLINE} fill="url(#wax)" />
        <circle cx="70" cy="70" r="36" fill="#7a261f" />
        <circle cx="70" cy="70" r="36" fill="none" stroke="#4c1611" strokeWidth="3" opacity="0.7" filter="url(#soft)" />
        <circle cx="70" cy="72" r="34" fill="none" stroke="#c0584a" strokeWidth="1.5" opacity="0.6" />
        <g fontSize="44" textAnchor="middle" style={{ fontFamily: "var(--font-type)" }}>
          <text x="71" y="86" fill="#43120e">T</text>
          <text x="69" y="84" fill="#b04a3d">T</text>
        </g>
        <ellipse cx="50" cy="38" rx="20" ry="9" fill="#ffd9c9" opacity="0.35" filter="url(#soft)" transform="rotate(-30 50 38)" />
        <circle cx="129" cy="92" r="3" fill="#8c2f27" />
        <circle cx="121" cy="115" r="1.8" fill="#8c2f27" />
        <circle cx="12" cy="52" r="2.2" fill="#8c2f27" />
      </svg>
    </motion.div>
  );
}

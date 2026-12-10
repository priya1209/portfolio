"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useId } from "react";

// Botanical sprigs in the page margins, in the waveform's pigments. Each
// stem draws itself in when it first comes into view, its leaves unfurl from
// the stem one by one, the whole sprig sways in a slow breeze, and it drifts
// a little slower than the page as you scroll. Wide screens only, where
// there's a margin for them; decorative, so hidden from screen readers.

type Palette = { a: string; b: string; stem: string };
const PALETTES: Palette[] = [
  { a: "#8da7ff", b: "#a6c9a9", stem: "#9cbfa0" }, // periwinkle + sage
  { a: "#eba4b8", b: "#ead97a", stem: "#a9c3a2" }, // pink + butter
  { a: "#a6c9a9", b: "#8da7ff", stem: "#94b89a" }, // sage + periwinkle
];

// The stem: one cubic Bézier, bottom to tip, in a 200×240 box.
const P0 = [30, 236], P1 = [70, 196], P2 = [96, 120], P3 = [150, 18];
const STEM = `M${P0} C${P1} ${P2} ${P3}`;
function at(t: number) {
  const u = 1 - t;
  const x = u ** 3 * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t ** 3 * P3[0];
  const y = u ** 3 * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t ** 3 * P3[1];
  const dx = 3 * u * u * (P1[0] - P0[0]) + 6 * u * t * (P2[0] - P1[0]) + 3 * t * t * (P3[0] - P2[0]);
  const dy = 3 * u * u * (P1[1] - P0[1]) + 6 * u * t * (P2[1] - P1[1]) + 3 * t * t * (P3[1] - P2[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

// Where leaves grow: [t along stem, side (+1 right / -1 left), size, colour b?]
const LEAVES: [number, 1 | -1, number, boolean][] = [
  [0.3, 1, 0.75, true],
  [0.46, -1, 0.9, false],
  [0.62, 1, 0.95, false],
  [0.78, -1, 0.8, true],
];

// A leaf pointing along +x from its base at the origin.
const LEAF = "M0 0 C 10 -16, 38 -22, 64 -6 C 40 10, 14 10, 0 0 Z";
const VEIN = "M2 -0.5 C 22 -6, 40 -8, 58 -6";

function Sprig({ palette, delay }: { palette: Palette; delay: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 240" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        {[palette.a, palette.b].map((c, i) => (
          <linearGradient key={i} id={`g${i}-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={c} stopOpacity="0.95" />
            <stop offset="1" stopColor={c} stopOpacity="0.35" />
          </linearGradient>
        ))}
      </defs>

      <motion.path
        d={STEM}
        fill="none"
        stroke={palette.stem}
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay, ease: "easeInOut" }}
      />

      {LEAVES.map(([t, side, size, useB], i) => {
        const p = at(t);
        // Leaves point outward from the stem at ~50°, toward the tip.
        const rot = p.angle + side * -52;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${rot}) scale(${size} ${size * side})`}>
            <motion.g
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 110, damping: 13, delay: delay + 0.35 + t * 1.2 }}
              style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}
            >
              <path d={LEAF} fill={`url(#g${useB ? 1 : 0}-${id})`} />
              <path d={VEIN} fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
            </motion.g>
          </g>
        );
      })}

      {/* A bud at the tip. */}
      <motion.circle
        cx={P3[0]}
        cy={P3[1]}
        r="4.5"
        fill={palette.a}
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 10, delay: delay + 1.5 }}
        style={{ transformOrigin: `${P3[0]}px ${P3[1]}px`, transformBox: "view-box" }}
      />
    </svg>
  );
}

function Placed({
  side,
  top,
  palette,
  flipY,
  speed,
  scrollY,
  sway,
  delay,
}: {
  side: "left" | "right";
  top: string;
  palette: Palette;
  flipY?: boolean;
  speed: number;
  scrollY: MotionValue<number>;
  sway: number;
  delay: number;
}) {
  const y = useTransform(scrollY, (v) => v * speed);
  // Sprigs grow in from the page edge: mirrored on the left, and the
  // flipped ones hang down from above.
  const flip = `${side === "right" ? "scaleX(-1)" : ""} ${flipY ? "scaleY(-1)" : ""}`;
  return (
    <motion.div className="absolute h-[240px] w-[200px]" style={{ top, [side]: -14, y }}>
      <div style={{ transform: flip }} className="h-full w-full">
        <div
          className="sway h-full w-full motion-reduce:animate-none"
          style={{ animationDuration: `${sway}s`, transformOrigin: "15% 98%" }}
        >
          <Sprig palette={palette} delay={delay} />
        </div>
      </div>
    </motion.div>
  );
}

// Soft pigment dots drifting in the margins.
function Petal({ side, top, inset, color, size, dur }: { side: "left" | "right"; top: string; inset: number; color: string; size: number; dur: number }) {
  return (
    <motion.span
      className="absolute rounded-full"
      style={{ top, [side]: inset, width: size, height: size * 1.3, background: color, opacity: 0.55 }}
      animate={{ y: [0, -16, 0], x: [0, side === "left" ? 6 : -6, 0], rotate: [0, 25, 0] }}
      transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export default function SideSprigs() {
  const { scrollY } = useScroll();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-hidden xl:block">
      <Placed side="right" top="90px" palette={PALETTES[0]} flipY speed={-0.1} scrollY={scrollY} sway={7} delay={0.5} />
      <Placed side="left" top="520px" palette={PALETTES[1]} speed={-0.06} scrollY={scrollY} sway={8.5} delay={0.9} />
      <Placed side="right" top="45%" palette={PALETTES[2]} speed={-0.08} scrollY={scrollY} sway={9} delay={0.2} />
      <Placed side="left" top="72%" palette={PALETTES[0]} flipY speed={-0.05} scrollY={scrollY} sway={7.5} delay={0.2} />

      <Petal side="left" top="260px" inset={120} color="#ead97a" size={7} dur={9} />
      <Petal side="right" top="38%" inset={150} color="#eba4b8" size={6} dur={11} />
      <Petal side="left" top="60%" inset={90} color="#8da7ff" size={6} dur={10} />
      <Petal side="right" top="88%" inset={110} color="#a6c9a9" size={7} dur={12} />
    </div>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

// The left margin: designer redlines for whichever section you're reading.
// A dimension bracket runs the height of the section, and a spec card lists
// its real, live-measured numbers — size, heading type, spacing — plus the
// colours it uses. Nothing here is typed in by hand except the swatches:
// resize the window and the numbers change with it.

type Spec = {
  id: string;
  top: number;
  bottom: number;
  width: number;
  height: number;
  font: string;
  weight: string;
  marginTop: number;
  gap: number | null;
  swatches: string[];
};

const SPRING = { type: "spring", stiffness: 260, damping: 32 } as const;

function toHex(rgb: string) {
  const m = rgb.match(/\d+(\.\d+)?/g);
  if (!m) return rgb;
  return "#" + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, "0")).join("");
}

export default function Redlines() {
  const [spec, setSpec] = useState<Spec | null>(null);
  const [colLeft, setColLeft] = useState(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      if (!window.matchMedia("(min-width: 1280px)").matches) return setSpec(null);
      const col = document.querySelector("[data-column]");
      if (col) setColLeft(col.getBoundingClientRect().left);

      // The section crossing a line 40% down the screen is the one being read.
      const line = window.innerHeight * 0.4;
      const sections = [...document.querySelectorAll<HTMLElement>("[data-redline]")];
      let active: HTMLElement | undefined;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= line && r.bottom >= line) active = s;
      }
      if (!active) return setSpec(null);

      const r = active.getBoundingClientRect();
      const heading = active.querySelector("h1, h2");
      const hs = heading ? getComputedStyle(heading) : null;
      const family = hs ? hs.fontFamily.split(",")[0].replace(/["']/g, "").replace(/ Fallback$/, "") : "";
      const lh = hs ? (hs.lineHeight === "normal" ? Math.round(parseFloat(hs.fontSize) * 1.2) : Math.round(parseFloat(hs.lineHeight))) : 0;
      const grid = active.querySelector<HTMLElement>(".grid, .flex-wrap, .space-y-3, .space-y-5");
      const gs = grid ? getComputedStyle(grid) : null;
      const gap = gs ? parseFloat(gs.rowGap) || parseFloat(gs.gap) || null : null;
      let swatches: string[] = [];
      try {
        swatches = JSON.parse(active.dataset.redline || "[]");
      } catch {}
      if (hs) swatches = [toHex(hs.color), ...swatches];

      setSpec({
        id: active.id || "section",
        top: r.top,
        bottom: r.bottom,
        width: Math.round(r.width),
        height: Math.round(r.height),
        font: hs ? `${family} ${Math.round(parseFloat(hs.fontSize))}/${lh}` : "",
        weight: hs ? hs.fontWeight : "",
        marginTop: Math.round(parseFloat(getComputedStyle(active).marginTop)),
        gap: gap ? Math.round(gap) : null,
        swatches: [...new Set(swatches)].slice(0, 5),
      });
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Sections reveal and grow as they animate in; re-measure after.
    const t = setTimeout(schedule, 1200);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  if (!spec || !colLeft) return <div aria-hidden className="hidden" />;

  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const x = colLeft - 32; // the dimension line
  const top = Math.max(76, spec.top);
  const bottom = Math.min(vh - 28, spec.bottom);
  const clippedTop = spec.top < 76;
  const clippedBottom = spec.bottom > vh - 28;
  const cardTop = Math.max(84, Math.min(vh - 210, spec.top));

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden font-mono text-[0.66rem] xl:block">
      {/* Dimension line, with end ticks where the section actually ends. */}
      <motion.div className="absolute w-px bg-[#eba4b8]" style={{ left: x }} animate={{ top, height: Math.max(0, bottom - top) }} transition={SPRING} />
      {!clippedTop && (
        <motion.div className="absolute h-px w-3 -translate-x-1/2 bg-[#eba4b8]" style={{ left: x }} animate={{ top }} transition={SPRING} />
      )}
      {!clippedBottom && (
        <motion.div className="absolute h-px w-3 -translate-x-1/2 bg-[#eba4b8]" style={{ left: x }} animate={{ top: bottom }} transition={SPRING} />
      )}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 -rotate-90 rounded bg-[#eba4b8] px-1.5 py-px text-white"
        style={{ left: x }}
        animate={{ top: (top + bottom) / 2 }}
        transition={SPRING}
      >
        {spec.height}
      </motion.div>

      {/* The spacing above the section, as a dashed span. */}
      {spec.top > 90 && spec.marginTop > 0 && (
        <motion.div
          className="absolute flex items-center"
          style={{ left: x + 8 }}
          animate={{ top: spec.top - spec.marginTop, height: spec.marginTop }}
          transition={SPRING}
        >
          <span className="h-full border-l border-dashed border-[#8da7ff]" />
          <span className="ml-1 rounded bg-[#8da7ff]/15 px-1 text-[#5b74d6]">{spec.marginTop}</span>
        </motion.div>
      )}

      {/* The spec card, right-aligned against the line. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={spec.id}
          className="absolute w-48 rounded-lg border border-line bg-white/90 p-3 leading-5 text-ink-soft shadow-sm backdrop-blur"
          style={{ left: x - 16 - 192 }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0, top: cardTop }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ ...SPRING, opacity: { duration: 0.2 } }}
        >
          <div className="mb-1 font-semibold text-ink">
            <span className="text-[#eba4b8]">#</span>
            {spec.id}
          </div>
          <Row k="size" v={`${spec.width} × ${spec.height}`} />
          {spec.font && <Row k="heading" v={spec.font} />}
          {spec.weight && <Row k="weight" v={spec.weight} />}
          {spec.marginTop > 0 && <Row k="margin-top" v={`${spec.marginTop}px`} />}
          {spec.gap && <Row k="gap" v={`${spec.gap}px`} />}
          {spec.swatches.length > 0 && (
            <div className="mt-2 flex gap-1.5">
              {spec.swatches.map((c) => (
                <span key={c} className="flex flex-col items-center gap-0.5">
                  <span className="size-4 rounded border border-black/10" style={{ background: c }} />
                  <span className="text-[0.5rem] text-ink-muted">{c.replace("#", "")}</span>
                </span>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-ink-muted">{k}</span>
      <span className="truncate text-ink">{v}</span>
    </div>
  );
}

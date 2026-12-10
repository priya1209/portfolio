"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

// The right margin: a React DevTools-style inspector. Hover (or tab to) any
// tagged part of the page and it's outlined, with a leader line out to a
// label showing the component and its props, as they'd be written in code.
// Only on wide screens with a real pointer; purely visual, so hidden from
// screen readers — the page itself already says everything.

type Target = {
  name: string;
  props: Record<string, string | number | boolean>;
  rect: { top: number; left: number; width: number; height: number; right: number };
};

const SPRING = { type: "spring", stiffness: 520, damping: 42, mass: 0.6 } as const;

function formatValue(v: string | number | boolean) {
  if (typeof v === "string") return { text: `"${v}"`, cls: "text-[#c2410c]" };
  if (typeof v === "boolean") return { text: `{${v}}`, cls: "text-[#2563eb]" };
  return { text: `{${v}}`, cls: "text-[#2563eb]" };
}

export default function Inspector() {
  const [target, setTarget] = useState<Target | null>(null);
  const [colRight, setColRight] = useState(0);
  const current = useRef<Element | null>(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1280px) and (hover: hover)");
    let raf = 0;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const measure = () => {
      const col = document.querySelector("[data-column]");
      if (col) setColRight(col.getBoundingClientRect().right);
      const el = current.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) {
        setTarget(null);
        return;
      }
      let props = {};
      try {
        props = JSON.parse(el.getAttribute("data-props") || "{}");
      } catch {}
      setTarget({
        name: el.getAttribute("data-inspect") || "div",
        props,
        rect: { top: r.top, left: r.left, width: r.width, height: r.height, right: r.right },
      });
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    const pick = (node: EventTarget | null) => {
      if (!wide.matches) return;
      const el = node instanceof Element ? node.closest("[data-inspect]") : null;
      clearTimeout(hideTimer);
      if (el) {
        current.current = el;
        schedule();
      } else {
        // A short grace period so moving between two tagged things doesn't flicker.
        hideTimer = setTimeout(() => {
          current.current = null;
          setTarget(null);
        }, 180);
      }
    };

    const onOver = (e: PointerEvent) => pick(e.target);
    const onFocus = (e: FocusEvent) => pick(e.target);
    const onLeave = () => pick(null);

    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onFocus);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hideTimer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onFocus);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const labelX = colRight + 36;
  const r = target?.rect;
  // The leader line leaves the element near its top, and the label sits on it.
  const lineY = r ? Math.max(84, Math.min(window.innerHeight - 90, r.top + Math.min(22, r.height / 2))) : 0;
  const lineFrom = r ? r.right + 6 : 0;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden xl:block">
      {/* Idle hint, top of the right margin. */}
      <AnimatePresence>
        {!target && colRight > 0 && (
          <motion.div
            className="absolute top-24 flex items-center gap-2 font-mono text-[0.68rem] text-ink-muted"
            style={{ left: labelX }}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.6 }}
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8da7ff]/60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-[#8da7ff]" />
            </span>
            hover anything to inspect it
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {target && r && (
          <motion.div key="inspect" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {/* The DevTools highlight. */}
            <motion.div
              className="absolute rounded-md border border-[#8da7ff] bg-[#8da7ff]/[0.07]"
              animate={{ top: r.top - 3, left: r.left - 3, width: r.width + 6, height: r.height + 6 }}
              transition={SPRING}
            />
            {/* Leader line from the element out into the margin. */}
            <motion.div
              className="absolute h-px origin-left bg-[#8da7ff]"
              animate={{ top: lineY, left: lineFrom, width: Math.max(0, labelX - lineFrom - 4) }}
              transition={SPRING}
            />
            <motion.span
              className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8da7ff]"
              animate={{ top: lineY + 0.5, left: lineFrom }}
              transition={SPRING}
            />
            {/* The label. */}
            <motion.div
              className="absolute max-w-[17rem] -translate-y-1/2 rounded-lg border border-line bg-white/95 px-3 py-2 font-mono text-[0.7rem] leading-5 shadow-lg backdrop-blur"
              animate={{ top: lineY, left: labelX }}
              transition={SPRING}
            >
              <div className="break-words">
                <span className="text-neutral-400">&lt;</span>
                <span className="font-semibold text-[#7c3aed]">{target.name}</span>
                {Object.entries(target.props).map(([k, v]) => {
                  const f = formatValue(v);
                  return (
                    <span key={k}>
                      {" "}
                      <span className="text-[#0f766e]">{k}</span>
                      <span className="text-neutral-400">=</span>
                      <span className={f.cls}>{f.text}</span>
                    </span>
                  );
                })}
                <span className="text-neutral-400"> /&gt;</span>
              </div>
              <div className="mt-0.5 text-[0.62rem] text-ink-muted">
                {Math.round(r.width)} × {Math.round(r.height)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

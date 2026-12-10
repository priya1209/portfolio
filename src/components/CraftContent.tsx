"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowLeft, FiHeart } from "react-icons/fi";

import GlowWords from "./motion/GlowWords";
import { ACCENT } from "./ui";

// The Craft page: small interaction experiments, each one live. They are
// hand-written (no animation library inside the demos), run on transform /
// opacity or a canvas, and hold still under prefers-reduced-motion.

const EASE = [0.22, 1, 0.36, 1] as const;

type Experiment = {
  title: string;
  how: string;
  tags: string[];
  from?: string;
  tint: string;
  Demo: () => React.ReactNode;
};

const EXPERIMENTS: Experiment[] = [
  {
    title: "Rolling numbers",
    how: "Each digit is a 0–9 reel moved with one CSS transform. Reels are keyed from the right, so a number that grows a digit rolls instead of shifting. Click to change it.",
    tags: ["CSS transforms", "React"],
    from: "Marg",
    tint: ACCENT.butter,
    Demo: RollingDemo,
  },
  {
    title: "Optimistic like, with rollback",
    how: "The count changes the moment you click. If the server fails, it rolls back and says so. Turn on failures to see it.",
    tags: ["Optimistic UI", "Error states"],
    from: "Marg",
    tint: ACCENT.pink,
    Demo: OptimisticDemo,
  },
  {
    title: "Theme reveal",
    how: "The new theme grows as a circle from where you click: a clip-path animated with the Web Animations API. On a full page I use View Transitions for the same effect.",
    tags: ["clip-path", "Web Animations"],
    from: "Marg",
    tint: ACCENT.lilac,
    Demo: RevealDemo,
  },
  {
    title: "Gliding tab pill",
    how: "One highlight measures the active tab and glides there with a slight overshoot, instead of every tab painting its own background.",
    tags: ["Layout measuring", "CSS"],
    from: "Marg",
    tint: ACCENT.green,
    Demo: PillDemo,
  },
  {
    title: "Live shipping lanes",
    how: "Canvas 2D: arcs between cities with packets moving along them. The loop pauses when it scrolls out of view.",
    tags: ["Canvas 2D", "rAF loop"],
    from: "Marg",
    tint: ACCENT.blue,
    Demo: LanesDemo,
  },
  {
    title: "Spotlight grid",
    how: "A glow follows the cursor underneath the cards and shines through the 1px gaps between them. Two CSS variables, no re-renders.",
    tags: ["CSS variables", "Pointer events"],
    from: "Marg",
    tint: ACCENT.butter,
    Demo: SpotlightDemo,
  },
];

export default function CraftContent() {
  return (
    <>
      <section aria-labelledby="craft-title" className="pt-4">
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/" className="group inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink">
            <FiArrowLeft aria-hidden className="transition-transform group-hover:-translate-x-1" /> Back home
          </Link>
        </motion.div>
        <GlowWords
          as="h1"
          id="craft-title"
          onView={false}
          delay={0.1}
          text="Craft"
          className="mt-4 text-[2.1rem] font-normal tracking-tight text-ink sm:text-4xl"
        />
        <motion.p
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
          className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-ink"
        >
          Small interaction experiments, all <em className="font-semibold">live</em>. Hover them, click them, break them.
        </motion.p>
      </section>

      <ul className="mt-12 grid gap-x-6 gap-y-14 pb-24 sm:grid-cols-2">
        {EXPERIMENTS.map((x, n) => (
          <motion.li
            key={x.title}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-5% 0px" }}
            transition={{ delay: (n % 2) * 0.08, duration: 0.6, ease: EASE }}
            className="flex h-full flex-col"
          >
            <div
              className="relative h-52 overflow-hidden rounded-xl border border-line shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              style={{ backgroundColor: `color-mix(in srgb, ${x.tint} 16%, white)` }}
            >
              <x.Demo />
            </div>
            <div className="mt-5 flex items-baseline gap-2.5">
              <span className="font-mono text-[0.65rem] tabular-nums text-ink-muted">{String(n + 1).padStart(2, "0")}</span>
              <h2 className="font-medium text-ink">{x.title}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{x.how}</p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Techniques">
              {x.tags.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
              {x.from && <li className="chip">From {x.from}</li>}
            </ul>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

// ── 1. Rolling numbers ─────────────────────────────────────────────────────
const VALUES = ["₹1,24,580", "98.6%", "3,218", "₹9,07,400", "1,00,000", "42.5%"];
const DIGITS = "0123456789";

function Odometer({ value }: { value: string }) {
  const chars = [...value];
  return (
    <span className="relative inline-flex">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex" style={{ lineHeight: 1.1 }}>
        {chars.map((ch, i) => {
          const k = chars.length - i;
          const d = DIGITS.indexOf(ch);
          if (d === -1) return <span key={`s${k}-${ch}`}>{ch}</span>;
          return (
            <span key={`d${k}`} className="craft-odo-cell">
              <span className="craft-odo-reel" style={{ "--n": d, "--k": k } as React.CSSProperties}>
                {DIGITS.split("").map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

function RollingDemo() {
  const [n, setN] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setN((v) => (v + 1) % VALUES.length)}
      aria-label="Show the next number"
      className="grid size-full cursor-pointer place-items-center"
    >
      <span className="text-center">
        <span className="block text-4xl font-semibold tabular-nums tracking-tight text-ink">
          <Odometer value={VALUES[n]!} />
        </span>
        <span className="mt-2 block text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">Click to roll</span>
      </span>
    </button>
  );
}

// ── 2. Optimistic like ─────────────────────────────────────────────────────
function OptimisticDemo() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(128);
  const [fail, setFail] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    if (pending) return;
    const prev = { liked, count };
    setLiked(!liked); // optimistic: show it now
    setCount(count + (liked ? -1 : 1));
    setError(false);
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      if (fail) {
        setLiked(prev.liked); // rollback
        setCount(prev.count);
        setError(true);
        btn.current?.animate?.(
          [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
          { duration: 260 },
        );
      }
    }, 700);
  };

  return (
    <div className="flex size-full flex-col items-center justify-center gap-3">
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-colors ${
          liked ? "border-[#eba4b8] bg-[#eba4b8]/25 text-[#b04a6c]" : "border-line bg-white text-ink"
        }`}
      >
        <FiHeart aria-hidden className={liked ? "fill-current" : ""} />
        <span className="tabular-nums">{count}</span>
        {pending && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-current" />}
      </button>
      <p role="status" className="h-4 text-[0.7rem] text-[#b04a6c]">
        {error ? "Couldn’t save. Your like was undone." : ""}
      </p>
      <label className="flex cursor-pointer items-center gap-2 text-[0.7rem] text-ink-muted">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="accent-[#b04a6c]" />
        Make the server fail
      </label>
    </div>
  );
}

// ── 3. Theme reveal ────────────────────────────────────────────────────────
function RevealDemo() {
  const [dark, setDark] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const r = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const next = !dark;
    setDark(next);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    top.current?.animate?.(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };

  const Panel = ({ isDark }: { isDark: boolean }) => (
    <div className={`absolute inset-0 grid place-items-center ${isDark ? "bg-[#14141a] text-white" : "bg-white text-ink"}`}>
      <div className="w-40 space-y-2">
        <div className={`h-2 w-1/2 rounded-full ${isDark ? "bg-white/70" : "bg-ink/70"}`} />
        <div className={`h-1.5 w-full rounded-full ${isDark ? "bg-white/20" : "bg-ink/10"}`} />
        <div className={`h-1.5 w-4/5 rounded-full ${isDark ? "bg-white/20" : "bg-ink/10"}`} />
        <div className="mt-3 h-6 w-16 rounded-md" style={{ backgroundColor: ACCENT.lilac }} />
      </div>
      <span className={`absolute bottom-3 text-[0.65rem] uppercase tracking-[0.14em] ${isDark ? "text-white/50" : "text-ink-muted"}`}>
        Click anywhere
      </span>
    </div>
  );

  return (
    <button type="button" onClick={flip} aria-label={`Switch to ${dark ? "light" : "dark"} theme`} className="relative block size-full cursor-pointer">
      <Panel isDark={!dark} />
      <div ref={top} className="absolute inset-0">
        <Panel isDark={dark} />
      </div>
    </button>
  );
}

// ── 4. Gliding tab pill ────────────────────────────────────────────────────
const TABS = ["Overview", "Lanes", "Alerts", "Team"];

function PillDemo() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const el = list.current?.children[active + 1] as HTMLElement | undefined;
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active]);

  return (
    <div className="grid size-full place-items-center">
      <div ref={list} role="tablist" aria-label="Demo tabs" className="relative flex rounded-full bg-white p-1 shadow-sm ring-1 ring-black/5">
        <span
          aria-hidden
          className="craft-pill absolute top-1 bottom-1 left-0 rounded-full"
          style={{ transform: `translateX(${pill.x}px)`, width: pill.w, backgroundColor: `color-mix(in srgb, ${ACCENT.green} 45%, white)` }}
        />
        {TABS.map((t, i) => (
          <button
            key={t}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            className="relative rounded-full px-2.5 py-1.5 text-xs font-medium text-ink-soft transition-colors aria-selected:text-ink"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── 5. Live shipping lanes ─────────────────────────────────────────────────
const NODES: [number, number][] = [
  [0.18, 0.3], [0.5, 0.18], [0.82, 0.32], [0.3, 0.72], [0.66, 0.76], [0.5, 0.48],
];
const LANES: [number, number][] = [
  [0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [0, 1], [1, 2], [3, 4], [0, 3], [2, 4],
];

function LanesDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;

    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const point = (a: [number, number], b: [number, number], t: number) => {
      const ax = a[0] * w, ay = a[1] * h, bx = b[0] * w, by = b[1] * h;
      const cx = (ax + bx) / 2 - (by - ay) * 0.25;
      const cy = (ay + by) / 2 + (bx - ax) * 0.25;
      const u = 1 - t;
      return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by, cx, cy] as const;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      LANES.forEach(([i, j], n) => {
        const a = NODES[i]!, b = NODES[j]!;
        const [, , cx, cy] = point(a, b, 0);
        ctx.strokeStyle = "#8da7ff";
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a[0] * w, a[1] * h);
        ctx.quadraticCurveTo(cx, cy, b[0] * w, b[1] * h);
        ctx.stroke();
        if (reduced) return;
        for (let k = 0; k < 2; k++) {
          const t = ((now / 2600 + n * 0.13 + k * 0.5) % 1);
          for (let j2 = 5; j2 >= 0; j2--) {
            const tt = t - j2 * 0.015;
            if (tt < 0) continue;
            const [x, y] = point(a, b, tt);
            ctx.globalAlpha = (1 - j2 / 6) * 0.9;
            ctx.fillStyle = "#5b77e8";
            ctx.beginPath();
            ctx.arc(x, y, j2 === 0 ? 2.2 : 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      NODES.forEach(([x, y], n) => {
        ctx.globalAlpha = 1;
        ctx.fillStyle = "white";
        ctx.strokeStyle = "#5b77e8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x * w, y * h, n === 5 ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    };

    const loop = (now: number) => {
      draw(now);
      raf = !reduced && visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    size();
    start();
    const ro = new ResizeObserver(() => {
      size();
      start();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvas} role="img" aria-label="Packets moving along curved lanes between six cities" className="size-full" />;
}

// ── 6. Spotlight grid ──────────────────────────────────────────────────────
function SpotlightDemo() {
  return (
    <div className="grid size-full place-items-center p-6">
      <div
        className="craft-spotlight grid w-full max-w-[16rem] grid-cols-2 overflow-hidden rounded-lg bg-line"
        style={{ gap: 1 }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
      >
        {["Shipments", "On time", "Delayed", "COD"].map((label, i) => (
          <div key={label} className="craft-spotlight-card relative bg-white px-3 py-2.5">
            <p className="text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">{label}</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{["35,819", "91.9%", "429", "₹1.5Cr"][i]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

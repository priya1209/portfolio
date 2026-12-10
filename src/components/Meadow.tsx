"use client";

import { useEffect, useRef } from "react";

import { mulberry32 } from "@/lib/watercolor";

// A strip of meadow under the footer: grass blades swaying out of step, a few
// flowers in the waveform's pigments, and a butterfly that wanders between them.
// Generated from a fixed seed so the server and browser draw the same field.

const W = 640;
const H = 110;
const rand = mulberry32(21);

const BLADES = Array.from({ length: 140 }, () => {
  const x = rand() * W;
  const h = 26 + rand() * 58;
  const lean = (rand() - 0.5) * 18;
  const tint = ["#a6c9a9", "#94b89a", "#bfd8c1", "#7fa982"][Math.floor(rand() * 4)];
  return { x, h, lean, tint, w: 1.6 + rand() * 1.6, dur: 3 + rand() * 3, delay: -rand() * 4 };
});

const FLOWERS = Array.from({ length: 14 }, () => ({
  x: 20 + rand() * (W - 40),
  h: 40 + rand() * 40,
  c: ["#eba4b8", "#ead97a", "#8da7ff", "#f4c6d3"][Math.floor(rand() * 4)],
  r: 3 + rand() * 2.5,
  dur: 3.5 + rand() * 2.5,
  delay: -rand() * 4,
}));

// Flowers away from the faded ends, where the butterfly likes to settle.
const PERCHES = FLOWERS.filter((f) => f.x > 90 && f.x < W - 90).map((f) => ({ x: f.x, y: H - f.h - f.r * 2.2 }));

// The butterfly behaves like one: it rests on a flower slowly opening and
// closing its wings, then lifts off, flutters unhurriedly to another flower
// (easing in, bobbing with each wingbeat, leaning into the turn), and
// settles again. Driven by requestAnimationFrame writing SVG transforms
// directly, so React never re-renders; paused off screen, and perched still
// for visitors who prefer reduced motion.
function Butterfly() {
  const body = useRef<SVGGElement>(null);
  const left = useRef<SVGGElement>(null);
  const right = useRef<SVGGElement>(null);

  useEffect(() => {
    const g = body.current, lw = left.current, rw = right.current;
    if (!g || !lw || !rw || PERCHES.length < 2) return;
    const svg = g.ownerSVGElement!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = PERCHES[Math.floor(PERCHES.length / 2)];
    const pos = { x: target.x, y: target.y };
    const vel = { x: 0, y: 0 };
    let state: "rest" | "fly" = "rest";
    let timer = 2 + Math.random() * 2;
    let t = 0, flap = 0, lean = 0;
    let raf = 0, last = 0, visible = false;

    const pickNext = () => {
      const options = PERCHES.filter((p) => {
        const d = Math.abs(p.x - pos.x);
        return d > 60 && d < 260;
      });
      const list = options.length ? options : PERCHES.filter((p) => p !== target);
      return list[Math.floor(Math.random() * list.length)];
    };

    const draw = () => {
      // Wings: mostly open at rest with a slow, shallow beat; quicker and
      // deeper in flight — but never the frantic full snap.
      const flying = state === "fly";
      const amp = flying ? 0.62 : 0.3;
      const open = 1 - amp * (0.5 + 0.5 * Math.sin(flap));
      const bob = flying ? Math.sin(flap) * 1.8 : 0;
      g.setAttribute("transform", `translate(${pos.x.toFixed(2)} ${(pos.y + bob).toFixed(2)}) rotate(${lean.toFixed(2)})`);
      lw.setAttribute("transform", `scale(${open.toFixed(3)} 1)`);
      rw.setAttribute("transform", `scale(${open.toFixed(3)} 1)`);
    };

    const step = (dt: number) => {
      t += dt;
      if (state === "rest") {
        flap += dt * Math.PI * 2 * 0.4; // a lazy beat every ~2.5 s
        lean += (0 - lean) * Math.min(1, dt * 3);
        timer -= dt;
        if (timer <= 0) {
          target = pickNext();
          state = "fly";
        }
      } else {
        flap += dt * Math.PI * 2 * 2.1; // about two beats a second
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);
        // Slow cruise, easing down as it arrives; a little sideways wander.
        const speed = Math.min(24, 5 + dist * 0.5);
        const wander = Math.sin(t * 1.3) * 8;
        const dvx = (dx / (dist || 1)) * speed;
        const dvy = (dy / (dist || 1)) * speed + wander - (dist > 40 ? 6 : 0); // floats a bit higher mid-flight
        const k = Math.min(1, dt * 1.6);
        vel.x += (dvx - vel.x) * k;
        vel.y += (dvy - vel.y) * k;
        pos.x += vel.x * dt;
        pos.y = Math.max(18, pos.y + vel.y * dt);
        lean += (Math.max(-12, Math.min(12, vel.x * 0.5)) - lean) * Math.min(1, dt * 2.5);
        if (dist < 1.5) {
          pos.x = target.x;
          pos.y = target.y;
          vel.x = vel.y = 0;
          state = "rest";
          timer = 3 + Math.random() * 4;
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      step(dt);
      draw();
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };

    draw();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(svg);
    document.addEventListener("visibilitychange", run);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  const start = PERCHES[Math.floor(PERCHES.length / 2)] ?? { x: W / 2, y: 40 };
  return (
    <g ref={body} transform={`translate(${start.x} ${start.y})`}>
      <defs>
        <linearGradient id="bf-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d97f5" />
          <stop offset="1" stopColor="#c9d5ff" />
        </linearGradient>
      </defs>
      {/* Each wing pair is drawn on its own side of the body and squeezed
          toward it to beat. */}
      <g ref={left}>
        <path d="M0 -1 C -6 -13, -17 -14, -16 -5 C -15 0, -8 1, 0 0 Z" fill="url(#bf-wing)" opacity="0.92" />
        <path d="M0 1 C -8 2, -13 8, -9 11 C -6 13, -2 8, 0 2 Z" fill="url(#bf-wing)" opacity="0.8" />
        <circle cx="-10" cy="-7" r="1.4" fill="white" opacity="0.7" />
      </g>
      <g ref={right}>
        <path d="M0 -1 C 6 -13, 17 -14, 16 -5 C 15 0, 8 1, 0 0 Z" fill="url(#bf-wing)" opacity="0.92" />
        <path d="M0 1 C 8 2, 13 8, 9 11 C 6 13, 2 8, 0 2 Z" fill="url(#bf-wing)" opacity="0.8" />
        <circle cx="10" cy="-7" r="1.4" fill="white" opacity="0.7" />
      </g>
      <ellipse cx="0" cy="1" rx="1.1" ry="5.5" fill="#4b5570" />
      <path d="M-0.5 -4 Q -3 -8 -4 -9 M0.5 -4 Q 3 -8 4 -9" stroke="#4b5570" strokeWidth="0.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function Meadow() {
  return (
    <div aria-hidden className="pointer-events-none relative mt-2 h-[110px] w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          {/* Fade the field out at both ends so it melts into the page. */}
          <linearGradient id="meadow-fade" x1="0" x2="1">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.15" stopColor="white" />
            <stop offset="0.85" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="meadow-mask">
            <rect width={W} height={H} fill="url(#meadow-fade)" />
          </mask>
        </defs>
        <g mask="url(#meadow-mask)">
          {BLADES.map((b, i) => (
            <path
              key={i}
              className="blade motion-reduce:animate-none"
              d={`M${b.x} ${H} Q ${b.x + b.lean * 0.3} ${H - b.h * 0.6}, ${b.x + b.lean} ${H - b.h}`}
              stroke={b.tint}
              strokeWidth={b.w}
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
              style={{ animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, transformOrigin: `${b.x}px ${H}px` }}
            />
          ))}
          {FLOWERS.map((f, i) => (
            <g
              key={i}
              className="blade motion-reduce:animate-none"
              style={{ animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, transformOrigin: `${f.x}px ${H}px` }}
            >
              <line x1={f.x} y1={H} x2={f.x} y2={H - f.h} stroke="#94b89a" strokeWidth="1.4" />
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx={f.x}
                  cy={H - f.h - f.r}
                  rx={f.r * 0.7}
                  ry={f.r}
                  fill={f.c}
                  opacity="0.85"
                  transform={`rotate(${a} ${f.x} ${H - f.h})`}
                />
              ))}
              <circle cx={f.x} cy={H - f.h} r={f.r * 0.45} fill="#ead97a" />
            </g>
          ))}
          <Butterfly />
        </g>
      </svg>
    </div>
  );
}

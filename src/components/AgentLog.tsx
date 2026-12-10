"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { inspect } from "@/lib/inspect";

// A little terminal showing the subagent system at work. Lines type in one
// by one and the run loops. Illustrative, not live output.
const RUNS = [
  [
    { t: "$ agent run architecture-audit", c: "text-white" },
    { t: "→ reading index.mdc and every rule it routes to", c: "text-neutral-400" },
    { t: "→ checking feature modules against conventions", c: "text-neutral-400" },
    { t: "✓ hooks, schemas and error boundaries follow the rules", c: "text-[#a6c9a9]" },
  ],
  [
    { t: "$ agent run dependency-watch", c: "text-white" },
    { t: "→ scanning package.json for outdated packages", c: "text-neutral-400" },
    { t: "→ cross-checking security advisories", c: "text-neutral-400" },
    { t: "✓ summary written to the daily dev log", c: "text-[#a6c9a9]" },
  ],
  [
    { t: "$ agent run code-review --pr current", c: "text-white" },
    { t: "→ loading the team's own .mdc rules at runtime", c: "text-neutral-400" },
    { t: "→ reviewing the diff against them", c: "text-neutral-400" },
    { t: "✓ 3 suggestions, each linked to the rule it comes from", c: "text-[#a6c9a9]" },
  ],
];

export default function AgentLog() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(reduce ? 4 : 0);

  useEffect(() => {
    if (reduce) {
      setShown(4);
      return;
    }
    if (!inView) return;
    const id = setTimeout(
      () => {
        if (shown < RUNS[run].length) setShown(shown + 1);
        else {
          setShown(0);
          setRun((run + 1) % RUNS.length);
        }
      },
      shown < RUNS[run].length ? 700 : 2600,
    );
    return () => clearTimeout(id);
  }, [inView, shown, run, reduce]);

  return (
    <div
      ref={ref}
      {...inspect("AgentLog", { runs: RUNS.length, loop: true, pauseOffscreen: true })}
      aria-label="Example output from my AI subagents"
      role="img"
      className="overflow-hidden rounded-xl border border-neutral-800 bg-[#111214] shadow-xl"
    >
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 font-mono text-[0.65rem] text-neutral-500">subagents — zsh</span>
      </div>
      <div className="h-[8.5rem] p-4 font-mono text-[0.72rem] leading-6">
        <AnimatePresence mode="popLayout">
          {RUNS[run].slice(0, shown).map((line) => (
            <motion.p
              key={`${run}-${line.t}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`truncate ${line.c}`}
            >
              {line.t}
            </motion.p>
          ))}
        </AnimatePresence>
        <span className="inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-neutral-400" />
      </div>
    </div>
  );
}

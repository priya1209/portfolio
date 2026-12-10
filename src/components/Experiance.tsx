"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

import { education, experience } from "@/data/site";

import { inspect } from "@/lib/inspect";

import Section from "./Section";

const TINTS = ["#8da7ff", "#a6c9a9", "#eba4b8", "#ead97a"];

// One row per job, opening like an accordion. The most detailed recent job starts open.
export default function Experiance() {
  const [open, setOpen] = useState<number | null>(1);

  return (
    <Section id="experience" swatches={TINTS} title="Experience & Education">
      <p className="label mb-3">Work experience</p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {experience.map((exp, i) => {
          const isOpen = open === i;
          const hasDetails = exp.bullets.length > 0 || exp.tech.length > 0;
          return (
            <li key={`${exp.company}-${exp.period}`} {...inspect("ExperienceItem", { company: exp.company, expanded: isOpen })}>
              <button
                type="button"
                disabled={!hasDetails}
                aria-expanded={hasDetails ? isOpen : undefined}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors enabled:cursor-pointer enabled:hover:bg-neutral-50"
              >
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-ink/80"
                  style={{ background: `linear-gradient(135deg, ${TINTS[i % 4]}, white)` }}
                >
                  {exp.company[0]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">{exp.company}</span>
                  <span className="block truncate text-xs text-ink-muted">
                    {exp.role} · {exp.location}
                  </span>
                </span>
                <span className="hidden shrink-0 text-xs text-ink-muted sm:block">{exp.period}</span>
                {hasDetails && (
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="shrink-0 text-ink-muted">
                    <FiChevronDown aria-hidden />
                  </motion.span>
                )}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && hasDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pl-16">
                      <p className="mb-2 text-xs text-ink-muted sm:hidden">{exp.period}</p>
                      <ul className="space-y-1.5 text-sm leading-relaxed text-ink-soft">
                        {exp.bullets.map((b) => (
                          <li key={b} className="relative pl-3.5 before:absolute before:left-0 before:top-[0.65em] before:size-1 before:rounded-full before:bg-neutral-400">
                            {b}
                          </li>
                        ))}
                      </ul>
                      {exp.tech.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tech used">
                          {exp.tech.map((t) => (
                            <li key={t} className="chip">{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <p className="label mb-3 mt-8">Education</p>
      <ul className="space-y-3">
        {education.map((e) => (
          <li key={e.degree} className="flex items-baseline justify-between gap-4">
            <span>
              <span className="block font-medium text-ink">{e.degree}</span>
              <span className="block text-xs text-ink-muted">{e.school}</span>
            </span>
            <span className="font-mono text-xs text-ink-muted">{e.year}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

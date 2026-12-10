"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiArrowUpRight, FiBookOpen, FiX } from "react-icons/fi";

import { type Category, type Project, projects } from "@/data/site";

import { inspect } from "@/lib/inspect";

import Section from "./Section";
import { ACCENT } from "./ui";

const TABS: ("All" | Category)[] = ["All", "Client", "Open source", "Products", "Craft"];

export default function Projects() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [open, setOpen] = useState<Project | null>(null);
  const shown = tab === "All" ? projects : projects.filter((p) => p.category === tab);

  return (
    <Section id="work" swatches={["#8da7ff", "#a6c9a9", "#eba4b8", "#ead97a"]} title="Projects" aside={<span className="text-xs text-ink-muted">{projects.length} case studies</span>}>
      {/* Filter tabs: the white pill glides to the chosen tab. */}
      <LayoutGroup id="project-tabs">
        <div {...inspect("FilterTabs", { active: tab, layoutId: "tab-pill" })} role="tablist" aria-label="Filter projects" className="mb-4 inline-flex rounded-full bg-neutral-100 p-1">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className="relative rounded-full px-3 py-1 text-xs font-medium text-ink-soft transition-colors aria-selected:text-ink"
            >
              {tab === t && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-full bg-white shadow-sm"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      {/* While one card is hovered the others step back, so the eye goes
          to the one under the cursor. Done on the inner wrapper, because
          framer-motion owns the article's own opacity. */}
      <motion.div layout className="project-grid grid gap-x-6 gap-y-12 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.article
              key={p.name}
              layout
              initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="group h-full"
              {...inspect("ProjectCard", { name: p.name, category: p.category, accent: p.accent, ...(p.status ? { status: p.status } : {}) })}
            >
              <div className="project-card flex h-full flex-col transition-[opacity,filter] duration-300 ease-out motion-reduce:transition-none">
              <button
                type="button"
                onClick={() => setOpen(p)}
                className="block w-full cursor-pointer rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                aria-label={`Open the ${p.name} case study`}
              >
                <Thumbnail project={p} />
              </button>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="font-medium text-ink">{p.name}</h3>
                {p.status && <StatusTag status={p.status} />}
              </div>
              {/* Room for three lines, so short taglines don't pull their
                  buttons up out of line with the card beside them. */}
              <p className="mt-1.5 min-h-[3lh] text-sm leading-relaxed text-ink-muted">{p.tagline}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setOpen(p)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-ink px-3 text-xs font-medium text-white transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none"
                >
                  Case study <FiBookOpen aria-hidden />
                </button>
                {p.links?.live && <SmallLink href={p.links.live}>Live</SmallLink>}
                {p.links?.code && <SmallLink href={p.links.code}>Code</SmallLink>}
              </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </Section>
  );
}

function StatusTag({ status }: { status: string }) {
  const live = status === "Live";
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-ink-muted">
      <span className="relative flex size-1.5">
        {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#6fae7a]/70 motion-reduce:hidden" />}
        <span className={`relative inline-flex size-1.5 rounded-full ${live ? "bg-[#6fae7a]" : "bg-neutral-400"}`} />
      </span>
      {status}
    </span>
  );
}

function SmallLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-white px-3 text-xs font-medium text-ink shadow-xs transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none"
    >
      {children} <FiArrowUpRight aria-hidden />
    </a>
  );
}

// A halftone field in the project's colour with a tiny browser window
// floating in it. On hover the window lifts and plays a small animation
// that hints at what the project does (see Motif), and an "Open" pill
// rises in the corner.
function Thumbnail({ project, large }: { project: Project; large?: boolean }) {
  const c = ACCENT[project.accent];
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-line ${large ? "aspect-[16/8]" : "aspect-[16/10]"}`}
      style={{ backgroundColor: `color-mix(in srgb, ${c} 18%, white)` }}
    >
      <div
        aria-hidden
        className="halftone absolute -inset-6 transition-transform duration-700 ease-out group-hover:translate-x-3 group-hover:-translate-y-2 motion-reduce:transition-none"
        style={{ "--dot": c } as React.CSSProperties}
      />
      <div className="absolute inset-x-[12%] top-[16%] bottom-0 overflow-hidden rounded-t-lg border border-black/5 bg-white shadow-xl transition-[transform,box-shadow] duration-500 ease-out group-hover:-translate-y-2.5 group-hover:shadow-2xl motion-reduce:transition-none">
        <div className="flex items-center gap-1 border-b border-black/5 px-2.5 py-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-neutral-200" />
          ))}
          <span className="ml-2 h-1.5 w-16 rounded-full bg-neutral-100" />
        </div>
        <div className="grid place-items-center px-4 pt-[9%] text-center">
          <p className="text-[0.55rem] font-medium uppercase tracking-widest text-ink-muted">{project.category}</p>
          <p className={`mt-1 font-semibold leading-tight text-ink ${large ? "text-2xl" : "text-[0.95rem]"}`}>
            {project.headline}
          </p>
          <span className="mt-2 h-1.5 w-10 rounded-full" style={{ backgroundColor: c }} />
        </div>
        <div aria-hidden className={`mx-auto w-[80%] ${large ? "mt-8" : "mt-[6%]"}`}>
          <Motif kind={project.preview} color={c} />
        </div>
      </div>
      {!large && (
        <span
          aria-hidden
          className="absolute right-3 bottom-3 inline-flex translate-y-2 items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[0.65rem] font-medium text-white opacity-0 shadow-md transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
        >
          Open case study <FiArrowUpRight />
        </span>
      )}
    </div>
  );
}

const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, white)`;

// One small, different animation per project. Each is drawn at rest and
// plays only while its card is hovered (CSS in globals.css, "m-" classes);
// reduced motion keeps them still.
function Motif({ kind, color: c }: { kind: Project["preview"]; color: string }) {
  const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

  if (kind === "table")
    // Rows of shipments slide in one after another.
    return (
      <div className="space-y-1.5">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="m-slide flex items-center gap-2 rounded-md border border-black/5 px-2 py-1.5" style={i(n)}>
            <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: c }} />
            <span className="h-1 w-1/4 rounded-full bg-neutral-200" />
            <span className="h-1 flex-1 rounded-full bg-neutral-100" />
            <span className="h-2.5 w-8 rounded-full" style={{ backgroundColor: tint(c, n === 1 ? 70 : 30) }} />
          </div>
        ))}
      </div>
    );

  if (kind === "shop")
    // Product tiles hop up in turn, as if being browsed.
    return (
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((n) => (
          <div key={n} className="m-rise rounded-md border border-black/5 p-1.5" style={i(n)}>
            <div className="relative h-8 rounded-sm" style={{ backgroundColor: tint(c, 36 - n * 8) }}>
              {n === 1 && <span className="m-pop absolute top-1 right-1 size-2 rounded-full bg-white" style={i(3)} />}
            </div>
            <div className="mt-1.5 h-1 w-3/4 rounded-full bg-neutral-200" />
            <div className="mt-1 h-1.5 w-1/3 rounded-full" style={{ backgroundColor: tint(c, 60) }} />
          </div>
        ))}
      </div>
    );

  if (kind === "components")
    // A switch flips on, a box gets ticked, a button is pressed.
    return (
      <div className="flex items-center justify-center gap-4 rounded-md border border-black/5 py-3">
        <span className="m-switch relative h-4 w-7 rounded-full bg-neutral-200" style={{ "--on": c } as React.CSSProperties}>
          <span className="m-knob absolute top-0.5 left-0.5 size-3 rounded-full bg-white shadow-sm" />
        </span>
        <span className="m-check grid size-4 place-items-center rounded border border-neutral-300" style={{ "--on": c } as React.CSSProperties}>
          <svg viewBox="0 0 12 12" className="size-2.5">
            <path d="M2.5 6.5l2.2 2.2 4.8-5" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="m-tick" />
          </svg>
        </span>
        <span className="m-press rounded-md px-2.5 py-1 text-[0.5rem] font-semibold text-ink" style={{ backgroundColor: tint(c, 55) }}>
          Button
        </span>
      </div>
    );

  if (kind === "chat")
    // A short conversation pops in, then someone starts typing.
    return (
      <div className="space-y-1.5">
        <div className="m-pop w-3/5 rounded-lg rounded-bl-sm bg-neutral-100 px-2 py-1.5" style={i(0)}>
          <div className="h-1 w-full rounded-full bg-neutral-300" />
        </div>
        <div className="m-pop ml-auto w-1/2 rounded-lg rounded-br-sm px-2 py-1.5" style={{ ...i(1), backgroundColor: tint(c, 55) }}>
          <div className="h-1 w-full rounded-full bg-white/80" />
        </div>
        <div className="m-pop flex w-12 gap-1 rounded-lg rounded-bl-sm bg-neutral-100 px-2 py-1.5" style={i(2)}>
          {[0, 1, 2].map((n) => (
            <span key={n} className="m-dot size-1 rounded-full bg-neutral-400" style={i(n)} />
          ))}
        </div>
      </div>
    );

  // wave: a voice waveform that starts to move.
  return (
    <div className="flex h-12 items-center justify-center gap-[3px]">
      {Array.from({ length: 18 }, (_, n) => {
        const rest = 0.3 + 0.7 * Math.sin((n / 17) * Math.PI) ** 2;
        return (
          <span
            key={n}
            className="m-wave w-1 rounded-full"
            style={{ ...i(n), height: "100%", transform: `scaleY(${rest.toFixed(2)})`, backgroundColor: tint(c, 50 + (n % 3) * 15) }}
          />
        );
      })}
    </div>
  );
}

function CaseStudy({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // Portalled to <body>: the scroll reveals around it use transforms and
  // filters, which would otherwise trap a fixed overlay inside the section.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!project) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, [project, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            {...inspect("CaseStudyDialog", { "aria-modal": true, focusTrap: true, onEscape: "close" })}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close case study"
              className="absolute right-4 top-4 z-10 grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:rotate-90 motion-reduce:transition-none"
            >
              <FiX />
            </button>
            <Thumbnail project={project} large />
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <h3 id="case-title" className="text-xl font-semibold text-ink">
                {project.name}
              </h3>
              {project.status && <StatusTag status={project.status} />}
            </div>
            <p className="mt-1 text-ink-soft">{project.tagline}</p>

            <h4 className="label mt-6">The problem</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{project.problem}</p>

            <h4 className="label mt-6">What I decided</h4>
            <motion.ul
              className="mt-2 space-y-2.5 text-sm leading-relaxed text-ink-soft"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
            >
              {project.decisions.map((d) => (
                <motion.li
                  key={d}
                  variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }}
                  className="relative pl-4"
                >
                  <span
                    aria-hidden
                    className="absolute left-0 top-[0.6em] size-1.5 rounded-full"
                    style={{ backgroundColor: ACCENT[project.accent] }}
                  />
                  {d}
                </motion.li>
              ))}
            </motion.ul>

            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Built with">
              {project.tags.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
            {(project.links?.live || project.links?.code) && (
              <div className="mt-5 flex gap-2">
                {project.links?.live && <SmallLink href={project.links.live}>Live demo</SmallLink>}
                {project.links?.code && <SmallLink href={project.links.code}>Code</SmallLink>}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

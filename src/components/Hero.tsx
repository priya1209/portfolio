"use client";

import { motion } from "framer-motion";
import { TbBolt, TbBrandReact, TbMapPin, TbSparkles } from "react-icons/tb";

import { site } from "@/data/site";
import { inspect } from "@/lib/inspect";

import GlowWords from "./motion/GlowWords";
import { ArrowButton } from "./ui";
import { WatercolorWave } from "./WatercolorWave";

const EASE = [0.22, 1, 0.36, 1] as const;
const fade = (delay: number) => ({
  initial: { opacity: 0, y: 12, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { delay, duration: 0.7, ease: EASE },
});

export default function Hero() {
  const { links } = site;

  return (
    <section id="intro" data-redline='["#8da7ff","#6fae7a"]' {...inspect("Hero", { role: site.role, openToWork: true })} aria-labelledby="hero-title" className="pt-4">
      <GlowWords
        as="h1"
        id="hero-title"
        onView={false}
        text={`Hi, I'm ${site.name}`}
        className="text-[2.1rem] font-normal tracking-tight text-ink sm:text-4xl"
      />

      <motion.p {...fade(0.55)} className="mt-3 text-[1.05rem] leading-relaxed text-ink">
        <em className="font-semibold">{site.role}.</em> Building{" "}
        <TbSparkles aria-hidden className="inline -translate-y-px text-[#8da7ff]" />{" "}
        <em className="font-medium">interfaces that feel right</em>, scalable component systems and{" "}
        <TbBrandReact aria-hidden className="inline -translate-y-px text-[#6fae7a]" />{" "}
        <em className="font-medium">thoughtful developer tooling</em>.
      </motion.p>

      <motion.p {...fade(0.62)} className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
        {site.intro} {site.now}
      </motion.p>

      {/* Availability as a quiet spec strip: three labelled cells with
          hairline dividers. Stacks on phones, one row from sm up. */}
      <motion.dl
        {...fade(0.7)}
        aria-label="Availability"
        className="mt-6 grid max-w-2xl grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur-sm sm:grid-cols-[auto_1fr_auto] sm:divide-x sm:divide-y-0"
      >
        <div className="px-4 py-3">
          <dt className="text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ink-muted">Open to</dt>
          <dd className="mt-1 flex items-center gap-2 whitespace-nowrap text-[0.82rem] font-medium text-ink">
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#6fae7a]/60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-[#6fae7a]" />
            </span>
            {site.availability.status}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="flex items-center gap-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <TbMapPin aria-hidden className="size-3" /> Location
          </dt>
          <dd className="mt-1 text-[0.82rem] text-ink">
            {site.availability.locations.map((place, i) => (
              <span key={place}>
                {i > 0 && <span aria-hidden className="mx-1.5 text-ink-muted/60">/</span>}
                {place}
              </span>
            ))}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="flex items-center gap-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <TbBolt aria-hidden className="size-3" /> Joining
          </dt>
          <dd className="mt-1 whitespace-nowrap text-[0.82rem] font-medium text-ink">{site.availability.note}</dd>
        </div>
      </motion.dl>

      <motion.div {...fade(0.85)} className="mt-6 flex flex-wrap gap-3">
        <ArrowButton href="#work" accent="blue">
          See my work
        </ArrowButton>
        {links.resume && (
          <ArrowButton href={links.resume} accent="green" external>
            Résumé
          </ArrowButton>
        )}
        {links.email && (
          <ArrowButton href={`mailto:${links.email}`} accent="pink">
            Email me
          </ArrowButton>
        )}
        {links.cal && (
          <ArrowButton href={links.cal} accent="green" external>
            Book a call
          </ArrowButton>
        )}
      </motion.div>

      {/* The painting: decoration only, the hero reads complete without it. */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 1.2, ease: EASE }}
        className="-mx-4 -my-6 sm:-mx-6 sm:-my-10"
        {...inspect("WatercolorWave", { strokes: 37, mixing: "subtractive", renderer: "WebGL" })}
      >
        <WatercolorWave className="block aspect-[26/12] w-full sm:aspect-[26/9]" />
      </motion.div>
    </section>
  );
}

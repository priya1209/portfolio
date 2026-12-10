"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { TbBrush, TbMessageCircle, TbSchool, TbSparkles, TbTarget, TbUsers } from "react-icons/tb";

import { aiSkills, learning, lookingFor, sideProjects, site, softSkills } from "@/data/site";

import AgentLog from "./AgentLog";
import GlowWords from "./motion/GlowWords";
import { rise, stagger } from "./motion/Reveal";
import { inspect } from "@/lib/inspect";

import Section from "./Section";
import { ACCENT, ArrowButton } from "./ui";

const ICON = { target: TbTarget, chat: TbMessageCircle, users: TbUsers, school: TbSchool, brush: TbBrush, spark: TbSparkles };
const TINT = [ACCENT.blue, ACCENT.green, ACCENT.pink, ACCENT.butter];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function AboutContent() {
  return (
    <>
      {/* ── Intro ─────────────────────────────────────────────── */}
      <section id="about" data-redline='["#8da7ff","#a6c9a9","#eba4b8"]' aria-labelledby="about-title" className="pt-4">
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/" className="group inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink">
            <FiArrowLeft aria-hidden className="transition-transform group-hover:-translate-x-1" /> Back home
          </Link>
        </motion.div>
        <GlowWords
          as="h1"
          id="about-title"
          onView={false}
          delay={0.1}
          text="Beyond the code"
          className="mt-4 text-[2.1rem] font-normal tracking-tight text-ink sm:text-4xl"
        />
        <motion.p
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
          className="mt-3 text-[1.05rem] leading-relaxed text-ink"
        >
          <em className="font-semibold">How I work</em>, <em className="font-semibold">how I use AI</em>, and{" "}
          <em className="font-semibold">what I build for fun</em>.
        </motion.p>

      </section>

      {/* ── Soft skills ───────────────────────────────────────── */}
      <Section id="soft-skills" swatches={TINT} title="How I work" aside={<span className="text-xs text-ink-muted">soft skills</span>}>
        <motion.ul
          className="grid gap-3 sm:grid-cols-2"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-5% 0px" }}
        >
          {softSkills.map((s, i) => {
            const Icon = ICON[s.icon as keyof typeof ICON];
            const tint = TINT[i % 4];
            return (
              <motion.li
                key={s.title}
                variants={rise}
                whileHover={{ y: -4 }}
                {...inspect("SoftSkillCard", { title: s.title, icon: s.icon })}
                className="group relative overflow-hidden rounded-xl border border-line bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden
                  className="absolute -right-6 -top-6 size-20 rounded-full opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-70"
                  style={{ background: tint }}
                />
                <span
                  className="relative grid size-9 place-items-center rounded-lg transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                  style={{ background: `color-mix(in srgb, ${tint} 30%, white)` }}
                >
                  <Icon aria-hidden className="text-ink" />
                </span>
                <h3 className="relative mt-3 font-semibold text-ink">{s.title}</h3>
                <p className="relative mt-1 text-sm leading-relaxed text-ink-muted">{s.proof}</p>
              </motion.li>
            );
          })}
        </motion.ul>
      </Section>

      {/* ── AI skills ─────────────────────────────────────────── */}
      <Section id="ai" swatches={["#111214", "#a6c9a9"]} title="AI in my workflow">
        <p className="mb-5 text-ink-soft">{aiSkills.intro}</p>
        <AgentLog />
        <p className="mt-2 text-right text-[0.65rem] text-ink-muted">Example run</p>

        <motion.ul
          className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-5% 0px" }}
        >
          {aiSkills.items.map((a, i) => (
            <motion.li key={a.title} variants={rise} className="flex gap-3" {...inspect("AISkill", { index: i + 1 })}>
              <span
                className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[0.6rem] font-semibold text-ink"
                style={{ background: TINT[i % 4] }}
              >
                {i + 1}
              </span>
              <span>
                <span className="block font-medium text-ink">{a.title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{a.text}</span>
              </span>
            </motion.li>
          ))}
        </motion.ul>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="label mr-1">Tools</span>
          {aiSkills.tools.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      </Section>

      {/* ── Side projects ─────────────────────────────────────── */}
      <Section id="side-projects" swatches={TINT} title="Built along the way">
        <motion.ul
          className="space-y-3"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-5% 0px" }}
        >
          {sideProjects.map((p, i) => (
            <motion.li
              key={p.name}
              variants={rise}
              {...inspect("SideProject", { name: p.name })}
              className="group flex gap-4 rounded-xl border border-line bg-white p-4 shadow-xs transition hover:translate-x-1 hover:shadow-md"
            >
              <span
                aria-hidden
                className="mt-1 h-10 w-1 shrink-0 rounded-full transition-all duration-300 group-hover:h-14"
                style={{ background: TINT[i % 4] }}
              />
              <span className="min-w-0">
                <span className="block font-medium text-ink">{p.name}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{p.text}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </span>
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </Section>

      {/* ── Learning + looking for ────────────────────────────── */}
      <Section id="now" swatches={["#8da7ff", "#6fae7a"]} title="Right now">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-5 shadow-xs">
            <p className="label">Currently learning</p>
            <ul className="mt-3 space-y-2">
              {learning.map((l) => (
                <li key={l} className="flex items-center gap-2 text-sm text-ink-soft">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8da7ff]/60 motion-reduce:hidden" />
                    <span className="relative inline-flex size-2 rounded-full bg-[#8da7ff]" />
                  </span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-gradient-to-br from-[#f1f7f1] to-white p-5 shadow-xs">
            <p className="label">What I&rsquo;m looking for</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {[lookingFor.roles, lookingFor.where, lookingFor.when].map((l) => (
                <li key={l} className="flex items-start gap-2">
                  <FiCheck aria-hidden className="mt-0.5 shrink-0 text-[#6fae7a]" /> {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <ArrowButton href="/#work" accent="blue">
            See my projects
          </ArrowButton>
          {site.links.email && (
            <ArrowButton href={`mailto:${site.links.email}`} accent="pink">
              Let&rsquo;s talk
            </ArrowButton>
          )}
        </div>
      </Section>
    </>
  );
}

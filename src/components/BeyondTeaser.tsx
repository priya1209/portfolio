"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

import { inspect } from "@/lib/inspect";

import { Reveal } from "./motion/Reveal";

const CHIPS = ["Soft skills", "AI workflow", "Side projects", "Fun facts"];

// The doorway to /about: a card that tilts its chips toward you on hover.
export default function BeyondTeaser() {
  return (
    <Reveal className="mt-20">
      <Link
        href="/about"
        {...inspect("TeaserCard", { href: "/about", chips: 4 })}
        className="group relative block overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#eef2ff] via-white to-[#f1f7f1] p-6 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <span
          aria-hidden
          className="absolute -right-10 -top-10 size-40 rounded-full bg-[#f6d9e2] opacity-60 blur-2xl transition-transform duration-700 group-hover:scale-125"
        />
        <p className="label">Beyond the code</p>
        <p className="mt-2 max-w-md text-lg font-medium text-ink">
          How I work with people, how I put AI to work, and the things I build just because.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CHIPS.map((c, i) => (
            <motion.li
              key={c}
              className="rounded-full border border-line bg-white/80 px-3 py-1 text-xs text-ink-soft"
              whileHover={{ y: -2 }}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.08 }}
            >
              {c}
            </motion.li>
          ))}
        </ul>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink">
          Read more about me
          <FiArrowRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </Link>
    </Reveal>
  );
}

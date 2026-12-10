"use client";

import { motion } from "framer-motion";

import { site } from "@/data/site";

import Meadow from "./Meadow";
import GlowWords from "./motion/GlowWords";
import { ArrowButton } from "./ui";
import { WatercolorWave } from "./WatercolorWave";

export default function Contact() {
  const { links } = site;
  return (
    <footer id="contact" data-redline='["#a6c9a9","#eba4b8","#8da7ff"]' className="mt-24 scroll-mt-16 border-t border-line pt-10">
      <div className="flex items-start justify-between gap-6">
        <div>
          <GlowWords text={site.name} className="text-2xl font-normal text-ink" glow="#a6c9a9" />
          <p className="mt-1 text-sm text-ink-muted">
            Building interfaces that <span className="underline decoration-[#8da7ff] decoration-2 underline-offset-4">feel right</span> ✧
          </p>
          <motion.div
            className="mt-5 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            {links.email && (
              <ArrowButton href={`mailto:${links.email}`} accent="blue">
                Say hello
              </ArrowButton>
            )}
            {links.cal && (
              <ArrowButton href={links.cal} accent="green" external>
                Schedule a call
              </ArrowButton>
            )}
            {links.linkedin && (
              <ArrowButton href={links.linkedin} accent="pink" external>
                LinkedIn
              </ArrowButton>
            )}
          </motion.div>
        </div>
        {/* A little painted signature, the same paint as the hero. */}
        <WatercolorWave className="hidden aspect-[26/15] w-40 shrink-0 sm:block" />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <p>
          Made with <span className="text-[#eba4b8]">♥</span> using Next.js · watercolour painted live in WebGL
        </p>
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
      <Meadow />
    </footer>
  );
}

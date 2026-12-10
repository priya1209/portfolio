"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useState } from "react";
import { FiArrowUp, FiBriefcase, FiLayers, FiMail, FiUser } from "react-icons/fi";

import { site } from "@/data/site";

// A reading-progress line across the top, and a small dock on the right
// that jumps between sections and appears once you've scrolled a bit.
export default function Dock() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 400));

  const items = [
    { href: "/#work", label: "Projects", Icon: FiLayers },
    { href: "/about", label: "Beyond the code", Icon: FiUser },
    { href: "/#experience", label: "Experience", Icon: FiBriefcase },
    { href: site.links.email ? `mailto:${site.links.email}` : "#contact", label: "Contact", Icon: FiMail },
  ];

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-gradient-to-r from-[#a6c9a9] via-[#8da7ff] to-[#eba4b8]"
        style={{ scaleX: progress }}
      />
      <AnimatePresence>
        {show && (
          <motion.nav
            aria-label="Quick links"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed bottom-6 right-4 z-40 hidden flex-col gap-2 rounded-xl border border-line bg-white/80 p-1.5 shadow-lg backdrop-blur-md sm:flex"
          >
            {items.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                title={label}
                aria-label={label}
                className="grid size-8 place-items-center rounded-lg text-ink-soft transition hover:bg-neutral-100 hover:text-ink"
              >
                <Icon />
              </a>
            ))}
            <span className="mx-1.5 h-px bg-line" />
            <button
              type="button"
              title="Back to top"
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0 })}
              className="grid size-8 place-items-center rounded-lg text-ink-soft transition hover:-translate-y-0.5 hover:bg-neutral-100 hover:text-ink"
            >
              <FiArrowUp />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

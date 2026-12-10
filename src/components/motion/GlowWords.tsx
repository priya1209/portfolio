"use client";

import { motion, useReducedMotion } from "framer-motion";

// Words arrive one by one: each fades in while a soft coloured glow blooms
// behind it and dies away. Screen readers get the plain sentence once.
export default function GlowWords({
  text,
  as: Tag = "h2",
  className,
  glow = "#8da7ff",
  delay = 0,
  onView = true,
  id,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  glow?: string;
  delay?: number;
  // true: plays when scrolled into view. false: plays on mount (the hero).
  onView?: boolean;
  id?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const trigger = onView
    ? { whileInView: "show", viewport: { once: true, margin: "-10% 0px" } }
    : { animate: "show" };

  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden initial={reduce ? "show" : "hidden"} {...trigger} className="inline">
        {words.map((w, i) => {
          const d = delay + i * 0.12;
          return (
            <span key={i} className="relative inline-block whitespace-pre">
              <motion.span
                className="absolute inset-0 text-transparent"
                style={{ textShadow: `0 0 0.06em ${glow}, 0 0 0.2em ${glow}`, filter: "blur(1.6px)" }}
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: [0, 1, 0], transition: { delay: d, duration: 1.1, times: [0, 0.35, 1] } },
                }}
              >
                {w}
              </motion.span>
              <motion.span
                className="relative inline-block"
                variants={{
                  hidden: { opacity: 0, y: "0.25em", filter: "blur(6px)" },
                  show: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { delay: d, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
              >
                {w}
              </motion.span>
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

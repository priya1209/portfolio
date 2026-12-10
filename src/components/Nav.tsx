"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbHeart, TbSparkles } from "react-icons/tb";
import { FiFileText, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";

import { site } from "@/data/site";
import { inspect } from "@/lib/inspect";

import { IconButton } from "./ui";

export default function Nav() {
  const { links } = site;
  const path = usePathname();
  const icons = [
    links.github && { href: links.github, label: "GitHub", Icon: FiGithub },
    links.linkedin && { href: links.linkedin, label: "LinkedIn", Icon: FiLinkedin },
    links.resume && { href: links.resume, label: "Résumé", Icon: FiFileText },
    links.email && { href: `mailto:${links.email}`, label: "Email", Icon: FiMail },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof FiMail }[];

  return (
    <header className="flex h-20 items-center justify-between">
      <motion.a
        href="/"
        aria-label={`${site.name}, home`}
        {...inspect("Logo", { font: "Pacifico", whileHover: "spring" })}
        className="font-script text-4xl leading-none text-ink"
        initial={{ opacity: 0, rotate: -8, scale: 0.8 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        whileHover={{ rotate: -6, scale: 1.08 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      >
        P
      </motion.a>
      <nav aria-label="Profiles" className="flex items-center gap-2">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <NavPill href="/about" label="Beyond the code" Icon={TbHeart} from="#eba4b8" to="#ead97a" active={path === "/about"} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <NavPill href="/craft" label="Craft" Icon={TbSparkles} from="#8da7ff" to="#a6c9a9" active={path === "/craft"} />
        </motion.div>
        {icons.map(({ href, label, Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.07 }}
          >
            <IconButton href={href} label={label}>
              <Icon />
            </IconButton>
          </motion.div>
        ))}
      </nav>
    </header>
  );
}

// A nav link that comes alive on hover: a pastel wash sweeps in from the
// left, every letter rolls up and is replaced by a copy rolling in from
// below (staggered, so the word ripples), and a small icon slides in.
// Screen readers just hear the label; the letters are aria-hidden.
function NavPill({
  href,
  label,
  Icon,
  from,
  to,
  active,
}: {
  href: string;
  label: string;
  Icon: typeof TbHeart;
  from: string;
  to: string;
  active: boolean;
}) {
  const letters = [...label];
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className="nav-pill group relative mr-1 inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full border border-line bg-white px-3.5 text-xs font-medium text-ink shadow-xs transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-[current=page]:border-transparent"
      style={{ "--from": from, "--to": to } as React.CSSProperties}
    >
      <span aria-hidden className="nav-pill-wash absolute inset-0" />
      <Icon aria-hidden className="nav-pill-icon relative size-3.5 shrink-0" />
      <span aria-hidden className="relative inline-flex overflow-hidden whitespace-pre">
        {letters.map((ch, i) => (
          <span key={i} className="nav-pill-letter relative inline-block" style={{ "--i": i } as React.CSSProperties}>
            <span className="block">{ch}</span>
            <span className="absolute inset-x-0 top-full block">{ch}</span>
          </span>
        ))}
      </span>
    </Link>
  );
}

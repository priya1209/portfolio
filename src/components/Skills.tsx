"use client";

import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  SiApollographql, SiAxios, SiBabel, SiChakraui, SiCss, SiDocker, SiEslint, SiExpress, SiFigma, SiFramer,
  SiGit, SiGithub, SiGraphql, SiHeroui, SiHtml5, SiJavascript, SiJest, SiJsonwebtokens, SiMui, SiNestjs,
  SiNextdotjs, SiNodedotjs, SiReact, SiReactquery, SiReacthookform, SiRedux, SiSass, SiShadcnui,
  SiSocketdotio, SiTailwindcss, SiTypescript, SiVercel, SiWebgl, SiWebpack, SiZod,
} from "react-icons/si";
import {
  TbAccessible, TbApi, TbBolt, TbCode, TbComponents, TbGauge, TbLanguage, TbMasksTheater, TbPlugConnected,
  TbSchool, TbSeo, TbCursorText, TbGitPullRequest,
} from "react-icons/tb";

import { skills } from "@/data/site";

import { rise, stagger } from "./motion/Reveal";
import { inspect } from "@/lib/inspect";

import Section from "./Section";

// Logo and brand colour for each skill. Greyscale at rest, brand colour on
// hover. Anything missing here falls back to a neutral code glyph.
const ICONS: Record<string, [IconType, string]> = {
  JavaScript: [SiJavascript, "#e8c400"],
  TypeScript: [SiTypescript, "#3178c6"],
  HTML5: [SiHtml5, "#e34f26"],
  CSS: [SiCss, "#663399"],
  "React 19": [SiReact, "#149eca"],
  "Next.js": [SiNextdotjs, "#000000"],
  Redux: [SiRedux, "#764abc"],
  Zustand: [TbBolt, "#8a6d3b"],
  "TanStack Query": [SiReactquery, "#ff4154"],
  "Apollo Client": [SiApollographql, "#311c87"],
  GraphQL: [SiGraphql, "#e10098"],
  "REST APIs": [TbApi, "#0f766e"],
  Axios: [SiAxios, "#5a29e4"],
  "React Hook Form": [SiReacthookform, "#ec5990"],
  Zod: [SiZod, "#3e67b1"],
  "Tailwind CSS": [SiTailwindcss, "#06b6d4"],
  SCSS: [SiSass, "#cc6699"],
  "shadcn/ui": [SiShadcnui, "#000000"],
  "Chakra UI": [SiChakraui, "#319795"],
  "Material UI": [SiMui, "#007fff"],
  HeroUI: [SiHeroui, "#000000"],
  "Framer Motion": [SiFramer, "#0055ff"],
  WebGL: [SiWebgl, "#990000"],
  "Node.js": [SiNodedotjs, "#5fa04e"],
  Express: [SiExpress, "#000000"],
  NestJS: [SiNestjs, "#e0234e"],
  "Socket.IO": [SiSocketdotio, "#010101"],
  WebSockets: [TbPlugConnected, "#2563eb"],
  "JWT / Auth": [SiJsonwebtokens, "#d63aff"],
  Git: [SiGit, "#f05032"],
  GitHub: [SiGithub, "#181717"],
  Docker: [SiDocker, "#2496ed"],
  Webpack: [SiWebpack, "#8dd6f9"],
  Babel: [SiBabel, "#d9a400"],
  ESLint: [SiEslint, "#4b32c3"],
  Jest: [SiJest, "#c21325"],
  Playwright: [TbMasksTheater, "#2ead33"],
  Figma: [SiFigma, "#f24e1e"],
  Vercel: [SiVercel, "#000000"],
  Cursor: [TbCursorText, "#000000"],
  "Component API design": [TbComponents, "#8da7ff"],
  Accessibility: [TbAccessible, "#2563eb"],
  Performance: [TbGauge, "#16a34a"],
  "SEO for SSR": [TbSeo, "#ea580c"],
  "i18n & RTL": [TbLanguage, "#7c3aed"],
  "Code review": [TbGitPullRequest, "#0f766e"],
  Mentoring: [TbSchool, "#db2777"],
};

export default function Skills() {
  const total = skills.reduce((n, g) => n + g.items.length, 0);
  return (
    <Section id="skills" swatches={["#149eca", "#3178c6", "#06b6d4", "#ff4154"]} title="Skills & tools" aside={<span className="text-xs text-ink-muted">{total} and counting</span>}>
      <div className="space-y-5">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <h3 className="label mb-2">{group}</h3>
            <motion.ul
              className="flex flex-wrap gap-2"
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-5% 0px" }}
            >
              {items.map((skill) => {
                const [Icon, color] = ICONS[skill] ?? [TbCode, "#525252"];
                return (
                  <motion.li
                    key={skill}
                    variants={rise}
                    whileHover={{ y: -3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="group flex cursor-default items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[0.8rem] text-ink-soft shadow-xs transition-[border-color,box-shadow] hover:shadow-md"
                    style={{ "--brand": color } as React.CSSProperties}
                    {...inspect("SkillChip", { name: skill, brand: color })}
                  >
                    <Icon
                      aria-hidden
                      className="size-3.5 text-neutral-400 transition-colors duration-300 group-hover:text-[var(--brand)]"
                    />
                    {skill}
                  </motion.li>
                );
              })}
            </motion.ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

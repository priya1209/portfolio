// Everything the page says lives here, so updating the portfolio never means
// touching layout code. Leave a link as "" and it simply isn't shown — no
// broken links ship by accident.

export const site = {
  name: "Priya Trivedi",
  role: "Senior Frontend Engineer",
  stack: "React & Next.js",
  location: "Ahmedabad, India",
  availability: {
    status: "Senior frontend roles",
    locations: ["Remote", "Pune", "Ahmedabad", "Bangalore"],
    note: "Immediately",
  },
  intro:
    "I build interfaces that hold up: component APIs other engineers enjoy using, state that stays predictable, and motion that means something. 4.5 years shipping React and Next.js, from fintech back-offices to a 100k-row logistics dashboard.",
  now: "Most recently a Software Engineer at Ferolt India (remote).",

  links: {
    // TODO: fill these in. Empty strings are hidden.
    email: "trivedipriya626@gmail.com",
    resume: "", // e.g. "/resume.pdf" — put the PDF in /public
    github: "https://github.com/priya1209",
    linkedin: "", // e.g. "https://www.linkedin.com/in/your-handle"
    cal: "", // e.g. "https://cal.com/your-handle"
  },
};

export type Category = "Client" | "Open source" | "Products" | "Tooling" | "Craft";
export type Accent = "blue" | "green" | "pink" | "butter" | "lilac";
// The small animation a project card plays on hover.
export type Preview = "table" | "shop" | "components" | "chat" | "wave";

export type Project = {
  name: string;
  category: Category;
  accent: Accent;
  preview: Preview;
  // A few words drawn inside the thumbnail's little browser window.
  headline: string;
  tagline: string;
  status?: string;
  problem: string;
  decisions: string[];
  tags: string[];
  links?: { live?: string; code?: string; writeup?: string };
};

// Case studies, not a card grid: the problem, the calls you made, and why.
// TODO: add live / code links, and sharpen any line that undersells the work.
export const projects: Project[] = [
  {
    name: "Marg",
    category: "Products",
    accent: "butter",
    preview: "table",
    headline: "1,00,000 shipments, one screen",
    status: "Live",
    tagline: "A logistics operations dashboard: a virtualised table, instant status updates and a live map of India's shipping lanes.",
    problem:
      "Ops teams watch tens of thousands of shipments at once. Most dashboards either paginate (and lose context) or render everything (and freeze). It has to stay fast, shareable and honest when the network fails.",
    decisions: [
      "Virtualised table with TanStack Virtual: only ~30 of 1,00,000 rows exist in the DOM; pages of 200 stream in as you scroll.",
      "Filters live in the URL (Zod-validated), so every view is a shareable link, and the first page is prefetched on the server.",
      "Optimistic status updates with TanStack Query: the change shows instantly and rolls back with a clear message if the API fails.",
      "A live network map in raw Canvas 2D: lanes, moving packets and cities that ease between filter states, paused off screen.",
      "Hand-written motion (odometer numbers, a View Transitions theme reveal), off under reduced motion; 32 Vitest + MSW tests.",
    ],
    tags: ["Next.js", "TanStack Query", "TanStack Virtual", "Canvas", "Zod", "Vitest"],
    links: {
      live: "https://marg-indol.vercel.app/",
      code: "https://github.com/priya1209/marg",
    },
  },
  {
    name: "A Spring Chapter",
    category: "Client",
    accent: "pink",
    preview: "shop",
    headline: "Petals, preserved in ethereal jewels",
    status: "Live",
    tagline: "E-commerce storefront for a pressed-petal jewellery brand, shipping across India.",
    problem:
      "A handcrafted jewellery brand needed a storefront as delicate as its product, that still sells hard: drops, offers and rewards.",
    decisions: [
      "Product grids with Bestseller, Just In and Sale badges, and add-to-bag on every card.",
      "Weekly \"Thursday drops\" and a membership with spend-based gifts, to bring buyers back.",
      "Trust up front: handcrafted, free shipping, 7-day returns, anti-tarnish, 8K+ reviews.",
      "Next.js with optimised images, so a photo-heavy shop stays fast.",
    ],
    tags: ["Next.js", "E-commerce", "Client work"],
    links: { live: "https://a-spring-chapter.vercel.app/" },
  },
  {
    name: "Sutra UI",
    category: "Open source",
    accent: "green",
    preview: "components",
    headline: "12 accessible components, built from scratch",
    status: "New",
    tagline: "A React component library: WAI-ARIA patterns, CSS-variable theming, React Hook Form ready.",
    problem:
      "Most component libraries make you choose: accessible but hard to style, or easy to style but leaky. And forms usually need adapters.",
    decisions: [
      "Built from scratch to the WAI-ARIA patterns: focus traps, roving tabindex, typeahead, live regions.",
      "Controlled or uncontrolled everywhere, through one shared hook.",
      "Works with React Hook Form without adapters; refs land where errors need focus.",
      "Themed with CSS variables; 9.2 KB gzipped; 40 keyboard, focus and axe tests.",
    ],
    tags: ["React", "TypeScript", "WAI-ARIA", "Storybook", "Vitest"],
    // TODO: add once published — code: "https://github.com/priya1209/sutra-ui",
    // live: your deployed Storybook URL.
  },
  {
    name: "Live chat widget",
    category: "Client",
    accent: "lilac",
    preview: "chat",
    headline: "Talk to every visitor, live",
    status: "Ferolt",
    tagline: "An embeddable, multi-tenant live chat platform in the spirit of Tawk.to, built at Ferolt India.",
    problem:
      "A chat widget has to drop into any customer's site without breaking it, while every tenant's conversations stay isolated and arrive in real time.",
    decisions: [
      "Split into a three-part monorepo — server, embeddable widget and agent dashboard — so each part builds and ships on its own.",
      "Socket.IO for the real-time layer, designed multi-tenant from the start.",
      "Got the real-time message flow working end to end, and started the Next.js agent dashboard on top of it.",
      "Company work: the code is private, so there are no public links.",
    ],
    tags: ["Next.js", "Socket.IO", "Node.js", "Monorepo", "Multi-tenant"],
  },
  {
    name: "Watercolour voice",
    category: "Craft",
    accent: "butter",
    preview: "wave",
    headline: "Paint that talks to itself",
    tagline: "The painting at the top of this page: a voice waveform in watercolour, in raw WebGL.",
    problem:
      "A painted look usually means a static image. I wanted paint that is actually alive, with no microphone and no dependencies.",
    decisions: [
      "Pigments mix subtractively — each dab adds absorbance and the pixel is the light that survives — so pink over sage muddies to plum like real paint.",
      "The canvas outputs premultiplied alpha instead of white paper, so it sits on any light background, even inside a scaled preview.",
      "Per-stroke data packed into vec4 uniforms to stay inside a phone's 16-vector budget; the loop pauses off-screen and respects reduced motion.",
    ],
    tags: ["WebGL", "GLSL", "TypeScript", "React"],
  },
];

export const experience = [
  {
    role: "Software Engineer",
    company: "Ferolt India",
    location: "Remote",
    period: "Jun 2026 – Nov 2026",
    bullets: [
      "Shipped React and TypeScript products for four clients across ed-tech, AI document processing, payments and e-commerce.",
      "Built learner and admin portals for a learning platform, with role-based access driven by API permissions.",
      "Made AI document workflows recover cleanly from failures, with PDF retry, live status tracking and safeguards.",
      "Built an embeddable, multi-tenant live chat widget on Socket.IO, and Stripe and Razorpay checkout flows.",
    ],
    tech: ["React", "TypeScript", "React Query", "Zustand", "shadcn/ui", "Socket.IO", "Stripe"],
  },
  {
    role: "Software Engineer",
    company: "Zeebu",
    location: "Ahmedabad",
    period: "Feb 2024 – Jun 2026",
    bullets: [
      "Built and maintained scalable, reusable UI components in React, Next.js and TypeScript, cutting duplication across the product.",
      "Refactored legacy frontend code and enforced linting, type safety and coding standards, reducing PR rework.",
      "Integrated REST APIs and real-time data updates with structured error handling and loading states.",
      "Optimised performance through state management, conditional rendering and data-fetching strategy.",
      "Shipped responsive, accessible UI, improving Lighthouse scores and cross-browser compatibility.",
    ],
    tech: ["React", "Next.js", "TypeScript", "Redux", "Tailwind CSS", "SCSS", "GraphQL"],
  },
  {
    role: "React Developer",
    company: "Tecxar Consultants",
    location: "Ahmedabad",
    period: "May 2023 – Feb 2024",
    bullets: [
      "Built and shipped React + TypeScript applications with Redux for predictable state.",
      "Designed a modular, reusable component system, reducing bundle size and improving load times.",
      "Set testing strategy, code review standards and release practices with backend and QA, reducing regressions.",
    ],
    tech: ["React", "TypeScript", "Redux", "Chakra UI", "MUI", "Tailwind CSS"],
  },
  {
    role: "Web Developer",
    company: "Nimblechapps",
    location: "Ahmedabad",
    period: "May 2022 – May 2023",
    bullets: [
      "Developed event management and travel booking features in React.",
      "Established a component-driven architecture and coding standards, increasing reuse across features.",
      "Refined API contracts with product and backend teams, reducing integration defects.",
    ],
    tech: ["React", "JavaScript", "TypeScript", "Redux"],
  },
];

// Every skill, grouped by what it's for. `icon` keys map to logos in
// src/components/Skills.tsx; anything without a logo gets a neutral glyph.
export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["JavaScript", "TypeScript", "HTML5", "CSS"] },
  { group: "Frameworks", items: ["React 19", "Next.js"] },
  {
    group: "State & data",
    items: ["Redux", "Zustand", "TanStack Query", "Apollo Client", "GraphQL", "REST APIs", "Axios", "React Hook Form", "Zod"],
  },
  {
    group: "Styling & UI",
    items: ["Tailwind CSS", "SCSS", "shadcn/ui", "Chakra UI", "Material UI", "HeroUI", "Framer Motion", "WebGL"],
  },
  { group: "Backend & real-time", items: ["Node.js", "Express", "NestJS", "Socket.IO", "WebSockets", "JWT / Auth"] },
  {
    group: "Tooling & testing",
    items: ["Git", "GitHub", "Docker", "Webpack", "Babel", "ESLint", "Jest", "Playwright", "Figma", "Vercel", "Cursor"],
  },
  {
    group: "Practices",
    items: ["Component API design", "Accessibility", "Performance", "SEO for SSR", "i18n & RTL", "Code review", "Mentoring"],
  },
];

export const education = [
  { degree: "M.Sc. Information Technology", school: "CVM University, Anand", year: "2022" },
  { degree: "B.Sc. Forensic Science", school: "Parul University, Vadodara", year: "2020" },
];

// ── The /about page ──────────────────────────────────────────────────────
// Soft skills are only believable with proof, so each one says what it
// looked like in practice. TODO: swap in your own stories where you have better ones.
export const softSkills = [
  {
    title: "Ownership",
    icon: "target",
    proof: "Production bugs, seen through to the fix.",
  },
  {
    title: "Clear communication",
    icon: "chat",
    proof: "API contracts agreed before code is written.",
  },
  {
    title: "Collaboration",
    icon: "users",
    proof: "Testing and release practice, shared with QA.",
  },
  {
    title: "Mentoring",
    icon: "school",
    proof: "Juniors mentored, standards written down.",
  },
  {
    title: "Design eye",
    icon: "brush",
    proof: "Figma to responsive, accessible UI.",
  },
  {
    title: "Always learning",
    icon: "spark",
    proof: "Currently: DevOps and AI tooling.",
  },
];

export const aiSkills = {
  intro:
    "I build systems that make AI code like a good team would.",
  items: [
    {
      title: "Rule systems for AI agents",
      text: "A full Next.js architecture, encoded as Cursor rules.",
    },
    {
      title: "Specialised subagents",
      text: "Audits, security scans, dependency watch, dev log.",
    },
    {
      title: "AI code review",
      text: "Reviews against the team's own rules.",
    },
    {
      title: "Design → code with MCP",
      text: "Figma designs to React components.",
    },
    {
      title: "Prompt engineering",
      text: "Prompts written like specs.",
    },
    {
      title: "Generative media",
      text: "Consistent AI characters and video.",
    },
  ],
  tools: ["Cursor", "Claude", "MCP", "Figma MCP", "Obsidian", "OpenArt"],
};

// Smaller things built along the way.
export const sideProjects = [
  {
    name: "Dev Daily Dashboard",
    text: "Focus, notes, links and Pomodoro in one dark dashboard.",
    tags: ["Next.js", "Local-first"],
  },
  {
    name: "ShoreGuard",
    text: "Real-time beach safety dashboard.",
    tags: ["Next.js", "pnpm monorepo", "Zod"],
  },
  {
    name: "Quick Text Notes",
    text: "Chrome extension for quick notes.",
    tags: ["Chrome MV3", "chrome.storage"],
  },
];

export const learning = ["DevOps", "AI tools & agents", "Better development workflows"];

export const lookingFor = {
  roles: "Senior Frontend / React Engineer",
  where: "Remote, Ahmedabad, Pune or Bangalore",
  when: "Immediate joiner",
};

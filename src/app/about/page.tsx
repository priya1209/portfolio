import type { Metadata } from "next";

import AboutContent from "@/components/AboutContent";
import PageShell from "@/components/PageShell";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Beyond the code",
  description: `How ${site.name} works with people, puts AI to work, and what she builds just because.`,
};

export default function AboutPage() {
  return (
    <PageShell>
      <AboutContent />
    </PageShell>
  );
}

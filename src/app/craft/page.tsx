import type { Metadata } from "next";

import CraftContent from "@/components/CraftContent";
import PageShell from "@/components/PageShell";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Craft",
  description: `Small, live interaction experiments by ${site.name}: rolling numbers, optimistic UI, theme reveals and canvas animation.`,
};

export default function CraftPage() {
  return (
    <PageShell>
      <CraftContent />
    </PageShell>
  );
}

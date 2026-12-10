import GlowWords from "./motion/GlowWords";
import { Reveal } from "./motion/Reveal";

export default function Section({
  id,
  title,
  aside,
  swatches = [],
  children,
}: {
  id: string;
  title: string;
  aside?: React.ReactNode;
  // Colours this section uses, for the redline spec card.
  swatches?: string[];
  children: React.ReactNode;
}) {
  return (
    <section id={id} data-redline={JSON.stringify(swatches)} aria-labelledby={`${id}-title`} className="mt-20 scroll-mt-16">
      <div className="mb-4 flex items-end justify-between gap-4">
        <GlowWords id={`${id}-title`} text={title} className="text-lg font-semibold text-ink" />
        {aside}
      </div>
      <Reveal>{children}</Reveal>
    </section>
  );
}

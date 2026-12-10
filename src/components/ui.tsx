import { FiArrowRight } from "react-icons/fi";

import type { Accent } from "@/data/site";
import { inspect } from "@/lib/inspect";

export const ACCENT: Record<Accent, string> = {
  blue: "#8da7ff",
  green: "#a6c9a9",
  pink: "#eba4b8",
  butter: "#ead97a",
  lilac: "#b9a3ec",
};

type ArrowButtonProps = {
  href?: string;
  onClick?: () => void;
  accent?: Accent;
  external?: boolean;
  children: React.ReactNode;
};

// The pastel button: a thick soft border, a little shadow, and an arrow that
// slides in from the right on hover while the button makes room for it.
export function ArrowButton({ href, onClick, accent = "blue", external, children }: ArrowButtonProps) {
  const cls =
    "group relative inline-flex h-9 cursor-pointer items-center overflow-hidden rounded-lg border-[3px] bg-white px-4 text-[0.8rem] font-medium text-ink shadow-md transition-all duration-300 hover:pr-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none";
  const inner = (
    <>
      {children}
      <FiArrowRight
        aria-hidden
        className="absolute right-3 translate-x-6 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </>
  );
  const style = { borderColor: ACCENT[accent] };
  const tag = inspect("ArrowButton", { accent, ...(href ? { href } : {}), ...(external ? { external: true } : {}) });
  if (href)
    return (
      <a {...tag} href={href} className={cls} style={style} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {inner}
      </a>
    );
  return (
    <button {...tag} type="button" onClick={onClick} className={cls} style={style}>
      {inner}
    </button>
  );
}

// Small square icon button with a tooltip-style label for the top bar.
export function IconButton({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      {...inspect("IconButton", { label })}
      href={href}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-md border border-line bg-white text-ink shadow-xs transition hover:-translate-y-0.5 hover:bg-neutral-50 hover:shadow-sm motion-reduce:transition-none"
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

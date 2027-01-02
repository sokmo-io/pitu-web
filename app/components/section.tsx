import type { ReactNode } from "react";

/** A link inside a sentence. */
export const inText =
  "underline decoration-fg-subtle underline-offset-4 transition-[text-decoration-color] duration-160 hover:decoration-accent";

/** The title of a page with the sentence below it. */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="max-w-[12em] text-[clamp(42px,5.2vw,70px)] leading-[1.03] font-[640] tracking-[-0.038em]">
      {children}
    </h1>
  );
}

export function Lede({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[clamp(18px,1.6vw,20px)] leading-[1.55] text-pretty text-fg-muted ${className}`}>
      {children}
    </p>
  );
}

interface PartProps {
  id: string;
  title: string;
  text?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A part of a page: a heading beside its introduction, then the matter itself. */
export function Part({ id, title, text, children, className = "" }: PartProps) {
  return (
    <section id={id} className={`wrap pt-[clamp(80px,10vw,148px)] ${className}`}>
      <header className="mb-[clamp(32px,4vw,56px)] grid gap-x-12 gap-y-4 md:grid-cols-2">
        <h2 className="text-[clamp(28px,3.1vw,42px)] leading-[1.1] font-[640] tracking-[-0.038em]">
          {title}
        </h2>
        {text && <p className="text-[17px] leading-[1.6] text-pretty text-fg-muted">{text}</p>}
      </header>
      {children}
    </section>
  );
}

import { useEffect, useRef, useState } from "react";

export interface Heading {
  id: string;
  label: string;
  level: string;
}

/** The heading that the reader is at: the last one that has passed the bar at the top. */
export function useCurrentHeading(headings: Heading[]) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const atEnd =
        window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      // At the top, the first heading is the next thing to read.
      let passed = headings[0]?.id ?? "";
      for (const { id } of headings) {
        const heading = document.getElementById(id);
        // A heading in a closed section has no place on the page.
        if (!heading?.offsetParent) continue;
        const line = atEnd ? window.innerHeight : parseFloat(getComputedStyle(heading).scrollMarginTop) + 24;
        if (heading.getBoundingClientRect().top <= line) passed = id;
      }
      setCurrent(passed);
    }
    const later = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [headings]);
  return current;
}

export const sidebar = `sticky top-(--anchor-offset) max-h-[calc(100dvh-var(--anchor-offset)-16px)]
  self-start overflow-y-auto overscroll-contain pb-8 scrollbar-none max-docs:hidden
  mask-[linear-gradient(#000_calc(100%-32px),transparent)]`;

interface ContentsProps {
  headings: Heading[];
  current: string;
  label: string;
}

export function ContentsSidebar({ children, ...props }: ContentsProps & { children: React.ReactNode }) {
  return (
    <div className={`docs-side ${sidebar} pt-1.5 text-[14px]`}>
      {props.headings.length > 0 && (
        <>
          <strong className="mb-3 block text-[13.5px] font-[620]">{props.label}</strong>
          <TableOfContents {...props} placement="sidebar" />
        </>
      )}
      {children}
    </div>
  );
}

const places = {
  sidebar: {
    list: "border-l border-line text-[14px]",
    link: "-ml-px border-l border-transparent py-1.25 aria-[current]:border-fg",
    outer: "pl-4",
    inner: "pl-7.5",
  },
  sheet: {
    list: "text-[15.5px]",
    link: "rounded-[9px] py-2.75 pr-3 aria-[current]:bg-accent/11",
    outer: "pl-3",
    inner: "pl-7",
  },
};

export function TableOfContents({
  headings,
  current,
  label,
  placement,
}: ContentsProps & { placement: keyof typeof places }) {
  const place = places[placement];
  const list = useRef<HTMLElement>(null);
  // A list that is longer than the window follows the reader.
  useEffect(() => {
    const side = list.current!.closest<HTMLElement>(".docs-side");
    const link = list.current!.querySelector("a[aria-current]");
    if (!side || !link || side.scrollHeight <= side.clientHeight) return;
    side.scrollTop +=
      link.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight / 2;
  }, [current]);
  return (
    <nav
      className={`grid content-start font-medium text-fg-muted ${place.list}`}
      aria-label={label}
      ref={list}
    >
      {headings.map((heading) => (
        <a
          key={heading.id}
          className={`block min-h-0 leading-[1.4] focus-visible:-outline-offset-2 aria-[current]:font-[560] aria-[current]:text-fg
          ${place.link} ${heading.level === "h3" ? place.inner : place.outer}`}
          href={"#" + heading.id}
          aria-current={heading.id === current ? "location" : undefined}
        >
          {heading.label}
        </a>
      ))}
    </nav>
  );
}

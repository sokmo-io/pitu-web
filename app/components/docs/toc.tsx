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
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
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

export function TableOfContents({ headings, current, label }: { headings: Heading[]; current: string; label: string }) {
  const list = useRef<HTMLElement>(null);
  // A list that is longer than the window follows the reader.
  useEffect(() => {
    const side = list.current!.closest<HTMLElement>(".docs-side");
    const link = list.current!.querySelector("a[aria-current]");
    if (!side || !link || side.scrollHeight <= side.clientHeight) return;
    side.scrollTop += link.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight / 2;
  }, [current]);
  return (
    <nav className="toc" aria-label={label} ref={list}>
      {headings.map((heading) => (
        <a
          key={heading.id}
          className={heading.level}
          href={"#" + heading.id}
          aria-current={heading.id === current ? "location" : undefined}
        >
          {heading.label}
        </a>
      ))}
    </nav>
  );
}

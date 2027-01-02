import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

/** The colours of the words come from Shiki, at build time, one for each theme. */
export const highlighted = "[&_span[style]]:text-(--shiki-dark) light:[&_span[style]]:text-(--shiki-light)";

/** Code with a copy button. In the documents a name over it can say where it belongs. */
export function Code({
  children,
  label = "Copy code",
  className = "",
  "data-label": name,
}: {
  children?: ReactNode;
  label?: string;
  className?: string;
  /** The file or the place that the block belongs to. The build of the documents knows it. */
  "data-label"?: string;
}) {
  const pre = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const block = pre.current!;
    function update() {
      block.toggleAttribute("data-more", block.scrollLeft + block.clientWidth < block.scrollWidth - 1);
    }
    const observer = new ResizeObserver(update);
    observer.observe(block);
    block.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      block.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(""), 2200);
    return () => clearTimeout(timeout);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(pre.current!.textContent.trimEnd());
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
  }
  return (
    <div
      className={`relative min-w-0 rounded-[10px] border border-line bg-panel
        after:pointer-events-none after:absolute after:bottom-px after:w-7 after:bg-[linear-gradient(to_right,transparent,var(--panel))]
        after:opacity-0 after:transition-opacity after:duration-150 after:ease-(--ease) has-[pre[data-more]]:after:opacity-100
        ${name ? "after:top-8.75 after:right-px" : "after:top-px after:right-12"} ${className}`}
    >
      {name && <p className="pt-3.5 pr-15 pl-5 text-[14px]/5 text-fg-subtle">{name}</p>}
      <pre
        ref={pre}
        tabIndex={0}
        className={`overflow-x-auto overscroll-x-contain text-[13.5px] leading-[1.8] wrap-normal [&_code]:text-[length:inherit]
          ${name ? "px-5 pt-2.5 pb-5" : "mr-12 py-4.5 pl-3.5 sm:pl-5"} ${highlighted}`}
      >
        {children}
      </pre>
      <button
        type="button"
        className={`absolute right-0.75 grid size-11 place-items-center text-fg-subtle hover:text-accent ${name ? "top-0" : "top-1.5"}`}
        aria-label={label}
        title={label}
        onClick={copy}
      >
        <Icon name={status === "Copied" ? "check" : "copy"} size={16} />
      </button>
      <span
        role="status"
        className="absolute -top-5 right-0 rounded-md border border-line-strong bg-raised px-2.5 py-1 text-[14px] empty:hidden"
      >
        {status}
      </span>
    </div>
  );
}

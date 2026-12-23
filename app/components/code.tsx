import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

export function Code({
  children,
  label = "Copy code",
  "data-label": name,
}: {
  children?: ReactNode;
  label?: string;
  /** The file or the place that the block belongs to. The build of the documents knows it. */
  "data-label"?: string;
}) {
  const pre = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const block = pre.current!;
    function update() {
      block.classList.toggle("more", block.scrollLeft + block.clientWidth < block.scrollWidth - 1);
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
    <div className={name ? "code named" : "code"}>
      {name && <p className="code-name">{name}</p>}
      <pre ref={pre} tabIndex={0}>
        {children}
      </pre>
      <button type="button" aria-label={label} title={label} onClick={copy}>
        <Icon name={status === "Copied" ? "check" : "copy"} size={16} />
      </button>
      <span role="status">{status}</span>
    </div>
  );
}

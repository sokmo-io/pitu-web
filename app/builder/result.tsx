import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Icon } from "~/components/icons";
import { inText } from "~/components/section";
import { asText, file, version, type Answers } from "./config";
import { questionTitle } from "./fields";

/** A heading and a key stand out, a value has the colour. */
const colours = { head: "text-fg", key: "text-fg", value: "text-accent", sign: undefined };
const action = "button max-sm:flex-1 disabled:cursor-not-allowed disabled:opacity-45";

function CopyButton({ text, isOff }: { text: string; isOff: boolean }) {
  const [status, setStatus] = useState<"Copied" | "Copy failed">();
  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(undefined), 2200);
    return () => clearTimeout(timeout);
  }, [status]);
  async function copy() {
    setStatus(
      await navigator.clipboard.writeText(text).then(
        () => "Copied" as const,
        () => "Copy failed" as const,
      ),
    );
  }
  return (
    <button type="button" className={`primary ${action}`} disabled={isOff} onClick={copy}>
      <Icon name={status === "Copied" ? "check" : "copy"} size={17} />
      <span role="status">{status ?? "Copy"}</span>
    </button>
  );
}

function download(text: string) {
  const address = URL.createObjectURL(new Blob([text], { type: "application/toml" }));
  const link = Object.assign(document.createElement("a"), { href: address, download: "pitu.toml" });
  link.click();
  // Safari reads the file after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(address), 10_000);
}

/** The file of the last answers without a problem. `onRepair` leads to the first problem, if there is one. */
export function Result({ answers, onRepair }: { answers: Answers; onRepair?: () => void }) {
  const lines = file(answers);
  const text = asText(lines);
  const isOff = onRepair !== undefined;
  return (
    <div className="min-w-0 lg:sticky lg:top-[calc(var(--bar-height)+20px)]">
      <section
        aria-label="Your pitu.toml"
        className="overflow-hidden rounded-[10px] border border-line bg-panel"
      >
        <div className="flex justify-between gap-4 px-4 pt-4 text-[14px] text-fg-subtle sm:px-6">
          <span>pitu.toml</span>
          <span>for Pitu {version}</span>
        </div>
        <pre
          tabIndex={0}
          className="overflow-auto overscroll-x-contain px-4 pt-3.5 pb-6 text-[13px] leading-[1.8] wrap-normal text-fg-muted
            sm:px-6 sm:text-[15px] lg:max-h-[max(260px,100vh-470px)]"
        >
          <code
            className={`text-[length:inherit] transition-opacity duration-160 ${isOff ? "opacity-50" : ""}`}
          >
            {lines.map(({ id, parts }) => (
              <span key={id} className="transition-opacity duration-240 ease-(--ease) starting:opacity-0">
                {parts.map(([kind, part], i) => (
                  <span key={i} className={colours[kind]}>
                    {part}
                  </span>
                ))}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
      </section>
      <div className="mt-3.5">
        <div className="flex gap-2.25 sm:gap-3.5">
          <CopyButton text={text} isOff={isOff} />
          <button type="button" className={action} disabled={isOff} onClick={() => download(text)}>
            <Icon name="down" size={17} /> Download
          </button>
        </div>
        <p role="status" className="mt-2.5 min-h-6 text-[15px]/6 text-fg-muted">
          {isOff && (
            <>
              One answer needs a change first.{" "}
              <button type="button" className="text-fg underline underline-offset-4" onClick={onRepair}>
                Show it
              </button>
            </>
          )}
        </p>
      </div>
      <section className="mt-4.5">
        <h2 className={questionTitle}>Then check it on your server</h2>
        <Code label="Copy the command">
          <code>pitu --check pitu.toml --server</code>
        </Code>
        <p className="mt-3 text-[15px] leading-[1.6] text-pretty text-fg-muted">
          It also looks at the folders, the app and the DNS of your domain. Next:{" "}
          <Link className={inText} to="/docs/guides/server">
            start Pitu
          </Link>
        </p>
      </section>
    </div>
  );
}

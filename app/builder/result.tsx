import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Icon } from "~/components/icons";
import { asText, file, version, type Answers } from "./config";

function CopyButton({ text, isOff }: { text: string; isOff: boolean }) {
  const [status, setStatus] = useState<"Copied" | "Copy failed">();
  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(undefined), 2200);
    return () => clearTimeout(timeout);
  }, [status]);
  async function copy() {
    setStatus(await navigator.clipboard.writeText(text).then(() => "Copied" as const, () => "Copy failed" as const));
  }
  return (
    <button type="button" className="button primary" disabled={isOff} onClick={copy}>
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
    <div className="result">
      <section aria-label="Your pitu.toml" className={isOff ? "result-file waits" : "result-file"}>
        <div className="result-name">
          <span>pitu.toml</span>
          <span>for Pitu {version}</span>
        </div>
        <pre tabIndex={0}>
          <code>
            {lines.map(({ id, parts }) => (
              <span key={id} className="line">
                {parts.map(([kind, part], i) => (
                  <span key={i} className={kind}>
                    {part}
                  </span>
                ))}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
      </section>
      <div className="result-actions">
        <div className="actions">
          <CopyButton text={text} isOff={isOff} />
          <button type="button" className="button" disabled={isOff} onClick={() => download(text)}>
            <Icon name="down" size={17} /> Download
          </button>
        </div>
        <p role="status">
          {isOff && (
            <>
              One answer needs a change first. <button type="button" onClick={onRepair}>Show it</button>
            </>
          )}
        </p>
      </div>
      <section className="then">
        <h2>Then check it on your server</h2>
        <Code label="Copy the command">
          <code>pitu --check pitu.toml --server</code>
        </Code>
        <p>
          It also looks at the folders, the app and the DNS of your domain. Next: <Link to="/docs/guides/server">start Pitu</Link>
        </p>
      </section>
    </div>
  );
}

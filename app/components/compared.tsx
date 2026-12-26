import { Link } from "react-router";
import { Mark } from "~/components/marks";
import project from "~/generated/project.json";
import { repo } from "~/seo";

const words: Record<"yes" | "partly" | "no", RegExp> = {
  yes: /^(Yes|`nginx -t`)/,
  partly: /^(Partly|Optional|Experimental|Paid)/,
  no: /^No\b/,
};
function stateOf(cell: string) {
  const state = (["yes", "partly", "no"] as const).find((name) => words[name].test(cell));
  if (!state) throw new Error("The comparison has a new kind of answer: " + cell);
  return state;
}

/** docs/status.md compares the goal of Pitu. This says which rows are there already, and why we may say so. */
const now: Record<string, string | false> = {
  "Automatic HTTPS (ACME)": "HTTPS with automatic certificates",
  "HTTP/3": false,
  "Memory-safe language": "",
  "Release switch with a health check": false,
  "Per-site metrics without parsing logs": false,
  "Configuration validated before reload": "A configuration check that names the line",
};
for (const { feature } of project.compared) {
  const reason = now[feature];
  if (reason === undefined) throw new Error("Works today, or planned? " + feature);
  if (reason && !project.works.some((sentence) => sentence.startsWith(reason)))
    throw new Error("What works today has changed: " + reason);
}

/** The survey marks what it did not check again with [K]. */
function Cell({ children, server, planned }: { children: string; server: string; planned?: boolean }) {
  const [text, unchecked] = children.split(" [K]");
  const state = stateOf(children);
  return (
    <td data-server={server} className={server === "Pitu" ? (planned ? "ours is-planned" : "ours") : undefined}>
      <span className="cell">
        <Mark state={planned ? "planned" : state} />
        <span>
          {state === "partly" && text !== "Partly" && <span className="sr-only">Partly: </span>}
          {planned ? "Planned" : text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
          {unchecked !== undefined && <span className="unchecked">*</span>}
        </span>
      </span>
    </td>
  );
}

export function Compared() {
  return (
    <>
      <div className="surface compare-surface arrive">
        <table className="compare">
          <caption className="sr-only">nginx, Caddy and Pitu today</caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">nginx</th>
              <th scope="col">Caddy</th>
              <th scope="col" className="ours">
                Pitu {project.version}
              </th>
            </tr>
          </thead>
          <tbody>
            {project.compared.map((row) => (
              <tr key={row.feature}>
                <th scope="row">{row.feature}</th>
                <Cell server="nginx">{row.nginx}</Cell>
                <Cell server="Caddy">{row.caddy}</Cell>
                <Cell server="Pitu" planned={now[row.feature] === false}>
                  {row.pitu}
                </Cell>
              </tr>
            ))}
            <tr>
              <th scope="row">Files from a folder</th>
              <Cell server="nginx">Yes</Cell>
              <Cell server="Caddy">Yes</Cell>
              <Cell server="Pitu">Yes</Cell>
            </tr>
            <tr>
              <th scope="row">PHP through PHP-FPM</th>
              <Cell server="nginx">Yes</Cell>
              <Cell server="Caddy">Yes</Cell>
              <Cell server="Pitu">Partly</Cell>
            </tr>
            <tr>
              <th scope="row">Access logs</th>
              <Cell server="nginx">Yes</Cell>
              <Cell server="Caddy">Yes</Cell>
              <Cell server="Pitu" planned>
                Yes
              </Cell>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="compare-note">
        * Known before the <Link to="/docs/research/existing-servers">survey of 22 December 2026</Link>, not checked
        again. PHP in Pitu is a <Link to="/docs/guides/php">first step</Link>, not for production:
        see <a href={repo + "/issues/39"}>issue 39</a>.
      </p>
    </>
  );
}

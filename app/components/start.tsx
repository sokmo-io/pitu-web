import { Code } from "~/components/code";
import { Icon } from "./icons";
import Ask from "~/generated/start/ask.md";
import App from "~/generated/start/app.md";
import Build from "~/generated/start/build.md";
import Serve from "~/generated/start/serve.md";
import Site from "~/generated/start/site.md";

const steps = [
  { title: "Build it", text: "Rust 1.85 or newer, on Linux or macOS.", code: [Build] },
  { title: "Start an app", text: "Any program that answers HTTP. This one serves a folder.", code: [App] },
  { title: "Describe the site", text: "Save this as pitu.toml.", code: [Site] },
  {
    title: "Serve it, and ask",
    text: "Run the second command in another terminal.",
    code: [Serve, Ask],
  },
];

/** The commands come from the guide, through `npm run sync`. */
export function Start() {
  return (
    <ol className="start">
      {steps.map(({ title, text, code }, i) => (
        <li key={title} className={i ? "surface arrive tap" : "surface arrive"}>
          <h3>
            <span className="mono">{i + 1}</span> {title}
          </h3>
          <p>{text}</p>
          <details className="picture">
            <summary>
              Show it <span className="sr-only">: {title}</span>
              <Icon name="chevron" size={16} />
            </summary>
            {code.map((Block, n) => {
              const label = `Copy ${code.length > 1 ? `command ${n + 1}` : "the code"} of step ${i + 1}`;
              return <Block key={n} components={{ pre: ({ children }) => <Code label={label}>{children}</Code> }} />;
            })}
          </details>
        </li>
      ))}
    </ol>
  );
}

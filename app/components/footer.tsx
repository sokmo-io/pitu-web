import { Link } from "react-router";
import { commit, longDate, date } from "~/docs/library";
import { repo } from "~/seo";
import { Brand } from "./icons";

const columns = [
  {
    title: "Pitu",
    links: [
      ["Features", "/#works"],
      ["Config builder", "/builder"],
      ["Benchmarks", "/benchmarks"],
      ["Roadmap", "/#roadmap"],
    ],
  },
  {
    title: "Documentation",
    links: [
      ["Getting started", "/docs/getting-started"],
      ["Configuration", "/docs/configuration"],
      ["Architecture", "/docs/architecture"],
      ["All documents", "/docs"],
    ],
  },
  {
    title: "Project",
    links: [
      ["GitHub", repo],
      ["Changelog", repo + "/blob/main/CHANGELOG.md"],
      ["Security policy", repo + "/blob/main/SECURITY.md"],
      ["Sokmo", "https://sokmo.io"],
    ],
  },
] as const;

// A finger needs more room than a mouse.
const link =
  "inline-flex min-h-11 items-center transition-colors duration-160 ease-out hover:text-fg lg:min-h-8.5 lg:pointer-coarse:min-h-11";
const legal = `underline underline-offset-3 max-lg:-mx-1 max-lg:-my-3.5 max-lg:inline-block max-lg:px-1 max-lg:py-3.5
  pointer-coarse:-mx-1 pointer-coarse:-my-3.5 pointer-coarse:inline-block pointer-coarse:px-1 pointer-coarse:py-3.5`;

export function Footer() {
  return (
    <footer className="border-t border-line pt-9 pb-6 text-[14px] text-fg-muted sm:pt-12 sm:pb-8 lg:pt-16">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 min-[23.75rem]:grid-cols-3 lg:grid-cols-[1.6fr_repeat(3,1fr)] lg:gap-10">
          <div className="max-lg:col-span-full">
            <Brand />
            <p className="mt-1.5 leading-[1.6] text-balance sm:mt-3 sm:max-w-[26ch]">
              A web server for Laravel apps, by Sokmo.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} className="flex flex-col items-start gap-0.5" aria-label={col.title}>
              <h2 className="mb-2 font-semibold text-fg">{col.title}</h2>
              {col.links.map(([label, href]) =>
                href.startsWith("/") && !href.includes("#") ? (
                  <Link key={label} to={href} className={link}>
                    {label}
                  </Link>
                ) : (
                  <a key={label} href={href} className={link}>
                    {label}
                  </a>
                ),
              )}
            </nav>
          ))}
        </div>
        <div className="mt-8 flex justify-between gap-2 border-t border-line pt-6 text-[13px] max-sm:flex-col sm:mt-14 sm:flex-wrap sm:gap-3">
          <span>© 2026–present Sokmo. MIT licence.</span>
          <span className="flex gap-5">
            <a className={legal} href="https://sokmo.io/privacy/">
              Privacy
            </a>
            <a className={legal} href="https://sokmo.io/terms/">
              Terms
            </a>
          </span>
          <span>
            From commit{" "}
            <a className={legal} href={`${repo}/commit/${commit}`}>
              {commit.slice(0, 7)}
            </a>
            , {longDate(date)}
          </span>
        </div>
      </div>
    </footer>
  );
}

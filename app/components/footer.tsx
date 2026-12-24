import { Link } from "react-router";
import { commit, longDate, date } from "~/docs/library";
import { repo } from "~/seo";
import { Brand } from "./icons";

const columns = [
  {
    title: "Pitu",
    links: [
      ["Features", "/#works"],
      ["Benchmarks", "/benchmarks"],
      ["Release switch", "/#switch"],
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

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>The web server for Laravel apps, by Sokmo.</p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2>{col.title}</h2>
              {col.links.map(([label, href]) =>
                href.startsWith("/") && !href.includes("#") ? (
                  <Link key={label} to={href}>
                    {label}
                  </Link>
                ) : (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ),
              )}
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© 2026 Sokmo. MIT licence.</span>
          <span className="footer-legal">
            <a href="https://sokmo.io/privacy/">Privacy</a>
            <a href="https://sokmo.io/terms/">Terms</a>
          </span>
          <span>
            From commit <a href={`${repo}/commit/${commit}`}>{commit.slice(0, 7)}</a>, {longDate(date)}
          </span>
        </div>
      </div>
    </footer>
  );
}

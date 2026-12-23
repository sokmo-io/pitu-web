import { ViewTransition, type ComponentProps } from "react";
import { MDXProvider } from "@mdx-js/react";
import { Link, NavLink, Outlet, useLocation, useMatches } from "react-router";
import { Code } from "~/components/code";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { commit, date, groups, longDate, pages } from "~/docs/library";
import { breadcrumbs, canonical, organization, pageMeta, repo } from "~/seo";
import type { Route } from "./+types/docs";
import "./docs.css";

const find = (pathname: string) => pages.find((p) => p.path === pathname.replace(/\/$/, ""));

export function meta({ location }: Route.MetaArgs) {
  const page = find(location.pathname);
  if (!page)
    return pageMeta("/docs", "Documentation · Pitu", "How to try Pitu, its settings, its design, its roadmap and its benchmarks.", [
      breadcrumbs([
        ["Pitu", "/"],
        ["Documentation", "/docs"],
      ]),
    ]);
  return pageMeta(page.path, page.title + " · Pitu docs", page.description + ".", [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: page.title,
      description: page.description,
      url: canonical(page.path),
      dateModified: date,
      inLanguage: "en",
      publisher: organization,
    },
    breadcrumbs([
      ["Pitu", "/"],
      ["Documentation", "/docs"],
      [page.title, page.path],
    ]),
  ]);
}

function Sidebar({ label = "All documents" }: { label?: string }) {
  const { pathname } = useLocation();
  return (
    <nav aria-label={label}>
      <Link to="/docs" aria-current={find(pathname) ? undefined : "page"}>
        All documents
      </Link>
      {groups.map((group) => (
        <div key={group.title}>
          <strong>{group.title}</strong>
          {group.pages.map((p) =>
            p.path ? (
              <NavLink key={p.file} to={p.path}>
                {p.title}
                {p.plan && <small>plan</small>}
              </NavLink>
            ) : (
              <a key={p.file} href={`${repo}/blob/main/${p.file}`}>
                {p.title}
                <Icon name="external" size={14} />
              </a>
            ),
          )}
        </div>
      ))}
    </nav>
  );
}

/** The build names each table after its heading. */
function Table({ "aria-label": label, ...props }: ComponentProps<"table">) {
  return (
    <section className="table-scroll" aria-label={label} tabIndex={0}>
      <table {...props} />
    </section>
  );
}

function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? (
    <Link to={href} {...props}>
      {children}
    </Link>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

/** Task lists in the roadmap. */
function Task({ checked }: ComponentProps<"input">) {
  return (
    <span className={checked ? "task done" : "task"}>
      {checked && <Icon name="check" size={13} />}
      <span className="sr-only">{checked ? "Done: " : "Open: "}</span>
    </span>
  );
}

const components = { pre: Code, table: Table, a: Anchor, input: Task };

export default function Docs() {
  const { pathname } = useLocation();
  const handle = useMatches().at(-1)?.handle as { headings?: { id: string; label: string; level: string }[] } | undefined;
  const page = find(pathname);
  const position = page ? pages.indexOf(page) : -1;
  const previous = page && (pages[position - 1] ?? { title: "All documents", path: "/docs" });
  const next = pages[position + 1];
  const file = page?.file ?? "docs/README.md";
  const links = (handle?.headings ?? []).map((h) => (
    <a key={h.id} className={h.level} href={"#" + h.id}>
      {h.label}
    </a>
  ));
  return (
    <>
      <Header sidebar={<Sidebar label="Documentation menu" />} />
      <div className="docs-layout">
        <aside aria-label="List of documents">
          <Sidebar />
        </aside>
        <main id="main">
          {links.length > 0 && (
            <details className="mobile-toc" key={pathname}>
              <summary>On this page</summary>
              <nav
                className="toc"
                aria-label="On this page, compact"
                onClick={(event) => {
                  if ((event.target as Element).closest("a"))
                    event.currentTarget.closest("details")?.removeAttribute("open");
                }}
              >
                {links}
              </nav>
            </details>
          )}
          <ViewTransition key={file} update="none">
            <article className={page ? undefined : "docs-index"}>
              <MDXProvider components={components}>
                <Outlet />
              </MDXProvider>
            </article>
          </ViewTransition>
          <p className="source">
            From{" "}
            <a href={`${repo}/blob/${commit}/${file}`}>
              {file} at {commit.slice(0, 7)}
            </a>
            , {longDate(date)}. <a href={`${repo}/edit/main/${file}`}>Suggest a change</a>
          </p>
          <nav className="pager" aria-label="Previous and next document">
            {previous && (
              <Link to={previous.path}>
                Previous<strong>{previous.title}</strong>
              </Link>
            )}
            {next && (
              <Link to={next.path} className="next">
                Next<strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        </main>
        <nav className="toc" aria-label="On this page">
          {links.length > 0 && <strong>On this page</strong>}
          {links}
        </nav>
      </div>
      <Footer />
    </>
  );
}

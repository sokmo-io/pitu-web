import { useMemo, ViewTransition, type ComponentProps } from "react";
import { MDXProvider } from "@mdx-js/react";
import { Link, NavLink, Outlet, useLocation, useMatches } from "react-router";
import { Code } from "~/components/code";
import { DocBody, DocCards, DocHead, FeatureFilter, Progress, Shown, type Heading } from "~/components/document";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { Phases } from "~/components/phases";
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

function Sidebar() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="All documents">
      <Link to="/docs" aria-current={find(pathname) ? undefined : "page"}>
        All documents
      </Link>
      {groups.map((group) => (
        <div key={group.title}>
          <p>{group.title}</p>
          {group.pages.map((p) =>
            p.path ? (
              <NavLink key={p.file} to={p.path}>
                {p.title}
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

const components = {
  pre: Code,
  table: Table,
  a: Anchor,
  input: Task,
  DocHead,
  DocBody,
  DocCards,
  FeatureFilter,
  Phases,
  Progress,
};
const none: Heading[] = [];

export default function Docs() {
  const { pathname } = useLocation();
  const handle = useMatches().at(-1)?.handle as { headings?: Heading[] } | undefined;
  const page = find(pathname);
  const position = page ? pages.indexOf(page) : -1;
  const previous = page && (pages[position - 1] ?? { title: "All documents", path: "/docs" });
  const next = pages[position + 1];
  const file = page?.file ?? "docs/README.md";
  const headings = handle?.headings ?? none;
  const shown = useMemo(
    () => ({ page, group: groups.find((g) => g.pages.some((p) => p.file === file))?.title, headings }),
    [page, file, headings],
  );
  return (
    <>
      <Header documents />
      <div className="docs wrap">
        <aside aria-label="Documents">
          <Sidebar />
        </aside>
        <main id="main">
          <Shown value={shown}>
            <ViewTransition key={file} update="none">
              <article key={file} className={page ? undefined : "docs-index"}>
                <MDXProvider components={components}>
                  <Outlet />
                </MDXProvider>
              </article>
            </ViewTransition>
          </Shown>
          <div className="doc-end">
            <p className="doc-source">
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
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
}

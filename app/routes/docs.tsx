import { useEffect, useMemo, useRef, ViewTransition, type ComponentProps } from "react";
import { MDXProvider } from "@mdx-js/react";
import { Link, NavLink, Outlet, useLocation, useMatches } from "react-router";
import { Code } from "~/components/code";
import { BottomSheet, openSheet } from "~/components/docs/dialog";
import { SearchButton, SearchProvider, Shortcut } from "~/components/docs/search";
import { TableOfContents, useCurrentHeading, type Heading } from "~/components/docs/toc";
import { DocBody, DocHead, FeatureFilter, Progress, Shown } from "~/components/document";
import { Footer } from "~/components/footer";
import { ThemeSwitch } from "~/components/header";
import { Brand, Github, Icon } from "~/components/icons";
import { Phases } from "~/components/phases";
import { commit, date, groups, longDate, pages } from "~/docs/library";
import { breadcrumbs, canonical, organization, pageMeta, repo } from "~/seo";
import type { Route } from "./+types/docs";
import "./docs-frame.css";
import "./docs.css";

const find = (pathname: string) => pages.find((p) => p.path === pathname.replace(/\/$/, ""));

export function meta({ location }: Route.MetaArgs) {
  const page = find(location.pathname);
  if (!page) return [];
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

function Documents({ label }: { label: string }) {
  const page = find(useLocation().pathname);
  return (
    <nav className="guide-list" aria-label={label}>
      <Link to="/docs" className="guide-home" aria-current={page ? undefined : "page"}>
        <Icon name="grid" size={17} />
        All documents
      </Link>
      {groups.map((group) => {
        const name = (
          <>
            <Icon name={group.icon} size={17} />
            {group.title}
          </>
        );
        const links = group.pages.map((p) =>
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
        );
        if (!group.quiet)
          return (
            <div key={group.id}>
              <strong>{name}</strong>
              {links}
            </div>
          );
        const here = group.pages.some((p) => p === page || p.file === page?.file);
        return (
          <details key={group.id + here} open={here}>
            <summary>
              {name}
              <Icon name="more" size={15} />
            </summary>
            {links}
          </details>
        );
      })}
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
  const previous = pages[position - 1] ?? { title: "All documents", path: "/docs" };
  const next = pages[position + 1];
  const group = page && groups.find((g) => g.pages.some((p) => p.file === page.file));
  const headings = (page && handle?.headings) || none;
  const current = useCurrentHeading(headings);
  const shown = useMemo(() => ({ page, group }), [page, group]);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const contents = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const update = () => header.current!.classList.toggle("scrolled", window.scrollY > 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <SearchProvider>
      <header ref={header} className="top docs-top">
        <div className="docs-wide docs-head">
          <Brand />
          <Link to="/docs" className="docs-name">
            Docs
          </Link>
          <SearchButton className="search-field">
            <span>Search the docs</span>
            <Shortcut />
          </SearchButton>
          <ThemeSwitch />
          <a href={repo} className="docs-github" aria-label="Pitu on GitHub">
            <Github />
            <span>GitHub</span>
          </a>
          <Link to="/docs/getting-started" className="button primary small">
            Get started
          </Link>
        </div>
        <div className="docs-bar">
          <div className="docs-wide">
            <button type="button" className="docs-bar-menu" aria-haspopup="dialog" onClick={() => openSheet(menu)}>
              <Icon name="list" size={18} />
              <span className="sr-only">Open the list of documents. You are at: </span>
              {group && <span className="docs-bar-section">{group.title}</span>}
              {group && <Icon name="chevron" size={14} />}
              <strong>{page?.title ?? "All documents"}</strong>
            </button>
            {headings.length > 0 && (
              <button type="button" className="docs-bar-toc" aria-haspopup="dialog" onClick={() => openSheet(contents)}>
                On this page
                <Icon name="more" size={15} />
              </button>
            )}
          </div>
        </div>
      </header>
      <div className={page ? "docs docs-wide docs-layout" : "docs docs-wide docs-layout docs-start"}>
        <aside aria-label="Documents">
          <Documents label="All documents" />
        </aside>
        <main id="main">
          <Shown value={shown}>
            <ViewTransition key={pathname} update="none">
              <article key={pathname}>
                <MDXProvider components={components}>
                  <Outlet />
                </MDXProvider>
              </article>
            </ViewTransition>
          </Shown>
          {page && (
            <footer className="article-end">
              <p>
                <span>
                  From version{" "}
                  <a href={`${repo}/blob/${commit}/${page.file}`}>{commit.slice(0, 7)}</a> of {longDate(date)}
                </span>
                <a href={`${repo}/issues/new?title=${encodeURIComponent(`Docs: ${page.title}`)}`}>
                  <Icon name="help" size={16} />
                  Report a mistake
                </a>
                <a href={`${repo}/edit/main/${page.file}`}>
                  <Icon name="edit" size={16} />
                  Edit this page
                </a>
              </p>
              <nav className="pager" aria-label="Previous and next document">
                <Link to={previous.path} className="pager-previous">
                  <Icon name="chevron" size={18} />
                  <span>
                    Previous<strong>{previous.title}</strong>
                  </span>
                </Link>
                {next && (
                  <Link to={next.path}>
                    <span>
                      Next<strong>{next.title}</strong>
                    </span>
                    <Icon name="chevron" size={18} />
                  </Link>
                )}
              </nav>
            </footer>
          )}
        </main>
        {page && (
          <div className="docs-side">
            {headings.length > 0 && (
              <>
                <strong>On this page</strong>
                <TableOfContents headings={headings} current={current} label="On this page" />
              </>
            )}
            <a href="#main" className="to-top">
              <Icon name="up" size={16} />
              Back to top
            </a>
          </div>
        )}
      </div>
      <BottomSheet ref={menu} title="Documentation">
        <Documents label="Documentation menu" />
        <div className="docs-sheet-links">
          <Link to="/">
            <Icon name="home" size={18} />
            About Pitu
          </Link>
          <a href={repo}>
            <Github />
            GitHub
          </a>
        </div>
      </BottomSheet>
      <BottomSheet ref={contents} title="On this page">
        <TableOfContents headings={headings} current={current} label="On this page, compact" />
      </BottomSheet>
      <Footer />
    </SearchProvider>
  );
}

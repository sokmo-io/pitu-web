import { useEffect, useMemo, useRef, ViewTransition } from "react";
import { MDXProvider } from "@mdx-js/react";
import { Link, Outlet, useLocation, useMatches } from "react-router";
import { Guides, GuideMenu } from "~/components/docs/guides";
import { components, mainText } from "~/components/docs/mdx";
import { BottomSheet, openSheet } from "~/components/docs/dialog";
import { SearchButton, SearchProvider } from "~/components/docs/search";
import {
  ContentsSidebar,
  sidebar,
  TableOfContents,
  useCurrentHeading,
  type Heading,
} from "~/components/docs/toc";
import { Shown } from "~/components/document";
import { Footer } from "~/components/footer";
import { ThemeSwitch } from "~/components/header";
import { Brand, Github, Icon } from "~/components/icons";
import { commit, date, groups, longDate, pages } from "~/docs/library";
import { breadcrumbs, canonical, organization, pageMeta, repo } from "~/seo";
import type { Route } from "./+types/docs";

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

const wide = "mx-auto w-[min(1400px,100%-64px)] max-md:w-[calc(100%-40px)]";
const barButton = "flex h-11.5 min-w-0 items-center gap-1.75 text-fg-subtle";

function DocsNavigation() {
  return (
    <div
      data-docs-bar
      className={`${wide} flex h-(--bar-height) items-center gap-3.5 max-md:gap-2.5
        [&>.brand]:w-17.5 max-md:[&>.brand]:w-16.5 max-[23.75rem]:[&>.theme-switch]:-mr-2.75`}
    >
      <Brand />
      <Link
        to="/docs"
        className="inline-flex h-6 flex-none items-center rounded-[7px] bg-fg/7 px-2.25 text-[13px] font-[560] text-fg-muted"
      >
        Docs
      </Link>
      <SearchButton placement="header">Search the docs</SearchButton>
      <ThemeSwitch />
      <a
        href={repo}
        className="inline-flex min-h-10 items-center gap-2 px-2 text-[14.5px] font-medium text-fg-muted
            max-md:-mr-2.75 max-md:min-h-11 max-md:w-11 max-md:justify-center max-md:p-0 max-md:text-fg max-[23.75rem]:hidden"
        aria-label="Pitu on GitHub"
      >
        <Github />
        <span className="max-md:hidden">GitHub</span>
      </a>
      <Link
        to="/docs/getting-started"
        className="button primary small min-h-9.5 rounded-[9px] px-3.75 text-[14.5px] max-md:hidden"
      >
        Get started
      </Link>
    </div>
  );
}

const editLink = "inline-flex min-h-8 items-center gap-1.75 font-[540] text-fg-muted";
const pagerLink =
  "group flex min-h-21 items-center gap-3.5 py-4 text-[14px]/[1.45] text-fg-subtle pointer-fine:hover:text-fg";
const pagerTitle =
  "mt-px block text-[17px] font-semibold tracking-[-0.02em] text-fg pointer-fine:group-hover:text-accent";

function ArticleEnd({ page }: { page: (typeof pages)[number] }) {
  const position = pages.indexOf(page);
  const previous = pages[position - 1] ?? { title: "All documents", path: "/docs" };
  const next = pages[position + 1];
  return (
    <footer className="mt-14">
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line py-4 text-[14px] text-fg-subtle">
        <span className="mr-auto">
          From version{" "}
          <a className="underline underline-offset-4" href={`${repo}/blob/${commit}/${page.file}`}>
            {commit.slice(0, 7)}
          </a>{" "}
          of {longDate(date)}
        </span>
        <a
          className={editLink}
          href={`${repo}/issues/new?title=${encodeURIComponent(`Docs: ${page.title}`)}`}
        >
          <Icon name="help" size={16} />
          Report a mistake
        </a>
        <a className={editLink} href={`${repo}/edit/main/${page.file}`}>
          <Icon name="edit" size={16} />
          Edit this page
        </a>
      </p>
      <nav
        className="pager grid grid-cols-2 border-y border-line max-md:grid-cols-1"
        aria-label="Previous and next document"
      >
        <Link to={previous.path} className={`${pagerLink} [&>svg]:rotate-180`}>
          <Icon name="chevron" size={18} />
          <span className="min-w-0 flex-1">
            Previous<strong className={pagerTitle}>{previous.title}</strong>
          </span>
        </Link>
        {next && (
          <Link
            to={next.path}
            className={`${pagerLink} text-right max-md:-order-1 max-md:border-b max-md:border-line max-md:text-left`}
          >
            <span className="min-w-0 flex-1">
              Next<strong className={pagerTitle}>{next.title}</strong>
            </span>
            <Icon name="chevron" size={18} />
          </Link>
        )}
      </nav>
    </footer>
  );
}

const none: Heading[] = [];

export default function Docs() {
  const { pathname } = useLocation();
  const handle = useMatches().at(-1)?.handle as { headings?: Heading[] } | undefined;
  const page = find(pathname);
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
      <header ref={header} className="top border-b-line">
        <DocsNavigation />
        <div className="border-t border-line text-[14px] docs:hidden">
          <div className={`${wide} flex h-11.5 items-center justify-between gap-3.5`}>
            <button
              type="button"
              className={`${barButton} [&>svg:first-child]:mr-1.25 [&>svg:first-child]:text-fg`}
              aria-haspopup="dialog"
              onClick={() => openSheet(menu)}
            >
              <Icon name="list" size={18} />
              <span className="sr-only">Open the list of documents. You are at: </span>
              {group && (
                <span className="whitespace-nowrap max-[30.0625rem]:hidden max-[30.0625rem]:[&+svg]:hidden">
                  {group.title}
                </span>
              )}
              {group && <Icon name="chevron" size={14} />}
              <strong className="min-w-0 truncate font-[580] text-fg">
                {page?.title ?? "All documents"}
              </strong>
            </button>
            {headings.length > 0 && (
              <button
                type="button"
                className={`${barButton} flex-none`}
                aria-haspopup="dialog"
                onClick={() => openSheet(contents)}
              >
                On this page
                <Icon name="more" size={15} />
              </button>
            )}
          </div>
        </div>
      </header>
      <div
        className={`${wide} grid justify-between gap-x-[clamp(36px,5vw,84px)] pt-10 pb-24
        max-docs:grid-cols-[minmax(0,760px)] max-docs:justify-center max-docs:pt-7.5 max-docs:pb-18 max-md:pt-6 max-md:pb-14
        ${page ? "grid-cols-[248px_minmax(0,720px)_212px]" : "grid-cols-[248px_minmax(0,1fr)]"}`}
      >
        <aside className={sidebar} aria-label="Documents">
          <Guides page={page} label="All documents" />
        </aside>
        <main id="main" className={mainText}>
          <Shown value={shown}>
            <ViewTransition key={pathname} update="none">
              <article key={pathname}>
                <MDXProvider components={components}>
                  <Outlet />
                </MDXProvider>
              </article>
            </ViewTransition>
          </Shown>
          {page && <ArticleEnd page={page} />}
        </main>
        {page && (
          <ContentsSidebar headings={headings} current={current} label="On this page">
            <a
              href="#main"
              className="mt-4.5 flex items-center gap-2 border-t border-line pt-4 text-[13.5px] text-fg-subtle"
            >
              <Icon name="up" size={16} />
              Back to top
            </a>
          </ContentsSidebar>
        )}
      </div>
      <GuideMenu ref={menu} page={page} />
      <BottomSheet ref={contents} title="On this page">
        <TableOfContents
          headings={headings}
          current={current}
          label="On this page, compact"
          placement="sheet"
        />
      </BottomSheet>
      <Footer />
    </SearchProvider>
  );
}

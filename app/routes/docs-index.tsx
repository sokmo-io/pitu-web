import { Link } from "react-router";
import { Kind, lede } from "~/components/document";
import { pageTitle, sectionTitle } from "~/components/docs/mdx";
import { SearchButton } from "~/components/docs/search";
import { Icon } from "~/components/icons";
import build from "~/docs/art/build.svg?raw";
import https from "~/docs/art/https.svg?raw";
import server from "~/docs/art/server.svg?raw";
import sites from "~/docs/art/sites.svg?raw";
import { groups, type Group } from "~/docs/library";
import { breadcrumbs, pageMeta, repo } from "~/seo";

const description =
  "Build Pitu, serve your first site and turn on HTTPS. Then find the setting or the message that you need.";
export function meta() {
  return pageMeta("/docs", "Documentation · Pitu", description, [
    breadcrumbs([
      ["Pitu", "/"],
      ["Documentation", "/docs"],
    ]),
  ]);
}

const way = [
  [build, "/docs/getting-started", "Try it on your machine", "Build it and serve one site."],
  [sites, "/docs/guides/sites", "Describe your sites", "A name, and a port or a PHP socket."],
  [https, "/docs/guides/https", "Turn on HTTPS", "Certificates come and renew by themselves."],
  [server, "/docs/guides/server", "Run it as a service", "On a server for your tests."],
];

const often = [
  ["/docs/guides/troubleshooting#502-the-application-is-not-there", "502"],
  ["/docs/guides/limits#allow-larger-uploads", "Larger uploads"],
  ["/docs/guides/sites#use-more-than-one-domain", "Redirect www"],
  ["/docs/guides/reload", "Reload"],
  ["/docs/configuration", "All settings"],
];

const cardLink = `group relative block border-t border-line pt-4 pr-10 pb-4.25 first:border-line-strong
  max-[77.5625rem]:first:border-t-0 [&>svg]:absolute [&>svg]:inset-e-0 [&>svg]:top-[calc(50%-8px)]
  [&>svg]:text-fg-subtle pointer-fine:hover:[&>svg]:text-accent`;

function Card({ group }: { group: Group }) {
  return (
    <section
      className={`grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-x-12 max-[77.5625rem]:grid-cols-1 ${group.quiet ? "mt-10" : ""}`}
      aria-labelledby={group.id}
    >
      <h3
        className="border-t border-line-strong pt-4.5 text-lg/tight font-semibold tracking-[-0.02em]"
        id={group.id}
      >
        {group.title}
      </h3>
      <div>
        {group.pages.map((page) => {
          const content = (
            <>
              <strong className="flex flex-wrap items-baseline gap-x-2.5 text-[16.5px]/[1.45] font-[610] text-fg pointer-fine:group-hover:text-accent">
                {page.title}
                {page.kind && page.kind !== "today" && <Kind page={page} compact />}
              </strong>
              <span className="block text-[15px]/normal text-fg-muted max-md:line-clamp-2">
                {page.description}
              </span>
              <Icon name={page.path ? "chevron" : "external"} size={16} />
            </>
          );
          return page.path ? (
            <Link key={page.file} className={cardLink} to={page.path}>
              {content}
            </Link>
          ) : (
            <a key={page.file} className={cardLink} href={`${repo}/blob/main/${page.file}`}>
              {content}
            </a>
          );
        })}
      </div>
    </section>
  );
}

function Introduction() {
  return (
    <>
      <div className="max-w-180">
        <h1 className={pageTitle}>Pitu documentation</h1>
        <p className={lede}>{description}</p>
        <SearchButton placement="hero">What do you want to do?</SearchButton>
        <p className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
          <span className="text-fg-subtle max-md:w-full">Often needed</span>
          {often.map(([to, label]) => (
            <Link
              className="inline-flex min-h-8 items-center text-fg underline decoration-line-strong underline-offset-5 max-md:min-h-10"
              key={to}
              to={to}
            >
              {label}
            </Link>
          ))}
        </p>
      </div>
      <p className="mt-6.5 flex max-w-180 gap-2.75 text-[14.5px]/[1.55] text-fg-muted [&>svg]:mt-0.5 [&>svg]:text-warn">
        <Icon name="info" size={18} />
        <span>
          Pitu is in early development, so use it for tests and not for a site that matters yet.{" "}
          <Link className="font-[540] text-accent underline underline-offset-4" to="/docs/status">
            What works today
          </Link>
        </span>
      </p>
    </>
  );
}

function FirstSite() {
  return (
    <section aria-labelledby="first-site">
      <h2 className={sectionTitle} id="first-site">
        From the source to a site with HTTPS
      </h2>
      <ol className="grid grid-cols-4 overflow-clip rounded-[10px] border border-line bg-panel max-[77.5625rem]:grid-cols-2 max-md:grid-cols-1">
        {way.map(([picture, to, title, text], index) => (
          <li
            key={to}
            className="border-line not-first:border-l max-[77.5625rem]:nth-3:border-l-0 max-[77.5625rem]:nth-[n+3]:border-t
              max-md:not-first:border-t max-md:not-first:border-l-0"
          >
            <Link
              to={to}
              className="flex h-full flex-col pointer-fine:hover:bg-fg/7 max-md:flex-row max-md:items-center"
            >
              <span
                className="block px-4.5 pt-4 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full
                  max-md:w-31 max-md:flex-none max-md:py-1.5 max-md:pr-0 max-md:pl-2.5"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: picture }}
              />
              <span className="grid px-5 pt-3.5 pb-5.5 text-[15px]/normal text-fg-muted max-md:px-3.5 max-md:py-3.25">
                <span className="text-[14px] text-fg-subtle">Step {index + 1}</span>
                <strong className="mt-0.5 mb-1 text-[17px] font-[610] tracking-[-0.02em] text-fg">
                  {title}
                </strong>
                <span>{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AllDocuments() {
  return (
    <section aria-labelledby="all-documents">
      <h2 className={sectionTitle} id="all-documents">
        All documents
      </h2>
      <div className="grid gap-10">
        {groups
          .filter((group) => !group.quiet)
          .map((group) => (
            <Card key={group.id} group={group} />
          ))}
      </div>
      {groups
        .filter((group) => group.quiet)
        .map((group) => (
          <Card key={group.id} group={group} />
        ))}
    </section>
  );
}

function HelpLink({ href, title, children }: { href: string; title: string; children: string }) {
  return (
    <a href={href} className="group py-5 text-[15px]/normal max-md:not-first:border-t max-md:border-line">
      <span>
        <strong className="block text-[16.5px] font-[610] text-fg pointer-fine:group-hover:text-accent">
          {title}
        </strong>
        <span className="text-fg-muted">{children}</span>
      </span>
    </a>
  );
}

export default function Documents() {
  return (
    <>
      <Introduction />
      <FirstSite />
      <AllDocuments />
      <section
        className="mt-14 grid grid-cols-3 gap-x-12 border-t border-line-strong max-md:grid-cols-1"
        aria-label="More help"
      >
        <HelpLink href={repo + "/issues"} title="Ask or report">
          Open an issue on GitHub, with the line from the log.
        </HelpLink>
        <HelpLink href={repo + "/blob/main/CONTRIBUTING.md"} title="Work on Pitu">
          How to build, test and send a change.
        </HelpLink>
        <HelpLink href="/llms.txt" title="Documents for AI agents">
          Every page as plain Markdown, listed in llms.txt.
        </HelpLink>
      </section>
    </>
  );
}

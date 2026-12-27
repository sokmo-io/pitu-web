import { Link } from "react-router";
import { Kind } from "~/components/document";
import { SearchButton, Shortcut } from "~/components/docs/search";
import { Icon } from "~/components/icons";
import build from "~/docs/art/build.svg?raw";
import https from "~/docs/art/https.svg?raw";
import server from "~/docs/art/server.svg?raw";
import sites from "~/docs/art/sites.svg?raw";
import { groups, type Group } from "~/docs/library";
import { breadcrumbs, pageMeta, repo } from "~/seo";

const description = "Build Pitu, serve your first site and turn on HTTPS. Then find the setting or the message that you need.";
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

function Card({ group }: { group: Group }) {
  return (
    <section className={group.quiet ? "guide-card quiet" : "guide-card"} aria-labelledby={group.id}>
      <h3 id={group.id}>
        <span>
          <Icon name={group.icon} size={18} />
        </span>
        {group.title}
      </h3>
      <div>
        {group.pages.map((page) => {
          const content = (
            <>
              <strong>
                {page.title}
                {page.kind && page.kind !== "today" && <Kind page={page} />}
              </strong>
              <span>{page.description}</span>
              <Icon name={page.path ? "chevron" : "external"} size={16} />
            </>
          );
          return page.path ? (
            <Link key={page.file} to={page.path}>
              {content}
            </Link>
          ) : (
            <a key={page.file} href={`${repo}/blob/main/${page.file}`}>
              {content}
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default function Documents() {
  return (
    <>
      <div className="docs-hero">
        <h1>Pitu documentation</h1>
        <p className="lede">{description}</p>
        <SearchButton className="search-field search-large">
          <span>What do you want to do?</span>
          <Shortcut />
        </SearchButton>
        <p className="docs-often">
          <span>Often needed</span>
          {often.map(([to, label]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </p>
      </div>
      <p className="docs-early">
        <Icon name="info" size={18} />
        <span>
          Pitu is in early development, so use it for tests and not for a site that matters yet.{" "}
          <Link to="/docs/status">What works today</Link>
        </span>
      </p>
      <section aria-labelledby="first-site">
        <h2 id="first-site">From the source to a site with HTTPS</h2>
        <ol className="way">
          {way.map(([picture, to, title, text], index) => (
            <li key={to}>
              <Link to={to}>
                <span className="way-picture" aria-hidden="true" dangerouslySetInnerHTML={{ __html: picture }} />
                <span className="way-text">
                  <span className="way-step">Step {index + 1}</span>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="all-documents">
        <h2 id="all-documents">All documents</h2>
        <div className="guide-cards">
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
      <section className="docs-more" aria-label="More help">
        <a href={repo + "/issues"}>
          <Icon name="help" size={20} />
          <span>
            <strong>Ask or report</strong>
            <span>Open an issue on GitHub, with the line from the log.</span>
          </span>
        </a>
        <a href={repo + "/blob/main/CONTRIBUTING.md"}>
          <Icon name="edit" size={20} />
          <span>
            <strong>Work on Pitu</strong>
            <span>How to build, test and send a change.</span>
          </span>
        </a>
        <a href="/llms.txt">
          <Icon name="file" size={20} />
          <span>
            <strong>Documents for AI agents</strong>
            <span>Every page as plain Markdown, listed in llms.txt.</span>
          </span>
        </a>
      </section>
    </>
  );
}

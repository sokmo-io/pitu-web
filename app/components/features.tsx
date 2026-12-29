import type { ReactNode } from "react";
import { Link } from "react-router";
import project from "~/generated/project.json";

interface Feature {
  /** The start of the sentence in docs/status.md that this stands for. */
  status: string;
  title: string;
  text: ReactNode;
}

const features: Feature[] = [
  {
    status: "HTTPS with automatic certificates",
    title: "Automatic HTTPS",
    text: "Pitu orders certificates from Let’s Encrypt and renews them while connections stay open.",
  },
  {
    status: "PHP sites through PHP-FPM, built in",
    title: "PHP through PHP-FPM",
    text: (
      <>
        A Laravel site needs no second web server. A slow upload holds no PHP process.{" "}
        <Link to="/docs/guides/php">Read the guide</Link>
      </>
    ),
  },
  {
    status: "A server for HTTP/1.1 and HTTP/2 that sends each request to the right site",
    title: "Rust and Go apps",
    text: "Visitors use HTTP/1.1 or HTTP/2. Pitu speaks HTTP/1.1 to the application, on a port of the same server.",
  },
  {
    status: "WebSockets and event streams",
    title: "WebSockets",
    text: (
      <>
        Live messages pass through as they come, in both directions, without a setting.{" "}
        <Link to="/docs/guides/websockets">Read the guide</Link>
      </>
    ),
  },
  {
    status: "Paths with a port and limits of their own",
    title: "Rules for one path",
    text: "A path can have its own port and limits. Pitu can also close a path to every visitor.",
  },
  {
    status: "Files from the public folder and uploads",
    title: "Files without the application",
    text: "Pitu sends styles, scripts and uploads itself, also while the application is stopped.",
  },
  {
    status: "Limits on size, time and connections, and requests that wait while an application restarts",
    title: "Requests wait for a restart",
    text: "Up to 1,000 requests of a site wait while its application restarts, for 10 seconds by default.",
  },
  {
    status: "Request checks that refuse malformed",
    title: "Malformed requests stop here",
    text: "Your application never sees a request with two lengths or two hosts. Fuzz tests run in CI.",
  },
  {
    status: "Trusted proxies for each site",
    title: "The visitor’s real address",
    text: "Behind a CDN, Pitu believes only the proxies that a site names. One visitor has limits too.",
  },
  {
    status: "Quiet connections that give their memory back",
    title: "Small in memory",
    text: "An HTTP/1.1 connection gives its buffers back after 250 ms without a request.",
  },
];
// The section about the configuration says these.
const elsewhere = [
  "A configuration check that names the line",
  "A check of the server before the first start, and a preview of a reload",
];

const known = [...elsewhere, ...features.map((feature) => feature.status)];
for (const sentence of project.works)
  if (!known.some((start) => sentence.startsWith(start))) throw new Error("New in what works today: " + sentence);
for (const start of known)
  if (!project.works.some((sentence) => sentence.startsWith(start)))
    throw new Error("What works today has changed: " + start);

export function Features() {
  return (
    <dl className="features">
      {features.map(({ title, text }) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

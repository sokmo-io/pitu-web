import { Link } from "react-router";
import project from "~/generated/project.json";
import { Icon, type IconName } from "./icons";
import { inText } from "./section";

interface Feature {
  /** The start of each sentence in docs/status.md that this stands for. */
  status: string[];
  title: string;
  icon: IconName;
  text: string;
  guide?: string;
}

const features: Feature[] = [
  {
    status: ["HTTPS with automatic certificates"],
    title: "Automatic HTTPS",
    icon: "lock",
    text: "Certificates from Let’s Encrypt, renewed for you.",
  },
  {
    status: ["PHP sites through PHP-FPM, built in"],
    title: "PHP through PHP-FPM",
    icon: "code",
    text: "Built in. No second web server.",
    guide: "/docs/guides/php",
  },
  {
    status: ["A server for HTTP/1.1 and HTTP/2 that sends each request to the right site"],
    title: "Rust and Go apps",
    icon: "server",
    text: "HTTP/1.1 and HTTP/2 for visitors.",
  },
  {
    status: ["WebSockets and event streams"],
    title: "WebSockets",
    icon: "chat",
    text: "They work without a setting.",
    guide: "/docs/guides/websockets",
  },
  {
    status: ["Paths with a port and limits of their own"],
    title: "Rules for one path",
    icon: "branch",
    text: "A port, limits or a block of its own.",
  },
  {
    status: ["Files from the public folder and uploads"],
    title: "Files without the application",
    icon: "file",
    text: "Styles, scripts and uploads.",
  },
  {
    status: ["Gzip and zstd for files, PHP and application answers"],
    title: "Compression",
    icon: "compress",
    text: "Gzip and zstd, on by default.",
  },
  {
    status: [
      "Limits on size, time and connections, and requests that wait while an application restarts",
      "Maintenance pages with 503",
    ],
    title: "Restarts and maintenance",
    icon: "clock",
    text: "Requests wait for a restart. A closed site shows your page.",
  },
  {
    status: ["Request checks that refuse malformed", "Sensitive paths such as /.env"],
    title: "Bad requests",
    icon: "shield",
    text: "Malformed ones and paths like /.env are refused.",
  },
  {
    status: ["Access rules by client address", "Rate limits by client address"],
    title: "Access rules and rate limits",
    icon: "sliders",
    text: "For a site or for one path.",
  },
  {
    status: ["Response headers for applications"],
    title: "Response headers",
    icon: "list",
    text: "HSTS, and long caching for built files.",
  },
  {
    status: ["Trusted proxies for each site"],
    title: "The visitor’s real address",
    icon: "person",
    text: "Also behind a CDN that you name.",
  },
];
// The sections about the configuration and the speed say these.
const elsewhere = [
  "A configuration check that names the line",
  "A check of the server before the first start, and a preview of a reload",
  "Quiet connections that give their memory back",
];

const known = [...elsewhere, ...features.flatMap((feature) => feature.status)];
for (const sentence of project.works)
  if (!known.some((start) => sentence.startsWith(start)))
    throw new Error("New in what works today: " + sentence);
for (const start of known)
  if (!project.works.some((sentence) => sentence.startsWith(start)))
    throw new Error("What works today has changed: " + start);

export function Features() {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-11">
      {features.map(({ title, icon, text, guide }) => (
        <div key={title}>
          <dt className="text-[17px] font-semibold tracking-[-0.015em]">
            <Icon name={icon} size={26} className="mb-3.5 text-accent" />
            {guide ? (
              <Link className={inText} to={guide}>
                {title}
              </Link>
            ) : (
              title
            )}
          </dt>
          <dd className="mt-1 text-[15px] leading-normal text-fg-subtle">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

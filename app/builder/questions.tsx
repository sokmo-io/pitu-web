import type { ReactNode } from "react";
import { Link } from "react-router";
import { Icon } from "~/components/icons";
import { domain, otherName, type Answers, type Field, type Problem, type Site } from "./config";
import { inText } from "~/components/section";
import { Choices, group, mark, note, Question, TextField, type TextFieldProps } from "./fields";

/** Where a problem stands, so that the note at the file can lead there. */
export const fieldId = (field: Problem["field"], site?: number) =>
  site === undefined ? field : `${field}-${site}`;

const textOf = (problems: Problem[], field: Problem["field"], site?: number) =>
  problems.find((problem) => problem.field === field && problem.site === site)?.text;

export function SiteQuestions({
  site,
  problems,
  onChange,
  certificates,
}: {
  site: Site;
  problems: Problem[];
  onChange: (changes: Partial<Site>) => void;
  /** Its question stands between those of the site, though all sites share the answer. */
  certificates: ReactNode;
}) {
  const field = (name: Field, label: string, more: Partial<TextFieldProps> = {}) => (
    <TextField
      id={fieldId(name, site.key)}
      label={label}
      value={site[name]}
      problem={textOf(problems, name, site.key)}
      onChange={(value) => onChange({ [name]: value.trim() })}
      {...more}
    />
  );
  const php = site.app === "php";
  return (
    <>
      <Choices
        name={`app-${site.key}`}
        title="What do you want to serve?"
        value={site.app}
        onChange={(app) => onChange({ app })}
        options={[
          { value: "php", title: "Laravel with PHP", text: "PHP-FPM runs the app" },
          { value: "port", title: "An app with its own port", text: "Node.js, Rust, Go and others" },
        ]}
      />
      <Question title="Which domain?">
        {field("host", "Domain", {
          isLabelHidden: true,
          onChange: (value) => onChange({ host: domain(value) }),
        })}
        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 leading-normal">
          <input
            type="checkbox"
            className={mark}
            checked={site.www}
            onChange={(event) => onChange({ www: event.target.checked })}
          />
          <span className="min-w-0">Send visitors of {otherName(site.host)} there too</span>
        </label>
      </Question>
      {certificates}
      <Question title="Where is the app on the server?">
        {php ? (
          <>
            {field("folder", "Public folder", { help: "The folder with index.php" })}
            {field("socket", "PHP-FPM socket", {
              help: site.socket.startsWith("/run/php/") ? (
                <>
                  On Ubuntu and Debian Pitu cannot use this folder.{" "}
                  <Link className={inText} to="/docs/guides/php#the-socket-is-not-used">
                    What to do
                  </Link>
                </>
              ) : (
                <>
                  The <code>listen</code> line of the PHP-FPM pool.{" "}
                  <Link className={inText} to="/docs/guides/php">
                    How to set it up
                  </Link>
                </>
              ),
            })}
          </>
        ) : (
          field("port", "Port", { isNumber: true, help: "The app listens on it at 127.0.0.1" })
        )}
      </Question>
      <details className="group border-y border-line">
        <summary className="flex min-h-14 list-none items-center justify-between font-[590] [&::-webkit-details-marker]:hidden">
          More settings{" "}
          <Icon
            name="chevron"
            size={16}
            className="rotate-90 text-fg-muted transition-[rotate] duration-160 ease-(--ease) group-open:-rotate-90"
          />
        </summary>
        <div className={`${group} pt-2 pb-7`}>
          {!php &&
            field("files", "Public folder", { help: "Pitu then sends CSS, pictures and other files itself" })}
          {field("storage", "Folder for uploaded files", {
            placeholder: "/srv/example/shared/storage/app/public",
            help: "Pitu sends them at /storage",
          })}
          {field("bodyMib", "Largest upload in MiB", {
            isNumber: true,
            placeholder: "64",
            help: php && (
              <>
                PHP has a limit of its own, <code>upload_max_filesize</code>
              </>
            ),
          })}
          {php &&
            field("processes", "PHP processes", {
              isNumber: true,
              help: (
                <>
                  The same number as <code>pm.max_children</code>. Pitu then keeps further requests in a
                  queue.
                </>
              ),
            })}
          {field("requests", "Requests a minute from one address", {
            isNumber: true,
            placeholder: "No limit",
          })}
        </div>
      </details>
    </>
  );
}

export function CertificateQuestion({
  answers: { certificates, email, sites },
  problems,
  onChange,
}: {
  answers: Answers;
  problems: Problem[];
  onChange: (changes: Partial<Answers>) => void;
}) {
  return (
    <div className={group}>
      <Choices
        name="certificates"
        title={
          sites.length > 1
            ? "Who takes care of the HTTPS certificates of all sites?"
            : "Who takes care of the HTTPS certificate?"
        }
        value={certificates}
        onChange={(certificates) => onChange({ certificates })}
        options={[
          { value: "pitu", title: "Pitu", text: "Gets it from Let's Encrypt and renews it" },
          { value: "files", title: "I have my own files", text: "You replace them before they end" },
        ]}
      />
      {certificates === "pitu" ? (
        <TextField
          id={fieldId("email")}
          type="email"
          label="Your email, if you like"
          value={email}
          problem={textOf(problems, "email")}
          help={
            <>
              Let's Encrypt can write to you there. By letting Pitu do it, you accept{" "}
              <a className={inText} href="https://letsencrypt.org/repository/">
                its terms
              </a>
              .
            </>
          }
          onChange={(value) => onChange({ email: value.trim() })}
        />
      ) : (
        <div className={`${group} text-fg-muted`}>
          <p className={note}>Put them here on the server. The key needs mode 0600.</p>
          {sites.map(({ key, host }) => (
            <p key={key} className={note}>
              <code className="block">/var/lib/pitu/certs/{host}.crt</code>
              <code className="block">/var/lib/pitu/certs/{host}.key</code>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

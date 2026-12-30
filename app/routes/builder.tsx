import { useState } from "react";
import { flushSync } from "react-dom";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { newSite, problems, start, type Answers, type Site } from "~/builder/config";
import { CertificateQuestion, fieldId, SiteQuestions } from "~/builder/questions";
import { Result } from "~/builder/result";
import { breadcrumbs, pageMeta } from "~/seo";
import "./home.css";
import "./builder.css";

export function meta() {
  return pageMeta(
    "/builder",
    "Build your pitu.toml · Pitu",
    "Answer a few questions about your site and copy a finished configuration file for the Pitu web server.",
    [breadcrumbs([["Pitu", "/"], ["Config builder", "/builder"]])],
  );
}

export default function Builder() {
  const [answers, setAnswers] = useState(start);
  // The file never shows an answer that Pitu would refuse. It stays at the last good ones.
  const [good, setGood] = useState(start);
  const [chosen, setChosen] = useState(start.sites[0].key);
  const found = problems(answers);
  const site = answers.sites.find(({ key }) => key === chosen) ?? answers.sites[0];

  function change(changes: Partial<Answers>) {
    const next = { ...answers, ...changes };
    setAnswers(next);
    if (!problems(next).length) setGood(next);
  }
  const changeSite = (changes: Partial<Site>) =>
    change({ sites: answers.sites.map((old) => (old === site ? { ...old, ...changes } : old)) });
  function addSite() {
    const next = newSite(Math.max(...answers.sites.map(({ key }) => key)) + 1);
    flushSync(() => {
      change({ sites: [...answers.sites, next] });
      setChosen(next.key);
    });
    document.getElementById(fieldId("host", next.key))?.focus();
  }
  function removeSite() {
    const sites = answers.sites.filter((old) => old !== site);
    flushSync(() => {
      change({ sites });
      setChosen(sites[0].key);
    });
    document.getElementById(fieldId("host", sites[0].key))?.focus();
  }
  function repair() {
    const [{ site: key, field }] = found;
    if (key !== undefined) flushSync(() => setChosen(key));
    const input = document.getElementById(fieldId(field, key));
    const settings = input?.closest("details");
    if (settings) settings.open = true;
    input?.focus();
  }

  return (
    <>
      <Header />
      <main id="main" className="home builder">
        <div className="wrap builder-intro">
          <h1>Build your pitu.toml</h1>
          <p className="lede">Answer four questions. What you type stays in your browser.</p>
        </div>
        <div className="wrap builder-body">
          <div className="questions">
            {answers.sites.length > 1 && (
              <div className="sites" role="group" aria-label="Your sites">
                {answers.sites.map(({ key, host }) => (
                  <button key={key} type="button" aria-pressed={key === site.key} onClick={() => setChosen(key)}>
                    {found.some((problem) => problem.site === key) && (
                      <>
                        <Icon name="warning" size={16} />
                        <span className="sr-only">Needs a change:</span>
                      </>
                    )}
                    <span>{host || "No domain"}</span>
                  </button>
                ))}
              </div>
            )}
            <SiteQuestions
              key={site.key}
              site={site}
              problems={found}
              onChange={changeSite}
              certificates={<CertificateQuestion answers={answers} problems={found} onChange={change} />}
            />
            <div className="site-actions">
              <button type="button" className="button small" onClick={addSite}>
                Add another site
              </button>
              {answers.sites.length > 1 && (
                <button type="button" className="quiet" onClick={removeSite}>
                  Remove this site
                </button>
              )}
            </div>
          </div>
          <Result answers={good} onRepair={found.length ? repair : undefined} />
        </div>
      </main>
      <Footer />
    </>
  );
}

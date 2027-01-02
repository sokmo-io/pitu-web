import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Footer } from "~/components/footer";
import { Button } from "~/components/button";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { Lede, PageTitle } from "~/components/section";
import { clean, domain, newSite, problems, start, type Answers, type Site } from "~/builder/config";
import { CertificateQuestion, fieldId, SiteQuestions } from "~/builder/questions";
import { Result } from "~/builder/result";
import { breadcrumbs, pageMeta } from "~/seo";

export function meta() {
  return pageMeta(
    "/builder",
    "Build your pitu.toml · Pitu",
    "Answer a few questions about your site and copy a finished configuration file for the Pitu web server.",
    [
      breadcrumbs([
        ["Pitu", "/"],
        ["Config builder", "/builder"],
      ]),
    ],
  );
}

/** The answers last until the page is loaded again, so a look at a guide loses nothing. */
let kept = { answers: start, good: start, chosen: start.sites[0].key };

export default function Builder() {
  const [answers, setAnswers] = useState(kept.answers);
  // The file never shows an answer that Pitu would refuse. It stays at the last good ones.
  const [good, setGood] = useState(kept.good);
  const [chosen, setChosen] = useState(kept.chosen);
  useEffect(() => {
    kept = { answers, good, chosen };
  }, [answers, good, chosen]);
  const found = problems(clean(answers));
  const site = answers.sites.find(({ key }) => key === chosen) ?? answers.sites[0];

  function change(changes: Partial<Answers>) {
    const next = { ...answers, ...changes };
    setAnswers(next);
    const cleaned = clean(next);
    if (!problems(cleaned).length) setGood(cleaned);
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
      <main id="main">
        <div className="wrap pt-[clamp(40px,6vw,84px)]">
          <PageTitle>Build your pitu.toml</PageTitle>
          <Lede className="mt-4">Answer four questions. What you type stays in your browser.</Lede>
        </div>
        <div className="wrap mt-[clamp(32px,4vw,56px)] grid grid-cols-1 items-start gap-12 pb-[clamp(64px,8vw,120px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-[clamp(32px,6vw,88px)]">
          <div className="grid grid-cols-1 gap-10">
            {answers.sites.length > 1 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Your sites">
                {answers.sites.map(({ key, host }) => (
                  <button
                    key={key}
                    type="button"
                    className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-[9px] border border-line-strong px-3.5
                      text-[15px] text-fg-muted aria-pressed:border-accent aria-pressed:bg-panel aria-pressed:text-fg"
                    aria-pressed={key === site.key}
                    onClick={() => setChosen(key)}
                  >
                    {found.some((problem) => problem.site === key) && (
                      <>
                        <Icon name="warning" size={16} className="text-bad" />
                        <span className="sr-only">Needs a change:</span>
                      </>
                    )}
                    <span className="truncate">{domain(host) || "No domain"}</span>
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
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button small onClick={addSite}>
                Add another site
              </Button>
              {answers.sites.length > 1 && (
                <button
                  type="button"
                  className="min-h-11 text-[15px] text-fg-muted underline underline-offset-4"
                  onClick={removeSite}
                >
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

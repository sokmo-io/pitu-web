import { useEffect, useRef } from "react";
import { Icon, Wordmark } from "./icons";

/** What Pitu asks about a request, in this order. */
const steps = [
  { title: "HTTPS", text: "TLS 1.3 or 1.2" },
  { title: "Check", text: "Is it well formed?" },
  { title: "Site", text: "Who has this name?" },
];

/** `steps` counts how many steps a request gets through. The answers are those of Pitu 0.0.2 to these requests. */
const requests = [
  { host: "example.com", how: "HTTP/2", answer: "200", steps: 3, app: "Your first app", port: "8001", told: "HTTP/2, to your first app" },
  { host: "shop.example.com", how: "HTTP/1.1", answer: "200", steps: 3, app: "Your second app", port: "8002", told: "HTTP/1.1, to your second app" },
  { host: "example.com", how: "Two different lengths", answer: "400", steps: 1, why: "Malformed. No app sees it.", told: "Two different lengths" },
  { host: "other.test", how: "HTTP/2, open connection", answer: "421", steps: 2, why: "No site has this name.", told: "HTTP/2, no site has this name" },
];

function Node({ passed, step }: { passed: boolean; step: number }) {
  return (
    <span className={`node nth-${step}${passed ? "" : " stop"}`}>
      <Icon name={passed ? "check" : "cross"} size={13} />
      <span className="sr-only">{passed ? "passed" : "refused"}</span>
    </span>
  );
}

/** The line of a request. A light runs along it to the application or to the step that refuses, and the answer runs back. */
function Line() {
  return (
    <span className="line" aria-hidden="true">
      <span className="run there" />
      <span className="run back" />
    </span>
  );
}

/**
 * Four requests, the three steps of Pitu, and what becomes of each request. The drawing is complete while it stands still;
 * the motion only adds the lights. Wide screens show it from left to right, phones from top to bottom.
 */
export function Flow() {
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const node = figure.current!;
    const observer = new IntersectionObserver(([entry]) => node.classList.toggle("away", !entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="flow" ref={figure}>
      <figcaption className="sr-only">
        How Pitu handles four requests: it opens the HTTPS connection, checks the request, finds the site by its name and
        hands the request to the application on its port.
      </figcaption>

      <div className="lanes">
        <p className="lanes-side">Requests</p>
        <p className="lanes-side lanes-apps">Applications</p>
        <div className="lanes-pitu">
          <Wordmark width={62} height={32} />
          <span>Port 443</span>
        </div>
        {steps.map(({ title, text }, i) => (
          <div className={`lanes-step nth-${i}`} key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        ))}
        <ol>
          {requests.map((r, lane) => (
            <li key={lane} className={`lane lane-${lane} through-${r.steps}`}>
              <div className="tile request">
                <span>
                  <span className="mono">{r.host}</span>
                  <small>{r.how}</small>
                </span>
                <span className={r.app ? "status" : "status refused"}>{r.answer}</span>
              </div>
              <Line />
              {steps.slice(0, r.steps + 1).map(({ title }, step) => (
                <Node key={title} step={step} passed={step < r.steps} />
              ))}
              {r.app ? (
                <div className="tile app">
                  <span>
                    <strong>{r.app}</strong>
                    <small className="mono">127.0.0.1:{r.port}</small>
                  </span>
                </div>
              ) : (
                <p className="why">{r.why}</p>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="rows">
        <div className="rows-pitu">
          <Wordmark width={56} height={29} />
          <span>Port 443</span>
        </div>
        <div className="rows-steps" aria-hidden="true">
          {steps.map(({ title }) => (
            <span key={title}>{title}</span>
          ))}
          <span>App</span>
        </div>
        <ol>
          {requests.map((r, lane) => (
            <li key={lane} className={`row lane-${lane} through-${r.steps}`}>
              <span className="row-host">{r.host}</span>
              <span className={r.app ? "status" : "status refused"}>{r.answer}</span>
              <span className="row-told">{r.told}</span>
              <div className="row-track">
                <Line />
                {steps.slice(0, r.steps + 1).map(({ title }, step) => (
                  <Node key={title} step={step} passed={step < r.steps} />
                ))}
                {r.app && (
                  <span className="row-app" aria-hidden="true">
                    <Icon name="layers" size={15} />
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="flow-foot">
        <span>
          Names and ports are examples.
          <span className="flow-more"> A new connection for an unknown name already ends at HTTPS.</span>
        </span>
        <label className="motion">
          <input type="checkbox" role="switch" defaultChecked />
          <span>Motion</span>
          <i aria-hidden="true" />
        </label>
      </div>
    </figure>
  );
}

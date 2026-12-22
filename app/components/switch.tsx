import { useRef, type CSSProperties } from "react";
import { Icon, Wordmark } from "./icons";
import { usePlayOnce } from "./seen";

const steps = [
  {
    title: "Check the new release",
    text: (
      <>
        Pitu asks it for <code>/up</code>, before any visitor.
      </>
    ),
  },
  { title: "Switch in one step", text: "New requests go to the new release." },
  { title: "Let the old one finish", text: "Started requests stay. No write is repeated." },
  { title: "Confirm, then stop", text: "Pitu asks again, by the public route." },
];

/** Seconds from the start of the animation. */
const at = (start: number, end?: number) =>
  ({ "--at": start + "s", ...(end === undefined ? {} : { "--for": end - start + "s" }) }) as CSSProperties;

function Badge({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g className="badge">
      <circle cx={x} cy={y} r="10" />
      <text x={x} y={y + 4} textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

/**
 * The still drawing is the end state. The animation only adds what happened before it, plays once
 * when the drawing is in view, and lasts under five seconds.
 */
function Drawing() {
  const svg = useRef<SVGSVGElement>(null);

  usePlayOnce(svg);

  function replay() {
    const drawing = svg.current!;
    drawing.classList.remove("armed", "play");
    drawing.getBoundingClientRect(); // Applies the removal, so the animations start again.
    drawing.classList.add("play");
  }

  return (
    <figure className="switch-drawing">
      <svg
        ref={svg}
        viewBox="0 0 360 346"
        width="360"
        height="346"
        role="img"
        aria-label="Requests for example.com reach Pitu. Pitu checks the new release on port 8101, then sends new requests there. The old release on port 8001 finishes its last request and can stop."
      >
        <text className="label" x="180" y="14" textAnchor="middle">
          Requests for example.com
        </text>
        <g className="wire">
          <path d="M180 26V148L90 204V226" />
          <path d="M180 148L270 204V226" />
        </g>
        <g className="dots">
          {[0, 0.4, 0.8].map((t) => (
            <circle key={t} r="4.5" className="dot to-old" style={at(t)} />
          ))}
          {[1.9, 2.3, 2.7, 3.1].map((t) => (
            <circle key={t} r="4.5" className="dot to-new" style={at(t)} />
          ))}
          <circle r="5" className="probe" style={at(0.3)} />
          <circle r="5" className="probe public" style={at(3.4)} />
        </g>
        <line className="leaf" x1="180" y1="148" x2="270" y2="204" style={at(1.5)} />

        <rect className="pitu" x="10" y="80" width="340" height="68" rx="12" />
        <circle className="pivot" cx="180" cy="148" r="5" />
        <Wordmark x={26} y={100} width={62} height={32} />
        <text className="mono end" x="332" y="111">
          <tspan>example.com</tspan>
        </text>
        <text className="mono route on" x="332" y="128" style={at(1.6)}>
          127.0.0.1:8101
        </text>
        <text className="mono route off" x="332" y="128" style={at(0, 1.6)}>
          127.0.0.1:8001
        </text>

        <rect className="release" x="10" y="226" width="160" height="112" rx="12" />
        <text className="name" x="24" y="252">
          Old release
        </text>
        <text className="mono" x="24" y="271">
          127.0.0.1:8001
        </text>
        <rect className="track" x="24" y="288" width="132" height="4" rx="2" />
        <rect className="track-fill" x="24" y="288" width="132" height="4" rx="2" style={at(0.9, 3.9)} />
        <text className="state off" x="24" y="318" style={at(0, 1.6)}>
          Serving
        </text>
        <text className="state mid" x="24" y="318" style={at(1.6, 4.4)}>
          Finishing a request
        </text>
        <text className="state on" x="24" y="318" style={at(4.4)}>
          Finished, can stop
        </text>

        <rect className="release active" x="190" y="226" width="160" height="112" rx="12" />
        <text className="name" x="204" y="252">
          New release
        </text>
        <text className="mono" x="204" y="271">
          127.0.0.1:8101
        </text>
        <text className="mono on" x="204" y="294" style={at(1.2)}>
          GET /up → 200
        </text>
        <text className="state off" x="204" y="318" style={at(0, 1.6)}>
          Waiting for the check
        </text>
        <text className="state live on" x="204" y="318" style={at(1.6)}>
          Serving
        </text>

        <Badge n={1} x={332} y={247} />
        <Badge n={2} x={180} y={184} />
        <Badge n={3} x={152} y={247} />
        <Badge n={4} x={204} y={50} />
      </svg>
      <figcaption>
        <span>Port numbers are examples.</span>
        <button type="button" className="replay" onClick={replay}>
          <Icon name="replay" size={16} /> Play again
        </button>
      </figcaption>
    </figure>
  );
}

export function ReleaseSwitch() {
  return (
    <div className="switch">
      <div>
        <ol className="switch-steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="fails">
          <strong>If a check fails,</strong> new requests stay with the old release, or go back to it.
        </p>
      </div>
      <Drawing />
    </div>
  );
}

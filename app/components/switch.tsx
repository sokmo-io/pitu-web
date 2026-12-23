import { Icon, Wordmark } from "./icons";

type Way = "live" | "probe" | "ending" | "none";
interface Step {
  title: string;
  text: string;
  old: { way: Way; state: string };
  next: { way: Way; state: string };
}

const steps: Step[] = [
  {
    title: "Check",
    text: "Pitu asks the new release for /up.",
    old: { way: "live", state: "Serving" },
    next: { way: "probe", state: "/up → 200" },
  },
  {
    title: "Switch",
    text: "New requests go to the new release.",
    old: { way: "ending", state: "2 to finish" },
    next: { way: "live", state: "Serving" },
  },
  {
    title: "Finish",
    text: "Open requests end on the old one.",
    old: { way: "none", state: "0 to finish" },
    next: { way: "live", state: "Serving" },
  },
  {
    title: "Confirm",
    text: "Pitu asks for /up again, by the public route.",
    old: { way: "none", state: "Stopped" },
    next: { way: "live", state: "Confirmed" },
  },
];

function Release({ name, way, state }: { name: string; way: Way; state: string }) {
  return (
    <div className={"release " + way}>
      <strong>{name}</strong>
      <span>{state}</span>
    </div>
  );
}

/** The same small picture four times, with what changes in each step. */
export function ReleaseSwitch() {
  return (
    <ol className="switch">
      {steps.map(({ title, text, old, next }, i) => (
        <li key={title} className="arrive">
          <div className="frame" aria-hidden="true">
            <div className="frame-pitu">
              <Wordmark width={44} height={23} />
            </div>
            <svg viewBox="0 0 200 44" preserveAspectRatio="none">
              <path className={old.way} d="M100 0V10C100 28 48 18 48 44" />
              <path className={next.way} d="M100 0V10C100 28 152 18 152 44" />
            </svg>
            <Release name="Old" {...old} />
            <Release name="New" {...next} />
          </div>
          <h3>
            <span className="mono">{i + 1}</span> {title}
          </h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

const laravel = [
  ["Reverb with one switch", 17],
  ["No access to files such as .env", 20],
  ["Vite assets cached for a year", 22],
  ["Maintenance page with a bypass", 23],
] as const;

export function PlannedForLaravel({ repo }: { repo: string }) {
  return (
    <div className="planned-laravel">
      <h3>Planned for Laravel, also in phase 1</h3>
      <ul>
        {laravel.map(([text, issue]) => (
          <li key={issue}>
            <a href={`${repo}/issues/${issue}`}>
              <span>{text}</span>
              <Icon name="external" size={15} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

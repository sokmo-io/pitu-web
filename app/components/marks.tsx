export type State = "yes" | "partly" | "no" | "planned" | "next" | "missed";

/** A state you can tell by its shape: full with a tick, half full, empty with a bar, dashed with a tick, dashed, crossed. */
export function Mark({ state }: { state: State }) {
  return (
    <svg className={"mark " + state} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.25" />
      {state === "partly" && <path className="half" d="M10 1.75a8.25 8.25 0 0 0 0 16.5z" />}
      {state === "no" && <path className="sign" d="M6.5 10h7" />}
      {state === "missed" && <path className="sign" d="m7 7 6 6m0-6-6 6" />}
      {(state === "yes" || state === "planned") && <path className="sign" d="m6.2 10.3 2.6 2.6 5-5.4" />}
    </svg>
  );
}

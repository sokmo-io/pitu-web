import { Link } from "react-router";

/** design/logo/svg/pitu-*.svg with the colours of the current theme. */
export function Wordmark(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <svg width="78" height="40" viewBox="0 0 77.5 40" aria-hidden="true" {...props}>
      <g transform="translate(7.06 0) skewX(-10) scale(.98 1)" fill="var(--ink)">
        <path d="M0 40V9H7.25V11.84Q9.7 8.55 14.16 8.55C19.94 8.55 23.34 13.34 23.34 20.42C23.34 27.64 19.64 32.45 13.86 32.45Q9.7 32.45 7.56 29.58V38Z M7.4 20.5C7.4 24.1 8.89 26.4 11.59 26.4S15.62 24.1 15.62 20.5S14.29 14.6 11.59 14.6S7.4 16.9 7.4 20.5Z" />
        <path d="M25 9H32.5V32H25Z M25 0H32.5V6.5H25Z" />
        <path d="M37.15 4L44.65 2V9H50.2L49.2 14.9H44.65V23.32Q44.65 26.1 47.4 26.1H50L49 32H44.68Q37.15 32 37.15 24.33V14.9H34.1L35.1 9H37.15Z" />
        <path
          fill="var(--brand)"
          d="M51.5 9H59V22.04Q59 26.15 62.12 26.15C64.44 26.15 65.88 24.23 65.88 21.4V9H73.38V32H66.1V28.95Q63.7 32.45 59.14 32.45Q51.5 32.45 51.5 23.81Z"
        />
      </g>
    </svg>
  );
}

export function Brand({ className = "w-15.5 lg:w-17.5" }: { className?: string }) {
  return (
    <Link to="/" className={`inline-flex min-h-11 items-center ${className}`} aria-label="Pitu home">
      <Wordmark className="h-auto w-full" />
    </Link>
  );
}

export function Github() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" width="19" height="19">
      <path
        fill="currentColor"
        stroke="none"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}
const paths = {
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  moon: "M20.5 14.2A8.7 8.7 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z",
  chevron: "m9 6 6 6-6 6",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  copy: "M8 8h12v13H8zM4 15V3h11",
  check: "m4 12 5 5L20 6",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  warning: "M12 4 21 19.5H3zM12 10v4.5M12 17v.1",
  cross: "m6 6 12 12M18 6 6 18",
  down: "M12 5v14m-6-6 6 6 6-6",
  search: "M18 11a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5 5",
  hash: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18",
  list: "M4 6h16M4 12h16M4 18h10",
  more: "m6 9 6 6 6-6",
  up: "M12 19V5m-6 6 6-6 6 6",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  flag: "M5 22V4m0 0q4-2 7 0t7 0v10q-4 2-7 0t-7 0",
  book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
  sliders:
    "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  road: "M3 12h4m4 0h2m4 0h4M9 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM15 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  layers: "m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
  file: "M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h5",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.2 9.2a2.9 2.9 0 1 1 4.2 2.6q-1.4.7-1.4 2.2M12 17.2v.1",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5M12 7.5v.1",
  edit: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4",
  home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
  replay: "M4 5v5h5M4.6 10a8 8 0 1 1-.5 4",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  chat: "M4 5h16v11H11l-5 4v-4H4z",
  branch: "M7 4v16M7 12h6a4 4 0 0 0 4-4V4M4.5 6.5 7 4l2.5 2.5M14.5 6.5 17 4l2.5 2.5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.5 2",
  shield: "M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6zM9 9.5l6 6M15 9.5l-6 6",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6",
  compress: "M4 12h16M12 3v6m-3-3 3 3 3-3M12 21v-6m-3 3 3-3 3 3",
  server: "M4 4h16v7H4zM4 13h16v7H4zM7.5 7.5v.1M7.5 16.5v.1",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className, size = 19 }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

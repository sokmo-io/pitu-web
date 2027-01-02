import { useEffect, useRef, type CSSProperties } from "react";
import { NavLink, useLocation } from "react-router";
import { repo } from "~/seo";
import { Button } from "./button";
import { Brand, Github, Icon } from "./icons";
import { ThemeSwitch } from "./theme-switch";

/** The parts of the front page that the header and the menu lead to. */
export const sections = [
  ["works", "Features"],
  ["configuration", "Configuration"],
  ["roadmap", "Roadmap"],
];

const iconButton = "-mr-2.5 grid size-11 place-items-center";

// Two bars that turn into an X. The header shows it closed; the menu's own copy starts closed
// and turns, so the button seems to morph in place.
function MenuIcon() {
  const bar = `absolute left-0 h-[1.6px] w-full rounded-xs bg-current transition-transform duration-280 ease-(--ease)
    starting:group-open/menu:translate-y-0 starting:group-open/menu:rotate-0
    group-data-closing/menu:translate-y-0! group-data-closing/menu:rotate-0! group-data-closing/menu:duration-200`;
  return (
    <span className="relative block h-3 w-5" aria-hidden="true">
      <i className={`${bar} top-0 group-open/menu:translate-y-[5.2px] group-open/menu:rotate-45`} />
      <i className={`${bar} bottom-0 group-open/menu:-translate-y-[5.2px] group-open/menu:-rotate-45`} />
    </span>
  );
}

const groups: [string, [string, string][]][] = [
  [
    "Pitu",
    [
      ...sections.map(([id, title]): [string, string] => ["/#" + id, title]),
      ["/builder", "Config builder"],
      ["/benchmarks", "Benchmarks"],
    ],
  ],
  [
    "Documentation",
    [
      ["/docs/getting-started", "Getting started"],
      ["/docs", "All documents"],
      [repo + "/blob/main/CHANGELOG.md", "Changelog"],
    ],
  ],
];

// The rows settle in one after another as the menu opens.
const row = `flex min-h-13.5 items-center justify-between border-b border-line text-[18px] font-[560] tracking-[-0.015em]
  transition-[opacity,translate] delay-(--wait) duration-220 ease-(--ease) focus-visible:-outline-offset-2 active:bg-panel
  starting:group-open/menu:-translate-y-2 starting:group-open/menu:opacity-0
  group-data-closing/menu:opacity-0 group-data-closing/menu:delay-0 group-data-closing/menu:duration-120`;

function Groups({ current }: { current: string }) {
  return (
    <nav aria-label="Main menu" className="grid gap-7 pt-4">
      {groups.map(([title, items], group) => (
        <div key={title}>
          <h2 className="mb-1 text-[13px] font-medium text-fg-subtle">{title}</h2>
          {items.map(([href, label], index) => {
            const style = { "--wait": `${group * 90 + index * 25}ms` } as CSSProperties;
            const icon = (
              <Icon
                name={href.startsWith("http") ? "external" : "chevron"}
                size={18}
                className="text-fg-subtle"
              />
            );
            return href.startsWith("/") && !href.includes("#") ? (
              <NavLink key={href} to={href} end className={row} style={style}>
                {label}
                {icon}
              </NavLink>
            ) : (
              <a
                key={href}
                href={href}
                className={row}
                style={style}
                aria-current={href === "/#" + current ? "location" : undefined}
              >
                {label}
                {icon}
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

const CLOSE_MS = 220;

/**
 * The menu of a narrow page. The bar stays where it is, its button turns into an X, and the panel unfolds from
 * under the bar. Closing folds it back up.
 */
export function Menu({ current }: { current: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  useEffect(() => {
    const dialog = ref.current!;
    const desktop = matchMedia("(min-width: 1024px)");
    const close = () => dialog.close();
    close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [location]);

  // The panel folds back up before the dialog closes.
  function closeAnimated() {
    const dialog = ref.current!;
    if (!dialog.open || dialog.dataset.closing !== undefined) return;
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    dialog.dataset.closing = "";
    window.setTimeout(
      () => {
        delete dialog.dataset.closing;
        dialog.close();
      },
      instant ? 0 : CLOSE_MS,
    );
  }

  return (
    <>
      <button
        type="button"
        className={`${iconButton} lg:hidden`}
        aria-label="Main menu"
        aria-haspopup="dialog"
        onClick={(event) => {
          // Safari doesn't focus a tapped button. Give showModal a focus return target.
          event.currentTarget.focus({ preventScroll: true });
          const dialog = ref.current!;
          // Open under the bar's current position, so the bar stays where it is.
          const bar = event.currentTarget.closest("header")!.getBoundingClientRect();
          dialog.style.setProperty("--menu-top", Math.max(0, bar.top) + "px");
          dialog.showModal();
        }}
      >
        <MenuIcon />
      </button>
      <dialog
        ref={ref}
        className="group/menu fixed inset-x-0 top-(--menu-top,0px) bottom-0 m-0 h-auto max-h-none w-full max-w-none overflow-hidden bg-transparent text-fg backdrop:bg-transparent"
        aria-label="Main menu"
        onCancel={(event) => {
          event.preventDefault();
          closeAnimated();
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) event.currentTarget.close();
          else if (event.target === event.currentTarget) closeAnimated();
        }}
      >
        <div className="flex h-full flex-col outline-none" tabIndex={-1} autoFocus>
          <div className="flex-none border-b border-line bg-canvas">
            <div className="wrap flex h-(--bar-height) items-center justify-between gap-3">
              <Brand />
              <ThemeSwitch className="ml-auto" />
              <button type="button" className={iconButton} aria-label="Close menu" onClick={closeAnimated}>
                <MenuIcon />
              </button>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-canvas pb-[max(20px,env(safe-area-inset-bottom))] transition-[clip-path] duration-340 ease-[cubic-bezier(0.32,0.72,0,1)] [clip-path:inset(0_0_0_0)] group-data-closing/menu:duration-220 group-data-closing/menu:ease-[cubic-bezier(0.4,0,1,1)] group-data-closing/menu:[clip-path:inset(0_0_100%_0)] starting:group-open/menu:[clip-path:inset(0_0_100%_0)]">
            <div className="wrap flex-1 pt-2">
              <Groups current={current} />
            </div>
            <div className="wrap grid flex-none gap-2.5 pt-7">
              <Button
                primary
                to="/docs/getting-started"
                className="aria-[current]:underline aria-[current]:underline-offset-4"
              >
                Get started
              </Button>
              <Button to={repo}>
                <Github /> GitHub
              </Button>
              <p className="mt-1.5 flex items-center justify-center gap-2 text-[13px] text-fg-subtle">
                <span className="size-1.75 flex-none rounded-full bg-warn" aria-hidden="true" /> Alpha, not
                for production
              </p>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

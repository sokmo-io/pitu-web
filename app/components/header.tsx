import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router";
import { Brand, Github, Icon } from "./icons";
import { groups as library } from "~/docs/library";
import { repo } from "~/seo";
import { switchTheme } from "~/theme";

// Two bars that turn into an X. The header shows it closed; the menu's own copy starts closed
// and turns, so the button seems to morph in place.
function MenuIcon() {
  return (
    <span className="menu-icon" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

/** Shows the sun in the dark and the moon in the light. CSS decides which, so the first paint is right. */
function ThemeSwitch() {
  return (
    <button type="button" className="theme-switch" onClick={switchTheme}>
      <span className="only-dark">
        <Icon name="sun" size={20} />
        <span className="sr-only">Switch to light mode</span>
      </span>
      <span className="only-light">
        <Icon name="moon" size={20} />
        <span className="sr-only">Switch to dark mode</span>
      </span>
    </button>
  );
}

const CLOSE_MS = 220;

function Sheet({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  useEffect(() => {
    const dialog = ref.current!;
    const desktop = matchMedia("(min-width: 901px)");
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
        className="sheet-trigger"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={(event) => {
          // Safari doesn't focus a tapped button. Give showModal a focus return target.
          event.currentTarget.focus({ preventScroll: true });
          const dialog = ref.current!;
          // Open under the bar's current position, so the bar (and the announcement above it at
          // the top of the page) stays where it is.
          const bar = event.currentTarget.closest("header")!.getBoundingClientRect();
          dialog.style.setProperty("--menu-top", Math.max(0, bar.top) + "px");
          dialog.showModal();
          const nav = dialog.querySelector("nav");
          const active = nav?.querySelector<HTMLElement>("a[aria-current]");
          if (nav && active) nav.scrollTop = active.offsetTop - (nav.clientHeight - active.offsetHeight) / 2;
        }}
      >
        <MenuIcon />
      </button>
      <dialog
        ref={ref}
        aria-label={label}
        onCancel={(event) => {
          event.preventDefault();
          closeAnimated();
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) event.currentTarget.close();
          else if (event.target === event.currentTarget) closeAnimated();
        }}
      >
        <div className="sheet-body" tabIndex={-1} autoFocus>
          <div className="sheet-head">
            <div className="sheet-pad">
              <Brand />
              <ThemeSwitch />
              <button type="button" className="sheet-close" aria-label="Close menu" onClick={closeAnimated}>
                <MenuIcon />
              </button>
            </div>
          </div>
          <div className="sheet-panel">
            <div className="sheet-content sheet-pad">{children}</div>
            <div className="sheet-actions sheet-pad">
              <NavLink className="button primary" to="/docs/getting-started">
                Get started
              </NavLink>
              <a className="button" href={repo}>
                <Github /> GitHub
              </a>
              <p className="sheet-status">
                <span aria-hidden="true" /> Alpha, not for production
              </p>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

const sections = [
  ["works", "Features"],
  ["configuration", "Configuration"],
  ["roadmap", "Roadmap"],
];

function MenuGroups({ current, documents }: { current: string; documents?: boolean }) {
  const groups: [string, [string, string][]][] = [
    ["Pitu", [...sections.map(([id, title]): [string, string] => ["/#" + id, title]), ["/benchmarks", "Benchmarks"]]],
    ...(documents
      ? library.map((group): [string, [string, string][]] => [
          group.title,
          group.pages.map((page) => [page.path ?? `${repo}/blob/main/${page.file}`, page.title]),
        ])
      : [
          [
            "Documentation",
            [
              ["/docs/getting-started", "Getting started"],
              ["/docs", "All documents"],
              [repo + "/blob/main/CHANGELOG.md", "Changelog"],
            ],
          ] as [string, [string, string][]],
        ]),
  ];
  // On a page of the documents they come first.
  if (documents) groups.push(groups.shift()!);
  return (
    <nav aria-label="Main menu" className={documents ? "menu-groups documents" : "menu-groups"}>
      {groups.map(([title, items]) => (
        <div key={title} className="menu-group">
          <h2>{title}</h2>
          {items.map(([href, label]) =>
            href.startsWith("/") && !href.includes("#") ? (
              <NavLink key={href} to={href} end className="menu-row">
                {label}
                <Icon name="chevron" size={18} />
              </NavLink>
            ) : (
              <a
                key={href}
                href={href}
                className="menu-row"
                aria-current={href === "/#" + current ? "location" : undefined}
              >
                {label}
                <Icon name={href.startsWith("http") ? "external" : "chevron"} size={18} />
              </a>
            ),
          )}
        </div>
      ))}
    </nav>
  );
}

/** `documents`: the menu of a phone lists every document. */
export function Header({ documents }: { documents?: boolean }) {
  const header = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const bar = header.current!;
    const update = () => bar.classList.toggle("scrolled", window.scrollY > 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (pathname !== "/" || !window.IntersectionObserver) return;
    // Observe a narrow band below the sticky bar, without measuring sections on scroll.
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      const top = header.current!.offsetHeight + 24;
      observer = new IntersectionObserver(
        (entries) => {
          const section = entries.find((entry) => entry.isIntersecting);
          setCurrent(section?.target.id ?? "");
        },
        { rootMargin: `-${top}px 0px ${top + 1 - innerHeight}px 0px` },
      );
      for (const [id] of sections) {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      }
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [pathname]);

  const links = (label: string) => (
    <nav aria-label={label}>
      {sections.map(([id, title]) => (
        <a key={id} href={"/#" + id} aria-current={id === current ? "location" : undefined}>
          {title}
        </a>
      ))}
      <NavLink to="/benchmarks">Benchmarks</NavLink>
      <NavLink to="/docs">Docs</NavLink>
    </nav>
  );

  return (
    <header ref={header} className="top">
      <div className="wrap flex items-center justify-between">
        <Brand />
        <NavLink to="/docs/status" className="stage">
          <span aria-hidden="true">Alpha</span>
          <span className="sr-only">Alpha version, not for production: see the status</span>
        </NavLink>
        {links("Main")}
        <ThemeSwitch />
        <a href={repo} className="repo-link header-gh" aria-label="Pitu on GitHub">
          <Github />
        </a>
        <NavLink className="button primary small" to="/docs/getting-started">
          Get started
        </NavLink>
        <Sheet label="Main menu">
          <MenuGroups current={current} documents={documents} />
        </Sheet>
      </div>
    </header>
  );
}

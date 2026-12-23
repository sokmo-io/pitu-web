import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Brand, Github, Icon } from "./icons";
import { repo } from "~/seo";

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
                <span aria-hidden="true" /> In development, not for production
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

function MenuGroups({ current }: { current: string }) {
  const groups: [string, [string, string][]][] = [
    ["Pitu", [...sections.map(([id, title]): [string, string] => ["/#" + id, title]), ["/benchmarks", "Benchmarks"]]],
    [
      "Documentation",
      [
        ["/docs/getting-started", "Getting started"],
        ["/docs", "All documents"],
        [repo + "/blob/main/CHANGELOG.md", "Changelog"],
      ],
    ],
  ];
  return (
    <nav aria-label="Main menu" className="menu-groups">
      {groups.map(([title, items]) => (
        <div key={title} className="menu-group">
          <h2>{title}</h2>
          {items.map(([href, label]) =>
            href.startsWith("/") && !href.includes("#") ? (
              <NavLink key={href} to={href} className="menu-row">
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

export function Header({ sidebar }: { sidebar?: ReactNode }) {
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
      <Link to="/docs">Docs</Link>
    </nav>
  );

  return (
    <header ref={header} className={sidebar ? "top docs-top" : "top"}>
      <div className="wrap flex items-center justify-between">
        <Brand />
        {!sidebar && <span className="stage">In development</span>}
        {sidebar ? (
          <>
            <Link to="/docs" className="docs-name">
              Documentation
            </Link>
            <a href={repo} className="repo-link" aria-label="View Pitu on GitHub">
              <Github />
              <span>GitHub</span>
            </a>
          </>
        ) : (
          <>
            {links("Main")}
            <a href={repo} className="repo-link header-gh" aria-label="Pitu on GitHub">
              <Github />
            </a>
            <NavLink className="button primary small" to="/docs/getting-started">
              Get started
            </NavLink>
          </>
        )}
        <Sheet label={sidebar ? "Documentation menu" : "Main menu"}>{sidebar ?? <MenuGroups current={current} />}</Sheet>
      </div>
    </header>
  );
}

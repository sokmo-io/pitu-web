import { useEffect } from "react";

/** Opens every closed section around a target. */
function reveal(target: Element) {
  let opened = false;
  for (let part = target.closest("details"); part; part = part.parentElement?.closest("details") ?? null)
    if (!part.open) opened = part.open = true;
  return opened;
}

/**
 * Smooth scrolling for links to a section of the current page (`#faq`, `/#faq` on `/`).
 * Native scrolling is never taken over: only these clicks animate, the URL and history update,
 * focus moves to the section for keyboard and screen reader users, and reduced motion jumps.
 */
export function useSectionLinks() {
  useEffect(() => {
    // An address inside a closed section opens it, also with the back button and on the first page.
    const onHash = () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && reveal(target)) target.scrollIntoView();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // A menu that closes on this click unlocks scrolling first; wait a frame for it.
      requestAnimationFrame(() => {
        reveal(target);
        target.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
        if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);
}

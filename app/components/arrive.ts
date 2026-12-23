import { useEffect } from "react";

/**
 * Everything with the class "arrive" below the first screen comes in once, when it is reached. The class "waiting" is
 * only set here, so a page without JavaScript, without an observer or with reduced motion shows everything at once.
 */
export function useArrive() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
    const items = [...document.querySelectorAll(".arrive")].filter(
      (item) => item.getBoundingClientRect().top > innerHeight,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries)
          if (isIntersecting || boundingClientRect.top < 0) {
            target.classList.remove("waiting");
            observer.unobserve(target);
          }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const item of items) {
      item.classList.add("waiting");
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      for (const item of items) item.classList.remove("waiting");
    };
  }, []);
}

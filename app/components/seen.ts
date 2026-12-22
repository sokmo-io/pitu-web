import { useEffect, type RefObject } from "react";

/**
 * Runs the animation of a drawing once, when it scrolls into view. "armed" holds the first frame,
 * "play" runs it. A drawing that is already in view when the page loads stays as it is.
 */
export function usePlayOnce(ref: RefObject<Element | null>, threshold = 0.7) {
  useEffect(() => {
    const drawing = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first && !entry.isIntersecting) drawing.classList.add("armed");
        else if (first) observer.disconnect();
        else if (entry.isIntersecting) {
          drawing.classList.replace("armed", "play");
          observer.disconnect();
        }
        first = false;
      },
      { threshold },
    );
    observer.observe(drawing);
    return () => {
      observer.disconnect();
      drawing.classList.remove("armed");
    };
  }, [ref, threshold]);
}

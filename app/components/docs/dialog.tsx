import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useLocation } from "react-router";
import { Icon } from "../icons";

/** Closes a dialog when the page changes, also when only the heading in the address changes. */
export function useCloseOnVisit(ref: RefObject<HTMLDialogElement | null>) {
  const location = useLocation();
  useEffect(() => ref.current?.close(), [location, ref]);
}

const CLOSE_MS = 200;

/** Lets the sheet slide out before the dialog closes. */
function leave(dialog: HTMLDialogElement) {
  if (!dialog.open || dialog.dataset.closing !== undefined) return;
  dialog.dataset.closing = "";
  window.setTimeout(
    () => {
      delete dialog.dataset.closing;
      dialog.style.removeProperty("translate");
      dialog.close();
    },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : CLOSE_MS,
  );
}

/** A sheet from the bottom of the screen for phones and tablets. It can be pulled down at its head. */
export function BottomSheet({
  ref,
  title,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
}) {
  const pull = useRef<{ y: number; at: number; id: number } | null>(null);
  useCloseOnVisit(ref);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 1141px)");
    const close = () => ref.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [ref]);

  return (
    <dialog
      ref={ref}
      className="docs-sheet"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        leave(event.currentTarget);
      }}
      onClick={(event) => {
        const dialog = event.currentTarget;
        if (event.target === dialog) leave(dialog);
        // A link to the page that is open already does not change the address.
        else if ((event.target as Element).closest("a")) dialog.close();
      }}
    >
      <div className="docs-sheet-body" tabIndex={-1} autoFocus>
        <div
          className="docs-sheet-head"
          onPointerDown={(event) => {
            if (pull.current || (event.target as Element).closest("button")) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pull.current = { y: event.clientY, at: event.timeStamp, id: event.pointerId };
          }}
          onPointerMove={(event) => {
            if (pull.current?.id !== event.pointerId) return;
            const moved = event.clientY - pull.current.y;
            ref.current!.style.translate = `0 ${moved > 0 ? moved : moved / 8}px`;
            ref.current!.dataset.pulled = "";
          }}
          onPointerUp={(event) => {
            if (pull.current?.id !== event.pointerId) return;
            const moved = event.clientY - pull.current.y;
            const speed = moved / Math.max(1, event.timeStamp - pull.current.at);
            pull.current = null;
            const dialog = ref.current!;
            delete dialog.dataset.pulled;
            if (moved > 110 || (moved > 12 && speed > 0.4)) leave(dialog);
            else dialog.style.removeProperty("translate");
          }}
          onPointerCancel={() => {
            pull.current = null;
            delete ref.current!.dataset.pulled;
            ref.current!.style.removeProperty("translate");
          }}
        >
          <span className="grip" aria-hidden="true" />
          <strong>{title}</strong>
          <button type="button" aria-label="Close" onClick={() => leave(ref.current!)}>
            <Icon name="cross" size={16} />
          </button>
        </div>
        <div className="docs-sheet-scroll">{children}</div>
      </div>
    </dialog>
  );
}

/** Opens a sheet with the current link in sight. */
export function openSheet(ref: RefObject<HTMLDialogElement | null>) {
  const dialog = ref.current!;
  dialog.showModal();
  const list = dialog.querySelector<HTMLElement>(".docs-sheet-scroll")!;
  const current = list.querySelector<HTMLElement>("a[aria-current]");
  if (current) {
    const place = current.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    list.scrollTop = place - list.clientHeight / 2;
  }
}

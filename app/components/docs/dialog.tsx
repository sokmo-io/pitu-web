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
      className="inset-0 m-auto mb-0 h-fit max-h-none w-[min(640px,100%)] max-w-none overflow-visible rounded-t-[20px] bg-raised text-fg ring ring-line backdrop:bg-black/60
        [transition:transform_300ms_cubic-bezier(0.32,0.72,0,1),translate_200ms_var(--ease)]
        data-pulled:transition-none data-closing:transform-[translateY(100%)] data-closing:duration-200
        backdrop:transition-opacity backdrop:duration-240 backdrop:ease-(--ease) data-closing:backdrop:opacity-0
        starting:open:transform-[translateY(100%)] starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none"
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
      <div className="flex max-h-[84dvh] flex-col outline-none" tabIndex={-1} autoFocus>
        <div
          className="relative flex h-16.5 flex-none touch-none items-center justify-between border-b border-line pt-2.5 pr-2.5 pl-5 select-none"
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
          <span
            className="absolute inset-s-[calc(50%-18px)] top-2 h-1 w-9 rounded-[9px] bg-line-strong"
            aria-hidden="true"
          />
          <strong className="text-[17px] font-[640]">{title}</strong>
          <button
            className="grid size-11 place-items-center text-fg-muted"
            type="button"
            aria-label="Close"
            onClick={() => leave(ref.current!)}
          >
            <Icon name="cross" size={16} />
          </button>
        </div>
        <div className="docs-sheet-scroll min-h-0 overflow-y-auto overscroll-contain px-3 pt-3.5 pb-[calc(18px+env(safe-area-inset-bottom))]">
          {children}
        </div>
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

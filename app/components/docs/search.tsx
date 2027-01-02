import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { groupIcon, groups } from "~/docs/library";
import { createSearch, mark, type Hit } from "~/docs/search";
import { repo } from "~/seo";
import { Button } from "../button";
import { Icon } from "../icons";
import { useCloseOnVisit } from "./dialog";

type Search = ReturnType<typeof createSearch>;
let loading: Promise<Search> | undefined;

/** The text of all documents is a file of its own. It loads when somebody is about to search. */
function load() {
  return (loading ??= import("virtual:docs-search").then(
    (module) => createSearch(module.default),
    (error) => {
      loading = undefined;
      throw error;
    },
  ));
}

const Open = createContext<() => void>(() => {});

const searchButtons = {
  header: `ml-auto h-10 w-67.5 gap-2.5 pr-2 pl-3.25 text-[14.5px]
    max-md:-mr-1.5 max-md:size-11 max-md:justify-center max-md:bg-transparent max-md:p-0
    max-md:text-fg max-md:inset-ring-0 max-md:[&>:not(svg)]:hidden`,
  hero: "mt-7 h-13.5 w-full gap-3.25 pr-3.5 pl-4.5 text-[16px] max-md:mt-4.5 max-md:h-13 max-md:[&>kbd]:hidden",
};

const keycap = `inline-grid h-6 min-w-6 place-items-center rounded-md border border-b-2 border-line-strong
  bg-raised px-1.5 py-[0.1em] text-xs/none [font-family:inherit] font-medium normal-nums whitespace-nowrap
  text-fg-muted inset-ring inset-ring-line`;

/** A button that looks like a search field and opens the search. */
export function SearchButton({
  placement,
  children,
}: {
  placement: keyof typeof searchButtons;
  children: string;
}) {
  const open = use(Open);
  const warm = () => void load().catch(() => {});
  return (
    <button
      type="button"
      className={`flex items-center rounded-[10px] bg-panel text-fg-muted inset-ring inset-ring-line-strong
        pointer-fine:hover:inset-ring-fg-subtle ${searchButtons[placement]}`}
      aria-label="Search the documentation"
      aria-haspopup="dialog"
      onPointerEnter={warm}
      onFocus={warm}
      onClick={open}
    >
      <Icon name="search" size={18} />
      <span className="flex-1 truncate text-left">{children}</span>
      <Shortcut />
    </button>
  );
}

function Shortcut() {
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(/Mac|iP/.test(navigator.platform)), []);
  return (
    <kbd className={keycap} aria-hidden="true">
      {mac ? "⌘ K" : "Ctrl K"}
    </kbd>
  );
}

const starts = [
  "getting-started",
  "guides/sites",
  "guides/https",
  "guides/troubleshooting",
  "configuration",
].flatMap((slug) =>
  groups.flatMap(({ title, pages }) =>
    pages
      .filter((page) => page.path === "/docs/" + slug)
      .map((page) => ({ ...page, title: page.title, path: page.path!, group: title })),
  ),
);

function Marked({ text, query }: { text: string; query: string }) {
  return mark(text, query).map(([part, found], index) =>
    found ? (
      <mark className="bg-transparent font-[620] text-accent" key={index}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function Row({
  hit,
  query,
  chosen,
  id,
  onPoint,
}: {
  hit: Hit;
  query: string;
  chosen: boolean;
  id: string;
  onPoint: () => void;
}) {
  return (
    <Link
      to={hit.to}
      id={id}
      role="option"
      aria-selected={chosen}
      tabIndex={-1}
      className="hit group flex min-h-14 scroll-my-2 items-center gap-3.5 rounded-[10px] px-3 py-2.5
        aria-selected:bg-accent/11 max-md:aria-selected:not-active:bg-transparent
        [&>svg]:text-fg-subtle md:[&>svg]:opacity-0 md:aria-selected:[&>svg]:text-accent md:aria-selected:[&>svg]:opacity-100"
      onPointerMove={chosen ? undefined : onPoint}
    >
      <span className="grid size-8.5 flex-none place-items-center rounded-[9px] text-fg-muted inset-ring inset-ring-line group-aria-selected:text-accent">
        <Icon name={hit.page ? groupIcon(hit.section) : "hash"} size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2.5 leading-[1.4]">
          <strong className="text-[15px] font-[580]">
            <Marked text={hit.title} query={query} />
          </strong>
          <span className="text-[13px] text-fg-subtle">{hit.place}</span>
        </span>
        {hit.snippet && (
          <span className="mt-px line-clamp-1 text-[13.5px]/normal text-fg-muted max-md:line-clamp-2">
            <Marked text={hit.snippet} query={query} />
          </span>
        )}
      </span>
      <Icon name="chevron" size={16} />
    </Link>
  );
}

function NoResults({ asked }: { asked: string }) {
  return (
    <div className="grid justify-items-center gap-1.5 px-5 pt-8.5 pb-9.5 text-center [&>svg]:mb-1.5 [&>svg]:text-fg-subtle">
      <Icon name="search" size={24} />
      <strong>Nothing found for “{asked}”</strong>
      <p className="text-[14.5px] text-fg-muted">Try fewer or shorter words, or ask us.</p>
      <Button small to={repo + "/issues"} className="mt-3">
        Ask on GitHub
        <Icon name="external" size={16} />
      </Button>
    </div>
  );
}

function SearchKeys() {
  return (
    <p
      className="flex flex-none gap-5 border-t border-line px-5 py-2.75 text-[13px] text-fg-subtle max-md:hidden *:flex *:items-center *:gap-1.25"
      aria-hidden="true"
    >
      <span>
        <kbd className={keycap}>↑</kbd>
        <kbd className={keycap}>↓</kbd> Choose
      </span>
      <span>
        <kbd className={keycap}>↵</kbd> Open
      </span>
      <span>
        <kbd className={keycap}>/</kbd> Search from any page
      </span>
    </p>
  );
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(0);
  const [search, setSearch] = useState<Search>();
  const [failed, setFailed] = useState(false);
  useCloseOnVisit(dialog);

  function open() {
    if (dialog.current!.open) return;
    setFailed(false);
    load().then(
      (ready) => setSearch(() => ready),
      () => setFailed(true),
    );
    dialog.current!.showModal();
    input.current!.select();
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const typing = (event.target as Element).closest("input, textarea, select, [contenteditable]");
      const wanted =
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey;
      if (!wanted && (event.key !== "/" || typing || event.metaKey || event.ctrlKey || event.altKey)) return;
      // Another dialog is open: leave the keys to it.
      if (document.querySelector("dialog[open]:not(.docs-search)")) return;
      event.preventDefault();
      if (dialog.current!.open && wanted) dialog.current!.close();
      else open();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const asked = query.trim();
  const hits: Hit[] = !asked
    ? starts.map((page) => ({
        to: page.path,
        title: page.title,
        place: page.group,
        section: page.group,
        snippet: "",
        page: true,
      }))
    : (search?.(asked) ?? []);

  function choose(index: number) {
    setChosen(index);
    list.current?.querySelectorAll(".hit")[index]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <Open value={open}>
      {children}
      <dialog
        ref={dialog}
        className="docs-search inset-0 m-auto mt-[min(11vh,110px)] h-fit max-h-none w-[min(680px,100%-32px)] max-w-none overflow-hidden rounded-2xl bg-raised text-fg
          shadow-[0_30px_90px_-20px_#000b] ring ring-line-strong backdrop:bg-black/60
          max-md:m-0 max-md:h-dvh max-md:w-full max-md:rounded-none max-md:bg-canvas max-md:shadow-none max-md:ring-0"
        aria-label="Search the documentation"
        onClick={(event) => {
          const target = event.target as Element;
          if (target === event.currentTarget || target.closest("a")) event.currentTarget.close();
        }}
      >
        <div className="flex max-h-[min(620px,78dvh)] flex-col max-md:h-full max-md:max-h-none">
          <div
            className="flex h-15 flex-none items-center gap-3 border-b border-line pr-3 pl-5 max-md:pr-4 [&>svg]:text-accent"
            role="search"
          >
            <Icon name="search" size={19} />
            <input
              ref={input}
              className="h-full min-w-0 flex-1 appearance-none bg-transparent text-[17px] outline-none placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:hidden"
              type="search"
              value={query}
              placeholder="Search the documentation"
              aria-label="Search the documentation"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls="docs-hits"
              aria-autocomplete="list"
              aria-activedescendant={hits.length ? `hit-${chosen}` : undefined}
              onChange={(event) => {
                setQuery(event.target.value);
                setChosen(0);
                list.current?.scrollTo(0, 0);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing && hits[chosen]) {
                  dialog.current!.close();
                  void navigate(hits[chosen].to);
                }
                // In a search field, Escape clears the text first. Here it closes at once.
                if (event.key === "Escape" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  dialog.current!.close();
                }
                const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
                if (!step || !hits.length) return;
                event.preventDefault();
                choose((chosen + step + hits.length) % hits.length);
              }}
            />
            <button
              type="button"
              className="grid h-11 min-w-11 place-items-center text-[15px] max-md:font-[540] max-md:text-accent max-md:[&>kbd]:hidden"
              onClick={() => dialog.current!.close()}
            >
              <span className="md:hidden">Close</span>
              <kbd className={keycap} aria-hidden="true">
                Esc
              </kbd>
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2" ref={list}>
            <p className="px-3 pt-1.5 pb-2 text-[13px] text-fg-subtle empty:hidden" role="status">
              {!asked
                ? "Start here"
                : failed
                  ? "The search could not load. Check your connection and open it again."
                  : !search
                    ? "Loading the documents"
                    : hits.length
                      ? `${hits.length} ${hits.length === 1 ? "result" : "results"}`
                      : "Nothing found"}
            </p>
            <div id="docs-hits" role="listbox" aria-label="Results">
              {hits.map((hit, index) => (
                <Row
                  key={hit.to}
                  id={`hit-${index}`}
                  hit={hit}
                  query={asked}
                  chosen={index === chosen}
                  onPoint={() => setChosen(index)}
                />
              ))}
            </div>
            {asked && search && !hits.length && <NoResults asked={asked} />}
          </div>
          <SearchKeys />
        </div>
      </dialog>
    </Open>
  );
}

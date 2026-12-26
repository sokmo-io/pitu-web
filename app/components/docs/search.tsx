import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { groupIcon, groups } from "~/docs/library";
import { createSearch, mark, type Hit } from "~/docs/search";
import { repo } from "~/seo";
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

/** A button that looks like a search field and opens the search. */
export function SearchButton({ className, children }: { className: string; children: ReactNode }) {
  const open = use(Open);
  const warm = () => void load().catch(() => {});
  return (
    <button
      type="button"
      className={className}
      aria-label="Search the documentation"
      aria-haspopup="dialog"
      onPointerEnter={warm}
      onFocus={warm}
      onClick={open}
    >
      <Icon name="search" size={18} />
      {children}
    </button>
  );
}

export function Shortcut() {
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(/Mac|iP/.test(navigator.platform)), []);
  return <kbd aria-hidden="true">{mac ? "⌘ K" : "Ctrl K"}</kbd>;
}

const starts = ["getting-started", "guides/sites", "guides/https", "guides/troubleshooting", "configuration"].flatMap(
  (slug) => groups.flatMap(({ title, pages }) => pages.filter((page) => page.path === "/docs/" + slug).map((page) => ({ ...page, title: page.title, path: page.path!, group: title }))),
);

function Marked({ text, query }: { text: string; query: string }) {
  return mark(text, query).map(([part, found], index) => (found ? <mark key={index}>{part}</mark> : part));
}

function Row({ hit, query, chosen, id, onPoint }: { hit: Hit; query: string; chosen: boolean; id: string; onPoint: () => void }) {
  return (
    <Link
      to={hit.to}
      id={id}
      role="option"
      aria-selected={chosen}
      tabIndex={-1}
      className="hit"
      onPointerMove={chosen ? undefined : onPoint}
    >
      <span className="hit-icon">
        <Icon name={hit.page ? groupIcon(hit.section) : "hash"} size={17} />
      </span>
      <span className="hit-text">
        <span className="hit-title">
          <strong>
            <Marked text={hit.title} query={query} />
          </strong>
          <span>{hit.place}</span>
        </span>
        {hit.snippet && (
          <span className="hit-snippet">
            <Marked text={hit.snippet} query={query} />
          </span>
        )}
      </span>
      <Icon name="chevron" size={16} />
    </Link>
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
        event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey;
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
        className="docs-search"
        aria-label="Search the documentation"
        onClick={(event) => {
          const target = event.target as Element;
          if (target === event.currentTarget || target.closest("a")) event.currentTarget.close();
        }}
      >
        <div className="docs-search-box">
          <div className="docs-search-field" role="search">
            <Icon name="search" size={19} />
            <input
              ref={input}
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
            <button type="button" className="docs-search-close" onClick={() => dialog.current!.close()}>
              <span>Close</span>
              <kbd aria-hidden="true">Esc</kbd>
            </button>
          </div>
          <div className="docs-hits" ref={list}>
            <p className="docs-hits-note" role="status">
              {!asked
                ? "Start here"
                : failed
                  ? "The search could not load. Check your connection and open it again."
                  : !search
                    ? "Loading the documents"
                    : hits.length
                      ? `${hits.length} ${hits.length === 1 ? "result" : "results"}`
                      : ""}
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
            {asked && search && !hits.length && (
              <div className="docs-nothing">
                <Icon name="search" size={24} />
                <strong>Nothing found for “{asked}”</strong>
                <p>Try fewer or shorter words, or ask us.</p>
                <a className="button" href={repo + "/issues"}>
                  Ask on GitHub
                  <Icon name="external" size={16} />
                </a>
              </div>
            )}
          </div>
          <p className="docs-search-keys" aria-hidden="true">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> Choose
            </span>
            <span>
              <kbd>↵</kbd> Open
            </span>
            <span>
              <kbd>/</kbd> Search from any page
            </span>
          </p>
        </div>
      </dialog>
    </Open>
  );
}

import type { RefObject } from "react";
import { Link, NavLink } from "react-router";
import { groups, type Page } from "~/docs/library";
import { repo } from "~/seo";
import { Github, Icon } from "../icons";
import { BottomSheet } from "./dialog";

const guideLink = `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 leading-[1.35] text-fg-muted
  focus-visible:-outline-offset-2 aria-[current]:bg-fg/7 aria-[current]:font-[560] aria-[current]:text-fg
  not-aria-[current]:pointer-fine:hover:bg-fg/7 not-aria-[current]:pointer-fine:hover:text-fg`;
const menuLink =
  "flex min-h-12 items-center justify-center gap-2.25 rounded-[11px] text-[15px] font-[560] inset-ring inset-ring-line-strong";

export function Guides({ page, label, sheet = false }: { page?: Page; label: string; sheet?: boolean }) {
  const link = `${guideLink} ${sheet ? "min-h-11" : "min-h-8.5"}`;
  return (
    <nav
      className={`grid content-start gap-5.5 font-medium ${sheet ? "text-[15.5px]" : "text-[14.5px]"}`}
      aria-label={label}
    >
      <Link to="/docs" className={`${link} font-[560]`} aria-current={page ? undefined : "page"}>
        All documents
      </Link>
      {groups.map((group) => {
        const links = group.pages.map((p) =>
          p.path ? (
            <NavLink className={link} key={p.file} to={p.path}>
              {p.title}
            </NavLink>
          ) : (
            <a className={link} key={p.file} href={`${repo}/blob/main/${p.file}`}>
              {p.title}
              <Icon name="external" size={14} />
            </a>
          ),
        );
        if (!group.quiet)
          return (
            <div key={group.id} className="grid gap-px">
              <strong className="px-2.5 pb-1.75 text-[14px] font-semibold text-fg">{group.title}</strong>
              {links}
            </div>
          );
        const here = group.pages.some((p) => p === page || p.file === page?.file);
        return (
          <details className="grid gap-px" key={group.id + here} open={here}>
            <summary
              className="flex min-h-8.5 list-none items-center gap-2.5 rounded-lg px-2.5 py-1 text-[13.5px] font-[620] text-fg
              [&::-webkit-details-marker]:hidden [&>svg]:ml-auto [&>svg]:text-fg-subtle [&>svg]:transition-[transform]
              [&>svg]:duration-(--quick) [&>svg]:ease-(--ease) [details[open]>&>svg]:transform-[rotate(180deg)]"
            >
              {group.title}
              <Icon name="more" size={15} />
            </summary>
            {links}
          </details>
        );
      })}
    </nav>
  );
}

export function GuideMenu({ ref, page }: { ref: RefObject<HTMLDialogElement | null>; page?: Page }) {
  return (
    <BottomSheet ref={ref} title="Documentation">
      <Guides page={page} sheet label="Documentation menu" />
      <div className="mt-5 grid grid-cols-2 gap-2.5 px-1">
        <Link className={menuLink} to="/">
          <Icon name="home" size={18} />
          About Pitu
        </Link>
        <a className={menuLink} href={repo}>
          <Github />
          GitHub
        </a>
      </div>
    </BottomSheet>
  );
}

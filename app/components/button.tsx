import type { ReactNode } from "react";
import { NavLink } from "react-router";

const shape = `inline-flex items-center justify-center gap-1.75 rounded-[9px] border font-[590]
  shadow-[inset_0_1px_#ffffff08,0_2px_4px_#00000009] transition-[translate,scale,opacity] duration-160 ease-(--ease)
  active:opacity-74 motion-safe:hover:not-active:-translate-y-px motion-safe:active:scale-97 disabled:cursor-not-allowed disabled:opacity-45 sm:gap-2.5`;
const colors = {
  primary: "border-transparent bg-action text-on-action hover:not-active:opacity-90",
  plain: "border-line-strong bg-raised hover:border-fg-subtle",
};
const sizes = {
  normal: "min-h-12 px-3.25 text-base sm:min-h-12.5 sm:px-5.75",
  small: "min-h-11 px-4 text-[14px]",
};

interface Look {
  children: ReactNode;
  primary?: boolean;
  small?: boolean;
  /** Where it stands and how wide it is. Its look comes from here. */
  className?: string;
}
type Target = { to: string } | { onClick: () => void; disabled?: boolean };

/** A button, or a link that looks like one: to a page of this website or an address elsewhere. */
export function Button({ children, primary, small, className = "", ...target }: Look & Target) {
  const look = `${shape} ${colors[primary ? "primary" : "plain"]} ${sizes[small ? "small" : "normal"]} ${className}`;
  if ("onClick" in target)
    return (
      <button type="button" className={look} disabled={target.disabled} onClick={target.onClick}>
        {children}
      </button>
    );
  return target.to.startsWith("/") ? (
    <NavLink className={look} to={target.to}>
      {children}
    </NavLink>
  ) : (
    <a className={look} href={target.to}>
      {children}
    </a>
  );
}

/** Buttons beside each other. On the smallest phones they stand below each other, in full width. */
export function Actions({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2.25 max-[26.25rem]:flex-col sm:gap-3.5 ${className}`}>
      {children}
    </div>
  );
}

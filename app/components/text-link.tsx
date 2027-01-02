import { Link } from "react-router";
import { Icon } from "./icons";

/** A link that stands by itself, with an arrow that moves a little in its direction. */
export function TextLink({ to, children }: { to: string; children: string }) {
  const look =
    "group inline-flex min-h-11 items-center gap-1.5 font-[550] underline-offset-4 hover:underline";
  const moves = "transition-[translate] duration-160 ease-(--ease) motion-safe:group-hover:translate-x-0.75";
  return to.startsWith("/") ? (
    <Link className={look} to={to}>
      {children} <Icon name="arrow" size={16} className={moves} />
    </Link>
  ) : (
    <a className={look} href={to}>
      {children} <Icon name="external" size={16} className={moves} />
    </a>
  );
}

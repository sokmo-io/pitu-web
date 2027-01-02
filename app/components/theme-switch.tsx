import { shownIn, switchTheme } from "~/theme";
import { Icon } from "./icons";

/** Shows the sun in the dark and the moon in the light. CSS decides which, so the first paint is right. */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      className={`grid size-11 flex-none place-items-center text-fg-muted hover:text-fg noscript:hidden ${className}`}
      onClick={switchTheme}
    >
      <span className={shownIn.dark}>
        <Icon name="sun" size={20} />
        <span className="sr-only">Switch to light mode</span>
      </span>
      <span className={shownIn.light}>
        <Icon name="moon" size={20} />
        <span className="sr-only">Switch to dark mode</span>
      </span>
    </button>
  );
}

/** The colour of the browser's own bar, the same as --bg in app.css. */
export const themeColor = { dark: "#080a0c", light: "#fcfdfd" };

/** The class of a part that belongs to one theme only. Both stand in the page, so the first paint is right. */
export const shownIn = { dark: "light:hidden", light: "dark:hidden" };
type Theme = keyof typeof themeColor;

/** The browser takes the first colour that fits, so the one of a choice stands before those of the device. */
const chosenColor = "chosen-theme-color";

function show(theme: Theme | null) {
  document.getElementById(chosenColor)?.remove();
  if (!theme) return void delete document.documentElement.dataset.theme;
  document.documentElement.dataset.theme = theme;
  const meta = document.createElement("meta");
  Object.assign(meta, { id: chosenColor, name: "theme-color", content: themeColor[theme] });
  document.head.prepend(meta);
}

/** Runs in the head, before anything is painted. Without a choice the page follows the device. */
export const themeScript = `try{let t=localStorage.getItem("theme");if(t=="light"||t=="dark"){document.documentElement.dataset.theme=t;let m=document.createElement("meta");m.id="${chosenColor}";m.name="theme-color";m.content=t=="light"?"${themeColor.light}":"${themeColor.dark}";document.head.prepend(m)}}catch{}`;

/** Changes between light and dark. The theme of the device needs no choice, so then none is kept. */
export function switchTheme() {
  const theme = getComputedStyle(document.documentElement).colorScheme === "light" ? "dark" : "light";
  const device = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  const choice = theme === device ? null : theme;
  show(choice);
  try {
    if (choice) localStorage.setItem("theme", choice);
    else localStorage.removeItem("theme");
  } catch {
    // The browser keeps nothing here. The choice then holds until the page is loaded again.
  }
}

/** A page that comes back with Back, or that is open in another tab, gets a choice made meanwhile. */
export function followChoice() {
  const read = () => {
    try {
      const theme = localStorage.getItem("theme");
      show(theme === "light" || theme === "dark" ? theme : null);
    } catch {
      // Nothing is kept here, so there is nothing to follow.
    }
  };
  const back = (event: PageTransitionEvent) => event.persisted && read();
  const other = (event: StorageEvent) => (event.key === "theme" || event.key === null) && read();
  window.addEventListener("pageshow", back);
  window.addEventListener("storage", other);
  return () => {
    window.removeEventListener("pageshow", back);
    window.removeEventListener("storage", other);
  };
}

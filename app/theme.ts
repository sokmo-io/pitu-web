/** The colour of the browser's own bar, the same as --bg in app.css. */
export const themeColor = { dark: "#080a0c", light: "#fcfdfd" };

type Theme = keyof typeof themeColor;

/** The browser takes the first colour that fits, so the one of a choice stands before those of the device. first-theme.js too. */
const chosenColor = "chosen-theme-color";

function show(theme: Theme | null) {
  document.getElementById(chosenColor)?.remove();
  if (!theme) return void delete document.documentElement.dataset.theme;
  document.documentElement.dataset.theme = theme;
  const meta = document.createElement("meta");
  Object.assign(meta, { id: chosenColor, name: "theme-color", content: themeColor[theme] });
  document.head.prepend(meta);
}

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

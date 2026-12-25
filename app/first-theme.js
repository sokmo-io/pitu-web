// Runs in the head, before anything is painted. Without a choice the page follows the device. See theme.ts.
// A file of its own, because the header that allows scripts inside a page has no room for one more.
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
    const meta = document.createElement("meta");
    meta.id = "chosen-theme-color";
    meta.name = "theme-color";
    meta.content = theme === "light" ? "#fcfdfd" : "#080a0c";
    document.head.prepend(meta);
  }
} catch {}

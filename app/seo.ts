import { themeColor } from "./theme";
export const site = "https://pitu.sokmo.io";
export const repo = "https://github.com/sokmo-io/pitu";

// The Pitu banner, copied from the repository by `npm run sync`.
const image = {
  url: site + "/images/social.png",
  alt: "Pitu, the web server for Laravel apps, built in Rust. By Sokmo.",
};

// A static host serves each page at its directory URL, so canonical URLs end in a slash.
export function canonical(path: string) {
  return site + (path === "/" ? "/" : path.replace(/\/?$/, "/"));
}

type Json = Record<string, unknown>;

export function pageMeta(path: string, title: string, description: string, data: Json[] = []) {
  const url = canonical(path);
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { name: "theme-color", content: themeColor.dark, media: "(prefers-color-scheme: dark)" },
    { name: "theme-color", content: themeColor.light, media: "(prefers-color-scheme: light)" },
    { property: "og:type", content: path.startsWith("/docs/") ? "article" : "website" },
    { property: "og:site_name", content: "Pitu" },
    { property: "og:locale", content: "en_GB" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image.url },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "2560" },
    { property: "og:image:height", content: "1280" },
    { property: "og:image:alt", content: image.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image.url },
    { name: "twitter:image:alt", content: image.alt },
    ...data.map((json) => ({ "script:ld+json": json })),
  ];
}

export const organization = {
  "@type": "Organization",
  "@id": "https://sokmo.io/#organization",
  name: "Sokmo",
  url: "https://sokmo.io/",
  sameAs: ["https://github.com/sokmo-io"],
};

export function breadcrumbs(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: canonical(path),
    })),
  };
}

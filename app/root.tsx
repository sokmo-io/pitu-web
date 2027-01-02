import { useEffect, useLayoutEffect, ViewTransition } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { useSectionLinks } from "./components/anchors";
import { followChoice, themeScript } from "./theme";

export const meta: Route.MetaFunction = () => [{ title: "Pitu" }];

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useSectionLinks();
  useEffect(followChoice, []);
  const { pathname } = useLocation();
  // The build puts the styles of the first page into it (scripts/static.mjs). Each one leaves with its link.
  useLayoutEffect(() => {
    for (const style of document.querySelectorAll<HTMLStyleElement>("style[data-file]"))
      if (!document.querySelector(`link[rel="stylesheet"][href="${style.dataset.file}"]`)) style.remove();
  }, [pathname]);
  // The documents share one frame, and docs.tsx fades from one text to the next.
  const page = pathname.startsWith("/docs") ? "docs" : pathname;
  return (
    <>
      <a className="fixed top-3 left-3 z-5 -translate-y-[160%] bg-raised px-4.5 py-3 focus:translate-y-0" href="#main">
        Skip to content
      </a>
      <ViewTransition key={page} update="none">
        <Outlet />
      </ViewTransition>
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className="wrap py-24">
      <h1 className="text-4xl mb-6">{missing ? "Page not found" : "Unable to load this page"}</h1>
      <a className="underline underline-offset-4" href="/">
        Go to the front page
      </a>
    </main>
  );
}

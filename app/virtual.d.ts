/** The text of the documents, from scripts/docs.mjs. */
declare module "virtual:docs-search" {
  const pages: import("./docs/search").SearchPage[];
  export default pages;
}

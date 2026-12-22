declare module "*.md" {
  import type { MDXContent } from "mdx/types";
  export const handle: { headings: { id: string; label: string; level: string }[] };
  const Content: MDXContent;
  export default Content;
}

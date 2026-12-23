import type { LanguageRegistration } from "shiki";

/**
 * What a terminal shows, for the blocks that are not a language: commands after `$`, and the messages of Pitu with their
 * files, addresses, names and numbers.
 */
export const output: LanguageRegistration = {
  name: "output",
  scopeName: "text.output",
  embeddedLangs: ["shellscript"],
  repository: {},
  patterns: [
    {
      begin: "^(\\$) ",
      end: "$",
      beginCaptures: { 1: { name: "comment" } },
      patterns: [{ include: "source.shell" }],
    },
    { match: "\"[^\"]*\"", name: "string.quoted.double" },
    { match: "https?://[^\\s,]+", name: "string.unquoted.url" },
    { match: "^[\\w./-]+\\.toml(?=:)", name: "entity.name.function" },
    { match: "\\bSite \\w+(?=[: ])", name: "entity.name.tag" },
    { match: "\\[\\w+\\]", name: "entity.name.tag" },
    { match: "/[\\w./-]+\\w", name: "string.unquoted.path" },
    { match: "\\b\\d+(\\.\\d+)*\\b", name: "constant.numeric" },
    { match: "\\b(Experimental|Keeping|refused|failures|expires|needs|not renewed|not exist)\\b", name: "keyword" },
  ],
};

/** Every language a block may have. A block with another one, or with none, stops the build instead of being plain. */
export const languages = ["rust", "sh", "toml", "json", "http"] as const;

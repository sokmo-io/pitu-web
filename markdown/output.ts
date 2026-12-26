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

/** A service file of systemd. The usual colours for such a file show each key in red, like a mistake. */
export const unit: LanguageRegistration = {
  name: "ini",
  scopeName: "source.ini",
  repository: {},
  patterns: [
    { match: "^\\[\\w+\\]", name: "entity.name.tag" },
    { match: "^\\w+(?==)", name: "support.type.property-name" },
    { match: "/[\\w./-]+\\w", name: "string.unquoted.path" },
    { match: "\\b\\d+\\b", name: "constant.numeric" },
  ],
};

/** Every language a block may have. A block with another one, or with none, stops the build instead of being plain. */
export const languages = ["rust", "sh", "toml", "json", "http", "ini", "php", "nginx"] as const;

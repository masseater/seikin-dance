import { Option, Record as Rec, pipe } from "effect";

import type { Article } from "#/technique/index.ts";

/** @hime5 seikin-techniques.article.frontmatter.frontmatter */
type Frontmatter = Readonly<{ title: string; description: string }>;

/** @hime5 seikin-techniques.article.frontmatter.frontmatters */
const frontmatters = import.meta.glob<Frontmatter>("/content/*.md", {
  eager: true,
  import: "frontmatter",
  query: "?meta",
});

/** @stability experimental */
export const descriptionOf = (article: Article): string =>
  pipe(
    Rec.get(frontmatters, `/content/${article}.md`),
    Option.map(({ description }) => description),
    Option.getOrElse(() => ""),
  );

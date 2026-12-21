import { Prose, Reading, ReadingAside, Stack } from "@r_masseater/plover/ui";
import type { HtmlElement } from "@r_masseater/plover/ui";
import { Option, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";

import { ArticleSchema } from "#/technique/index.ts";
import type { Article } from "#/technique/index.ts";

import { articleHeader } from "./article-header.ts";
import { articleToc } from "./article-toc.ts";
import { articleBody, findLoadedBody } from "./body.ts";
import { LoadBody, loadBodyLayer } from "./load-body.ts";

const articleView = <Msg>(html: Html.H<Msg>, article: Article): HtmlElement<Msg, "article"> => {
  const prose = Prose(html.div)
    .attr("translate", "no")
    .children(
      Option.match(findLoadedBody(article), {
        onNone: () => [],
        onSome: (body) => articleBody({ html, body }),
      }),
    );
  return Reading(html.article).children(
    Stack(html.div, { gap: "xl" }).children(articleHeader(html, article), prose),
    ReadingAside(html.aside, { side: "end" }).children(articleToc(html, article)),
  );
};

const ArticlePageNoDeps = Html.component({
  name: "ArticlePage",
  props: Schema.Struct({ article: ArticleSchema }),
  model: Schema.Struct({}),
  message: Schema.Never,
  queries: {
    loaded: { query: LoadBody, args: ({ props }) => props },
  },
}).make({
  init: () => ({}),
  update: (step) => step.model,
  view: (html) => articleView(html, html.props.article),
});

/** @stability experimental */
export const ArticlePage = ArticlePageNoDeps.pipe(Component.provide(loadBodyLayer));

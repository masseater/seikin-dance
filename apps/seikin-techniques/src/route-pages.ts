import { page, verbatim } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";
import { Option } from "effect";

import { ArticlePage, descriptionOf } from "#/article/index.ts";
import type { AppRoute } from "#/config/index.ts";
import { NotFoundPage, notFoundHead } from "#/not-found/index.ts";
import { SeikinIndexPage, seikinIndexSummary } from "#/seikin-index/index.ts";
import { TechniquePage, techniqueSummary } from "#/seikin-technique/index.ts";
import { articleOf, articleTitles, techniqueOf } from "#/technique/index.ts";

/**
 * @hime5 seikin-techniques.route-pages.route-pages
 * @stability experimental
 */
export const routePages: Parameters<typeof pages<typeof AppRoute, "private">>[1]["pages"] = {
  Index: page(SeikinIndexPage, { head: seikinIndexSummary }),
  Article: page(ArticlePage, {
    props: ({ params }) => ({ article: Option.getOrThrow(articleOf(params.article)) }),
    key: ({ params }) => params.article,
    found: ({ params }) => Option.isSome(articleOf(params.article)),
    head: ({ params }) =>
      Option.match(articleOf(params.article), {
        onNone: notFoundHead,
        onSome: (article) => ({
          title: verbatim(articleTitles[article]),
          description: verbatim(descriptionOf(article)),
        }),
      }),
    prefetch: false,
  }),
  Technique: page(TechniquePage, {
    props: ({ params }) => ({ slug: params.slug }),
    key: ({ params }) => params.slug,
    found: ({ params }) => Option.isSome(techniqueOf(params.slug)),
    head: ({ params }) =>
      Option.match(techniqueOf(params.slug), { onNone: notFoundHead, onSome: techniqueSummary }),
    prefetch: false,
  }),
};

/**
 * @hime5 seikin-techniques.route-pages.not-found-page
 * @stability experimental
 */
export const notFoundPage = { head: notFoundHead, view: NotFoundPage };

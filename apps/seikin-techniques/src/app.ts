import { hrefOf, pages } from "@r_masseater/plover";
import { Array as Arr, pipe } from "effect";

import { AppRoute } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import { articles, techniqueList } from "#/technique/index.ts";

import { preload } from "./preload.ts";
import { notFoundPage, routePages } from "./route-pages.ts";
import { SeikinShell } from "./shell.ts";

/**
 * @hime5 seikin-techniques.app.app
 * @stability experimental
 */
export const app = pages(AppRoute, {
  shell: SeikinShell,
  pages: routePages,
  notFound: notFoundPage,
  i18n: messages,
  published: true,
  csp: {
    image: ["https://i.ytimg.com", "https://upload.wikimedia.org", "https://thumb.wikimedia.org"],
    worker: ["blob:"],
  },
  preload,
  prerender: [
    "/",
    ...pipe(
      articles,
      Arr.map((article) => hrefOf(AppRoute, AppRoute.Article({ params: { article } }))),
    ),
    ...pipe(
      techniqueList,
      Arr.map(({ slug }) => hrefOf(AppRoute, AppRoute.Technique({ params: { slug } }))),
    ),
  ],
});

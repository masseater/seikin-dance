import { pathSitePages } from "@r_masseater/cloudflare-site/path-site-pages";
import { pages } from "@r_masseater/plover";
import { Array as Arr, pipe } from "effect";

import { AppRoute, BASE_PATH, site } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import { articles, techniqueList } from "#/technique/index.ts";
import { theme } from "#/theme.ts";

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
  theme,
  ...pathSitePages({
    basePath: BASE_PATH,
    name: site.name,
    indexed: true,
    routes: ["/", "/articles/:article", "/:slug"],
  }),
  csp: {
    image: ["https://i.ytimg.com", "https://upload.wikimedia.org", "https://thumb.wikimedia.org"],
    worker: ["blob:"],
  },
  preload,
  prerender: [
    AppRoute.print(AppRoute.Index()),
    ...pipe(
      articles,
      Arr.map((article) => AppRoute.print(AppRoute.Article({ params: { article } }))),
    ),
    ...pipe(
      techniqueList,
      Arr.map(({ slug }) => AppRoute.print(AppRoute.Technique({ params: { slug } }))),
    ),
  ],
});

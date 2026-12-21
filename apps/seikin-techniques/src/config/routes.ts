import { Schema } from "effect";
import { Route } from "effect/ui";

/**
 * @hime5 seikin-techniques.routes.app-route
 * @stability experimental
 */
export const AppRoute = Route.union({
  Index: Route.make("/"),
  Article: Route.make("/articles/:article", { params: { article: Schema.String } }),
  Technique: Route.make("/:slug", { params: { slug: Schema.String } }),
  Unknown: Route.make("/*"),
});

/** @stability experimental */
export type AppRouteValue = typeof AppRoute.Type;

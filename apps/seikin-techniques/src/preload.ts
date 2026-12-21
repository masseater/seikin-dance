import { Effect, Option } from "effect";

import { preloadBody } from "#/article/index.ts";
import { AppRoute } from "#/config/index.ts";
import type { AppRouteValue } from "#/config/index.ts";
import { articleOf } from "#/technique/index.ts";

/** @stability experimental */
export const preload = (route: AppRouteValue): Effect.Effect<void> =>
  Option.match(Option.liftPredicate(route, AppRoute.guards.Article), {
    onNone: () => Effect.void,
    onSome: ({ params }) =>
      Option.match(articleOf(params.article), { onNone: () => Effect.void, onSome: preloadBody }),
  });

import { publicAccess, queryService } from "@r_masseater/plover";
import { Effect, Option, Schema } from "effect";

import { ArticleSchema } from "#/technique/index.ts";

import { findLoadedBody, preloadBody } from "./body.ts";

/** @stability experimental */
export class LoadBody extends queryService<LoadBody>()({
  access: publicAccess(),
  args: { article: ArticleSchema },
  success: Schema.Boolean,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 seikin-techniques.load-body.load-body-layer
 * @stability experimental
 */
export const loadBodyLayer = LoadBody.toLayer(
  Effect.succeed(({ article }: Readonly<{ article: typeof ArticleSchema.Type }>) =>
    preloadBody(article).pipe(Effect.map(() => Option.isSome(findLoadedBody(article)))),
  ),
);

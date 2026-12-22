import { publicAccess, queryService } from "@r_masseater/plover";
import { Effect, Option, Schema } from "effect";

import { effectLoader } from "#/dance-stage/index.ts";

/** @stability experimental */
export class LoadSource extends queryService<LoadSource>()({
  access: publicAccess(),
  args: { slug: Schema.String },
  success: Schema.Option(Schema.String),
  staleTime: "Infinity",
}) {}

/**
 * @hime5 seikin-techniques.load-source.load-source-layer
 * @stability experimental
 */
export const loadSourceLayer = LoadSource.toLayer(
  Effect.succeed(({ slug }: Readonly<{ slug: string }>) =>
    Option.match(effectLoader(slug), {
      onNone: () => Effect.succeedNone,
      onSome: Effect.map(Option.some),
    }),
  ),
);

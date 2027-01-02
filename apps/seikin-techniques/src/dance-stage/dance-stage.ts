import { untilUnmount } from "@r_masseater/plover";
import type { verbatim } from "@r_masseater/plover";
import { Frame } from "@r_masseater/plover/ui";
import { Effect, Option, Schema } from "effect";
import { constVoid } from "effect/Function";
import { Mount } from "effect/ui";
import type { Html } from "effect/ui/html";

import { parseEffect } from "#/dance-effect/index.ts";
import { startStage } from "#/dance-stage/stage.ts";
import { loadTrack } from "#/dance-stage/track.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 seikin-techniques.dance-stage.width */
const WIDTH = "960";

/** @hime5 seikin-techniques.dance-stage.height */
const HEIGHT = "540";

const PlayStage = Mount.make(
  "PlayStage",
  { args: { slug: Schema.String, source: Schema.String } },
  (stage: HTMLElement, { slug, source }) =>
    untilUnmount(
      loadTrack.pipe(
        Effect.flatMap((track) =>
          Option.match(Option.fromNullOr(stage.querySelector("canvas")), {
            onNone: () => Effect.succeed(constVoid),
            onSome: (canvas) =>
              startStage({ stage, canvas, slug, effect: parseEffect(source), track }),
          }),
        ),
      ),
    ),
);

/** @stability experimental */
export const DanceStage = <Msg>({
  html,
  slug,
  source,
  label,
}: Readonly<{
  html: Html.H<Msg>;
  slug: string;
  source: string;
  label: LocalizedText;
}>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Frame(html.div.key(slug), { ratio: "video" })
    .onMount(PlayStage({ slug, source }))
    .children(html.canvas.attrs({ "aria-label": label, height: HEIGHT, width: WIDTH }));

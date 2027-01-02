import { Array as Arr, Effect, Option, Schema, pipe } from "effect";
import { constVoid } from "effect/Function";

import type { DanceEffect } from "#/dance-effect/index.ts";
import type { DanceTrack } from "#/dance-stage/track.ts";

import { rendererFor } from "./choose-renderer.ts";
import type { Fn } from "./fn.ts";
import { pageFork } from "./fork.ts";
import { drawGlyphs } from "./glyphs.ts";
import { BANDS, emptyBands, emptyPose, POSE_FIELDS, POSE_POINTS } from "./renderer.ts";
import type { Frame, Renderer } from "./renderer.ts";

/** @hime5 seikin-techniques.stage.dance-src */
const DANCE_SRC = "/seikin-techniques/dance.mp4";

/** @hime5 seikin-techniques.stage.history-src */
const HISTORY_SRC = "/seikin-techniques/history.jpg";

/** @hime5 seikin-techniques.stage.horizontal */
const HORIZONTAL = 0;

/** @hime5 seikin-techniques.stage.vertical */
const VERTICAL = 1;

/** @hime5 seikin-techniques.stage.depth */
const DEPTH = 2;

/** @hime5 seikin-techniques.stage.visibility */
const VISIBILITY = 3;

/** @hime5 seikin-techniques.stage.fields */
const FIELDS = [HORIZONTAL, VERTICAL, DEPTH, VISIBILITY];

/** @hime5 seikin-techniques.stage.missing */
const MISSING = 0;

/** @hime5 seikin-techniques.stage.first-frame */
const FIRST_FRAME = 0;

/** @hime5 seikin-techniques.stage.last-offset */
const LAST_OFFSET = 1;

/** @hime5 seikin-techniques.stage.level */
const LEVEL = 0;

/** @hime5 seikin-techniques.stage.first-band */
const FIRST_BAND = 1;

/** @hime5 seikin-techniques.stage.no-beat */
const NO_BEAT = 1000;

type Point = DanceTrack["frames"][number][number];

const valuesOf: Fn<Point, readonly number[]> = (point) =>
  pipe(
    FIELDS,
    Arr.map((field) =>
      pipe(
        Arr.get(point, field),
        Option.getOrElse(() => MISSING),
      ),
    ),
  );

const poseAt: Fn<Readonly<{ track: DanceTrack; frame: number }>, Float32Array> = ({
  track,
  frame,
}) => {
  const values = emptyPose();
  const points = pipe(
    Arr.get(track.frames, frame),
    Option.getOrElse((): DanceTrack["frames"][number] => []),
    Arr.take(POSE_POINTS),
  );
  for (const [index, point] of points.entries()) {
    values.set(valuesOf(point), index * POSE_FIELDS);
  }
  return values;
};

const audioAt: Fn<
  Readonly<{ track: DanceTrack; frame: number }>,
  Readonly<{ level: number; bands: Float32Array }>
> = ({ track, frame }) => {
  const row = pipe(
    Arr.get(track.audio, frame),
    Option.getOrElse((): readonly number[] => []),
  );
  const bands = emptyBands();
  bands.set(pipe(row, Arr.drop(FIRST_BAND), Arr.take(BANDS)));
  return {
    level: pipe(
      Arr.get(row, LEVEL),
      Option.getOrElse(() => MISSING),
    ),
    bands,
  };
};

const beatAt: Fn<
  Readonly<{ track: DanceTrack; time: number }>,
  Readonly<{ beat: number; beatCount: number }>
> = ({ track, time }) => {
  const passed = pipe(
    track.beats,
    Arr.filter((beat) => beat <= time),
  );
  return {
    beat: pipe(
      Arr.last(passed),
      Option.map((last) => time - last),
      Option.getOrElse(() => NO_BEAT),
    ),
    beatCount: passed.length,
  };
};

const frameOf: Fn<Readonly<{ video: HTMLVideoElement; track: DanceTrack }>, Frame> = ({
  video,
  track,
}) => {
  const time = video.currentTime;
  const last = Math.max(track.frames.length - LAST_OFFSET, FIRST_FRAME);
  const frame = Math.min(Math.floor(time * track.fps), last);
  return {
    time,
    frame,
    pose: poseAt({ track, frame }),
    ...audioAt({ track, frame }),
    ...beatAt({ track, time }),
  };
};

/** @hime5 seikin-techniques.stage.create-video */
const createVideo: Effect.Effect<HTMLVideoElement> = Effect.sync(() => {
  const video = document.createElement("video");
  video.src = DANCE_SRC;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  return video;
});

const taggedError = Schema.TaggedError;

class VideoBlocked extends taggedError<VideoBlocked, { readonly brand: unique symbol }>()(
  "VideoBlocked",
  { message: Schema.String },
) {}

const play: Fn<HTMLVideoElement, Effect.Effect<void>> = (video) =>
  Effect.tryPromise({
    try: () => video.play(),
    catch: (cause) => VideoBlocked.make({ message: String(cause) }),
  }).pipe(
    Effect.matchEffect({
      onFailure: (error) => Effect.logWarning("セイキンダンスの動画を再生できない", error),
      onSuccess: () => Effect.void,
    }),
  );

/** @hime5 seikin-techniques.stage.loading */
type Loading = Readonly<{ renderer: Renderer; effect: DanceEffect }>;

const loadHistory = Effect.fn(function* loadHistory({ renderer, effect }: Loading) {
  if (effect.history) {
    yield* Effect.sync(() => {
      const image = new Image();
      image.addEventListener("load", () => {
        renderer.upload({ asset: "history", source: image });
      });
      image.src = HISTORY_SRC;
    });
  }
});

const loadGlyphs = Effect.fn(function* loadGlyphs({ renderer, effect }: Loading) {
  if (Arr.isReadonlyArrayNonEmpty(effect.texts)) {
    yield* Effect.promise(() => document.fonts.ready);
    const glyphs = yield* drawGlyphs(effect.texts);
    if (Option.isSome(glyphs)) {
      renderer.upload({ asset: "glyphs", source: glyphs.value.canvas });
      renderer.setTextWidths(glyphs.value.widths);
    }
  }
});

const loadAssets: Fn<Loading, Effect.Effect<void>> = (loading) =>
  Effect.andThen(loadHistory(loading), loadGlyphs(loading));

/** @hime5 seikin-techniques.stage.playing */
type Playing = Loading &
  Readonly<{ track: DanceTrack; video: HTMLVideoElement; stage: HTMLElement }>;

const run = Effect.fn(function* run({ renderer, effect, track, video, stage }: Playing) {
  const fork = yield* pageFork;
  const loop = { request: FIRST_FRAME };
  fork(loadAssets({ renderer, effect }));
  const render = (): void => {
    loop.request = requestAnimationFrame(render);
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      fork(renderer.draw({ video, frame: frameOf({ video, track }) }));
    }
  };
  const pause = (): void => {
    cancelAnimationFrame(loop.request);
    video.pause();
  };
  const resume = (): void => {
    pause();
    fork(play(video));
    loop.request = requestAnimationFrame(render);
  };
  const follow = (event: Event): void => {
    if (event instanceof ContentVisibilityAutoStateChangeEvent && event.skipped) {
      pause();
      return;
    }
    resume();
  };
  stage.addEventListener("contentvisibilityautostatechange", follow);
  resume();
  return (): void => {
    stage.removeEventListener("contentvisibilityautostatechange", follow);
    cancelAnimationFrame(loop.request);
    renderer.dispose();
  };
});

/** @hime5 seikin-techniques.stage.staging */
export type Staging = Readonly<{
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  slug: string;
  effect: DanceEffect;
  track: DanceTrack;
}>;

export const startStage = Effect.fn(function* startStage({
  stage,
  canvas,
  slug,
  effect,
  track,
}: Staging) {
  const fork = yield* pageFork;
  const video = yield* createVideo;
  const state = { stop: constVoid, stopped: false };
  const attach = Effect.fn(function* attach(renderer: Renderer) {
    if (state.stopped) {
      renderer.dispose();
      return;
    }
    state.stop = yield* run({ renderer, effect, track, video, stage });
  });
  fork(rendererFor({ canvas, slug, effect }).pipe(Effect.flatMap(attach)));
  return (): void => {
    state.stopped = true;
    state.stop();
    video.pause();
    video.removeAttribute("src");
  };
});

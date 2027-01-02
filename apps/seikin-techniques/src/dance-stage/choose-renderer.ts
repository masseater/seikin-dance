import { Effect } from "effect";

import { SCREEN } from "#/dance-effect/index.ts";
import type { DanceEffect } from "#/dance-effect/index.ts";

import { loadGpuEffect } from "./effects.ts";
import type { Fn } from "./fn.ts";
import type { Size } from "./gl.ts";
import { createGpuRenderer } from "./gpu.ts";
import { createRenderer } from "./renderer.ts";
import type { Renderer } from "./renderer.ts";

/** @hime5 seikin-techniques.choose-renderer.offscreen-scale */
const OFFSCREEN_SCALE = 2;

/** @hime5 seikin-techniques.choose-renderer.offscreen */
const OFFSCREEN: Size = [SCREEN.width / OFFSCREEN_SCALE, SCREEN.height / OFFSCREEN_SCALE];

/** @hime5 seikin-techniques.choose-renderer.screen-size */
const SCREEN_SIZE: Size = [SCREEN.width, SCREEN.height];

export const rendererFor: Fn<
  Readonly<{ canvas: HTMLCanvasElement; slug: string; effect: DanceEffect }>,
  Effect.Effect<Renderer>
> = ({ canvas, slug, effect }) => {
  const fallback = Effect.sync(() => createRenderer({ canvas, passes: effect.passes }));
  if (!("gpu" in navigator)) {
    return fallback;
  }
  return loadGpuEffect(slug).pipe(
    Effect.flatMap(Effect.fromOption),
    Effect.flatMap((gpu) =>
      createGpuRenderer({
        canvas,
        passes: effect.passes,
        gpu,
        offscreen: OFFSCREEN,
        screen: SCREEN_SIZE,
      }),
    ),
    Effect.matchEffect({ onFailure: () => fallback, onSuccess: Effect.succeed }),
  );
};

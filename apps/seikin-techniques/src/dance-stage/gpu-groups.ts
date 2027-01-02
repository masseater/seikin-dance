import { Array as Arr, Option, pipe, Number as Num } from "effect";
import type { MutableRef } from "effect";

import type { GpuPass, Pass } from "#/dance-effect/index.ts";

import type { Fn } from "./fn.ts";
import type { Size } from "./gl.ts";
import { GROUPS, PING_PONG, SHARED, TARGETS_WITHOUT_FEEDBACK } from "./gpu-setup.ts";
import type { Setup } from "./gpu-setup.ts";
import type { TextureName } from "./renderer.ts";

/** @hime5 seikin-techniques.dance-stage.gpu-groups.images */
export type Images = Readonly<Record<TextureName, MutableRef.MutableRef<GPUTexture>>>;

/** @hime5 seikin-techniques.dance-stage.gpu-groups.stage */
export type Stage = Readonly<{
  pass: Pass;
  gpu: GpuPass;
  pipeline: GPURenderPipeline;
  size: Size;
  block: GPUBuffer;
  targets: readonly GPUTexture[];
}>;

/** @hime5 seikin-techniques.dance-stage.gpu-groups.context */
export type Context = Readonly<{
  device: GPUDevice;
  setup: Setup;
  surface: GPUCanvasContext;
  density: GPUBuffer;
  computeBlock: GPUBuffer;
  screen: Size;
  sampler: GPUSampler;
  sharedLayout: GPUBindGroupLayout;
  images: Images;
  stages: readonly Stage[];
  data: Float32Array;
  lastPose: Float32Array;
  tick: MutableRef.MutableRef<number>;
}>;

/** @hime5 seikin-techniques.dance-stage.gpu-groups.sizes */
export type Sizes = Readonly<{ offscreen: Size; screen: Size }>;

export const writeTarget: Fn<
  Readonly<{ stage: Stage; tick: number }>,
  Option.Option<GPUTexture>
> = ({ stage, tick }) =>
  Arr.get(stage.targets, tick % Math.max(stage.targets.length, TARGETS_WITHOUT_FEEDBACK));

const readTarget: Fn<
  Readonly<{ stage: Stage; tick: number; previous: boolean }>,
  Option.Option<GPUTexture>
> = ({ stage, tick, previous }) => {
  if (stage.pass.persistent && previous) {
    return Arr.get(stage.targets, Num.increment(tick) % PING_PONG);
  }
  return writeTarget({ stage, tick });
};

const inputTexture: Fn<Readonly<{ context: Context; index: number; name: string }>, GPUTexture> = ({
  context: { stages, tick, images },
  index,
  name,
}) =>
  pipe(
    Arr.findFirstIndex(stages, (other) => Option.contains(other.pass.target, name)),
    Option.flatMap((position) =>
      Option.flatMap(Arr.get(stages, position), (other) =>
        readTarget({ stage: other, tick: tick.current, previous: position >= index }),
      ),
    ),
    Option.getOrElse(() => images.history.current),
  );

export const sharedGroup: Fn<Readonly<{ context: Context; stage: Stage }>, GPUBindGroup> = ({
  context: { device, sharedLayout, sampler, images, density },
  stage,
}) =>
  device.createBindGroup({
    layout: sharedLayout,
    entries: [
      { binding: SHARED.block, resource: { buffer: stage.block } },
      { binding: SHARED.sampler, resource: sampler },
      { binding: SHARED.dance, resource: images.dance.current.createView() },
      { binding: SHARED.history, resource: images.history.current.createView() },
      { binding: SHARED.glyphs, resource: images.glyphs.current.createView() },
      { binding: SHARED.density, resource: { buffer: density } },
    ],
  });

export const inputGroup: Fn<
  Readonly<{ context: Context; stage: Stage; index: number }>,
  GPUBindGroup
> = ({ context, stage, index }) => {
  const entries = pipe(
    stage.gpu.inputs,
    Arr.map((name, binding) => ({
      binding,
      resource: inputTexture({ context, index, name }).createView(),
    })),
  );
  return context.device.createBindGroup({
    layout: stage.pipeline.getBindGroupLayout(GROUPS.inputs),
    entries,
  });
};

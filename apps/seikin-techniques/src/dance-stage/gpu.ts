import { Array as Arr, Effect, MutableRef, Option, pipe } from "effect";

import type { GpuEffect, GpuPass, Pass } from "#/dance-effect/index.ts";

import type { Fn } from "./fn.ts";
import type { Size } from "./gl.ts";
import { BLOCK_BYTES, emptyBlock, fillBlock, fillTextWidths, POSE_SIZE } from "./gpu-block.ts";
import { densityOf, encodeComputes } from "./gpu-compute.ts";
import { inputGroup, sharedGroup, writeTarget } from "./gpu-groups.ts";
import type { Context, Images, Sizes, Stage } from "./gpu-groups.ts";
import { blockOf, extentOf, GROUPS, imageOf, setUp, targetsOf } from "./gpu-setup.ts";
import type { Setup } from "./gpu-setup.ts";
import { unavailable } from "./gpu-unavailable.ts";
import type { GpuUnavailable } from "./gpu-unavailable.ts";
import type { Asset, Frame, Renderer, Source } from "./renderer.ts";

/** @hime5 seikin-techniques.gpu.triangle */
const TRIANGLE = 3;

/** @hime5 seikin-techniques.gpu.first-tick */
const FIRST_TICK = 0;

/** @hime5 seikin-techniques.gpu.placeholder-side */
const PLACEHOLDER_SIDE = 1;

/** @hime5 seikin-techniques.gpu.start */
const START = 0;

const replaceImage: Fn<
  Readonly<{ context: Context; key: keyof Images; size: Size }>,
  GPUTexture
> = ({ context, key, size }) => {
  context.images[key].current.destroy();
  return MutableRef.setAndGet(context.images[key], imageOf({ device: context.device, size }));
};

const copyVideo = Effect.fn(function* copyVideo(context: Context, video: HTMLVideoElement) {
  if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    return;
  }
  const size: Size = [video.videoWidth, video.videoHeight];
  const texture = Option.getOrElse(
    Option.liftPredicate(
      context.images.dance.current,
      ({ width, height }) => width === video.videoWidth && height === video.videoHeight,
    ),
    () => replaceImage({ context, key: "dance", size }),
  );
  yield* Effect.try({
    try: () => {
      context.device.queue.copyExternalImageToTexture(
        { source: video },
        { texture },
        extentOf(size),
      );
    },
    catch: unavailable("frame"),
  }).pipe(
    Effect.matchEffect({
      onFailure: (error) =>
        Effect.logDebug("動画のフレームをまだ取れないので前のフレームを使う", error),
      onSuccess: () => Effect.void,
    }),
  );
});

const viewOf: Fn<Readonly<{ context: Context; stage: Stage }>, GPUTextureView> = ({
  context,
  stage,
}) =>
  pipe(
    writeTarget({ stage, tick: context.tick.current }),
    Option.getOrElse(() => context.surface.getCurrentTexture()),
  ).createView();

const encodeStage: Fn<
  Readonly<{
    context: Context;
    encoder: GPUCommandEncoder;
    stage: Stage;
    index: number;
    frame: Frame;
  }>,
  void
> = ({ context, encoder, stage, index, frame }) => {
  const { data, lastPose } = context;
  context.device.queue.writeBuffer(
    stage.block,
    START,
    fillBlock({ data, frame, lastPose, size: stage.size }),
  );
  const pass = encoder.beginRenderPass({
    colorAttachments: [{ view: viewOf({ context, stage }), loadOp: "clear", storeOp: "store" }],
  });
  pass.setPipeline(stage.pipeline);
  pass.setBindGroup(GROUPS.shared, sharedGroup({ context, stage }));
  pass.setBindGroup(GROUPS.inputs, inputGroup({ context, stage, index }));
  pass.draw(TRIANGLE);
  pass.end();
};

const encodeCompute: Fn<
  Readonly<{ context: Context; encoder: GPUCommandEncoder; frame: Frame }>,
  void
> = ({ context, encoder, frame }) => {
  const { device, data, lastPose, setup, computeBlock, density, sampler, images } = context;
  device.queue.writeBuffer(
    computeBlock,
    START,
    fillBlock({ data, frame, lastPose, size: context.screen }),
  );
  encodeComputes({
    device,
    encoder,
    layout: setup.computeLayout,
    stages: setup.computes,
    block: computeBlock,
    density,
    sampler,
    dance: images.dance.current,
  });
};

const startSurface = Effect.fn(function* startSurface(
  { setup, surface, lastPose }: Context,
  { pose }: Frame,
) {
  yield* Effect.sync(() => {
    const { device, format } = setup;
    surface.configure({ device, format, alphaMode: "opaque" });
    lastPose.set(pose);
  });
});

const draw = Effect.fn(function* draw(
  context: Context,
  { video, frame }: Parameters<Renderer["draw"]>[0],
) {
  yield* copyVideo(context, video);
  if (context.tick.current === FIRST_TICK) {
    yield* startSurface(context, frame);
  }
  yield* Effect.sync(() => {
    const encoder = context.device.createCommandEncoder();
    encodeCompute({ context, encoder, frame });
    for (const [index, stage] of context.stages.entries()) {
      encodeStage({ context, encoder, stage, index, frame });
    }
    context.device.queue.submit([encoder.finish()]);
    context.lastPose.set(frame.pose);
    MutableRef.increment(context.tick);
  });
});

const upload: Fn<Readonly<{ context: Context; asset: Asset; source: Source }>, void> = ({
  context,
  asset,
  source,
}) => {
  const size: Size = [source.width, source.height];
  const texture = replaceImage({ context, key: asset, size });
  context.device.queue.copyExternalImageToTexture({ source }, { texture }, extentOf(size));
};

const stagesOf: Fn<
  Readonly<{ setup: Setup; passes: readonly Pass[]; gpu: readonly GpuPass[]; sizes: Sizes }>,
  readonly Stage[]
> = ({ setup: { device, pipelines }, passes, gpu, sizes }) =>
  Arr.zipWith(Arr.zip(passes, gpu), pipelines, ([pass, code], pipeline): Stage => {
    const size = Option.match(pass.target, {
      onNone: () => sizes.screen,
      onSome: () => sizes.offscreen,
    });
    return {
      pass,
      gpu: code,
      pipeline,
      size,
      block: blockOf({ device, bytes: BLOCK_BYTES }),
      targets: targetsOf({ device, pass, size }),
    };
  });

const contextOf: Fn<
  Readonly<{
    setup: Setup;
    surface: GPUCanvasContext;
    passes: readonly Pass[];
    gpu: GpuEffect;
    sizes: Sizes;
  }>,
  Context
> = ({ setup, surface, passes, gpu, sizes }) => {
  const { device, sharedLayout } = setup;
  const empty = (): MutableRef.MutableRef<GPUTexture> =>
    MutableRef.make(imageOf({ device, size: [PLACEHOLDER_SIDE, PLACEHOLDER_SIDE] }));
  return {
    device,
    setup,
    surface,
    density: densityOf({ device, used: Arr.isReadonlyArrayNonEmpty(gpu.computes) }),
    computeBlock: blockOf({ device, bytes: BLOCK_BYTES }),
    screen: sizes.screen,
    sampler: device.createSampler({ magFilter: "linear", minFilter: "linear" }),
    sharedLayout,
    images: { dance: empty(), history: empty(), glyphs: empty() },
    stages: stagesOf({ setup, passes, gpu: gpu.passes, sizes }),
    data: emptyBlock(),
    lastPose: new Float32Array(POSE_SIZE),
    tick: MutableRef.make(FIRST_TICK),
  };
};

const rendererOf: Fn<Context, Renderer> = (context) => ({
  draw: (shown) => draw(context, shown),
  upload: ({ asset, source }): void => {
    upload({ context, asset, source });
  },
  setTextWidths: (widths): void => {
    fillTextWidths({ data: context.data, widths });
  },
  dispose: (): void => {
    context.device.destroy();
  },
});

const surfaceOf: Fn<
  Readonly<{ canvas: HTMLCanvasElement; screen: Size }>,
  Effect.Effect<GPUCanvasContext, GpuUnavailable>
> = ({ canvas, screen: [width, height] }) =>
  Effect.suspend(() => {
    canvas.width = width;
    canvas.height = height;
    return Effect.fromOption(Option.fromNullishOr(canvas.getContext("webgpu"))).pipe(
      Effect.mapError(unavailable("canvas")),
    );
  });

export const createGpuRenderer: Fn<
  Readonly<{ canvas: HTMLCanvasElement; passes: readonly Pass[]; gpu: GpuEffect }> & Sizes,
  Effect.Effect<Renderer, GpuUnavailable>
> = Effect.fn(function* createGpuRenderer({ canvas, passes, gpu, offscreen, screen }) {
  const setup = yield* setUp({ passes, gpu });
  const surface = yield* surfaceOf({ canvas, screen });
  return rendererOf(contextOf({ setup, surface, passes, gpu, sizes: { offscreen, screen } }));
});

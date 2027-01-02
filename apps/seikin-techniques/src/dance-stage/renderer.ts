import {
  Array as Arr,
  Option,
  Record as Rec,
  pipe,
  Effect,
  MutableRef,
  Number as Num,
} from "effect";

import type { Pass } from "#/dance-effect/index.ts";

import type { Fn } from "./fn.ts";
import { contextOf, link, makeBuffer, makeQuad, makeTexture } from "./gl.ts";
import type { Buffer, Size } from "./gl.ts";

/** @hime5 seikin-techniques.renderer.quad-vertices */
const QUAD_VERTICES = 4;

/** @hime5 seikin-techniques.renderer.origin */
const ORIGIN = 0;

/** @hime5 seikin-techniques.renderer.pose-points */
export const POSE_POINTS = 33;

/** @hime5 seikin-techniques.renderer.pose-fields */
export const POSE_FIELDS = 4;

/** @hime5 seikin-techniques.renderer.bands */
export const BANDS = 8;

/** @hime5 seikin-techniques.renderer.text-rows */
export const TEXT_ROWS = 8;

/** @hime5 seikin-techniques.renderer.ping-pong */
const PING_PONG = 2;

/** @hime5 seikin-techniques.renderer.buffers-without-feedback */
const BUFFERS_WITHOUT_FEEDBACK = 1;

/** @hime5 seikin-techniques.renderer.first-tick */
const FIRST_TICK = 0;

/** @hime5 seikin-techniques.renderer.units */
const UNITS = { dance: 0, history: 1, glyphs: 2 } as const;

/** @hime5 seikin-techniques.renderer.first-input-unit */
const FIRST_INPUT_UNIT = 3;

export const emptyPose = (): Float32Array => new Float32Array(POSE_POINTS * POSE_FIELDS);

/** @hime5 seikin-techniques.dance-stage.renderer.frame */
export type Frame = Readonly<{
  time: number;
  frame: number;
  pose: Float32Array;
  level: number;
  bands: Float32Array;
  beat: number;
  beatCount: number;
}>;

export type TextureName = keyof typeof UNITS;

export type Asset = Exclude<TextureName, "dance">;

/** @hime5 seikin-techniques.dance-stage.renderer.source */
export type Source = HTMLImageElement | HTMLCanvasElement;

/** @hime5 seikin-techniques.dance-stage.renderer.stage */
type Stage = Readonly<{ pass: Pass; program: WebGLProgram; buffers: readonly Buffer[] }>;

/** @hime5 seikin-techniques.dance-stage.renderer.context */
type Context = Readonly<{
  gl: WebGL2RenderingContext;
  size: Size;
  quad: WebGLBuffer;
  textures: Readonly<Record<TextureName, WebGLTexture>>;
  textWidths: Float32Array;
  lastPose: Float32Array;
  stages: readonly Stage[];
  tick: MutableRef.MutableRef<number>;
}>;

/** @hime5 seikin-techniques.dance-stage.renderer.renderer */
export type Renderer = Readonly<{
  draw: Fn<Readonly<{ video: HTMLVideoElement; frame: Frame }>, Effect.Effect<void>>;
  upload: Fn<Readonly<{ asset: Asset; source: Source }>, void>;
  setTextWidths: Fn<readonly number[], void>;
  dispose: () => void;
}>;

/** @hime5 seikin-techniques.dance-stage.renderer.uniform-input */
type UniformInput = Readonly<{ location: WebGLUniformLocation; texture: WebGLTexture }>;

/** @hime5 seikin-techniques.dance-stage.renderer.stage-input */
type StageInput = Readonly<{ context: Context; stage: Stage; index: number; frame: Frame }>;

const buffersOf: Fn<
  Readonly<{ gl: WebGL2RenderingContext; pass: Pass; size: Size }>,
  readonly Buffer[]
> = ({ gl, pass, size }) => {
  if (Option.isNone(pass.target)) {
    return [];
  }
  if (pass.persistent) {
    return Arr.makeBy(PING_PONG, () => makeBuffer({ gl, size }));
  }
  return [makeBuffer({ gl, size })];
};

const writeBuffer: Fn<Readonly<{ stage: Stage; tick: number }>, Option.Option<Buffer>> = ({
  stage,
  tick,
}) => Arr.get(stage.buffers, tick % Math.max(stage.buffers.length, BUFFERS_WITHOUT_FEEDBACK));

const readBuffer: Fn<
  Readonly<{ stage: Stage; tick: number; previous: boolean }>,
  Option.Option<Buffer>
> = ({ stage, tick, previous }) => {
  if (stage.pass.persistent && previous) {
    return Arr.get(stage.buffers, Num.increment(tick) % PING_PONG);
  }
  return writeBuffer({ stage, tick });
};

const inputsOf: Fn<StageInput, readonly UniformInput[]> = ({
  context: { gl, stages, tick },
  stage: { program },
  index,
}) =>
  pipe(
    stages,
    Arr.flatMap((other, position) =>
      pipe(
        Option.all({
          name: other.pass.target,
          buffer: readBuffer({ stage: other, tick: tick.current, previous: position >= index }),
        }),
        Option.flatMap(({ name, buffer }) =>
          pipe(
            Option.fromNullishOr(gl.getUniformLocation(program, name)),
            Option.map((location) => ({ location, texture: buffer.texture })),
          ),
        ),
        Option.toArray,
      ),
    ),
  );

const bindInputs: Fn<StageInput, void> = (input) => {
  const { gl } = input.context;
  for (const [offset, { location, texture }] of inputsOf(input).entries()) {
    const unit = FIRST_INPUT_UNIT + offset;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(location, unit);
  }
};

const setSamplers: Fn<StageInput, void> = ({
  context: { gl, size, textWidths },
  stage: { program },
}) => {
  gl.uniform1i(gl.getUniformLocation(program, "dance"), UNITS.dance);
  gl.uniform1i(gl.getUniformLocation(program, "history"), UNITS.history);
  gl.uniform1i(gl.getUniformLocation(program, "glyphs"), UNITS.glyphs);
  gl.uniform2f(gl.getUniformLocation(program, "resolution"), ...size);
  gl.uniform1fv(gl.getUniformLocation(program, "textWidth"), textWidths);
};

const setFrame: Fn<StageInput, void> = ({
  context: { gl, lastPose },
  stage: { program },
  frame,
}) => {
  gl.uniform1f(gl.getUniformLocation(program, "time"), frame.time);
  gl.uniform4fv(gl.getUniformLocation(program, "lastPose"), lastPose);
  gl.uniform1f(gl.getUniformLocation(program, "frame"), frame.frame);
  gl.uniform4fv(gl.getUniformLocation(program, "pose"), frame.pose);
  gl.uniform1f(gl.getUniformLocation(program, "level"), frame.level);
  gl.uniform1fv(gl.getUniformLocation(program, "bands"), frame.bands);
  gl.uniform1f(gl.getUniformLocation(program, "beat"), frame.beat);
  gl.uniform1f(gl.getUniformLocation(program, "beatCount"), frame.beatCount);
};

const drawStage: Fn<StageInput, void> = (input) => {
  const { gl, size, tick } = input.context;
  const target = pipe(
    writeBuffer({ stage: input.stage, tick: tick.current }),
    Option.map(({ framebuffer }) => framebuffer),
    Option.getOrNull,
  );
  gl.useProgram(input.stage.program);
  setSamplers(input);
  setFrame(input);
  bindInputs(input);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(ORIGIN, ORIGIN, ...size);
  gl.drawArrays(gl.TRIANGLE_STRIP, ORIGIN, QUAD_VERTICES);
};

const bindTexture: Fn<
  Readonly<{ gl: WebGL2RenderingContext; unit: number; texture: WebGLTexture }>,
  void
> = ({ gl, unit, texture }) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
};

const bindTextures: Fn<Context, void> = ({ gl, textures }) => {
  bindTexture({ gl, unit: UNITS.dance, texture: textures.dance });
  bindTexture({ gl, unit: UNITS.history, texture: textures.history });
  bindTexture({ gl, unit: UNITS.glyphs, texture: textures.glyphs });
};

const upload: Fn<Readonly<{ context: Context; unit: number; source: TexImageSource }>, void> = ({
  context: { gl },
  unit,
  source,
}) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.texImage2D(gl.TEXTURE_2D, ORIGIN, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
};

const draw = Effect.fn(function* draw(
  context: Context,
  { video, frame }: Parameters<Renderer["draw"]>[0],
) {
  yield* Effect.sync(() => {
    bindTextures(context);
    upload({ context, unit: UNITS.dance, source: video });
    if (context.tick.current === FIRST_TICK) {
      context.lastPose.set(frame.pose);
    }
    for (const [index, stage] of context.stages.entries()) {
      drawStage({ context, stage, index, frame });
    }
    context.lastPose.set(frame.pose);
    MutableRef.increment(context.tick);
  });
});

const dispose: Fn<Context, void> = ({ gl, stages, textures, quad }) => {
  for (const { program, buffers } of stages) {
    gl.deleteProgram(program);
    for (const { framebuffer, texture } of buffers) {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteTexture(texture);
    }
  }
  for (const texture of Rec.values(textures)) {
    gl.deleteTexture(texture);
  }
  gl.deleteBuffer(quad);
};

const contextFor: Fn<Readonly<{ canvas: HTMLCanvasElement; passes: readonly Pass[] }>, Context> = ({
  canvas,
  passes,
}) => {
  const gl = contextOf(canvas);
  const size: Size = [canvas.width, canvas.height];
  return {
    gl,
    size,
    quad: makeQuad(gl),
    textures: { dance: makeTexture(gl), history: makeTexture(gl), glyphs: makeTexture(gl) },
    textWidths: new Float32Array(TEXT_ROWS),
    lastPose: emptyPose(),
    stages: pipe(
      passes,
      Arr.map((pass) => ({
        pass,
        program: link({ gl, pass }),
        buffers: buffersOf({ gl, pass, size }),
      })),
    ),
    tick: MutableRef.make(FIRST_TICK),
  };
};

export const createRenderer: Fn<
  Readonly<{ canvas: HTMLCanvasElement; passes: readonly Pass[] }>,
  Renderer
> = (input) => {
  const context = contextFor(input);
  return {
    draw: (shown) => draw(context, shown),
    upload: ({ asset, source }): void => {
      bindTexture({ gl: context.gl, unit: UNITS[asset], texture: context.textures[asset] });
      upload({ context, unit: UNITS[asset], source });
    },
    setTextWidths: (widths): void => {
      context.textWidths.set(Arr.take(widths, TEXT_ROWS));
    },
    dispose: (): void => {
      dispose(context);
    },
  };
};

export const emptyBands = (): Float32Array => new Float32Array(BANDS);

import { Array as Arr, Option, pipe } from "effect";
import { createProgram } from "twgl.js";
import type { ErrorCallback } from "twgl.js";

import type { Pass } from "#/dance-effect/index.ts";
import HEADER from "#/dance-stage/shaders/prelude-webgl.glsl?raw";
import PRELUDE from "#/dance-stage/shaders/prelude.glsl?raw";
import VERTEX from "#/dance-stage/shaders/vertex.glsl?raw";

import type { Fn } from "./fn.ts";

/** @hime5 seikin-techniques.gl.low */
const LOW = -1;

/** @hime5 seikin-techniques.gl.high */
const HIGH = 1;

/** @hime5 seikin-techniques.gl.quad */
const QUAD = new Float32Array([LOW, LOW, HIGH, LOW, LOW, HIGH, HIGH, HIGH]);

/** @hime5 seikin-techniques.gl.corner */
const CORNER = 0;

/** @hime5 seikin-techniques.gl.corner-size */
const CORNER_SIZE = 2;

/** @hime5 seikin-techniques.gl.origin */
const ORIGIN = 0;

/** @hime5 seikin-techniques.gl.levels */
const LEVELS = 1;

/** @hime5 seikin-techniques.gl.transparent */
const TRANSPARENT = 0;

/** @hime5 seikin-techniques.dance-stage.gl.size */
export type Size = readonly [number, number];

/** @hime5 seikin-techniques.dance-stage.gl.buffer */
export type Buffer = Readonly<{ texture: WebGLTexture; framebuffer: WebGLFramebuffer }>;

const fail: ErrorCallback = (message) => {
  throw new Error(message);
};

const declaration = (name: string): string => `uniform sampler2D ${name};`;

const sourceOf = (pass: Pass): string => {
  const declarations = pipe(pass.inputs, Arr.map(declaration));
  return pipe([HEADER, PRELUDE, ...declarations, pass.frag], Arr.join("\n"));
};

export const link: Fn<Readonly<{ gl: WebGL2RenderingContext; pass: Pass }>, WebGLProgram> = ({
  gl,
  pass,
}) =>
  createProgram(gl, [VERTEX, sourceOf(pass)], {
    attribLocations: { corner: CORNER },
    errorCallback: fail,
  });

export const makeTexture: Fn<WebGL2RenderingContext, WebGLTexture> = (gl) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
};

export const makeBuffer: Fn<Readonly<{ gl: WebGL2RenderingContext; size: Size }>, Buffer> = ({
  gl,
  size: [width, height],
}) => {
  const texture = makeTexture(gl);
  gl.texStorage2D(gl.TEXTURE_2D, LEVELS, gl.RGBA8, width, height);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, ORIGIN);
  gl.clearColor(TRANSPARENT, TRANSPARENT, TRANSPARENT, TRANSPARENT);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, framebuffer };
};

export const contextOf: Fn<HTMLCanvasElement, WebGL2RenderingContext> = (canvas) =>
  Option.getOrThrowWith(
    Option.fromNullishOr(canvas.getContext("webgl2", { premultipliedAlpha: false })),
    () => new Error("WebGL2 が使えない"),
  );

export const makeQuad: Fn<WebGL2RenderingContext, WebGLBuffer> = (gl) => {
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(CORNER);
  gl.vertexAttribPointer(CORNER, CORNER_SIZE, gl.FLOAT, false, ORIGIN, ORIGIN);
  return quad;
};

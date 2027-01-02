import { Array as Arr, Effect, Number as Num } from "effect";

import { SCREEN } from "#/dance-effect/index.ts";
import type { GpuCompute } from "#/dance-effect/index.ts";

import type { Fn } from "./fn.ts";
import { unavailable } from "./gpu-unavailable.ts";
import type { GpuUnavailable } from "./gpu-unavailable.ts";

/** @hime5 seikin-techniques.gpu-compute.entry */
const ENTRY = "main";

/** @hime5 seikin-techniques.gpu-compute.channels */
const CHANNELS = 2;

/** @hime5 seikin-techniques.gpu-compute.empty-bytes */
const EMPTY_BYTES = 8;

/** @hime5 seikin-techniques.gpu-compute.start */
const START = 0;

/** @hime5 seikin-techniques.gpu-compute.bindings */
const BINDINGS = { block: 0, density: 1, sampler: 2, dance: 3 } as const;

/** @hime5 seikin-techniques.dance-stage.gpu-compute.compute-stage */
export type ComputeStage = Readonly<{ pipeline: GPUComputePipeline; workgroups: number }>;

export const computeLayoutOf: Fn<GPUDevice, GPUBindGroupLayout> = (device) =>
  device.createBindGroupLayout({
    entries: [
      {
        binding: BINDINGS.block,
        visibility: GPUShaderStage.COMPUTE,
        buffer: { type: "read-only-storage" },
      },
      {
        binding: BINDINGS.density,
        visibility: GPUShaderStage.COMPUTE,
        buffer: { type: "storage" },
      },
      { binding: BINDINGS.sampler, visibility: GPUShaderStage.COMPUTE, sampler: {} },
      {
        binding: BINDINGS.dance,
        visibility: GPUShaderStage.COMPUTE,
        texture: { sampleType: "float" },
      },
    ],
  });

export const computePipelinesOf: Fn<
  Readonly<{ device: GPUDevice; layout: GPUBindGroupLayout; computes: readonly GpuCompute[] }>,
  Effect.Effect<readonly GPUComputePipeline[], GpuUnavailable>
> = ({ device, layout, computes }) => {
  const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [layout] });
  return Effect.forEach(
    computes,
    ({ code }) =>
      Effect.tryPromise({
        try: () =>
          device.createComputePipelineAsync({
            layout: pipelineLayout,
            compute: { module: device.createShaderModule({ code }), entryPoint: ENTRY },
          }),
        catch: unavailable("compute"),
      }),
    { concurrency: "unbounded" },
  );
};

export const densityOf: Fn<Readonly<{ device: GPUDevice; used: boolean }>, GPUBuffer> = ({
  device,
  used,
}) => {
  const full = SCREEN.width * SCREEN.height * CHANNELS * Uint32Array.BYTES_PER_ELEMENT;
  return device.createBuffer({
    size: Math.max(Number(used) * full, EMPTY_BYTES),
    usage: Num.sumAll([GPUBufferUsage.STORAGE, GPUBufferUsage.COPY_DST]),
  });
};

export const encodeComputes: Fn<
  Readonly<{
    device: GPUDevice;
    encoder: GPUCommandEncoder;
    layout: GPUBindGroupLayout;
    stages: readonly ComputeStage[];
    block: GPUBuffer;
    density: GPUBuffer;
    sampler: GPUSampler;
    dance: GPUTexture;
  }>,
  void
> = ({ device, encoder, layout, stages, block, density, sampler, dance }) => {
  if (Arr.isReadonlyArrayEmpty(stages)) {
    return;
  }
  encoder.clearBuffer(density);
  const group = device.createBindGroup({
    layout,
    entries: [
      { binding: BINDINGS.block, resource: { buffer: block } },
      { binding: BINDINGS.density, resource: { buffer: density } },
      { binding: BINDINGS.sampler, resource: sampler },
      { binding: BINDINGS.dance, resource: dance.createView() },
    ],
  });
  const pass = encoder.beginComputePass();
  pass.setBindGroup(START, group);
  for (const { pipeline, workgroups } of stages) {
    pass.setPipeline(pipeline);
    pass.dispatchWorkgroups(workgroups);
  }
  pass.end();
};

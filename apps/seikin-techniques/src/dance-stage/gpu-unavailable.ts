import { Schema } from "effect";

const taggedError = Schema.TaggedError;

export class GpuUnavailable extends taggedError<
  GpuUnavailable,
  { readonly brand: unique symbol }
>()("GpuUnavailable", { step: Schema.String }) {}

export const unavailable = (step: string) => (): GpuUnavailable => GpuUnavailable.make({ step });

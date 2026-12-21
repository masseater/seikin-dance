import { Option, Record as Rec, Schema } from "effect";

import sizes from "./generated/image-sizes.json" with { type: "json" };

/** @hime5 seikin-techniques.image-sizes.indent */
const INDENT = { space: 2 } as const;

/** @hime5 seikin-techniques.markdown.image-sizes.size */
const Size = Schema.Struct({ width: Schema.Finite, height: Schema.Finite });

/**
 * @hime5 seikin-techniques.markdown.image-sizes.image-sizes
 * @internal
 */
export const ImageSizes = Schema.Record(Schema.String, Size);

/**
 * @hime5 seikin-techniques.markdown.image-sizes.image-sizes-file
 * @internal
 */
export const ImageSizesFile = Schema.fromJsonString(ImageSizes, INDENT);

/**
 * @hime5 seikin-techniques.image-sizes.image-sizes-file
 * @internal
 */
export const IMAGE_SIZES_FILE = "src/vite/markdown/generated/image-sizes.json";

/** @internal */
export type ImageSize = typeof Size.Type;

/** @hime5 seikin-techniques.image-sizes.recorded */
const recorded: Readonly<Record<string, ImageSize>> = sizes;

/** @internal */
export const isRemote = (url: string): boolean => URL.canParse(url);

/** @internal */
export const imageSizeOf = (url: string): Option.Option<ImageSize> => Rec.get(recorded, url);

/** @internal */
export const remoteSizeOf = (url: string): ImageSize =>
  Option.getOrThrowWith(
    imageSizeOf(url),
    () =>
      new Error(`${url} has no recorded size. Run vp run image-sizes in apps/seikin-techniques.`),
  );

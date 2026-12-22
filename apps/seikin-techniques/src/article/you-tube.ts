import type { Image } from "@r_masseater/plover/ui";

import { YouTubeLink } from "#/ui/index.ts";

import type { Component } from "./markdown.ts";

type ImagePriority = NonNullable<Parameters<typeof Image>[1]["priority"]>;

/**
 * @hime5 seikin-techniques.article.you-tube.you-tube-props
 * @stability experimental
 */
export type YouTubeProps = Readonly<{ id: string; title: string; priority?: ImagePriority }>;

/** @stability experimental */
export const YouTube: Component<YouTubeProps> =
  ({ id, title, priority }) =>
  (html) => [YouTubeLink({ html, id, title, priority: priority ?? "lazy" })];

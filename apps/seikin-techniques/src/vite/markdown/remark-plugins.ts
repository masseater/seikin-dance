import remarkDirective from "remark-directive";
import type { PluggableList } from "unified";

import { remarkImageSizes } from "./remark-image-sizes.ts";
import { remarkLeadImage } from "./remark-lead-image.ts";
import { remarkYouTube } from "./remark-youtube.ts";

/** @hime5 seikin-techniques.remark-plugins.remark-article-plugins */
export const remarkArticlePlugins: PluggableList = [
  remarkDirective,
  remarkYouTube,
  remarkImageSizes,
  remarkLeadImage,
];

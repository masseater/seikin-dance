import { bodyStore } from "@r_masseater/entry-markdown/body-store";
import { markdownViews } from "@r_masseater/entry-markdown/effect-ui";
import type { MarkdownModule } from "@r_masseater/entry-markdown/effect-ui";
import type { Effect, Option } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { Article } from "#/technique/index.ts";

import { YouTube } from "./you-tube.ts";

/** @hime5 seikin-techniques.article.body.store */
const store = bodyStore(() => import.meta.glob<MarkdownModule>("/content/*.md"));

/** @hime5 seikin-techniques.article.body.components */
const components = { ...markdownViews, YouTube };

const pathOf = (article: Article): string => `/content/${article}.md`;

/** @stability experimental */
export const findLoadedBody = (article: Article): Option.Option<MarkdownModule> =>
  store.findLoaded(pathOf(article));

/** @stability experimental */
export const preloadBody = (article: Article): Effect.Effect<void> =>
  store.preload(pathOf(article));

/** @stability experimental */
export const articleBody = <Msg>({
  html,
  body,
}: Readonly<{ html: Html.H<Msg>; body: MarkdownModule }>): View.Children<Msg, never> =>
  body.default({ components })(html);

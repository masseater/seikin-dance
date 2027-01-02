import { hrefOf } from "@r_masseater/plover";
import { Schema } from "effect";

import { AppRoute } from "#/config/index.ts";

/** @hime5 seikin-techniques.articles.articles */
export const articles = ["laborious-techniques", "video-vj-techniques"] as const;

export const ArticleSchema = Schema.Literals(articles);

export type Article = typeof ArticleSchema.Type;

/** @hime5 seikin-techniques.articles.article-titles */
export const articleTitles = {
  "laborious-techniques": "印象的だけど作るのが大変な表現技法",
  "video-vj-techniques": "動画・VJ でよく使われる表現の手法集",
} as const satisfies Record<Article, string>;

export const articlePath = (article: Article): `/${string}` =>
  hrefOf(AppRoute, AppRoute.Article({ params: { article } }));

export const articleOf = Schema.decodeUnknownOption(ArticleSchema);

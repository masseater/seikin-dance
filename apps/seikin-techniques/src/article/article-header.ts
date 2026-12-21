import { verbatim } from "@r_masseater/plover";
import { Heading, Link, ReadingTitle, Stack, Text } from "@r_masseater/plover/ui";
import type { HeadingElement, HtmlElement } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { BASE_PATH } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import { articleTitles } from "#/technique/index.ts";
import type { Article } from "#/technique/index.ts";

/** @stability experimental */
export const articleHeader = <Msg>(
  html: Html.H<Msg>,
  article: Article,
): HtmlElement<Msg, "header"> =>
  Stack(html.header, { gap: "md" }).children(
    Text(html.p, { size: "xs", caps: true, quiet: true }).children(messages.text("aiWritten")),
    ReadingTitle<HeadingElement<Msg>>(Heading(html, { level: 1, size: "xl" })).children(
      verbatim(articleTitles[article]),
    ),
    Text(Link(html, { href: `${BASE_PATH}/`, quiet: true }), { size: "sm" }).children(
      messages.text("collectionTitle"),
    ),
  );

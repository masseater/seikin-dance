import { Heading, Link, Page, Text } from "@r_masseater/plover/ui";
import type { HtmlElement } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { BASE_PATH } from "#/config/index.ts";
import { messages } from "#/messages.ts";

/** @stability experimental */
export const NotFoundPage = <Msg>(html: Html.H<Msg>): HtmlElement<Msg, "div"> =>
  Page(html.div, { width: "lg", gap: "lg" }).children(
    Heading(html, { level: 1, size: "lg" }).children(messages.text("notFound")),
    Text(html.p).children(messages.text("notFoundMessage")),
    Link(html, { href: `${BASE_PATH}/` }).children(messages.text("backIndex")),
  );

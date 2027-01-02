import { Heading, Link, Page, Text } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";

/** @stability experimental */
export const NotFoundPage = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Page(html.div, { width: "lg", gap: "lg" }).children(
    Heading(html, { level: 1, size: "lg" }).children(messages.text("notFound")),
    Text(html.p).children(messages.text("notFoundMessage")),
    Link(html, { href: "/" }).children(messages.text("backIndex")),
  );

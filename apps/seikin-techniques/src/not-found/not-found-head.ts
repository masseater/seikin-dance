import type { PageHead } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

/** @stability experimental */
export const notFoundHead = (): PageHead => ({
  title: messages.text("notFound"),
  description: messages.text("notFoundMessage"),
});

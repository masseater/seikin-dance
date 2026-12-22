import type { pages } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

/** @stability experimental */
export const notFoundHead = (): PageHead => ({
  title: messages.text("notFound"),
  description: messages.text("notFoundMessage"),
});

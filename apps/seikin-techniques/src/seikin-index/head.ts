import type { pages } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

/** @stability experimental */
export const seikinIndexSummary = (): PageHead => ({
  title: messages.text("collectionTitle"),
  description: messages.text("seikinIntro"),
});

import type { PageHead } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

/** @stability experimental */
export const seikinIndexSummary = (): PageHead => ({
  title: messages.text("collectionTitle"),
  description: messages.text("seikinIntro"),
});

import { verbatim } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";
import { Array as Arr, Option, pipe } from "effect";

import { messages } from "#/messages.ts";
import type { Technique } from "#/technique/index.ts";

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

const descriptionOf = (technique: Technique): string =>
  pipe(
    Arr.headNonEmpty(technique.origins).summary,
    Arr.head,
    Option.getOrElse(() => technique.name),
  );

/** @stability experimental */
export const techniqueSummary = (technique: Technique): PageHead => ({
  title: messages.text("techniqueTitle", { name: technique.name }),
  description: verbatim(descriptionOf(technique)),
});

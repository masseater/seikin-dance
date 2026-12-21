import { layout } from "@r_masseater/plover";
import { Main, Stage } from "@r_masseater/plover/ui";

import { AppRoute } from "#/config/index.ts";

/** @stability experimental */
export const SeikinShell = layout(AppRoute, {
  name: "SeikinShell",
  view: (html, page) =>
    Stage(html, { children: [Main(html, { width: "full", padding: "xl" }).children(page)] }),
});

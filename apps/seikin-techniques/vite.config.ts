import { pathSiteConfig } from "@r_masseater/cloudflare-site/path-site-config";
import { effectUiMarkdownPlugin } from "@r_masseater/entry-markdown/vite";
import { defineConfig, mergeConfig } from "vite-plus";

import { BASE_PATH, site } from "./src/config/index.ts";
import { messages } from "./src/messages.ts";
import { remarkArticlePlugins, seikinTechniques } from "./src/vite/index.ts";

export default mergeConfig(
  pathSiteConfig({
    basePath: BASE_PATH,
    card: { name: site.name, description: messages.text("seikinIntro"), face: "sans" },
    plugins: [...seikinTechniques(), effectUiMarkdownPlugin(remarkArticlePlugins)],
  }),
  defineConfig({
    msch: {
      devDependencies: {
        "The optional peers of @r_masseater/plover are installed here so that the Vite build and the tests resolve the same plover instance":
          { use: ["instrumentation"] },
        "plover tests run each built Worker in Miniflare": { dependencies: ["miniflare"] },
      },
    },
    build: { assetsInlineLimit: 0 },
    run: {
      tasks: {
        "technique-examples": { command: "node bin/technique-examples.ts", cache: false },
        "image-sizes": { command: "node bin/image-sizes.ts", cache: false },
      },
    },
  }),
);

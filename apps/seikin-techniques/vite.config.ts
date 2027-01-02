import { pathSiteConfig } from "@r_masseater/cloudflare-site/path-site-config";
import { effectUiMarkdownPlugin } from "@r_masseater/entry-markdown/vite";
import { defineConfig, mergeConfig } from "vite-plus";

import { BASE_PATH, site } from "./src/config/index.ts";
import { messages } from "./src/messages.ts";
import { remarkArticlePlugins, seikinTechniques } from "./src/vite/index.ts";

export default mergeConfig(
  pathSiteConfig({
    basePath: BASE_PATH,
    name: site.name,
    indexed: true,
    routes: ["/", "/articles/:article", "/:slug"],
    card: { description: messages.text("seikinIntro"), face: "sans" },
    plugins: [...seikinTechniques(), effectUiMarkdownPlugin(remarkArticlePlugins)],
  }),
  defineConfig({
    run: {
      tasks: {
        "technique-examples": { command: "node bin/technique-examples.ts", cache: false },
        "image-sizes": { command: "node bin/image-sizes.ts", cache: false },
      },
    },
  }),
);

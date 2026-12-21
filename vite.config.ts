import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";

/** @hime5 seikin-dance-repository.vite-config.built */
const built = await repositoryConfig({
  root: import.meta.dirname,
  usage: { endpoint: "https://telemetry.masseater.dev" },
  fallow: {
    production: true,
    framework: [
      {
        name: "plover",
        enablers: ["@r_masseater/plover"],
        entryPointRole: "runtime",
        entryPoints: ["src/**/*.server.ts"],
        alwaysUsed: ["src/generated/plover.ts", "src/styles.css"],
      },
    ],
    rules: {
      "coverage-gaps": "off",
    },
    typeAware: {
      apiEntryPoints: ["vite.config.ts"],
    },
  },
  comments: {
    allow: [
      { files: ["**/*.{frag,glsl,wgsl}"], field: "note" },
      { files: ["**/*.{frag,glsl,wgsl}"], field: "pass" },
      { files: ["**/*.{frag,glsl,wgsl}"], text: "pass:" },
      { files: ["**/*.{frag,glsl,wgsl}"], field: "text" },
      { files: ["**/*.{frag,glsl,wgsl}"], text: "text: 888888" },
      { files: ["**/*.{frag,glsl,wgsl}"], field: "glyphs" },
      { files: ["**/*.{frag,glsl,wgsl}"], field: "uses" },
    ],
  },
  run: {
    remoteCache: "https://task-cache.masseater.dev/projects/seikin-dance",
  },
});

export default defineConfig({
  ...built,
  skills: {
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
  },
});

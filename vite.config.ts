import { defineConfig } from "@r_masseater/msch";

export default defineConfig({
  msch: {
    usage: { endpoint: "https://telemetry.masseater.dev" },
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
  },
  fallow: {
    production: true,
    rules: {
      "coverage-gaps": "off",
    },
  },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
  skills: {
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
  },
});

import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { defineConfig } from "vite-plus";

/** @hime5 seikin-dance.vite.config.cache */
const cache = {
  input: [
    ...(await cargoInputs({ directory: import.meta.dirname })),
    { pattern: "fixtures/**", base: "package" as const },
  ],
  output: [],
};

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: ["@mediapipe/tasks-vision"],
      ignorePatterns: ["src/track_poses/landmark.html"],
    },
  },
  run: {
    tasks: {
      "cargo-test": {
        command: "cargo nextest run -p seikin-dance --no-tests=pass",
        cache,
      },
      generate: {
        command: "cargo run --release -p seikin-dance --",
        cache: false,
      },
    },
  },
});

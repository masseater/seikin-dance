# seikin-dance

Cuts the source video of Seikin Dance, tracks the dancer's pose in every frame and writes the three files the Seikin Dance page of [masseater.dev](https://masseater.dev) plays: `dance.mp4`, `history.jpg` and `track.json`.

## Usage

You need Rust, ffmpeg and a Chrome that can run headless. Set `CHROME_PATH` to the Chrome binary when it is not `google-chrome` on your `PATH`.

```sh
vp install
vp run --filter @masseater.dev/seikin-dance generate -- path/to/source.mp4
```

The three files appear in `out/` next to this file. The first run downloads the MediaPipe pose model into `.cache/` and tracks every frame, which takes a while; the next runs on the same video reuse the result.

Without an argument, `generate` reads `.cache/source.mp4`.

To check the pose tracking against the first second of the published video, run `cargo test -p seikin-dance`.

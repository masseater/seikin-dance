# Seikin Dance

![Seikin Dance logo](.github/logo.svg)

Cuts the source video of Seikin Dance, SEIKIN's [セイキンダンス元ネタ](https://www.youtube.com/watch?v=x56amusAl2I), tracks the dancer's pose in every frame and writes the three files that [the catalog of expression techniques recreated with Seikin Dance](https://masseater.dev/seikin-techniques/), which this repository also holds, plays: `dance.mp4`, `history.jpg` and `track.json`. The source video is somebody else's work, so this repository keeps only its first second for tests; to generate the files, give it your own copy of the whole video.

## Usage

You need [Rust](https://www.rust-lang.org/tools/install), [FFmpeg](https://ffmpeg.org/download.html), [Vite+](https://viteplus.dev) and a [Chrome](https://www.google.com/chrome/) that can run headless. Set `CHROME_PATH` to the Chrome binary when it is not `google-chrome` on your `PATH`.

```sh
vp install
vp run -r generate path/to/source.mp4
```

The three files are written to `out/` in the directory of the tool. The first run downloads the [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) pose model into `.cache/` and tracks every frame, which takes a while; later runs on the same video reuse the result. Without an argument, `generate` reads `.cache/source.mp4`.

To check the pose tracking against the first second of the published video, run `cargo test` at the root of the repository.

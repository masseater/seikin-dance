# @masseater.dev/seikin-dance

This workspace makes the video data and pose data for the Seikin Dance page from the source video.

The source video cannot be fetched from the cloud. Pass it with `vp run --filter @masseater.dev/seikin-dance generate -- <video>` or save it as source.mp4 in the Git-ignored `.cache` directory.

`generate` writes `dance.mp4`, `history.jpg` and `track.json` into `out/`, which Git ignores. The page that shows them copies the three files from `out/`; this workspace never writes into another repository.

`fixtures/` holds the first second of the published `dance.mp4` and the first 30 frames of its `track.json`. The pose test detects poses in that clip and compares them with those frames. This workspace exists to cut and track a video of someone else's work, so the clip is kept here on purpose.

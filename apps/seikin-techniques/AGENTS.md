# seikin-techniques

This workspace is `masseater.dev/seikin-techniques`, a catalog that recreates each expression technique of two articles with the Seikin Dance video. It is a separate Worker under that path of masseater.dev, so link inside it with paths that start with `/seikin-techniques`.

The two articles in `content/` are the source of the catalog: `src/vite/seikin` parses their headings, text and examples into the technique list at build time, and the site also shows them at `/seikin-techniques/articles/<slug>`. Edit a technique by editing the article. The old `/slog/<slug>` URLs of the two articles redirect here from [masseater/portfolio](github:masseater/portfolio). AI writes these articles, and each article page says so before the title.

`src/dance-stage/generated/track.json` and `public/dance.mp4` and `public/history.jpg` come from `out/` of `tools/seikin-dance`. Run `generate` there, then copy the three files here.

Run `technique-examples` after adding a Wikipedia link to `content/video-vj-techniques.md`, and `image-sizes` after adding an image from Wikimedia Commons to either article. Both rewrite the files in `generated/` from the network.

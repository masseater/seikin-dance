import { Effect, Option, Schema, String as Str, pipe } from "effect";
import type { Plugin } from "vite-plus";

import { catalogOf } from "./catalog-markdown.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 seikin-techniques.technique-catalog.query */
const QUERY = "?technique-catalog";

/** @hime5 seikin-techniques.technique-catalog.prefix */
const PREFIX = "\0technique-catalog:";

/** @hime5 seikin-techniques.seikin.technique-catalog.resolve */
type Resolve = (source: string) => Promise<Readonly<{ id: string }> | null>;

/** @hime5 seikin-techniques.seikin.technique-catalog.read */
type Read = (path: string) => Promise<Uint8Array>;

const resolveCatalog = Effect.fn(function* resolveCatalog(resolve: Resolve, source: string) {
  const resolved = yield* Effect.promise(() => resolve(Str.replace(QUERY, "")(source)));
  return pipe(
    Option.fromNullishOr(resolved),
    Option.map(({ id }) => `${PREFIX}${id}`),
  );
});

const loadCatalog = Effect.fn(function* loadCatalog(read: Read, path: string) {
  const bytes = yield* Effect.promise(() => read(path));
  const json = yield* encodeJson(catalogOf(new TextDecoder().decode(bytes)));
  return `export default ${json};`;
});

export const techniqueCatalog = (): Plugin => ({
  name: "technique-catalog",
  enforce: "pre",
  resolveId(source, importer): Promise<string | undefined> | undefined {
    return pipe(
      Option.liftPredicate(source, Str.endsWith(QUERY)),
      Option.map((found) =>
        Effect.runPromise(
          resolveCatalog((file) => this.resolve(file, importer, { skipSelf: true }), found).pipe(
            Effect.map(Option.getOrUndefined),
          ),
        ),
      ),
      Option.getOrUndefined,
    );
  },
  load(id): Promise<string> | undefined {
    const { fs } = this;
    return pipe(
      Option.liftPredicate(id, Str.startsWith(PREFIX)),
      Option.map((resolved) => Str.replace(PREFIX, "")(resolved)),
      Option.map((path) => {
        this.addWatchFile(path);
        return Effect.runPromise(loadCatalog((file) => fs.readFile(file), path));
      }),
      Option.getOrUndefined,
    );
  },
});

import { Array as Arr, pipe } from "effect";
import { expect, test } from "vite-plus/test";

import { parseEffect } from "./effect.ts";

/** @hime5 seikin-techniques.effect.test.source */
const source = pipe(
  [
    "#pragma note 確かめ用",
    "#pragma pass life persistent",
    "void main() {}",
    "#pragma pass glow",
    "void main() {}",
    "#pragma pass",
    "void main() {}",
  ],
  Arr.join("\n"),
);

test("パスの入力は、ほかのパスの出力先と、自分が persistent のときの自分の出力先になる", () => {
  expect(
    pipe(
      parseEffect(source).passes,
      Arr.map(({ inputs }) => inputs),
    ),
  ).toStrictEqual([["life", "glow"], ["life"], ["life", "glow"]]);
});

test("パスの本文には入力の宣言を書かない", () => {
  expect(
    pipe(
      parseEffect(source).passes,
      Arr.map(({ frag }) => frag),
    ),
  ).toStrictEqual(["void main() {}", "void main() {}", "void main() {}"]);
});

/** @hime5 seikin-techniques.effect.test.history-source */
const historySource = pipe(
  ["#pragma note 確かめ用", "#pragma uses history", "void main() {}"],
  Arr.join("\n"),
);

test("uses に history を書いた effect だけが履歴画像を使う", () => {
  expect([parseEffect(historySource).history, parseEffect(source).history]).toStrictEqual([
    true,
    false,
  ]);
});

test("uses の行はパスの本文に入らない", () => {
  expect(
    pipe(
      parseEffect(historySource).passes,
      Arr.map(({ frag }) => frag),
    ),
  ).toStrictEqual(["void main() {}"]);
});

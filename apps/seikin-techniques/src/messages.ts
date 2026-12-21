import { defineMessages } from "@r_masseater/plover";

/**
 * @hime5 seikin-techniques.messages.messages
 * @stability experimental
 */
export const messages = defineMessages({
  locales: ["ja"],
  defaultLocale: "ja",
  messages: {
    danceStageLabel: { ja: "{$name}で加工したセイキンダンス" },
    imageCaption: {
      ja: "{#link}{$label}{/link} ・ 画像: {#credit}{$artist}（{$license}）{/credit}",
    },
    loading: { ja: "読み込み中" },
    seikinIntro: {
      ja: "記事「印象的だけど作るのが大変な表現技法」と「動画・VJ でよく使われる表現の手法集」に挙げた手法を、ひとつずつセイキンダンスの映像で再現する。各ページに元の実例と、ブラウザで動くセイキンダンス版を並べた。",
    },
    techniqueTitle: { ja: "{$name}をセイキンダンスで" },
    newTabHint: { ja: "（新しいタブで開く）" },
    notFound: { ja: "ページが見つからない" },
    notFoundMessage: { ja: "URL が間違っているか、ページが移動した可能性がある。" },
    backIndex: { ja: "図鑑の目次へ戻る" },
    danceCredit: { ja: "素材は{$performer}さんの{#link}「{$title}」{/link}" },
    originFrom: { ja: "{#link}{$article}{/link} の「{$group}」より" },
    toc: { ja: "目次" },
    aiWritten: { ja: "AI（Claude）が書いた記事" },
    reproductionHeading: { ja: "セイキンダンス版" },
    examplesHeading: { ja: "元の実例" },
    pagerLabel: { ja: "前後の手法" },
    previousLabel: { ja: "前の手法" },
    nextLabel: { ja: "次の手法" },
    collectionTitle: { ja: "セイキンダンスで再現する表現技法" },
  },
});

# フォントの設計方針

日英のプロフィール・作品紹介では、特定の書体を優先せず、ブラウザーが選ぶサンセリフ系のフォントを使います。利用者のフォント設定を尊重し、端末ごとの書体・太さ・文字幅・改行の違いを許容します。全OSで同じ見た目に揃えることは目指しません。

## 指定と管理場所

`assets/style/main.css`で、Tailwind標準のテーマ変数を次のように指定します。

```css
@theme {
  --font-sans: sans-serif;
}
```

Tailwind Preflightが`--default-font-family`を通じてルートの既定フォントへ適用し、本文・見出し・フォーム部品へ継承します。`font-sans`ユーティリティも同じ定義を使います。全要素セレクターでfont-familyを上書きしません。

上書きを削除するだけではTailwindのOS系・具体的な書体を含む標準スタックへ戻るため、総称ファミリーだけに委ねる意図を明示します。コードなどに使う`--font-mono`はTailwindの標準値を使います。

## 判断理由と表示の違い

特定の書体を維持する要件がなく、Mac Chromeで利用者が比較した明示スタックと`sans-serif`の画面も、どちらも自然に表示されていました。主に欧文・数字の幅に差がありましたが、この差を許容し、利用者に書体選択を委ねます。この比較だけで全端末の表示を検証したとは扱いません。

日英とも同じ方針です。英語ページや日本語文中の英数字にも、ブラウザーの設定に応じてヒラギノなどの和文書体が使われる場合があります。Helvetica Neue・Arialを英数字だけに強制する指定は行いません。

`sans-serif`はブラウザー側の設定に広く委ねる総称ファミリーです。OSのUI書体を選ぶ`system-ui`とは別で、書体名やその解決先を固定しません。`system-ui`はネイティブ風のUIには適しますが、ブラウザーの本文用設定を尊重する今回の目的には採用しません。

主要サービスの実装と参考記事の比較は[font-family調査](font-family-survey.md)に記録しています。明示指定にも妥当な用途はありますが、当サイトでは詳細な優先順位を管理する要件がないため、総称ファミリーだけを選びます。

## 環境とCI

macOS・Windows・iOS・Android・Linuxの各環境で利用できるフォントは、OSの版・言語・ブラウザー・利用者の設定によって異なります。特定のフォントが選ばれることや、全端末で同じ改行になることは保証しません。フォントが変わっても、折り返しやカードの高さが追従するレイアウトで扱います。

`sans-serif`は欠けた日本語フォントを補充する機能ではありません。UbuntuのLighthouse CIには引き続き`fonts-noto-cjk`を導入し、`fc-match`で日本語用フォントを記録します。CIの書体はSafari・Windows・Androidの実表示を代表しません。手順は[開発・検証ガイド](development.md#lighthouse-ci)を参照してください。

## 配信と調整

Webフォントは配信せず、Nuxt UIの自動フォント機能も無効にしています。`@nuxt/fonts`やフォント用のpreload・preconnectは追加しません。端末フォントを使うため、フォントファイルのダウンロード待ちによる表示切り替えを避けられます。ただし、画像・ハイドレーションなど他の要因によるレイアウトシフトまでなくなるわけではありません。

フォントサイズや行間、折り返しは[UI・設計ガイド](design.md#フォント)に従います。`font-size-adjust`は異なる書体の見かけの大きさを調整できますが、和欧の文字幅やOS間の表示を完全に統一する機能ではありません。このサイトでは具体的な不揃いを確認していないため一律に指定せず、必要になった箇所で検討します。

フォントファイルのライセンスと、端末にあるフォント名をCSSへ指定することは別です。OS付属のヒラギノや游ゴシックをリポジトリ・Ubuntu CIへコピーしません。

## 変更時の確認

- 日英トップの本文、名前、英数字を含む日本語、リンク・メニューの文字を確認する。
- ブラウザーのサンセリフ設定を変更し、本文・見出し・UIへ反映されることを確認する。等幅表示は別に確認する。
- モバイル／PC、ライト／ダークで折り返し・はみ出し・文字の欠けを確認する。
- 通常・太字と、ブラウザーの既定文字サイズ変更・200%ズームを確認する。
- フォント変更後の計測結果を比較の基準にする。UbuntuのLighthouse画像だけでSafari・Windows・Androidの表示確認を代替しない。
- 必要なOS・ブラウザーが使えない場合は、未確認であることを報告する。

## 判断に用いた資料

- [CSS Fonts仕様](https://www.w3.org/TR/css-fonts-4/#font-matching-algorithm): 文字ごとのフォント選択と端末ごとの利用可能性。
- [Tailwind CSSのfont-family](https://tailwindcss.com/docs/font-family#customizing-your-theme): テーマ変数による標準の管理方法。
- [AppleのSystem Fonts](https://developer.apple.com/fonts/system-fonts/)、[Windowsのフォント一覧](https://learn.microsoft.com/en-us/typography/fonts/windows_11_font_list): OS側の書体情報。
- [MDNのsystem-uiの注意点](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/generic-family#system-ui): OSのUI書体と本文用書体の違い。
- [ChromeのVisually Stable Mixed Fonts](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/visually-stable-mixed-fonts)、[MDNのfont-size-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-size-adjust): 書体間のサイズ調整。
- [web.devのフォントに関するおすすめの方法](https://web.dev/articles/font-best-practices?hl=ja): Webフォントを採用する場合の配信と表示の考慮点。
- [ICS MEDIAのfont-familyの検討](https://ics.media/entry/200317/)、[Modern Font Stacks](https://modernfontstacks.com/): 端末フォントを使う組み合わせの参考例。記載された組み合わせを唯一の規範とは扱わない。

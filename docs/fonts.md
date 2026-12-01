# フォントの設計方針

日英のプロフィール・作品紹介を軽く配信するため、端末にインストールされたゴシック／サンセリフ系の書体を使います。欧文と和文それぞれの候補を明示し、最後はブラウザーの総称フォントへ任せます。全OSで同じ書体・文字幅・改行になることは目指しません。

## 指定と管理場所

`assets/style/main.css`の`@theme`内で、Tailwind標準の`--font-sans`を定義します。Tailwind Preflightがルートの既定フォントとして使い、本文・見出し・フォーム部品へ継承します。`font-sans`ユーティリティも同じ定義を使います。Nuxtのbodyクラスへフォント一覧を埋め込まず、標準のテーマ設定にまとめます。

指定順は以下です。

```css
font-family:
  'Helvetica Neue',
  arial,
  'Hiragino Sans',
  'Hiragino Kaku Gothic ProN',
  'Noto Sans JP',
  'Noto Sans CJK JP',
  'Yu Gothic',
  meiryo,
  sans-serif;
```

これはこのサイトのデザイン上の選択です。唯一の標準リストではなく、候補を増やすこと自体も目的にしません。CSSは文字ごとに利用できる書体へフォールバックするため、日本語を収録しない欧文書体を先に置いても、日本語には後続の和文書体が使われます。

| 候補 | 役割 |
| --- | --- |
| Helvetica Neue・Arial | 英数字を欧文のサンセリフ体で表示する。両方が使えなければ後続の書体へ進む |
| Hiragino Sans・Hiragino Kaku Gothic ProN | ヒラギノ角ゴシック系の候補。利用できるファミリー名の違いに対応する |
| Noto Sans JP・Noto Sans CJK JP | Notoのゴシック系の候補。単なる別名ではなく異なるファミリーで、収録文字・ウェイト・バージョンなどに違いがある。UbuntuのCIでは後者を導入する |
| Yu Gothic・Meiryo | ヒラギノ系・Notoが使えない環境の和文ゴシック系の候補 |
| sans-serif | 列挙した書体が使えない文字を、ブラウザーが選ぶサンセリフ／ゴシック系へ任せる |

ヒラギノ系に続いてNotoを游ゴシックより先に置くため、両方が利用できる場合はNotoを優先します。游ゴシックが細く見えるという報告を考慮し、Notoが使える環境では游ゴシック向けのウェイト補正を必要としない構成を選びます。これはこのサイトのデザイン上の判断で、多数派の順序や、全環境での可読性の優劣を実証したものではありません。和文フォントにも英数字はありますが、欧文書体が利用できる場合はそちらを優先します。いずれも明朝体への切り替えを意図した指定ではありません。

主要サービスの実際の指定と独自ファミリーの参照先は[font-family調査](font-family-survey.md)に記録しています。Helvetica Neue → Arialには採用例がありますが、游ゴシックとNotoの順序を統一的な慣習とは扱いません。記事ごとの選択の違いも比較し、このサイトではNotoを優先します。判断の詳細は調査文書の[参考記事との比較](font-family-survey.md#参考記事との比較)に記載しています。

ブラウザーの設定をより尊重するなら、Wikipediaのように`sans-serif`へ広く委ねる方針もあります。このサイトは欧文・和文の候補を明示する方針を選んでおり、総称ファミリーだけの指定より利用者設定への委任範囲は狭くなります。

`system-ui`はOSのUI書体に合わせる用途には適していますが、このサイトでは本文の候補を明示する方針を優先して指定しません。古いブラウザー向けの接頭辞や、特定ウェイト名を使った補正も追加しません。

## OSごとの想定

| 環境 | 欧文 | 和文 |
| --- | --- | --- |
| macOS | 利用可能なHelvetica Neue・Arial | ヒラギノ系 |
| Windows | 主にArial | 利用可能なNoto、なければ游ゴシック・メイリオなど |
| iOS・iPadOS | 利用可能なHelvetica Neueなど | ヒラギノ系 |
| Android | 利用可能な候補、またはsans-serif | 利用可能なNoto、またはsans-serifから選択 |
| Linux | 利用可能な候補、またはsans-serif | インストール済みのNotoなど。CIはNoto Sans CJK JP |

これは選択の想定であり、全端末の実測結果ではありません。OSの版・更新状況・言語設定・ブラウザー・利用者の設定で利用できる書体が変わります。フォント名を書いてもフォントはインストールされず、`sans-serif`も欠けた日本語フォントを補充する機能ではありません。CIの日本語フォント導入とレポート保存は[開発・検証ガイド](development.md#lighthouse-ci)を参照してください。

## 配信と調整

Webフォントは配信せず、Nuxt UIの自動フォント機能も無効にしています。`@nuxt/fonts`やフォント用のpreload・preconnectは追加しません。端末フォントを使うため、フォントファイルのダウンロード待ちによる表示切り替えを避けられます。ただし、画像・ハイドレーションなど他の要因によるレイアウトシフトまでなくなるわけではありません。

フォントサイズや行間、折り返しは[UI・設計ガイド](design.md#フォント)に従います。`font-size-adjust`は異なる書体の見かけの大きさを調整できますが、和欧の文字幅やOS間の表示を完全に統一する機能ではありません。このサイトでは具体的な不揃いを確認していないため一律に指定せず、必要になった箇所で検討します。

フォントファイルのライセンスと、端末にあるフォント名をCSSへ指定することは別です。OS付属のヒラギノや游ゴシックをリポジトリ・Ubuntu CIへコピーしません。

## 変更時の確認

- 日英トップの本文、名前、英数字を含む日本語、リンク・メニューの文字を確認する。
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

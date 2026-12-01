# 主要サービスのfont-family調査

調査日: 2026年12月1日。当サイトの指定を選ぶ根拠と、他サイトの実装との差を記録します。サイトの実装は更新されるため、以下は調査時点の観測です。

## 調査方法と限界

macOSのChromeでトップページを開き、`getComputedStyle()`による本文・見出し・操作部品の`font-family`と、HTML・読み込み先CSSの`@font-face`を調べました。公開CSSでは`src`、ウェイト、`unicode-range`、サイズ補正を確認しました。先に調べた6サービスと、追加依頼の13サービスを記載します。

計算済みの`font-family`は候補の一覧です。各文字を最終的に描画したフォントの実測ではありません。Webフォントの定義があることと、その画面で使用・ダウンロードされることも区別します。ログイン状態、言語、ページ、ブラウザー設定、拡張機能、配信実験などで結果は変わります。ブラウザー側の観測と未ログインで取得した公開HTMLが異なる場合は、同一画面として扱いません。

ブラウザーが`BlinkMacSystemFont`を`"system-ui"`とシリアライズする場合があり、以下の計算済み値には重複も残します。これは元CSSに総称名が引用付きで書かれているという意味ではありません。Windows・iOS・Android・Linuxの各サイトの表示は今回実測していません。非公開の投稿・会話・ワークスペース本文や、利用者固有のスタイルシートは調査・記録の対象にしません。

pixivは公開HTMLを取得後、ブラウザーのサイト閲覧ポリシーで閲覧がブロックされました。取得済みCSSの定義だけを記録し、適用先は未確認です。Slackは公開の日本語紹介ページに加え、利用者の許可を受けてログイン後のWeb版アプリも確認しました。アプリでは本文・操作要素の文字列を取得せず、フォント関連の計算済みスタイルと公開CDNのCSSだけを調べました。

## 本文の指定

### 先に調べた日本の6サービス

| サービス・対象 | 本文の計算済みfont-family |
| --- | --- |
| [Yahoo! JAPAN](https://www.yahoo.co.jp/) | `"YJTop Ellipsis", "ヒラギノ角ゴ ProN", "Hiragino Kaku Gothic ProN", メイリオ, Meiryo, Osaka, "ＭＳ Ｐゴシック", "MS PGothic", sans-serif` |
| [楽天市場](https://www.rakuten.co.jp/) | `Meiryo, "Hiragino Kaku Gothic ProN", "MS PGothic", sans-serif` |
| [note](https://note.com/) | `"Helvetica Neue", "Hiragino Sans", "Hiragino Kaku Gothic ProN", Arial, "Noto Sans JP", Meiryo, sans-serif` |
| [メルカリ](https://jp.mercari.com/) | `"Helvetica Neue", Arial, "Hiragino Kaku Gothic ProN Custom", "Hiragino Sans Custom", "Meiryo Custom", sans-serif` |
| [NHK](https://www.nhk.or.jp/) | `"BIZ UDPGothic", sans-serif` |
| [日本経済新聞](https://www.nikkei.com/) | `"Hiragino Sans JP", -apple-system, "system-ui", "Noto Sans JP", "Noto Sans CJK JP", "Segoe UI", Meiryo, sans-serif` |

### 追加の13サービス

| サービス・対象 | 本文の計算済みfont-family |
| --- | --- |
| [X](https://x.com/home) | `"Hiragino Sans"` |
| [はてなブログ（サービス紹介）](https://hatena.blog/) | `-apple-system, "system-ui", "Segoe UI", Helvetica, Arial, sans-serif` |
| [はてなブックマーク](https://b.hatena.ne.jp/) | `Helvetica, Arial, Roboto, "Hiragino Fixed", "Hiragino Sans", sans-serif` |
| [はてな匿名ダイアリー](https://anond.hatelabo.jp/) | `system-ui, -apple-system, "system-ui", "Helvetica Neue", "Hiragino Sans", "Hiragino Kaku Gothic Pro", "ヒラギノ角ゴ Pro W3", "Noto Sans JP", sans-serif` |
| [GitHub](https://github.com/) | `"Mona Sans VF", -apple-system, "system-ui", "Segoe UI", "Noto Sans Backtick Fix", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"` |
| [Qiita](https://qiita.com/) | `YakuHanJPs, -apple-system, "system-ui", "Segoe UI", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", "BIZ UDPGothic", Meiryo, sans-serif` |
| [Zenn](https://zenn.dev/) | `-apple-system, "system-ui", "Hiragino Kaku Gothic ProN", "Hiragino Sans", Meiryo, sans-serif, "Segoe UI Emoji"` |
| [Wikipedia（日本語メインページ）](https://ja.wikipedia.org/wiki/%E3%83%A1%E3%82%A4%E3%83%B3%E3%83%9A%E3%83%BC%E3%82%B8) | `sans-serif` |
| [Slack（公開日本語サイト）](https://slack.com/intl/ja-jp/) | `NotoSansJP, system-ui, -apple-system, blinkmacsystemfont, "Segoe UI", roboto, "Helvetica Neue", arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"` |
| [Slack（Web版アプリ）](https://app.slack.com/) | `NotoSansJP, Slack-Lato, Slack-Fractions, appleLogo, sans-serif` |
| [ChatGPT](https://chatgpt.com/) | `-apple-system-body, ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"` |
| [Google](https://www.google.com/?hl=ja) | `Arial, sans-serif` |
| [Gemini](https://gemini.google.com/app) | `"Hiragino Sans"` |
| [pixiv](https://www.pixiv.net/) | 適用先は未確認。公開HTML内の独自ファミリー定義は下記参照 |

XとGeminiのbodyで観測した単独のヒラギノ指定は、今回確認した公開CSSから指定元を特定できませんでした。サービス共通の推奨スタックとは判断しません。Geminiの見出し・案内文では`Google Sans Flex → Google Sans → Helvetica Neue → sans-serif`、一部のボタンでは`Google Sans Flex → Google Sans Text → Google Sans → sans-serif`を確認しました。

Zennは本文のシステム系スタックに加え、一部のUIで`Inter → system-ui → Arial → sans-serif`を使います。ChatGPTは本文が上記のシステム系スタックで、読み込まれたCSSにOpenAI Sansも定義されていました。Googleは検索ホームを調べた結果であり、検索結果・他のGoogle製品の指定まで代表しません。はてなブログはサービス紹介ページが対象で、各ブログのテーマを代表しません。

## 独自ファミリーの中身

独自名は独自にデザインされた書体を意味しません。`src: local(...)`は端末の書体への参照、`src: url(...)`はフォントファイルの参照です。文字範囲を限定した別名は、その文字だけを先頭候補で補い、残りを後続候補へ送れます。

### 端末フォントへの別名・特定文字の補正

| サービス・ファミリー | 定義の中身 | 判断 |
| --- | --- | --- |
| Yahoo! JAPAN: YJTop Ellipsis | `local(Helvetica) → local(Arial) → local(Roboto)`、`unicode-range: U+2026` | 三点リーダーだけの補正。本文全体の独自Webフォントではない |
| メルカリ: Hiragino Kaku Gothic ProN Custom | 400は`local(Hiragino Kaku Gothic ProN W3)`、700はW6 | ヒラギノのウェイトを対応付ける別名 |
| メルカリ: Hiragino Sans Custom | 400は`local(Hiragino Sans W3)`、700はW6 | 同上 |
| メルカリ: Meiryo Custom | 400は`local(Meiryo W3)`、700はW6 | CSSに書かれたローカル名。Windowsでの名前解決の成功は未検証 |
| 日経: Hiragino Sans JP | 400は`local(HiraginoSans-W4)`と`local("Hiragino Sans W4")`、700はW7。文字範囲を和文・約物などに限定 | 欧文を後続のOS系フォントへ分担できる別名 |
| はてなブックマーク: Hiragino Fixed | 400は`local("HiraginoSans-W4") → local("HiraginoSans-W3")`、700は`local("HiraginoSans-W6")` | ウェイトごとのヒラギノ参照。ダウンロード用URLではない |
| はてな匿名ダイアリー: Hiragino Sans | 100〜900をそれぞれ`local(HiraginoSans-W0)`〜W8に対応付ける。別にHiragino Sans W9の900をW9へ対応付ける | 通常のファミリー名自体も`@font-face`で再定義できる例 |
| GitHub: Noto Sans Backtick Fix | `local(sans-serif) → local(Arial) → local(Helvetica)`、`unicode-range: U+60`、`font-display: swap` | バッククォート専用。日本語用Notoの代わりではない。`local(sans-serif)`はCSS総称ファミリーを選ぶ指定とは別 |

日経の文字範囲は`U+2026, U+203B, U+2E80-33FF, U+3400-9FFF, U+F900-FAFF, U+FE10-FE4F, U+FF00-FFEF, U+20000-2A6DF`です。ヒラギノを先頭にしていても、和文だけへの適用を意図した構成です。

参照した一次資料:

- [Yahoo! JAPANの配信CSS](https://s.yimg.jp/images/yjtop-pc/orion/20261130-072807/bundle_20261130-072807.css)
- [メルカリの配信CSS](https://web-jp-assets-v2.mercdn.net/_next/static/chunks/1qldz9_31kr0d.css?dpl=9e7b75272b28742ed5a4830a4930a41fa3a9c0ef)
- [日経の配信CSS](https://www.nikkei.com/.resources/k2-top/main.rev-87468ea7.css)
- [はてなブックマークの配信CSS](https://b.st-hatena.com/da092906828475d4cda2d67e4a481758f34c4cbe/css/v4/bookmark.css)
- [はてな匿名ダイアリーの配信CSS](https://anond.hatelabo.jp/assets/main-DhP44SnB.css)
- [GitHubのglobal CSS](https://github.githubassets.com/assets/global-0205e15f8e92a107.css)

### pixivの取得済み定義

公開HTML内の`@font-face`を調べた範囲では、以下はすべて`local(...)`です。独自フォントの配信だとは判断できません。実際の本文にどの別名がどの順序で適用されるかは、閲覧制限により未確認です。

| ファミリー | 参照先・文字範囲 |
| --- | --- |
| win-bug-omega | Segoe UI、`U+03A9`（Ω）だけ |
| en-sans | Avenir Next → Avenir → Source Sans → Noto Sans → Roboto → Segoe UI → Verdana → Neue Haas Grotesk Text |
| ja-sans | Hiragino Sans → Hiragino Kaku Gothic ProN → Hiragino Kaku Gothic Pro → Source Han Sans → Source Han Sans JP → Noto Sans CJK JP → BIZ UDGothic → Meiryo → Yu Gothic |
| kana-sans | ja-sansと同じ候補を仮名・一部の約物などに限定。例: `U+3040-309F, U+30A0-30FF, U+FF61-FF9F` |
| chs-sans / cht-sans / ko-sans | それぞれ簡体字・繁体字・韓国語用。PingFang、各地域のSource Han Sans / Noto Sans CJK、Microsoft系などの端末フォント |
| en-serif | Source Serif Pro → Source Serif → Noto Serif → Times New Roman → Georgia Pro → Georgia |
| ja-serif | Hiragino Mincho ProN → Hiragino Mincho Pro → YuMincho → Source Han Serif → Source Han Serif JP → Noto Serif JP → Yu Mincho → BIZ UDMincho Medium |
| kana-serif | ja-serifと同じ候補をkana-sansと同じ文字範囲に限定 |
| chs-serif / cht-serif / ko-serif | 各地域向けの明朝・セリフ系端末フォント |
| zhuyin-serif | `U+3105-312D, U+31A0-31BA`の注音をSource Han Serif Semibold → Simsunで表示する定義 |

サンセリフ系と明朝系の定義が同じHTMLに共存しますが、定義の存在だけで、本文が両者を混在させるとは判断できません。ja-sansの内部ではNotoが游ゴシックより前ですが、その間にメイリオなどもあり、当サイトと同じスタックではありません。出典は[pixivの公開トップHTML](https://www.pixiv.net/)です。

### Webフォントとフォールバック用の別名

| サービス・ファミリー | 定義の中身 | 適用範囲・注意点 |
| --- | --- | --- |
| X: TwitterChirp / TwitterChirpExtendedHeavy | `abs.twimg.com`のWOFF2/WOFF。前者300/400/500/700/800、後者800、swap。匿名向けHTMLではTwitterChirpのLatinサブセットも確認 | 端末フォントの別名ではない。調べたbodyのヒラギノ指定と混同しない |
| X: Geist / Vazirmatn | 同CDNのWOFF2。Geistは100〜900の可変、Vazirmatnは300/400/500/700/800、swap | 読み込み済みページ内の定義。本文への適用は未確認 |
| GitHub: Mona Sans | marketing CSSで`MonaSansVF-wdth-wght-opsz-….woff2`、200〜900、swap | 公開紹介ページ用のWebフォント。アプリ側の`Mona Sans VF`と同名ではない |
| GitHub: MonaSansFallback / MonaSansHeaderFallback | それぞれ`local(Arial)` / `local(Arial Bold)`。`size-adjust`は104.5% / 103.1%、`ascent-override`は71% / 70% | Webフォントとのメトリクス差を補正する別名 |
| Zenn: Inter | `static.zenn.studio/fonts/inter-v3-latin-600.woff2`と700、swap | 一部のUI用。本文の日本語をInterへ置き換える定義ではない |
| Slack公開サイト: NotoSansJP | `local("☺")`の後に`NotoSansJP-Regular.min-….woff2`などのURL。400/700/900 | 通常の端末Notoへの別名ではない。日本語の文字範囲を指定 |
| Slack公開サイト: Tazugane-Info-Heavy | `local("☺")`と`tazugane-info-heavy-….woff2`/WOFF、400、swap | 見出しで適用を確認。Heavyという名前でもCSS上のウェイトは400 |
| ChatGPT: OpenAI Sans | 同一サイト配下の`OpenAISans-Regular.…woff2`など。400/500/600、swap | 本文の計算済み値には含まれていなかった |
| ChatGPT: OpenAI Sans Fallback | `local(Arial)`、400/500/600。400は`size-adjust: 103.185%`、ascent 92.2614%、descent 23.3561%、line-gap 0% | ラテン・記号などの文字範囲を持つ補正用別名。日本語を補うものではない |
| Gemini: Google Sans / Google Sans Flex | `fonts.gstatic.com`のWOFF2、言語・文字範囲別に分割。Flexは280〜540、oblique 0〜10deg、stretch 92〜100%、swap | 見出し・操作部品で適用を確認。ブランド書体の配信例 |
| Gemini: Noto Sans JP | Google Fonts CSSから`fonts.gstatic.com`のフォントを参照、500、swap | 別途読み込まれる日本語フォントの定義。全体への適用は未確認 |

SlackのNotoSansJPの文字範囲は`U+3000-303F, U+3040-309F, U+30A0-30FF, U+31F0-31FF, U+FF00-FFEF, U+A0, U+4E00-9F62`で、欧文は後続候補へ分担する構成です。`local("☺")`は通常のインストール済みNotoを指す名前ではなく、その後に配信用URLが続いています。

参照した一次資料:

- [X](https://x.com/)のインライン定義と[匿名向け配信CSS](https://abs.twimg.com/x-web/x-web/assets/styles-DzvGfR5G.css)
- [GitHubのmarketing CSS](https://github.githubassets.com/assets/marketing-ad382621f67ac457.css)
- [Zenn](https://zenn.dev/)のインライン`@font-face`
- [Slackの共通CSS](https://a.slack-edge.com/bv1-13-br/rollup-style-spacesuit.eeb411cb2e9323c3.min.css)と[見出し用CSS](https://a.slack-edge.com/bv1-13-br/marketing-style-generic-typography-tazugane.4db06fff19cf1d14.min.css)
- [ChatGPTの配信CSS](https://chatgpt.com/cdn/assets/startup-v2/optimized/assets/dc9b7b243f8e.css)
- [Gemini](https://gemini.google.com/)のインライン定義と[Noto Sans JPのGoogle Fonts CSS](https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500&display=swap)

### SlackのWeb版アプリ

body、既定フォント変数`--font-family-default`、入力欄で`NotoSansJP → Slack-Lato → Slack-Fractions → appleLogo → sans-serif`を確認しました。公開紹介ページのシステム系フォールバックとは異なり、アプリは配信するNotoとLatoを優先します。特定のメッセージ本文を読んだり、文字ごとの実描画フォントを特定したりする調査は行っていません。

| ファミリー | アプリが読み込む公開CSSの定義 |
| --- | --- |
| NotoSansJP | `local("☺")`に続き`NotoSansJP-Regular.min-….woff2`/WOFFを参照。400/700/900で、900もBoldのファイルを参照。仮名・漢字・和文約物などに文字範囲を限定する |
| Slack-Lato | `local("☺")`と`lato-regular-….woff2`など。300/400/700/900、normalとitalic。400のnormalでは`U+2158`を文字範囲から外す |
| Slack-Fractions | `local("☺")`と`Slack-Fractions-….woff2`/WOFF/OTF、400、`unicode-range: U+2158`。⅘だけを補う配信フォント |
| appleLogo | `local("Lucida Grande")`、`unicode-range: U+F8FF`。Appleロゴの文字を端末フォントで補う別名 |

NotoSansJPの範囲は公開紹介ページと同じく、`U+3000-303F, U+3040-309F, U+30A0-30FF, U+31F0-31FF, U+FF00-FFEF, U+A0, U+4E00-9F62`です。英数字は後続のLatoへ分担できます。Slack-Latoのnormal 400が⅘を除外し、後続のSlack-Fractionsがその文字だけを受け持つ構成を確認しました。候補一覧を読むだけでは分からない文字単位の補正例です。

同じCSSにはSlack-Lato-v3、Lato、Slack-Lato-Mono、Slack-Roboto-Mono、Open Dyslexic、Noto Sans、Atkinson Hyperlegible Next、中国語・韓国語用NotoなどもファイルURL付きで定義されています。これらを既定本文の使用フォントとは扱いません。Slack-Roboto-Monoには罫線・ブロック要素の範囲をNotoSansMono-BoxDrawingのファイルへ割り当てる定義もあります。

アプリへ移る前の案内画面でも同じbodyスタックを確認しましたが、そこで読み込まれる旧Slack-LatoのCSSは`local(Slack-Lato)`から始まります。アプリ本体の`local("☺")`の定義とは分けて記録します。ワークスペース名・ID・専用URLは記録しません。

一次資料は、アプリから参照された[フォント定義を含むCSS](https://a.slack-edge.com/bv1-13-br/slack-kit-gantry-v2-styles.1f8258a99e0a90fd.min.css)、[appleLogoなどを含むCSS](https://a.slack-edge.com/bv1-13-br/client-boot-styles.72c140e517bc3511.min.css)、案内画面の[旧Slack-LatoのCSS](https://a.slack-edge.com/bv1-13-br/legacy-style-libs-lato-2-compressed-mac.512e5affaf7b0d38.min.css)です。

### 適用名と実体を結び付けられなかったもの

- GitHubの`Mona Sans VF`は[Primerの変数定義](https://github.githubassets.com/assets/primer-primitives-7b6f781f48ff31c6.css)で先頭にあり、bodyへの適用を確認しました。ただし、調べた読み込み先CSSではこの名前の`@font-face`を特定できませんでした。marketing CSSの`Mona Sans`のファイルがそのまま使われるとは断定しません。
- Qiitaの`YakuHanJPs`は[本文用CSS](https://cdn.qiita.com/assets/public/home-7f094118cbb9f4a9bd1271447ed172c2.min.css)で先頭にありますが、調べたHTML・読み込み先CSS・読み取り可能なCSSOMでは対応する`@font-face`を特定できませんでした。名前だけで、独自書体の配信・実際の使用を断定しません。
- Geminiの一部ボタンが参照する`Google Sans Text`も、調べた定義内では対応する`@font-face`を特定できませんでした。

### 本文以外・定義が見つからなかったもの

はてなブログの`blogicon`、QiitaのFontAwesome / Material Symbols、GeminiのGoogle Symbols / Luminous Symbolsはアイコン用として分けます。GeminiのGoogle Sans Mono / Google Sans Codeはコード向け、KaTeX_*は数式用で、gstaticのフォントURLを参照します。GitHubのmarketing CSSにはHubot Sans / Mona Sans Mono、Slackの共通CSSにはSalesforce-Avant-Garde / Salesforce-Sansや中国語・韓国語用書体もURL付きで定義されています。これらの存在から、日本語本文の書体を推定しません。

参照例: [はてなブログのservice CSS](https://cdn.blog.st-hatena.com/css/service.css?version=ad892c7f6d9ab4f9dab6b9d993a05d)、[QiitaのMaterial Symbols CSS](https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,500,0..1,-25..0)。

NHKの[BIZ UDPGothic指定を含むCSS](https://www.nhk.or.jp/toppage/parts/css/20260928/onlinetop.css)とトップHTMLから参照されたCSSでは、対応する`@font-face`を確認できませんでした。WikipediaとGoogleの今回の対象では、本文用の独自`@font-face`は確認できませんでした。未検出を、サービス全体でWebフォントを使わないという証拠にはしません。

## 当サイトの指定の評価

[現在のフォント方針](fonts.md#指定と管理場所)は`--font-sans: sans-serif`です。特定書体を優先する要件がないため、本文・見出し・UIは日英ともブラウザーのサンセリフ設定へ委ねます。主要サイトの具体的なフォント一覧に追従することや、多数派の順序を再現することは目的にしません。上記の観測結果と独自ファミリーの調査は、当サイトが同じ指定を採用するかとは分けて記録します。

Mac Chromeで利用者が提供した比較画像では、明示スタックと`sans-serif`の両方で目立つ欠けや折り返しの崩れは見られず、主に欧文・数字の文字幅が変わっていました。特定書体の再現より利用者設定を優先する判断材料とします。ただし画像から実描画フォントは断定せず、Windowsなど他の環境まで確認済みとは扱いません。

| 検討点 | 判断 |
| --- | --- |
| Helvetica Neue・Arialの優先 | 欧文の書体も利用者に委ねるため指定しない。英語ページで和文書体の英字が使われることも許容する |
| ヒラギノ・Noto・游ゴシック・メイリオの順序 | 具体的な書体を優先しないため管理しない。各OS・ブラウザー・言語・利用者の設定に応じて選ばれる |
| sans-serifとsystem-ui | 本文用のブラウザー設定を尊重するためsans-serifを使う。OSのUI書体を選ぶsystem-uiとは区別する |
| Tailwindの既定値 | 上書きを削除すると具体的な書体を含む標準スタックへ戻るため、sans-serifだけを明示する |
| 等幅フォント | font-monoやコード要素を本文用の指定で上書きしない。Tailwind標準の等幅設定を使う |
| Webフォント・独自補正 | 配信・独自ファミリー・ウェイト補正を追加しない |
| 日本語フォントのないCI | sans-serifだけでは豆腐を解消できないため、Ubuntuへのfonts-noto-cjk導入を継続する |

## 参考記事との比較

記事の推奨と各著者の検証環境を区別します。各OSの解決先が全端末で同じになるという保証や、採用数の統計として扱いません。

| 参考記事 | 主な方針・背景 | 当サイトへの適用 |
| --- | --- | --- |
| [ICS MEDIA](https://ics.media/entry/200317/) | 欧文とヒラギノを明示し、WindowsはNotoを推奨。游ゴシックはかすれの懸念から除外 | 書体を選ぶ場合の判断例として参照する。当サイトは書体選択を委ねる |
| [noteのシステムフォントの検討](https://note.com/ngsm/n/nff3cfd044e08) | Yu Gothic Mediumを先に置く明示スタックを提案。UI向けにはsystem-uiの例 | 特定ウェイト名による補正は採用しない |
| [chotのZenn記事](https://zenn.dev/chot/articles/6adfacabe8f317) | 端末フォントでよければ総称ファミリーに任せ、利用者設定を尊重する考え方 | sans-serifを採用する。ただしsystem-uiを同等とは扱わず、記事のOS別実測も普遍化しない |
| [ncaq（2019年）](https://www.ncaq.net/2019/09/09/17/44/40/) | 利用者がブラウザーで選んだ書体を具体名で上書きしない | 利用者設定を尊重する判断を参考にする。当時のOS事情を現在の保証にはしない |
| [ほたるのブログ（2024年）](https://hotaruweblog.com/font-family-ni-shiteisuru-font-ha-dore-ga-yoika.htm) | 書体が変わっても崩れない設計にして、総称ファミリーだけを指定する提案 | 書体差を許容する設計方針として採用する。sans-serifで全端末が同じ見た目になるとは説明しない |
| [s15i（2025年）](https://s15i.hatenablog.com/entry/fontSettings-2025-11) | 絵文字Webフォントの読み込みに伴う表示問題を避け、環境差を受け入れる | 単純化の考え方は参考にする。当サイトは元からWebフォントを配信していないため、その問題や速度改善を変更理由にしない |

総称ファミリーの仕様と本文でのsystem-uiの注意点は[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/generic-family#system-ui)も参照しました。当サイトの変更は、明示指定の不具合が実証されたからではなく、書体をサイト側で選ぶ要件がないという方針によるものです。

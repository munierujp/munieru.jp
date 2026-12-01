# UI・設計ガイド

ページとコンポーネントの構成、表示・操作、画像、フォント、メタ情報の設計をまとめます。
記載するソースパスとコマンドの実行場所は、リポジトリのルートを基準とします。

## レイアウト・操作の編集

- 共通ヘッダー: `app/components/AppHeader.vue`
- 共通フッター: `app/components/AppFooter.vue`
- 全ページ共通のヘッダー・ページ・フッター配置: `app/app.vue`
- 日英共通のページ構成: `app/pages/index.vue` の `<template>`
- トップページのメタ情報・構造化データ: `app/pages/index.vue`の`<script setup>`
- エラー画面のメタ情報・OGP・Xカード情報: `app/error.vue`
- 名前・プロフィール文・画像: `app/components/AppProfile.vue`
- サービスへのリンク一覧: `app/components/AppLinks.vue`
- サービス名・画像付きの共通リンク: `app/components/AppServiceLink.vue`（`ServiceLink`型の`link`を受け取る）
- 装飾画像の最適化・代替表示: `app/components/AppIconImage.vue`（SVGを維持し、ラスター画像の配信寸法・密度・形式を共通化）
- スキル一覧: `app/components/AppSkills.vue`
- 型付きのコンテンツ一覧: `app/data/*.ts`（型注釈で各型を検査）
- 作品一覧・日付順への整列: `app/components/AppWorks.vue`
- 書籍一覧: `app/components/AppBooks.vue`
- 登壇一覧: `app/components/AppTalks.vue`
- 支援先一覧: `app/components/AppSupport.vue`
- 言語選択メニュー: `app/components/AppLanguageSelect.vue`の`UDropdownMenu`
- テーマ選択メニュー: `app/components/AppThemeSelect.vue`の`UColorModeSelect`
- テーマ選択の円形表示: `app/utils/iconSelectUi.ts`（言語ボタンは`UButton square`で表示）
- 作品カード: `app/components/AppWorkCard.vue`
- 書籍カード: `app/components/AppBookCard.vue`
- 登壇カード: `app/components/AppTalkCard.vue`
- 装飾アイコン: Nuxt UIの`UIcon`を直接使い、ローカルのLucide・Simple Iconsを参照します（例: `i-lucide-globe`・`i-simple-icons-github`）。用途の読み上げ名は親のリンク・ボタンへ指定し、アイコン自体は`aria-hidden="true"`にします。
- アイコンだけのリンク: `app/components/AppIconLink.vue`（`href`・`label`・Iconify名の`icon`を必須で指定）。`UButton`の`icon`プロパティで表示し、`ui.leadingIcon`で24pxを維持します。
- 動的に選ぶアイコン名の型: `app/types/IconName.ts`。`nuxt.config.ts`でVue・TSの名前を走査して同梱し、実行時のアイコン取得と外部APIフォールバックは無効にします。
- 共通の部品テーマ: `app/app.config.ts`。Nuxt UIの公式設定で中立色のボタン・操作領域・円形ボタンを指定し、通常のボタン・カード・メニューの角丸や操作時の装飾は標準テーマを使います。
- 配置・余白・文字サイズ・レスポンシブ: 各コンポーネントのTailwindクラス。カードは`UPageCard`の標準スロットとスタイルを使い、画像寸法や補助リンクの重なりだけを各コンポーネントで調整します。
- 配色: `app/app.config.ts`の`ui.colors`でNuxt UI標準のcyan・zincを選びます。背景色・文字色の具体値は独自定義しません。
- ページ幅・左右の余白: Nuxt UI標準の`UContainer`を使います。本文フォントは`assets/style/main.css`の`--font-sans`で指定し、本文の行間はTailwind標準の1.5を使います。部品ごとの行間は各コンポーネントで調整し、背景・文字色はNuxt UIの標準スタイルへ任せます。
- スタイルの入口: `assets/style/main.css`はTailwind・Nuxt UIのimport、本文フォントのテーマ設定、共通の折り返し設定です。リセットはPreflight、カード全体の主リンクは`UPageCard`を使います。
- ファビコン・サイトの静的生成: `nuxt.config.ts`
- OGP画像の描画: `scripts/generate-ogp.ts`（Takumiの公式Node APIでPNGへ直接出力。通常のサイトビルドから分離）

HTMLをJavaScript文字列として編集する必要はありません。
各カードはデータをpropsで受け取り、`UPageCard`のプロパティとスロットで用途ごとの表示を組み立てます。`:as="{ root: 'article', title: 'h3' }"`でカードと見出しの要素を指定します。作品・登壇のtitleスロットは原題の言語属性や公開終了バッジのために使い、見出し自体の描画は`UPageCard`に委ねます。
`app/pages/index.vue`はセクションの配置とトップページのメタ情報・構造化データの登録を担当し、各セクションのコンポーネントがデータの読み込み・並び順・操作を管理します。コンテンツの言語別の表示文はTSの各項目へまとめ、表示側で`locale`に対応する値を取得します。見出し・操作ラベル・プロフィールは翻訳辞書と`t()`を使います。`@nuxtjs/i18n`がこの1ページから日本語・英語のルートを生成します。
`AppProfile`の名前・プロフィール本文と`AppFooter`の著作権表記は、`i18n/locales/ja.json`・`i18n/locales/en.json`で管理します。表示構造は各コンポーネントのテンプレートで編集します。
共通の外枠は1種類だけなので、Nuxtの推奨に従い`app/app.vue`にヘッダー・`NuxtPage`・フッターを直接配置します。`NuxtLayout`と`app/layouts/`は使用しません。本文の`main`は各ページのルートに置きます。新しい表示ページも`app/pages/`へ追加し、ルートを`main`にします。余分なラッパー要素を増やさず、Nuxtの単一ルートの規約を満たすためです。別の外枠が必要になった場合にレイアウト機能の導入を検討します。
作品・書籍・登壇カードは項目ごとに内容が異なるため、propsでデータを受け取ります。

## Nuxt UIの構成

外部リンクの`rel`はNuxt／Nuxt UI標準の`noopener noreferrer`に任せ、個別には指定しません。別タブから元ページへの操作を防ぎ、リンク先へ参照元を送りません。

`app/app.config.ts`は配色・ボタン・セクション・カード・バッジ・選択メニューの設定を`defineAppConfig`内の`ui`へ直接記述し、各項目の前に用途のコメントを置きます。設定は`defineAppConfig`を通じて型検査します。定数への切り出しをせず、Nuxt UIのESLint連携が配色やテーマ内のクラスを読み取れる形を維持します。グリッドは標準設定を使い、`app/app.config.ts`での上書きは設けません。

- ボタン・バッジの色・サイズ・形は`app/app.config.ts`へ置きます。サービス名・画像付きの外部リンクは`AppServiceLink`内で`UButton`を使い、画像URL・名前の言語属性・改行抑止・別タブ設定をまとめます。リンク一覧と支援先一覧は、データの取得・翻訳・表示条件・並び順・一覧の配置を担当します。その他のボタン・バッジには`UButton`・`UBadge`を使います。
- 作品・書籍・登壇は`UPageCard`を直接使い、`:as="{ root: 'article', title: 'h3' }"`でカードと見出しの要素を指定します。作品はheader内に作品アイコンと右上のGitHubリンクを配置し、その下に日付・題名・説明を表示します。書籍・登壇は表紙を上部に配置します。登壇の表紙は最大幅576pxに制限します。
- 言語は言語切り替えアイコン、テーマは状態アイコンを表示する44pxの円形トリガーです。言語は`UButton`からリンクのメニューを開き、テーマはセレクトの文字・下向き矢印を隠します。選択肢には文字を表示します。GitHub・Xへのアイコンリンクも円形です。
- テーマの状態アイコンは`iconSelectUi.leadingIcon`で`text-default`を指定し、言語アイコンと同じ色にします。ライト／ダークのどちらでも通常の文字色に追従させ、円形トリガー内で識別しやすくします。
- 言語・テーマの選択やメニュー項目の操作は、ブラウザで確認します。
- フォントは端末搭載の書体を使うため自動フォントだけを無効にします。テーマ選択はNuxt UIのColor Mode連携を使い、メニュー用のLucideアイコンはローカルにバンドルします。

### ページ遷移の通知

`app/app.vue`の`NuxtRouteAnnouncer`で、クライアント側のページ遷移に伴うタイトルの変更を支援技術へ通知します。標準の`polite`設定を使い、見た目やキーボードのフォーカスは変更しません。言語選択は通常のページ読み込みのため、この通知の対象にはなりません。

### フッター

`AppFooter`内の`UFooter`は標準の配置を使います。`lg`以上では著作権表記を中央、XアカウントとサイトのGitHubリポジトリへの円形アイコンリンクを右側へ配置します。狭い画面ではリンクを上段、著作権表記を下段にして、どちらも中央へ配置します。リンクには日英の読み上げ名・ツールチップを付け、別タブで開きます。XのURLは公開設定の`X_URL`を参照します。`shared/utils/site.ts`で、メタ情報にも使う固定の`X_ID`から生成します。

### プロフィールのレイアウト

`AppProfile`は`UPageHero`のtitle・descriptionスロットと画像用の標準スロットを使います。名前は見出しにせず`p`とし、サイト名の`h1`と役割を分けています。画面幅にかかわらず、画像・名前・自己紹介の順で縦に並べます。`UPageHero`の標準の文字サイズ・中央揃えを使い、画像を`order-first`で先頭へ移動します。上下の余白だけは各ブレークポイントで`py-12`に抑えます。画像は背景や枠を付けず円形で表示し、画像形式の選択と生成は`NuxtPicture`の標準設定へ任せます。

### 登壇カードのリンク

スライドの表紙と発表タイトルを主に見せるため、カード全体のリンク先はSpeaker Deckの資料ページです。イベント名（英語の参考訳を含む）はイベントページへの独立したテキストリンクにします。補助リンクを全体リンクより手前に配置し、キーボードでも別々に操作できます。両方とも別タブで開きます。

### 一覧セクション

リンク・スキル・作品・書籍・登壇・支援は`UPageSection`を使い、見出しを`title`、一覧や操作を`body`スロットへ渡します。見出しの文字サイズ・太さ・中央揃えは標準テーマを使います。幅・余白・見出し幅に沿う下線・リンクなどの一覧の中央配置は`app/app.config.ts`の`ui.pageSection`で一括調整します。各コンポーネントはデータと本文を担当します。

### ヘッダー

`AppHeader`は`UHeader`の背景・下線・追従を使用します。サイト名は`left`スロットの`h1`内に`NuxtLinkLocale to="index"`で表示し、各言語のトップへリンクします。404画面からも同じリンクで戻れます。ナビゲーションがないためメニューの開閉ボタンは表示しません。言語のトリガーには現在の言語を含む読み上げ名、テーマのトリガーには用途を示す固定の読み上げ名を付け、スマホでも44pxの操作領域を保ちます。

サイト名の文字サイズはTailwind標準の`text-base`（`1rem`）とし、利用者の既定文字サイズに比例して拡大させます。画面幅だけを基準に文字サイズを抑える指定は使わず、拡大時はヘッダーの折り返しを許容します。

### カード一覧のグリッド

作品・書籍・登壇は`UPageGrid as="ul"`と`li`で一覧を構成します。列数とカード間隔はNuxt UIの標準設定を使い、独自の上書きはしません。標準では1列・`sm`以上で2列・`lg`以上で3列となり、間隔は`gap-8`です。

## 表示・操作

プロフィール・リンク・全作品・書籍・登壇・OGPは、ビルド時のHTMLに含めます。
トップページはJavaScriptが無効でも内容とリンクを閲覧でき、画像はすべて同じサイトから配信します。404の専用表示にはJavaScriptを使います。
作品は公開日の新しい順に全件を常時表示します。分類による絞り込みの再検討は[Issue #447](https://github.com/munierujp/munieru.jp/issues/447)で扱います。
外部リンクは通常のリンクとして開き、内部リンクはJavaScriptが有効ならNuxtのクライアント遷移を使います。どちらもJavaScript無効時には通常のページ移動ができます。

テーマはシステム・ライト・ダークから選択でき、ブラウザへ保存します。
保存できない環境ではそのページ内で切り替えます。システム選択時はOS設定の変更にも追従します。別タブで選択されたテーマは再読み込み時に反映します。
`UColorModeSelect`と、Nuxt UIが自動登録するNuxt Color Modeが、初期描画前の適用・OS追従・保存を担当します。localStorageの保存キーは標準の`nuxt-color-mode`を使い、独自指定しません。
静的HTMLでは保存値が分からないため、`AppThemeSelect`内の`UColorModeSelect`はクライアント初期化まで無効なシステム選択のフォールバックを表示します。読み上げ名は日本語で「表示モードを選択」、英語で「Select appearance」に固定し、現在値の管理は公式コンポーネントへ任せます。
言語選択は`AppLanguageSelect`、テーマ選択は`AppThemeSelect`へまとめ、`AppHeader`は配置を担当します。ヘッダーをコンパクトに保つためトリガーは文字を省いた円形アイコンとし、44pxの操作領域を確保します。選択肢はメニュー内で文字を表示します。言語は`UDropdownMenu`と`UButton square`、テーマは`UColorModeSelect`と`app/utils/iconSelectUi.ts`で表示します。言語の選択肢は`useSwitchLocalePath()`が生成したURLへのリンクとし、別タブで開く・URLをコピーする操作にも対応します。閉じたメニューの選択肢は初期HTMLには出力されないため、言語版の通知は引き続きhreflang・サイトマップで行います。
[Googleの多言語サイト向け推奨](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites?hl=ja)に合わせ、ブラウザ言語やCookieから言語を推測して自動転送しません。`detectBrowserLanguage: false`とし、`/`は日本語、`/en/`は英語を表示します。言語の変更は利用者の操作によるURL切り替えに任せ、リロード後もそのURLの言語を維持します。各言語のURLはcanonical・hreflang・サイトマップで検索エンジンへ伝えます。
メニューの開閉・キー操作・フォーカス管理はライブラリへ委譲します。
アクセント色と本文色はNuxt UI標準のcyan・zincです。`app/app.config.ts`でパレットを選びます。各セクションの見出しは中央揃えにし、見出し幅に沿う下線を付けています。リンク・スキル・支援の一覧も中央に配置し、カード内の配置は維持します。セクション見出しは本文と一緒にスクロールし、画面上部には固定しません。作品・書籍・登壇は日付の新しい順で固定表示します。

## フォント

本文・見出し・UIには端末に搭載されたフォントを使います。`assets/style/main.css`のTailwind標準テーマ変数`--font-sans`を`sans-serif`にし、日英ともブラウザーのフォント設定を尊重します。端末ごとの書体・改行の違いを許容する方針と表示確認の観点は[フォントの設計方針](fonts.md)を参照してください。ウェブフォントの取得や配信は行いません。

書体・文字幅・改行位置は端末によって異なります。文字サイズと行間、折り返せるレイアウトで読みやすさを保ちます。本文や各部の配置はコンポーネントのTailwindクラス、部品の外観は`app/app.config.ts`のテーマで調整します。

カード説明・通常ボタン・言語とテーマのメニュー項目は`text-base`（`1rem`）、カードの分類・日付とフッターの著作権表記は補足情報として`text-sm`（`0.875rem`）を使います。ブラウザの既定文字サイズが16pxの場合、それぞれ16px・14pxに相当します。通常ボタンとテーマの選択肢は`lg`の文字サイズだけを上書きし、アイコンや余白の寸法を保ちます。言語・テーマのトリガーは44pxの円形アイコンを維持します。見出しとバッジは標準の文字サイズを使います。

共通の折り返しは`assets/style/main.css`のbaseレイヤーで`html`に`word-break: auto-phrase`と`overflow-wrap: anywhere`を指定し、子要素へ継承します。ブラウザーが各要素の`lang`に応じて日本語の文節を判定し、英語ページ内の日本語原題にも適用します。英語には通常の単語単位の折り返しを使います。未対応ブラウザーでは`auto-phrase`を無視して通常の折り返しを維持し、長いURL・連続文字などが幅に収まらない場合は`anywhere`で途中改行を許容します。ブラウザーの実験フラグや追加のJavaScript依存は使いません。自動判定なので固有名詞の途中改行を完全には防ぎません。既存の`text-balance`・`text-pretty`や、ボタンなどの改行抑止は維持します。[Chromeの文節改行の説明](https://developer.chrome.com/blog/css-i18n-features?hl=ja)を参照してください。

和欧間の間隔は同じbaseレイヤーの`html`に`text-autospace: normal`を指定し、全体へ継承します。「オタク兼ITエンジニア」「Chrome拡張機能」などの日本語と英数字の境界に自動アキを設け、英語ページ内の日本語原題にも適用します。言語別の適用・解除は設けません。普通の英文の文字間は変わらず、英語ページの文章に混在する日本語も対象になります。日付の`time`は除外せず、本文中の日付と同様に日本語と数字の境界へ自動アキを設けます。本文や既存の半角スペースは変更せず、未対応ブラウザーでは従来の文字間を維持します。コード表示や入力欄は現状ありません。追加する際は自動アキの除外を検討します。文字幅が変わるため、文節改行と併用した改行位置やカードの高さも確認します。[CSSの自動アキの仕様](https://drafts.csswg.org/css-text-4/#text-autospace-property)を参照してください。

約物詰め（`text-spacing-trim`）は対応状況と具体的な表示上の必要性を確認してから再検討します。文字の上下余白（`text-box-trim`）、テーマや言語による書体の切り替え、`palt`の全体適用は、現在の配置や文字幅を変える必要性が確認できていないため採用しません。

## 画像の最適化

プロフィール画像・書籍の表紙・登壇資料の表紙は`NuxtPicture`で表示します。
元画像は`public/`へ置き、画像のパスを指定してください。事前の変換は不要です。
`@nuxt/image`のIPXプロバイダーが、ビルド時に表示幅・1倍/2倍の画面密度に応じたWebP画像とPNG・JPEGのフォールバック画像を`.output/public/_ipx/`へ生成します。画面密度はNuxt Image標準の`[1, 2]`を使い、各コンポーネントの`densities`指定は省略します。
画像形式は`NuxtPicture`の標準設定に任せ、WebPを優先します。フォールバックは元画像に応じてPNG・JPEGになります。圧縮による劣化を抑えるため、品質設定は100を維持します。WebP・JPEGの可逆圧縮を保証する設定ではありません。ブラウザは対応する形式と表示幅・画面密度に合う画像候補を選びます。
公開後の画像変換サーバーや外部画像サービスは使用しません。
IPXの生成URLには元画像の拡張子が残るため、NetlifyではWebPの実データもPNG・JPEGとして配信される場合があります。`netlify.toml`で、現在のIPXプロバイダーがWebP変換を明示する`/_ipx/f_webp&*/*`だけに`Content-Type: image/webp`を指定します。元画像やPNG・JPEGのフォールバックには適用しません。画像プロバイダーや生成URLの形式を変更する場合は対象パターンも確認し、実際のレスポンスヘッダーはDeploy Previewで検証します。別のホスティングへ移行する場合も、実形式に合うヘッダーで配信されることを確認してください。
`NuxtPicture`のクラスは外側の`picture`へ付くため、内側の`img`の表示クラスや`fetchpriority`は`img-attrs`で指定します。
サービス・スキル・作品の装飾アイコンは`AppIconImage`で配信し、内部の`UAvatar`が画像の読み込み失敗を処理します。作品は分類アイコン、サービス・スキルは白背景・角丸の空の領域へ切り替え、画像の表示領域を保ちます。SVGは元の形式を維持し、ラスター画像は画質100のWebPを1倍・2倍で静的生成します。通常のアイコンは24px、作品は画面幅の10%を基準に48〜66pxで連続的に拡大します。対応するWebPの生成幅は通常24px・48px、作品48px・64px・66pxと、それぞれの2倍で、縦横比を維持します。ICOは最大解像度の画像をPNG化して`public/`へ置きます。ファビコンは元の形式で配信します。
品質は`nuxt.config.ts`の`image`、表示幅はコンポーネントのCSSで指定し、配信用画像の候補と表示寸法は`sizes`に記述します。画像のブレークポイントはNuxt Imageの標準値を使い、独自の`mobile`・`tablet`は定義しません。

プロフィール画像は`clamp(112px, 25vw, 260px)`、書籍表紙は`clamp(96px, 20vw, 128px)`で、画面幅に応じて最小〜最大サイズの間を連続的に変化させます。作品アイコンは`clamp(48px, 10vw, 66px)`です。CSSの最小値・画面幅に対する割合・最大値を変える場合は、`sizes`の固定幅・`vw`指定・切り替え境界も一緒に更新してください。中間サイズの配信候補も静的生成し、ブラウザが表示幅と画面密度に応じて選びます。
登壇表紙は`NuxtPicture`のまま、表示幅の上限を576px、画面幅1024 CSS px以上では336pxに揃えます。CSSと`sizes="100vw sm:576px lg:336px"`を合わせ、既存の品質・画面密度・画像形式の設定で生成します。画像欄はカード幅へ広げ、上限より狭い表紙は中央に配置します。

表紙の上限はブラウザの既定文字サイズには連動させず、本文・操作ラベルの文字拡大は維持します。既定文字サイズ20px・画面幅1600pxでは、従来420pxだった表紙が336pxになります。画像の解像度上限による縮小を画像欄側で防ぐため、幅639pxではエアコンの表紙が568pxから575pxへ広がります。いずれも欠けやはみ出しがないことを確認して許容します。配信用画像の実際の解像度は元画像が上限です。

プロフィールは優先して読み込み、書籍・登壇の表紙は遅延読み込みを維持しています。

## 検索・共有用のメタ情報

`nuxt.config.ts`が全ページ共通の固定メタ情報、`app/pages/index.vue`がトップページの著者・メタ情報・構造化データ、`app/error.vue`がエラー画面のメタ情報を担当します。

- `@nuxtjs/sitemap`がページを自動検出し、Nuxt I18nの言語設定に従ってサイトマップを生成します。`app/pages/`へ静的なページを追加する場合は、サイトマップへの手動登録は不要です。`/sitemap_index.xml`が入口で、`/__sitemap__/ja-JP.xml`・`en-US.xml`に各言語の正規URLと相互参照を出力します。
- `@nuxtjs/robots`がビルド時に`robots.txt`を生成し、Sitemapモジュールとの連携で公開先のサイトマップURLを記載します。
- トップページのHTMLの言語属性・canonical・hreflangは`useLocaleHead()`で登録します。トップページのHTMLの`lang`はNuxt I18nの`language`に従い、日本語版は`ja-JP`、英語版は`en-US`です。エラー画面の`lang`は`app/error.vue`で現在の`locale`に合わせて`ja`・`en`を設定し、canonical・hreflangは登録しません。`x-default`は既定言語の日本語ページ（`/`）を指し、入口URLへの独自の上書きは行いません。
- 検索・共有用のタイトルとヘッダーのサイト名は、日本語で「ムニエル OFFICIAL SITE」、英語で「Munieru OFFICIAL SITE」です。トップページのページタイトルはサイト名だけ、エラー画面は`titleTemplate`で「ページ名 | サイト名」とします。日英とも半角の`|`の前後に半角スペースを入れます。英語版プロフィールは「Munieru」を主表示、「ムニエル」を補足にします。サイト名・説明文は`i18n/locales/*.json`の`nuxtSiteConfig.name`・`nuxtSiteConfig.description`で定義し、Nuxt Site Configの多言語連携を通じてヘッダー・メタ情報・構造化データで共有します。
- 通常のページタイトル・説明とOGP・Xカードのタイトル・説明・画像・画像の説明は、各画面でNuxt標準の`useSeoMeta()`1回へまとめます。共有用のラッパーは設けず、登録される項目を各画面で直接確認できる形にします。値はref・getterで渡して言語切り替えに追従させ、各画面のsetupから同期的に登録します。検索除外の`noindex, nofollow`はエラー画面だけに指定し、共通設定の初期値との二重定義はしません。共有画像は日本語版が`public/ogp.png`、英語版が`public/en/ogp.png`（どちらも1200×630pxのPNG）で、共有元のページの言語に合わせて選びます。画像内の名前を日本語では「ムニエル」、英語では「Munieru」と表示するため、日英2枚を維持します。Xカードは`summary_large_image`を使います。文字はTakumiでmacOSのヒラギノ角ゴシックW9・W6・W3を描画します。生成方針と再生成手順は`docs/ogp.md`、Node.jsでの再生成は`npm run generate:ogp`で実行します。書き出しスクリプトは`scripts/generate-ogp.ts`にあります。
- 著者名と構造化データの人物名・サイト名は表示言語に合わせます。英語版では`Munieru`を主表記にし、`Person.alternateName`に日本語表記を残します。日本語版では主表記と別名を逆にします。サイト名の翻訳は各言語の`WebSite.name`で表し、`WebSite.alternateName`は指定しません。
- [Google検索のサイト名](https://developers.google.com/search/docs/appearance/site-names?hl=ja)はドメインまたはサブドメイン単位で扱われ、サブディレクトリ別の指定には対応していません。言語別のサイト名設定は、検索結果での言語別表示を保証するものではありません。
- 言語別の`WebSite`のURL・ID・サイト名・説明・言語と翻訳関係は`nuxt-schema-org`の標準生成に任せます。型付きAPIで`ProfilePage`と共通の`Person`を定義し、人物のIDと人物への参照は明示します。`Person.description`には画面に表示する`profile.summary`を再利用し、各言語の人物説明を出力します。公開アカウントとの対応は`app/data/serviceLinks.ts`から取得します。
- 構造化データはモジュールの標準設定を使い、本番では各URLの初期HTMLへ出力します。画面内で言語を切り替えてもJSON-LDは更新せず、対応するURLを直接取得した際にその言語のデータを返します。
- 公開URLは`BASE_URL`から`i18n.baseUrl`へ指定し、Nuxt Site Configの標準連携で共有します。`site.url`には重複して指定しません。SEO用の画像の絶対URLはNuxt Site Configの`withSiteUrl()`で組み立て、ページの正規URLはNuxt I18nへ任せます。

### 説明文と掲載内容の整合

トップページの`nuxtSiteConfig.description`は、ITエンジニアのムニエルがウェブアプリ・Chrome拡張機能などを個人開発していることと、サイトで読める内容を日英で伝えます。`profile.summary`・`profile.development`、作品・書籍・登壇データ、サービスリンクと照合し、次の方針にしています（[Issue #472](https://github.com/munierujp/munieru.jp/issues/472)）。

| 項目 | 判断と理由 |
| --- | --- |
| サイト名・タイトル・著者名 | 現行の名義と一致するため維持。活動の説明はdescriptionで補い、タイトルへ語句を詰め込まない |
| description | ITエンジニア・個人開発を明記し、作品の例としてウェブアプリ・Chrome拡張機能を挙げる。ライブラリ・CLIもあるため、例示を全作品の分類とは扱わない |
| 書籍・ブログの表現 | 書籍データは技術同人誌への章の寄稿、ブログは外部へのリンクなので、「技術同人誌への寄稿」「ブログ・SNSへのリンク」と伝える |
| 居住地・出身地・趣味 | 本人紹介として画面に残し、ページの目的と掲載内容を短く伝えるdescriptionには列挙しない |
| OGP・Xカード | 通常のdescriptionと同じページを紹介するため、言語ごとに同じ説明文を共有。タイトル・言語別画像・画像の説明・カード形式は維持する |
| 構造化データ | 本人の紹介が中心なのでProfilePage・Personを維持。WebSite・ProfilePageの説明はサイト説明に追従し、Personの説明は人物紹介の`profile.summary`を再利用。職業・居住地・作品などの専用プロパティは、今回の説明の整理のためには増やさない |
| キーワード | 活動を伝える語句は自然な説明文に含め、`meta name="keywords"`は追加しない。Google検索ではインデックス登録・ランキングに利用されず、他の対象サービス向けにも今回追加する用途を確認していない |

[Googleのメタタグの説明](https://developers.google.com/search/docs/crawling-indexing/special-tags?hl=ja)をキーワード指定の判断に、[スニペットの指針](https://developers.google.com/search/docs/appearance/snippet?hl=ja)をdescriptionの編集に使います。Googleが説明文をそのまま表示する保証はなく、検索内容や端末の幅によって表示内容・長さは変わります。固定の文字数を満たすために語句を列挙せず、日英で同じ事実を自然に伝えます。

OGPの説明は[Open Graphの仕様](https://ogp.me/#optional)に沿った短い要約を共用します。構造化データは[GoogleのProfilePageの指針](https://developers.google.com/search/docs/appearance/structured-data/profile-page)に照らして本人・表示内容との整合を保ち、項目の追加で検索順位やリッチリザルト表示を保証するものとは扱いません。説明文だけの変更ではOGP画像の再生成は不要です。

## ホーム画面用の名前

ホーム画面への追加用には、日本語「ムニエル」、英語「Munieru」を使います。検索・共有用のタイトルとヘッダーのサイト名は変更しません。
トップページの`useHead()`で、現在の言語に対応する`/manifest/ja.webmanifest`または`/manifest/en.webmanifest`を登録します。iPhone Safariでは、SPAで日本語から英語へ切り替えた直後はホーム画面用の名前が日本語のまま残り、リロード後は英語になるとの実機報告があります。Apple用タイトルメタタグの動的更新でも改善しなかったため、言語リンクはNuxt標準の`external: true`で通常のページ読み込みを行い、切り替え先のHTMLとManifestを読み直します。同一サイト内でも内部ルーターを使わず遷移させるための指定です。言語切り替え時にはページ全体を読み込み、ページ内の一時的な状態は引き継ぎません。

名前は`i18n/locales/*.json`の`site.name`を再利用し、`server/routes/manifest/[file].get.ts`でManifestの`name`・`short_name`へ設定します。`nuxt.config.ts`の`nitro.prerender.routes`で日英を静的生成するため、公開時のサーバー処理は不要です。起動先の`start_url`は日本語`/`・英語`/en/`、`display`は`browser`とし、既存の192pxアイコンを使います。

[Web App Manifest](https://web.dev/learn/pwa/web-app-manifest)を標準の設定方法として使い、効果が確認できなかった`apple-mobile-web-app-title`は追加しません。iOS 26以降は追加時の「Webアプリとして開く」を利用者が選択でき、起動方法はその選択にも従います（[WebKitの説明](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)）。

変更時は生成HTMLのManifestリンクとJSONの名前・言語・起動先、既存のタイトル・OGP・canonical・hreflangを確認します。実機ではiOS Safari・Android Chromeから日英それぞれを新規追加し、追加時の名前・アイコン下の省略・起動先を確認します。OS・ブラウザ・端末・表示設定と、iOSの「Webアプリとして開く」の選択を記録し、未確認の条件は確認済みと扱いません。

## 存在しないURL

存在しないURLは、URLを変えずに404画面を表示します。`app/error.vue`が`UApp`・共通ヘッダー・`UError`・共通フッターを配置し、表示中の言語だけで案内します。`UError`は標準で`main`を出力し、サイト名の`h1`に続くエラー見出しは`h2`にします。表示用データにも実際のステータスを保持し、「404エラー」と重複する数値だけの表示は`ui.statusCode`で隠します。戻るボタンは1個とし、文言はNuxt UI標準の翻訳に任せます。`UError`標準のエラー解除・遷移機能で各言語のトップへ戻します。予期しないエラーでも内部の詳細を公開せず、汎用の案内を表示します。
`app/pages/[...slug].vue`で未知のパスを受け取り、404エラーを返します。このキャッチオールページもNuxt I18nが日英のルートへ展開するため、404画面の言語選択でもパス・クエリ・フラグメントを保ったまま言語別URLへ切り替えられます。エラー状態を持ち越さないよう、エラー画面の言語リンクは`external`を指定して通常のページ読み込みで遷移します。
404専用の謝罪するキャラクターの透過画像は`public/404.png`へ置き、`NuxtImg`で144px・1倍/2倍密度のWebPを生成します。案内文と重複する装飾画像なので、代替テキストは空にします。
エラー画面にもOGP・Xカードのタイトル・説明・画像を設定します。タイトルは「ページ名 | サイト名」、説明は表示中の案内文、画像はトップページと同じ言語別OGP画像を使い、言語切り替えに追従します。検索対象にはせず、`noindex, nofollow`を維持します。静的配信する404では、これらの言語別メタ情報はJavaScript実行後に登録します。初期HTMLに専用のタイトル・案内・OGPを出すための独自生成処理は追加しません。
Nuxtが標準生成する`.output/public/404.html`をSPAフォールバックとして使います。実験的な`experimental.prerenderErrorPages`は有効化せず、英語用HTMLの事前描画・生成エラーの許可・ペイロードのパス削除も行いません。JavaScript無効時には専用のエラー案内を表示しない制約を受け入れ、実験的機能を使わない方針を優先します。JavaScript実行後はアクセスしたURLに応じて日本語・英語の404を表示し、未知のパス・クエリ・フラグメントを維持します。
Netlifyは標準の404 HTMLをHTTP 404として配信します。`public/_redirects`には言語別404のルールを置かず、ドメインの301転送だけを残します。トップへの自動転送もしません。Netlify固有の配信はDeploy Previewで確認します。
404だけで使う画像はクローラーが通常ページから検出できないため、`nitro.prerender.routes`へ144px・288pxのWebPのURLを指定して生成します。専用の画像生成スクリプトは設けず、Nuxt Imageの標準機能を使います。

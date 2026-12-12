# 開発・検証ガイド

環境構築、ビルド、型チェック、リンター、公開設定の手順をまとめます。
記載するソースパスとコマンドの実行場所は、リポジトリのルートを基準とします。

## 必要な環境

Node.jsと`@types/node`はメジャー・マイナーバージョンを揃えます。現在はNode.js 26.6.0（`.nvmrc`）と`@types/node` 26.6.6です。`engines.node`も26.6.0に完全固定しています。
更新時は、対応する型定義が公開されているNode.jsを選び、`.nvmrc`・`engines.node`・`@types/node`を一緒に更新してください。パッチバージョンは一致不要です。
nvmを使う場合は、以下でプロジェクト用のバージョンに切り替えます。

```sh
nvm install
nvm use
```

```sh
npm ci
npm run prepare
```

`.npmrc` でインストール時のスクリプト実行を無効にしているため、Nuxtの準備は明示的に実行します。
`npm run dev` やビルドでもNuxtの生成ファイルは準備されます。

## npm scripts

利用できるコマンドは`npm run`で一覧表示できます。各コマンドの用途・前提条件は本ガイドと[OGP画像の生成](ogp.md)を参照してください。`package.json`のscriptsの並び順は、`eslint-plugin-package-json`の推奨設定に従います。スクリプトを追加・変更するときは、関係するガイドも更新してください。

## ローカル開発

```sh
npm run dev
```

`http://localhost:3000/` で確認できます。
Vue・CSS・データを保存すると、開発画面に反映されます。
別のポートを使う場合は `npm run dev -- --port 3001` などで指定します。

## ビルド・検証・プレビュー

```sh
npm run lint
npm run typecheck
npm run generate
npm run preview
```

`npm run build`は`nuxt build`、`npm run generate`は`nuxt generate`を実行します。
Netlifyへの静的公開とローカルプレビューには、事前描画する`npm run generate`を使います。
公開するファイルはNuxt標準の `.output/public/` に出力します。Netlifyにも同じコマンド・出力先を `netlify.toml` で指定しています。
Nuxtが互換用に作成する`dist`は、この出力先へのリンクです。生成物としてGit管理・型チェックから除外します。
本番用のNodeサーバーやAPIは不要です。

`npm run preview`はNuxt標準の`nuxt preview`で生成済みのサイトを配信します。
この静的構成では内部で`serve`を使うため、起動時の自動取得を避ける目的で開発用依存に固定しています。
先に`npm run generate`を実行してください。変更後は再生成してプレビューを再起動します。
開発サーバーと同時に使う場合は、`PORT=4175 npm run preview`などで別のポートを指定してください。
起動時に表示されるURLを開きます。
編集しながら確認する場合は、自動反映される`npm run dev`を使います。
Netlify固有の転送ルールは`public/_redirects`で管理し、NetlifyのDeploy Previewで確認します。

### Deploy Previewの検索除外

Deploy Previewの検索除外は、[Netlifyが標準で付与する`X-Robots-Tag: noindex`レスポンスヘッダー](https://docs.netlify.com/deploy/deploy-types/deploy-previews/#keep-deploy-previews-out-of-search-indexes)に任せます。この用途だけのメタタグ・ヘッダー設定や、環境別の独自処理は追加しません。これはNetlifyで配信するDeploy Previewの機能であり、ローカルの`npm run preview`には同じヘッダーは付きません。

プレビューでも、トップページのcanonicalは本番の言語別URL（日本語は`https://munieru.jp/`、英語は`https://munieru.jp/en/`）を指します。canonicalによる正規URLの通知と、`noindex`による検索除外は役割が異なります。検索除外の確認では、HTMLのメタタグだけでなく、Deploy PreviewのHTTPレスポンスに`X-Robots-Tag: noindex`が含まれることをブラウザの開発者ツールなどで確認してください。本番ではDeploy Preview用の検索除外を適用しません。

### 静的404の確認

404はNuxt標準の`404.html` SPAフォールバックを使います。実験的な`prerenderErrorPages`、英語専用404の事前描画、生成時の404エラーを許可するフックは使いません。`npm run generate`のエラーは通常どおり確認し、終了コードと生成結果で成功を判断します。

生成済みサイトの未知URL（例：`/missing/`・`/en/missing/`）で、JavaScript実行後に各言語の案内・画像・戻るボタンが表示されること、パス・クエリ・フラグメントが勝手に変わらないことを確認します。JavaScript無効時には専用の案内を表示せず、404用の言語別OGPも初期HTMLには出しません。HTTP 404の配信はNetlifyのDeploy Previewでも確認します。

404画像は通常ページのHTMLに現れないため、[Nuxt Imageの公式の静的生成方法](https://image.nuxt.com/advanced/static-images)に従って`nitro.prerender.routes`へ1倍・2倍の画像URLを指定しています。`app/error.vue`の表示寸法や画像品質を変更した場合は、この指定も合わせて更新し、生成物とブラウザからの画像読み込みを確認してください。

## 文字サイズ・ズームの確認

ヘッダーや文字サイズ、レイアウトを変更した場合は、日本語の`/`と英語の`/en/`で以下を確認します。文字サイズ設定とページ全体のズームは別々に検証します。ズームで拡大できても、ブラウザの既定文字サイズへの追従を確認したことにはなりません（[Googleの解説](https://web.dev/articles/baseline-in-action-fluid-type)）。

| 確認項目 | 条件 | 確認すること |
| --- | --- | --- |
| 通常表示 | 既定文字サイズ16px・ズーム100%、画面幅320px・375px・1280px | 名前・本文・ボタンが欠けず、重ならない。375pxではヘッダーが1段に収まる。 |
| 文字サイズ設定 | ズーム100%・画面幅500pxを維持し、既定文字サイズを16pxから20px・32pxへ変更 | ヘッダーのサイト名が16pxから20px・32pxへ比例して拡大し、本文や操作も読める。 |
| ページ全体のズーム | 既定文字サイズを16pxへ戻し、ブラウザのズームを200%に変更 | 折り返し後も文字が欠けず、言語・テーマ・各リンクを操作できる。 |

画面幅はCSS pxで記録します。ブラウザ全体のズームでは表示可能なCSS幅も変わるため、文字サイズ設定だけを変える検証と混同しないでください。拡大時にヘッダーが2段になることは許容し、1段に収めるために文字を縮めたり、操作を隠したりしません。

サイト名はヘッダー左上の文字を確認します。プロフィールの大きな名前とは別です。必要に応じて開発者ツールの計算済み`font-size`を確認してください。ヘッダーの`text-base`は`1rem`なので、画面幅を維持した文字サイズ設定の変更にも比例します。ルートの`font-size`を一時変更する方法は切り分け用とし、最後はブラウザの設定でも確認します。確認後は既定文字サイズとズームを元へ戻します。

## GitHub Actions

PR・既定ブランチ（master）へのpush・手動実行で、以下のチェックをそれぞれ実行します。

- `.github/workflows/eslint.yml`・`secretlint.yml`・`stylelint.yml`・`markuplint.yml`・`lockfile-lint.yml`: ツールごとに独立して実行。ESLintはコード・翻訳・JSON／JSONC・package.json・YAML・TOMLを`lint:js`の1ステップで検査
- `.github/workflows/typecheck.yml`: TypeScriptの型チェック
- `.github/workflows/actionlint.yml`: GitHub Actionsの定義を静的検査
- `.github/workflows/lighthouse.yml`: 静的生成後の日英トップをLighthouseで計測し、標準レポートを保存

actionlint以外の各ワークフローは`.nvmrc`のNode.jsを使い、`npm ci`を先に実行します。
このうち`lockfile-lint.yml`はNuxtに依存しないため準備を省略し、それ以外は`npm run prepare`も実行します。
リポジトリを参照するActionsは完全なコミットSHAで固定し、コメントに完全なリリースバージョンを記載します。Dockerイメージはバージョンとdigestで固定します。権限は`contents: read`のみです。
公開はNetlify、依存更新はRenovateで行います。

生成HTML・画像・配信サーバーの結合テストは[Issue #451](https://github.com/munierujp/munieru.jp/issues/451)で管理します。

### Lighthouse CI

[Issue #449](https://github.com/munierujp/munieru.jp/issues/449)の継続計測は、`lighthouse.yml`でPR・masterへのpush・手動実行時に行います。[GoogleChrome/lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci)の公式CLI `@lhci/cli`を開発依存へ完全固定し、ロックファイルとRenovateで管理します。サイト生成・計測とも`.nvmrc`のNode.jsを使い、CIとローカルで同じ`npm run lighthouse`を実行します。独自の集計スクリプト・テストは追加しません。

[web.devの導入記事](https://web.dev/articles/lighthouse-ci?hl=ja#github-actions)に沿って、標準の`lhci autorun`で設定に応じた準備確認・計測・レポート出力を実行します。`--failOnUploadFailure`を指定し、計測だけでなく出力の失敗もCIの失敗として扱います。スコアの閾値は設定せず、記事にある失敗を打ち消す`|| echo`も付けません。設定項目は[現在の公式仕様](https://googlechrome.github.io/lighthouse-ci/docs/configuration.html)で確認します。

`npm run generate`の出力`.output/public/`をLHCI標準の静的サーバーで配信し、日本語`/`・英語`/en/`をモバイル／デスクトップの両方で各3回、合計12回計測します。GitHub Actionsのマトリクスで端末ごとにジョブを実行します。対象URLは`lighthouserc.js`で指定し、カテゴリは制限せずLighthouseの標準監査を実行します。定期実行・スコアの閾値による合否判定は当初設けません。計測・出力の失敗はCLI、保存の失敗は`actions/upload-artifact`で検知します。独自のレポート内容検証は行いません。CIのChrome起動フラグは`LHCI_SETTINGS__CHROME_FLAGS`で指定します。

ポートは`staticDistDir`の標準動作でLHCIが空きポートを選び、`url`へ差し替えるため省略します。回数の指定は省略し、LHCI既定の3回で1回の値に依存せず振れを扱います。回数を増やした場合の安定性とCI時間の評価は今後の計測結果に応じて行います。

モバイルはLighthouseの既定値、デスクトップは標準の`preset: desktop`を使います。デスクトップでは`formFactor`だけを変えるのではなく、画面サイズ・User-Agent・スロットリングもプリセットの条件に揃えます。自動監査の結果は、表示・操作・アクセシビリティの手動確認を置き換えるものではありません。

サイトは端末フォントを使うため、CIでは計測前にUbuntu標準の`fonts-noto-cjk`をインストールし、`fc-match 'sans-serif:lang=ja'`で日本語用の代替フォントをログへ記録します。Linuxの日本語フォント不足によるレポート内スクリーンショットの豆腐表示を防ぐための計測環境の準備です。フォントの変更は文字幅・改行・計測値にも影響するため、フォント導入前のレポートを性能比較の基準にせず、導入後の結果を基準にします。

LHCI 0.16.1の標準ローダーは`.ts`を設定として読み込まず、明示的な`--config`指定でもJSONとして解釈するため、`lighthouserc.js`を使います。CLI・utilsのnpm配布には設定全体の型定義が含まれていないため、`// @ts-check`によるJavaScriptの検査だけを行います。独自の型定義、上流リポジトリだけにある型のコピー、TSを読み込むための独自ローダーは追加しません。

`upload.target: 'temporary-public-storage'`で、日英それぞれの代表HTMLレポートを公式の一時公開ストレージへ送信します。PRのChecks欄では、[LHCI標準のGitHub Status Checks](https://googlechrome.github.io/lighthouse-ci/docs/getting-started.html#github-status-checks)にカテゴリ別スコアとレポートリンクを表示します。`lhci-mobile/url/`・`lhci-mobile/url/en/`・`lhci-desktop/url/`・`lhci-desktop/url/en/`の4件です。Actionsの端末別ジョブで`Publish Lighthouse reports`を開き、ログの`Open the report at ...`からも閲覧できます。サーバーの用意は不要で、[リンクを知る人は閲覧でき、数日後に自動削除されます](https://googlechrome.github.io/lighthouse-ci/docs/configuration.html#target)。

Status ChecksにはGitHub Actionsが実行ごとに発行する`GITHUB_TOKEN`を`LHCI_GITHUB_TOKEN`として渡します。追加のGitHub Appや個人アクセストークンは不要です。書き込み権限はLighthouseジョブの`statuses: write`に限定し、端末別の`githubStatusContextSuffix`で同じURLの結果が上書きされるのを防ぎます。PRではマージ結果の計測を提案元の最新コミットへ関連付けます。fork・DependabotのPRではStatus Checksの投稿を省略し、計測・一時公開・成果物保存は実行します。

CIでは先に`--upload.target=filesystem`で各ジョブの6回分のHTML・JSONと`manifest.json`を`lighthouse-reports/`へ出力し、その後`lhci upload`で代表レポートを一時公開します。公開処理が失敗しても、出力済みレポートはActionsの成果物`lighthouse-reports-mobile`・`lighthouse-reports-desktop`へ保存します。`retention-days`は省略してリポジトリの保存設定に従い、[GitHub標準は90日](https://github.com/actions/upload-artifact#retention-period)です。

スコアとLCP・CLS・TBTは各レポートで確認できます。`manifest.json`の`isRepresentativeRun`はLHCIが選んだ代表レポートを示し、カテゴリごとに求めた中央値とは異なります。一時公開は代表レポートのみ、Actionsの成果物は全実行分です。Checks欄のスコアとレポートを使ってマージ前に確認します。スコア低下の自動判定・差分表・PRへの自動コメントは追加せず、閾値未設定のStatus Checksはスコアの低下だけでは失敗しません。

ジョブの実行制限とマトリクスの失敗時動作も[GitHubの既定値](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)に任せ、`timeout-minutes`・`fail-fast`は指定しません。既定は360分・`true`で、片方が失敗すると進行中・待機中のもう片方はキャンセルされます。`if-no-files-found`の既定は警告のみの`warn`ですが、レポートが残らない成功扱いを避けるため`error`を指定します。

比較時はActions実行に紐づくコミット・ランナー・Node.js・Chromeのバージョンをジョブログ、Lighthouseのバージョン・画面サイズ・スロットリングなどをJSONレポートで確認してください。PRでは提案元ブランチとベースのマージ結果を計測します。CLIやLighthouseの版が変わる場合は、比較の基準を取り直します。保存期間を超える比較が必要なら、期限内に成果物をダウンロードしてください。`.lighthouseci/`と`lighthouse-reports/`はGitとESLintの対象外です。

ローカルではChromeを導入し、次を実行します。`npm run lighthouse`は代表レポートを一時公開し、閲覧URLを表示します。

```sh
npm ci
npm run prepare
npm run generate
npm run lighthouse
```

手元だけで保存する場合は`--upload.target=filesystem`を付けます。次はデスクトップを計測し、公開せず、モバイルの出力を残せるよう保存先を分ける例です。

```sh
npm run lighthouse -- --collect.settings.preset=desktop --upload.target=filesystem --upload.outputDir=./lighthouse-reports/desktop
```

Chromeが自動検出されない場合は、`CHROME_PATH`を指定してください。macOSの標準インストール例は次のとおりです。

```sh
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm run lighthouse
```

[koh.devの運用記事](https://blog.koh.dev/2020-10-24-lighthouse-ci/)にある複数回計測と実行条件への注意、[ZOZOの導入事例](https://techblog.zozo.com/entry/wear-web-development-lighthouse-ci)にある用途に応じた保存・可視化の選択を参考にしています。このサイトでは公式の一時公開とActionsの保存を併用し、LHCIサーバー・外部データベース・独自集計・定期通知は導入しません。

Chromeとランナーは完全固定ではなく、[Googleの説明](https://developers.google.com/web/tools/lighthouse/variability)のとおり、同じコードでも値は変動します。これはローカル静的配信のシミュレーション値で、実ユーザーの性能やNetlifyのCDN・圧縮・ヘッダー・転送ルールを検証するものではありません。表示や操作の手動確認、生成物・配信サーバーの結合テストも別途行います。

### actionlint

[公式ドキュメントで案内されているDockerイメージ](https://github.com/rhysd/actionlint/blob/main/docs/usage.md#use-actionlint-on-github-actions)を使い、ファイル指定なしの標準動作で`.github/workflows/`内の全ワークフローを検査します。actionlint自身のワークフローも対象です。Actionsの構文・式の型・ジョブ間の参照などを検査し、検出時はCIを失敗させます。Node.js・npm依存関係・Nuxtの準備は不要です。

`rhysd/actionlint`のバージョンと`sha256`のdigestを固定します。タグの参照先が変更されても、digestで指定したイメージを使います。公式イメージにはShellCheck・pyflakesも含まれるため、CIではこれらの標準連携も有効です。ダウンロード用スクリプトや独自のインストール処理は追加しません。

Renovateの標準の`github-actions`マネージャーが`uses: docker://...`を検出し、バージョンとdigestを更新します。独自の抽出設定や環境変数の注釈は不要です。[共通設定](https://github.com/munierujp/renovate-config)では、公式の`helpers:pinGitHubActionDigests`と`docker:pinDigests`でActions・Dockerイメージの固定を促します。更新PRでは公式リリースの内容・変更された参照先と全ワークフローの検査結果を確認してください。固定は、選択した配布物自体の安全性を保証するものではありません。

ローカル実行は任意とし、`npm run lint`には含めません。[公式の導入手順](https://github.com/rhysd/actionlint/blob/main/docs/install.md)に従ってactionlintを用意し、リポジトリのルートで`actionlint`を実行します。CIと揃える場合はワークフローと同じバージョンの公式イメージを使ってください。ローカルの実行ファイルを使う場合、ShellCheck・pyflakesとの連携はこれらの導入状況により異なります。

## トップページのMarkdown版

`npm run generate` は、NitroのMarkdown用ルート `/index.md` と `/en/index.md` を事前描画します。`server/utils/homeMarkdown.ts` が `server/templates/home.handlebars.md` をテキストとしてインポートし、コンテンツデータと翻訳をHandlebarsで差し込みます。テンプレートではリンク名や画像の代替テキストには `{{{linkLabel 変数}}}` を使い、角括弧とバックスラッシュをMarkdown用にエスケープします。本文やURLには `{{{変数}}}` を使います。画像は `public/` にある元画像の公開URLを使います。日英トップのHTMLの `<head>` では、`rel="alternate" type="text/markdown"` で対応するMarkdown版を、`rel="describedby"` で静的ファイルの `/llms.txt` を案内します。NetlifyのHTTP `Link` ヘッダーでも各言語のMarkdown版を案内します。

別ページのMarkdown版を公開する際は、対応する生成処理とルートを追加し、`nuxt.config.ts` の事前描画対象、HTMLの `<head>` と `netlify.toml` の案内リンク、`public/llms.txt` を更新します。ページ更新時の確認箇所は[内容の更新ガイド](content.md#markdown版の更新)を参照してください。

## TypeScriptと型チェック

Vueの処理は`<script setup lang="ts">`、共通処理は`app/composables/*.ts`で記述します。
`app/types/`で型を主な責務ごとに分け、ファイル名を型名に合わせています。`ServiceLink.ts`・`SupportLink.ts`・`Skill.ts`・`Work.ts`・`Book.ts`・`Talk.ts`がコンテンツ、`LocalizedText.ts`が対応言語ごとの表示文の型、`IconName.ts`がUIのアイコン名の型です。作品分類の補助型`WorkCategory`は`Work.ts`に置きます。テーマ選択の表示設定はNuxt UIの`SelectMenuProps`で検査し、各カードは`UPageCard`の標準スロットを直接使います。
一覧の元データは`app/data/*.ts`で編集できます。各配列は`Skill[]`・`Work[]`などの型注釈で対応する型を検査し、必須項目の不足や作品分類の誤記を`npm run typecheck`で検出します。

```sh
npm run typecheck
```

Nuxtが生成する設定を使い、Vueのテンプレート・props・共通処理・Nuxt設定をチェックします。
型チェック用の開発依存はTypeScript 6.0.3・vue-tsc 3.3.14・Node.js 26用の型定義です。TypeScriptの更新制約と解除条件は、後述の「npm設定」にまとめています。
`scripts/*.ts`はNode.js 26の標準TS対応で実行します。`tsconfig.tools.json`では`@tsconfig/bases/node26`・`@tsconfig/bases/node-ts`・`@tsconfig/bases/strictest`を重ね、配列要素の未存在・未使用変数・省略可能プロパティの扱いなども含めてスクリプト・リンター設定を検査し、GitHub Actionsでも同じ`npm run typecheck`を使います。専用ローダーがTSに対応しないSecretlintの設定は、`@ts-check`付きのJSを使います。

`shared/`はNuxtが生成する共有コンテキストの設定で検査します。公開値は`shared/utils/site.ts`、OGP寸法は`shared/utils/ogp.ts`に定義し、Nuxt設定とOGP生成スクリプトでも共有します。

`scripts/`内に追加したTSファイルは自動で検査対象になります。新しいリンター設定や別のツール用ディレクトリを追加するときは、`tsconfig.tools.json`の`include`へ登録してください。Nuxt用のソース領域は、Nuxtが生成するTSConfigに検査を任せます。

### 翻訳データの言語型

`LocalizedText`は、Vue I18nが公開する`Locale`を使った`Record<Locale, string>`です。`Locale`はNuxt I18nが`nuxt.config.ts`の対応言語から生成する型に従うため、言語名を別の型へ重複して列挙しません。
言語を追加してNuxtの型を再生成すると、`LocalizedText`を使うデータにも追加言語の表示文が必須となり、翻訳の不足を型検査で検出できます。生成型の準備には`npm run prepare`を使います。

### コンポーネントのprops

そのコンポーネントだけで使う短いprops型は、`defineProps`へ直接記述します。名前を付けるだけの中継定義を減らし、入力と宣言を同じ場所で読めるようにします。

```ts
defineProps<{
  /** 表紙・寄稿内容・販売先を含む書籍の情報。 */
  book: Book
}>()
```

複数箇所で共有する型や、長く複雑で名前が理解を助ける型は名前付きで残します。`Book`・`Work`などのコンテンツ型も共有するため、インライン化しません。

既定値を指定する場合は、Vue 3.5のリアクティブなprops分割代入を使えます。`AppIconImage`の`size = 24`のように記述し、分割代入した変数もpropsの変更に追従します。値を補わない任意propsには、`= undefined`を付けずVue標準の省略時の値を使います。`AppIconImage`では`vue/require-default-prop`との違いを、props宣言だけに限定した理由付きのdisable・enableコメントで扱っています。ルール全体は変更しません。

### 型注釈とsatisfiesの使い分け

変数を共通の型として扱う場合は、`const skills: Skill[] = [...]`のように型注釈を使います。
コンテンツ配列・カードの配置・セレクトの設定・リンター設定はこの方針です。
`satisfies`は適合性を検査しながら、オブジェクト固有のキーなど、より具体的な推論型を後続処理で必要とする場合に使います。
型検査を行うためだけに`satisfies`を選ぶ必要はありません。`as`による型アサーションを、検査の代わりには使いません。

## Node用の型検査設定

Nuxt本体は生成されたTSConfigを使用し、ツール用の`tsconfig.tools.json`で`@tsconfig/bases`パッケージの次の3つを順に継承します。

- `@tsconfig/bases/node26`: Node 26向けのtarget・lib・module・Node型など
- `@tsconfig/bases/node-ts`: NodeでTSを直接実行する際の制約（`erasableSyntaxOnly`・`verbatimModuleSyntax`など）
- `@tsconfig/bases/strictest`: 配列要素の未存在や未使用変数など、`strict`より厳格なチェック

複数の共有設定を1つの依存として管理するため、個別の`@tsconfig/*`パッケージではなく`@tsconfig/bases`を使用します。移行時の1.0.30では3設定が従来の個別パッケージと同一で、パッケージ全体も展開後約20 KBでした。ほかの環境向け設定の変更でもパッケージが更新されるため、更新時は使用する3設定の差分と型検査結果を確認します。

このリポジトリでは型検査だけを行うため`noEmit`を指定します。`node-ts`の`rewriteRelativeImportExtensions`により`.ts`付きimportが許可されるので、`allowImportingTsExtensions`の個別指定は不要です。`allowJs`で型付きJS設定も検査します。ツール用の検査対象は`include`で`scripts/**/*.ts`とESLint・Stylelint・Markuplint・Secretlintの設定ファイルを明示し、プロジェクト全体の探索と個別の除外設定は使いません。対象ファイルからimportされるファイルも型検査に含まれます。Vue・Nuxt用のソースと`nuxt.config.ts`はNuxtが生成するTSConfigに任せます。新しい設定ファイルや別のツール用ディレクトリを追加したときは`include`も更新します。Nodeの直接実行時にtsconfigが読み込まれるわけではなく、これらはTypeScriptによる事前検査の設定です。

## 検査コマンドの命名

`lint:*`は検査対象で名前を揃え、実際のツールと対象範囲は下表で確認できます。`npm run lint`で全5種類を順番に実行します。READMEのバッジとGitHub Actionsのワークフロー名・ファイル名・ジョブIDは、`eslint`・`stylelint`などのツール名に揃えます。検査ステップ名には`lint:js`などのnpm scripts名を使い、対象を区別します。

| コマンド | 検査対象 | ツール |
| --- | --- | --- |
| `lint:js` | JavaScript・TypeScript・Vue・翻訳・JSON／JSONC・package.json・YAML・TOML | ESLint |
| `lint:css` | CSS | Stylelint |
| `lint:html` | Vueテンプレートのマークアップ | Markuplint |
| `lint:secrets` | 秘密情報 | Secretlint |
| `lint:lockfile` | ロックファイル | lockfile-lint |

## ESLint

Nuxt公式の`@nuxt/eslint`で、Vue・TypeScript・JavaScriptの推奨ルールをチェックします。
CLI・CI・エディターの設定探索の入口は`eslint.config.ts`に統一しています。`--config`や`overrideConfigFile`の指定は不要です。[`@munierujp/eslint-config`](https://github.com/munierujp/eslint-config) 33.0.0と、Nuxtが生成するプロジェクト用の設定を組み合わせます。TS設定の読み込みにはESLintが対応する`jiti`を使います。
インストール直後は`npm run prepare`で生成ファイルを用意してください。

共有設定の`munieru({ ts: true, filesTs: ['**/*.vue'] })`で、Standard系規約のneostandard・ESLint制御コメント・SonarJS・Unicorn・JSDoc/TSDocを適用します。JSXは既定で無効です。共有設定を`withNuxt().prepend(...)`で先に適用し、Vueのパーサー・自動インポートなどは後段のNuxt設定に任せます。Nuxtの`eslint.config.standalone`は既定の`true`を維持し、実験的な`features.tooling`は有効化しません。共有設定とNuxt設定はJS・TS・Vueへ限定し、JSON・YAML・TOMLには適用しません。

[共有設定の実装](https://github.com/munierujp/eslint-config/blob/v33.0.0/index.js)に従い、用途別のファイル名・forEach・明示的なundefined・数値区切り・DOM取得メソッド・Array.fromなどの配列生成・一般的な略語を許可します。`switch-case-braces`は`avoid`とし、case節のブロックは必要な場合だけ使用します。短いJSDoc/TSDocは1行で記述でき、タグや説明が複数ある場合は読みやすさに応じて複数行にします。これらのルールをリポジトリ側で重複して指定しません。Secretlintの専用ローダーがCommonJSを必要とするため、`.secretlintrc.js`の`module.exports`だけは、理由付きの`eslint-disable-next-line unicorn/prefer-module`で除外します。

共有設定33.0.0の要件はNode.js `^22.22.2 || >=24.15.0`・ESLint `^10.4.0`・TypeScript `>=4.8.4 <6.1.0`です。このリポジトリの指定バージョンは対応範囲内です。各プラグインは共有設定の依存として管理し、実際の解決バージョンは`package-lock.json`で固定します。更新時は共有設定と同梱プラグインの変更・型チェック・lint結果を確認します。

Nuxt設定の`ui.eslint: true`で、Nuxt UI公式の`@nuxt/ui/eslint`も生成設定へ追加します。`npm run prepare`だけでも追加検査を含む設定が生成されるよう、モジュールは`@nuxt/ui`の後に`@nuxt/eslint`を読み込みます。検査エンジンの`eslint-plugin-better-tailwindcss`は開発用依存として指定します。標準設定で有効なのは、生の色指定を制限するルールとクラスの競合検査です。クラスの並び替え・改行や、存在しないクラスの検査は有効にしていません。`--max-warnings=0`を使うため、公式設定の警告も検査失敗として扱います。

公式設定はVueの`class`・`:ui`と、`defineAppConfig`内のテーマのクラスを検査します。Nuxt UIの配色読み取りとクラス検査が設定を追跡できるよう、`app/app.config.ts`の`ui`は変数へ切り出さず直接記述します。配色の定義はここだけに置き、独自の解析処理や色定義の二重管理は追加しません。

```sh
npm run lint:js
npm run lint:js -- --fix
```

自動修正が必要な場合は`-- --fix`を渡します。専用のfixスクリプトは設けず、`npm run lint`はnpm-run-all2の`run-s`で5種類の検査を順に実行します。JS・TSの整形はneostandardに従います。Vueテンプレートは`eslint-plugin-vue`の公式`flat/recommended`を使い、属性の順序・1行の属性数・改行・インデントを推奨設定に従って自動修正します。ページ・エラー画面などの命名に関するNuxt固有の例外を維持するため、このプリセットは`nuxt/disables/routes`の前へ追加します。ルールを個別に列挙せず、警告も`--max-warnings=0`で失敗として扱います。
表示ページは`main`をルート要素とし、Nuxtの単一ルートのルールを適用します。`app/app.vue`がヘッダー・ページ・フッターを直接配置し、ページ側で本文の領域を定義します。外枠が1種類のため、レイアウトファイルは設けません。

### VS Codeでの診断・保存時の自動修正

このフォルダーをVS Codeで開き、拡張機能の「ワークスペースの推奨事項」からESLint拡張（`dbaeumer.vscode-eslint`）をインストールします。リポジトリの推奨拡張は、今回の診断と保存時修正に必要なESLintだけです。初回は`npm ci`・`npm run prepare`を実行してください。ESLintの実行許可を求められた場合は、このワークスペースでの実行を許可します。

Vue・YAML・TOMLの言語サポート用の拡張は、必要に応じて利用者が選びます。TOMLなどがPlain Textで開かれる環境では、対応する言語サポートを別途用意してください。ESLintの`files`指定だけでは、VS Codeの言語モードは登録されません。

`.vscode/settings.json`の`eslint.validate`でJS・TS・Vue・JSON・JSONC・YAML・TOMLを指定しています。GitHub Actions拡張を利用している場合の`github-actions-workflow`も含めています。`eslint.validate`を指定すると列挙した言語だけが対象になるため、追加時に既存の言語を落とさないでください。設定ファイルの拡張子が`.json`でも、JSONCとして扱う対象は後述のESLint設定で決まります。

ESLint拡張の既定の`onType`で、編集中に問題が波線と「問題」パネルに表示されます。`editor.codeActionsOnSave`の`source.fixAll.eslint: "explicit"`で、手動保存（macOSでは`⌘S`）時に自動修正可能な指摘を修正します。時間経過によるAuto Saveは対象にしていません。全体のフォーマッターは指定せず、ESLintの修正だけを実行します。構文エラーや翻訳キーの不足など、自動修正できない問題は診断として残るので手作業で直します。ルールのerror／warnの区分は推奨設定に従い、CLI・CIでは警告も失敗として扱います。

保存時の実行条件には次の3種類があります（[VS Code公式の説明](https://code.visualstudio.com/updates/v1_83#_code-actions-on-save-and-auto-save)）。手動保存を修正のタイミングにするため、ここでは`explicit`を採用します。

| 値 | 自動修正を実行するタイミング |
| --- | --- |
| `explicit` | 手動保存時。従来の`true`に相当 |
| `always` | 手動保存時と、フォーカス移動・ウィンドウ切り替えによるAuto Save時 |
| `never` | 保存時には実行しない。従来の`false`に相当 |

`always`でも、時間経過によるAuto Save（`files.autoSave: "afterDelay"`）は対象になりません。`files.autoSave`はこのリポジトリから変更せず、保存方法は利用者の設定を維持します。

型の誤りはVS Code組み込みのTypeScriptサポートが、Vueテンプレートの型診断はVue - Officialなど利用者が導入する言語サポートが担当します。ESLintの診断と`npm run typecheck`の検査範囲は同一ではありません。Stylelint・Markuplint・Secretlint・lockfile-lint・actionlintの検査は、このESLint用の保存設定には含めず、既存のコマンド・CIで実行します。

公式資料: [VS Code ESLintの設定](https://github.com/microsoft/vscode-eslint#settings-options)。診断が出ない場合は「出力」のESLintログで、依存・Nuxtの準備・実行許可・対象ファイルの言語モードを確認します。CLI／ESLint APIによる検出確認と、実際のVS Code拡張による診断・手動保存の確認は区別して記録します。

### YAMLの汎用検査

[`eslint-plugin-yml`の公式推奨設定](https://ota-meshi.github.io/eslint-plugin-yml/user-guide/)を`eslint.config.ts`から`**/*.{yaml,yml}`へ限定して適用します。`.github/workflows/`など隠しディレクトリも`npm run lint:js`とVS Codeで検査します。依存パッケージ・Nuxt生成物（`.nuxt/`・`.output/`・`dist/`）は対象外です。

公開後7日以上経過した3.10.0へ固定し、Node.js 26.6.0・ESLint 10.15.0は宣言上の対応範囲内です。推奨設定で構文エラー・重複キーなどを検出し、整形ルールや独自の上書きは追加しません。GitHub Actionsの式・入力・参照の検査は引き続きactionlintが担当し、YAML検査だけでActions固有の正しさを保証しません。

### TOMLの汎用検査

[`eslint-plugin-toml`の公式推奨設定](https://ota-meshi.github.io/eslint-plugin-toml/user-guide/)を`eslint.config.ts`から`**/*.toml`へ限定して適用します。`netlify.toml`などを隠しディレクトリも含めて`npm run lint:js`とVS Codeで検査します。依存パッケージ・Nuxt生成物は対象外です。

公開後7日以上経過した1.5.0へ固定し、Node.js 26.6.0・ESLint 10.15.0は宣言上の対応範囲内です。推奨設定で構文エラー・重複キーなどを検出し、整形ルールや独自の上書きは追加しません。Netlify固有の設定項目・配信時の動作は検証しないため、公開設定を変更した場合は引き続きDeploy Previewで確認します。

### package.json固有の検査

`eslint-plugin-package-json` 1.14.0の安定版`recommended`を、`eslint.config.ts`からルートの`package.json`だけへ適用します。汎用JSON検査と同じESLint実行・エディターの診断に含め、`@eslint/json`向けの実験的エントリーポイントは使いません。Node.js 26.6.0・ESLint 10.15.0は宣言された対応範囲内で、プラグインは公開後7日以上経過したバージョンに固定しています。

推奨ルールでフィールドの型・値、依存区分間の重複、peerDependenciesと関連フィールドの整合などを検査します。`private: true`の場合も各ルールの既定動作に従い、`enforceForPrivate`による一括の例外は設けません。例えば、非公開でも推奨設定の`require-description`・`require-type`は有効で、`require-name`・`require-version`は既定で省略を許可します。記載済みフィールドの妥当性検査は維持します。

推奨設定に含まれる`sort-collections`は上書きせず、scriptsを含む既定の対象を検査します。scriptsはpre・postなどのライフサイクルを考慮した並び順に従い、自動修正にも対応します。`stylistic`プリセットは追加しません。依存の完全固定は既存の`save-exact=true`でインストール時に指定し、手編集されたバージョン範囲を禁止する追加検査は行いません。

`lockfile-lint`は引き続きpackage-lock.jsonの取得先・HTTPS・SHA-512などを検査します。依存パッケージの脆弱性・公開後の待機日数や、ロックファイルとの一致をこのプラグインで検証するものではありません。

採用APIとオプションは[公式の導入説明](https://eslint-plugin-package-json.dev/getting-started/)・[sort-collections](https://eslint-plugin-package-json.dev/rules/sort-collections/)を参照してください。

### バグ候補・複雑度の検査

共有設定に含まれる`eslint-plugin-sonarjs`のFlat Config用公式推奨設定を、JS（`.js`・`.mjs`・`.cjs`）・TS（`.ts`・`.mts`・`.cts`）・Vueのscriptへ適用します。既存のパーサーとNuxtの自動インポート向け設定を維持し、翻訳JSONやYAMLへ対象を広げません。検査は既存の`npm run lint:js`とESLintワークフローで実行します。

認知的複雑度（`cognitive-complexity`、既定の閾値15）、同じ実装の関数（`no-identical-functions`）、重複した分岐や疑わしい条件式などを、推奨ルール・既定の閾値で検査します。ESLint・TypeScriptと一部の検査が重複しますが、ルールを個別に列挙・再構成せず、推奨設定を基本にします。指標を下げることだけを目的に関数を分割しません。

SonarJSのルールは共有設定に従い、リポジトリ側で個別に上書きしません。`no-duplicate-string`は、同じ文字列でも用途に応じて共通化を判断できるよう共有設定で無効になっています。指摘に例外が必要な場合は、該当箇所に理由とルール名を記載した最小範囲のdisableコメントを使います。

ESLintでは型情報を使う解析を有効にしていません。[SonarJS公式説明](https://github.com/SonarSource/SonarJS/blob/master/packages/analysis/src/jsts/rules/README.md)で型情報が必要とされる正規表現検査などは、推奨設定に含まれていても十分な検出を保証しません。型の整合性は引き続き`npm run typecheck`で検査しますが、SonarJSの型情報を使う検査の代わりにはなりません。現状の規模では型付きlintの設定・実行負担を増やさず、必要になった時点で検討します。

### ESLint制御コメント

共有設定に含まれる`@eslint-community/eslint-plugin-eslint-comments`のFlat Config用`recommended`を使います。
ルール名のない一括無効化、重複した無効化、無効化・再有効化の対応ミスを検出します。
制御コメントへの理由の記載は、自動検査では要求しません。
不要な無効化の検出は既存のESLint本体の`reportUnusedDisableDirectives`に任せ、プラグインの同等ルールは追加しません。

```ts
// eslint-disable-next-line no-console -- CLIの実行結果を利用者へ表示するため。
console.log(result)
```

このプラグインが検査するのはソース内のESLint制御コメントです。
設定ファイルの`rules`に理由コメントがあるかどうかは検査しないため、レビューで確認します。

### TSDocコメント

共有設定に含まれる`eslint-plugin-tsdoc`の`tsdoc/syntax`を警告として適用し、TSファイル（`.ts`・`.mts`・`.cts`）とVueのscript内に書かれたTSDocの構文を検査します。
タグや`@param name - 説明`などの書式を検査しますが、コメントの記載漏れ、説明内容の正しさ、実際の引数との一致までは検査しません。
TSDocの本文でタグではない`@`を書く場合は、インラインコードで囲むかエスケープします。
検査は既存の`npm run lint:js`と同じGitHub Actionsで実行します。

### コメントの記載・整合性

`eslint-plugin-jsdoc`は共有設定の依存として使用し、プロジェクトのコメント検査に使います。
JS（`.js`・`.mjs`・`.cjs`）には`flat/recommended`、TS（`.ts`・`.mts`・`.cts`）とVueには`flat/recommended-tsdoc`を適用します。JSDoc/TSDocの問題は共有設定に従って警告になりますが、CLI・CIでは既存の`--max-warnings=0`により失敗として扱います。
コメントの引数名・説明・戻り値の整合性や、タグ・型の記法などを推奨設定に従って検査します。
関数へのコメントの記載必須化も推奨設定に従い、関数宣言が対象になります。公開APIだけに限定する独自設定は設けません。
TSDoc向けの推奨設定が、TSDocにない型注釈を要求する`require-throws-type`・`require-yields-type`・`require-next-type`を無効にします。個別のルール上書きは設けません。
TSDoc固有の構文は引き続き`tsdoc/syntax`で検査し、JSでは型付きJSDocを利用できます。
検査は`npm run lint:js`と既存のESLintワークフローで実行します。

### 翻訳辞書の検査

`@intlify/eslint-plugin-vue-i18n`の公式`recommended`を直接組み込み、ルールの追加・上書きはしません。辞書の場所を`localeDir`、メッセージ構文を`messageSyntaxVersion: '^11.0.0'`で指定します。存在しない静的な翻訳キーの参照・翻訳文の直書き・辞書のHTML・メッセージ構文を推奨ルールで検査し、警告も`--max-warnings=0`で失敗として扱います。日付・分類の区切り記号`/`は日英共通のため、各カードの該当行に理由付きの`eslint-disable-next-line`を置きます。検査は既存の`npm run lint:js`とGitHub Actionsで実行します。

Nuxt I18nの設定はこのESLintプラグインへ自動継承されません。`localeDir`を省くと外部辞書を読み込めず、翻訳キーの参照などを検査できません。`messageSyntaxVersion`もインストール済みバージョンからは自動判定されず、省くと複数世代の構文を解析し、一部の推奨ルールで設定不足の診断が出ます。このため、両方の指定を維持します（[公式の設定説明](https://eslint-plugin-vue-i18n.intlify.dev/started#settings-vue-i18n)）。

翻訳の推奨設定はJS・TS・Vueと`i18n/locales/*.json`へ限定し、無関係な設定JSON・YAML・TOMLには適用しません。Vue・TSのパーサーは後段のNuxt設定を優先します。外部JSON辞書は`eslint-plugin-jsonc`の言語設定が提供するJSON ASTと`parserServices`で、翻訳と汎用JSONの検査を併用します。

外部プリセットの型定義と`exactOptionalPropertyTypes`の不整合は、該当する参照だけに理由付きの`@ts-expect-error`を置きます。`files`とネストした推奨設定の適用範囲はESLint標準の`defineConfig`で限定し、独自ラッパーや型変換は使いません。上流の型が修正されて指定が不要になれば、TypeScriptが未使用として検出します。

日英辞書のキーを総当たりで一致させる`no-missing-keys-in-other-locales`は推奨設定に含まれないため追加しません。静的に参照されたキーの存在は推奨の`no-missing-keys`で検査しますが、各言語に同じキーが揃うことまでは保証しません。

未使用キーの削除と動的キーの禁止は有効にしません。作品分類の動的なキーや、Nuxt Site Config・OGP生成が直接参照する辞書項目を維持するためです。動的に組み立てたキーの存在や、TSのコンテンツデータ内にある日英の文章は、この検査では確認できません。コンテンツデータの対応言語の不足は`LocalizedText`の型で検査します。

### JSON・JSONCの汎用検査

[`eslint-plugin-jsonc`の公式推奨設定](https://ota-meshi.github.io/eslint-plugin-jsonc/user-guide/)を`eslint.config.ts`で適用します。公開後7日以上経過した3.4.2へ固定し、Node.js 26.6.0・ESLint 10.15.0は宣言上の対応範囲内です。翻訳・package.jsonの検査と同じJSON ASTを使い、CLI・CI・VS Codeで同じ設定を適用します。`@eslint/json`との実験的な連携や独自ルールは使いません。

| 形式 | 対象 | 推奨設定 |
| --- | --- | --- |
| JSON | 下記の設定JSON・lockfileを除く`**/*.json`。翻訳・package.jsonを含む | `recommended-with-json` |
| コメント付きJSON | `**/*.jsonc`・`tsconfig.json`・`tsconfig.tools.json`・`.github/renovate.json`・`.vscode/*.json` | `recommended-with-jsonc` |

構文の不正・重複キー・JSONで許可されないコメントや記法などを検査し、JSONの記法違反の一部は自動修正します。JSONCは推奨設定に従ってコメント・末尾カンマを許可します。従来の`@eslint/json`ではJSONCの末尾カンマも禁止していましたが、その制約を引き継ぐためだけのルールは追加しません。翻訳・package.jsonなど通常のJSONは、引き続きコメント・末尾カンマを禁止します。インデントやキーの並び替えなどの追加整形ルールは設けません。package-lock.json・依存パッケージ・生成物は対象外です。JSON Schemaによる設定内容の検証は行いません。package.json固有のフィールドは前述の専用プラグインが検査します。

従来の`@eslint/json`からの変更で、空・空白だけのキー（`no-empty-keys`）、Unicode正規化されていないキー（`no-unnormalized-keys`）、相互運用に安全でない値（`no-unsafe-values`）の専用検査はなくなります。後者には不正なサロゲート・安全な整数範囲外の値・極小数の精度などが含まれます。JSONC側の`no-infinity`などに一部の重複はありますが同等ではありません。安定した公式推奨設定の範囲で、翻訳・package.jsonとの解析競合を解消し、エディターでも共通の診断・自動修正を使うことを優先しています。構文・重複キー・翻訳メッセージ構文・静的な翻訳キー参照の検査は維持します。

## lockfile-lint

`lockfile-lint` 5.1.0で`package-lock.json`の配布元・パッケージ名・整合性情報を検査します。設定は`lockfile-lint.config.js`に直接記述し、`// @ts-check`とツール用TSConfigで検査します。設定の専用ローダーはTSに対応しないため、ESMのJavaScriptを使います。

```sh
npm run lint:lockfile
```

取得先はnpm公式レジストリのHTTPSに限定し、ホスト名のないURLを許可しません。URLとパッケージ名を照合し、`validateIntegrityStrict: true`で完全なSHA-512の存在・形式を要求します。従来の`validateIntegrity`だけでは欠落や短いハッシュを検出できないため使いません（[公式説明](https://github.com/lirantal/lockfile-lint/tree/master/packages/lockfile-lint#strict-integrity-validation)）。

`@isaacs/cliui`の互換用エイリアス3組（`string-width-cjs:string-width`・`strip-ansi-cjs:strip-ansi`・`wrap-ansi-cjs:wrap-ansi`）だけを`allowedPackageNameAliases`に列挙します。この標準オプションは対象の名前検査を省略するため、指定した対応先との一致は保証しません。ホスト・HTTPS・整合性情報の検査は維持します。新しいエイリアスを許可する際は、依存元の宣言と必要性を確認してください。

検査はlockfile-lintの標準機能だけで行い、独自の補助スクリプトは追加しません。取得先の`resolved`自体が欠落したエントリーではホスト・HTTPS・名前の検査が省略されるため、取得先の存在は保証しません。厳密モードによるSHA-512の要求は維持し、取得先・ハッシュを持たない同梱依存は同梱元の宣言・SHA-512で検査します。`integrityExclude`による個別の検査除外は追加しません。

`npm run lint`の先頭と、GitHub Actionsの`lockfile-lint.yml`で同じコマンドを実行します。Nuxtの生成ファイルを使わないため、この検査だけなら`npm ci`後の`npm run prepare`は不要です。

検査対象はlockfileのメタ情報です。ダウンロードした配布物とハッシュの照合はnpmが行い、既知の脆弱性の検査は`npm audit`が担当します。公式レジストリ内の悪意あるパッケージを判別するものではなく、CIでの`npm ci`による取得も事前に防ぎません。

## Secretlint

Secretlint v14の`@secretlint/core`に組み込まれた公式推奨プリセットで、APIキー・トークン・秘密鍵などの混入をチェックします。設定IDは`@secretlint/secretlint-rule-preset-recommend`を使い、同名のパッケージはインストールしません（[公式の移行ガイド](https://github.com/secretlint/secretlint/blob/v14.0.1/docs/migrations/v13-to-v14.md)）。設定は`.secretlintrc.js`へ直接記述し、`// @ts-check`と`@secretlint/types`の型定義で設定の構造を検査します。このファイルはSecretlintの専用ローダーがCommonJSとして読み込むため、プロジェクトが`"type": "module"`でも`module.exports`を使います。

```sh
npm run lint:secrets
```

作業ツリー内のファイルを対象とし、隠しファイルもチェックします。`.gitignore`の対象（依存関係・生成物・`.env`など）とGitの管理データは対象外です。Gitの過去の履歴はスキャンしません。
v14では組み込みの除外・`.gitignore`・`.secretlintignore`・`--secretlintignore`の除外がそれぞれ適用され、いずれかで除外されたファイルは検査しません。`!`による再追加は同じ種類のignoreファイル内だけで有効です。現在は`.secretlintignore`や追加のignore指定を使っていません。
GitHub Actionsの`secretlint.yml`でも独立して実行します。指摘内容は既定のマスク表示を使い、誤検出があれば該当箇所だけを調整します。

## Stylelint

公式の`stylelint-config-standard`で、`assets/**/*.css`をチェックします。設定は`stylelint.config.ts`です。

```sh
npm run lint:css
npm run lint:css -- --fix
```

`-- --fix`を渡すと自動修正できる指摘を修正します。ルールは標準設定のまま使います。Tailwind CSS・Nuxt UI公式例の文字列`@import`を維持するため、各importの直前に理由付きの`stylelint-disable-next-line import-notation`を置きます。
Vueコンポーネント内には現在`<style>`がないため、CSSファイルだけが対象です。今後Vue内にCSSを書く場合は、Vue用の構文解析設定と対象ファイルを追加してください。
GitHub Actionsの`stylelint.yml`でも実行します。

## markuplint

Vue用の公式推奨設定`markuplint:recommended-vue`と`@markuplint/vue-parser`・`@markuplint/vue-spec`を使い、`app/**/*.vue`のHTML構造・属性・アクセシビリティをチェックします。設定は`markuplint.config.ts`です。`@markuplint/ml-config`の型定義で設定の構造を検査します。

```sh
npm run lint:html
```

警告も失敗として扱い、GitHub Actionsの`markuplint.yml`でも実行します。JavaScript・TypeScriptやVueコードのチェックはESLintが担当します。
カスタムコンポーネントを展開した最終HTMLの検証は行いません。

`list-style: none`を指定したリストがSafariでもリストとして読み上げられるよう、`ul`の`role="list"`は維持しています。使用中のMarkuplintは行単位のdisableコメントに対応していないため、`nodeRules`で`ul[role="list"]`に限り、暗黙のroleと重複するという指摘を除外します（[MDNの説明](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style#accessibility)）。
その他の指摘はテンプレート側で修正します。メニュー内部のIDはNuxt UIへ任せます。

## 設定

公開定数は`shared/utils/site.ts`から名前付きでエクスポートします。アプリではNuxtの自動インポート、Nuxt設定とOGP生成スクリプトでは相対パスのインポートで直接参照し、独自の`runtimeConfig.public`への登録は行いません。ルート配信専用とし、公開URL・リポジトリURL・Xアカウントを環境変数で切り替えません。プレビューでも正規URLとOGP画像内のURLは本番サイトを指します。
`nuxt.config.ts`ではテーマ・アイコン・サイトマップ・画像・多言語・メタ情報・静的生成を`defineNuxtConfig`へ直接記述します。設定オブジェクトを項目別の定数へ切り出さず、各項目の前に用途のコメントを置きます。設定の型は`defineNuxtConfig`を通じて検査し、モジュールなどがソースを解析する場合にも設定を読み取れる形を維持します。

- `BASE_URL`: 公開サイトのルートURL。`https://munieru.jp/`のように末尾のスラッシュを含めます。
- `REPOSITORY_URL`: フッターから案内するサイトのソースコードURL
- `X_ID`: 先頭の`@`なしで定義するXアカウント名。メタ情報と、フッター用の`X_URL`で共有します。

日本語は`/`、英語は`/en/`で配信します。OGP画像の出力先は`public/ogp.png`・`public/en/ogp.png`に固定し、サイトの画像URLと生成先で同じ定義を共有します。`BASE_DIR`・`OG_IMAGE_PATH`・`OG_IMAGE_PATH_EN`の環境変数による変更には対応しません。

支援URLは`app/data/supportLinks.ts`だけで管理し、環境変数での上書きは行いません。
公開用設定に秘密情報を追加しないでください。

## npm設定

直接依存の分類は公式の導入手順を優先し、指定がない場合は用途で判断します。Nuxt・Vue・Vue Router・Nuxt Image・Nuxt Robots・Nuxt Sitemap・Nuxt Schema.org・Nuxt UI・Tailwind CSSは`dependencies`に置き、バージョンを固定しています。[Nuxt UIの導入手順](https://ui.nuxt.com/docs/getting-started/installation/nuxt)に合わせ、Tailwind CSSも通常依存として管理します。

[Nuxt I18nの導入手順](https://i18n.nuxtjs.org/docs/getting-started)では開発依存が明示されているため、`@nuxtjs/i18n`は`devDependencies`へ置きます。リンター・型検査・OGP生成・ローカルプレビューに使うツールも開発依存です。

静的配信では生成済みの`.output/public/`だけを公開しますが、それを理由にすべての依存を`devDependencies`へまとめません。依存分類を変えても、ブラウザ向けにバンドルされるJavaScriptが減るわけではありません。

生成時には開発依存も必要です。Netlifyの本番・Deploy Previewともに、`NODE_ENV`・`NPM_FLAGS`・npmのomit設定で開発依存を省略しないようにします。[Netlifyの依存管理](https://docs.netlify.com/build/configure-builds/manage-dependencies/#node-js-environment)では、`NODE_ENV=production`を設定すると開発依存がインストールされないと説明されています。

`.npmrc` ではインストール時のスクリプト実行抑止、バージョン固定、対応npmでの公開後7日間の待機を設定しています。
`min-release-age` が適用されるかは使用するnpmの対応状況によります。

TypeScriptは6系を使います。現在の`@typescript-eslint/parser`・`@typescript-eslint/eslint-plugin` 8.72.1のpeer dependencyは`>=4.8.4 <6.1.0`で、7系は対応範囲外です（[公式の対応範囲](https://typescript-eslint.io/users/dependency-versions/)）。vue-tsc 3.3.14も`typescript/lib/tsc`を使う実装のため、peer dependencyの`>=5.0.0`だけで7系との互換性を判断しません。

[Issue #492](https://github.com/munierujp/munieru.jp/issues/492)の方針として、このリポジトリの`.github/renovate.json`に`typescript`の`allowedVersions: "<7"`を指定し、6系の更新提案を継続します。共有の`renovate-config`にはこの制約を追加しません（[Renovateの公式設定](https://docs.renovatebot.com/configuration-options/#packagerulesallowedversions)）。既存の7系更新PR [#481](https://github.com/munierujp/munieru.jp/pull/481)は、設定反映後に互換性未対応を理由としてクローズする方針です。

制限の解除時は、vue-tscの7系対応とESLint関連パーサーのpeer dependencyの対応範囲を確認します。7系へ更新した状態で、`--force`や`--legacy-peer-deps`を使わずに`npm ci`・`npm run prepare`・`npm run typecheck`・`npm run lint`・`npm run generate`が成功することを確認し、Renovateの制限とこの説明を一緒に更新してください。
Takumiは2.15.0を維持しています。2.20.0では同じヒラギノのTTCを渡しても名前の字形・文字幅が変わるため、更新時は日英のOGP画像を再生成して比較してください。

## 設定ファイル・コメントの方針

変数名は`const`かどうかだけで決めず、用途に応じて使い分けます。公開URL・画像寸法・描画用の固定パラメーターなどはアッパースネークケース（`BASE_URL`・`OGP_WIDTH`・`OGP_SUBTITLE`）、コンテンツの配列・設定オブジェクト・対応表などはキャメルケース（`works`・`iconSelectUi`・`categoryIcons`）にします。配列・オブジェクトという型だけで一律には決めません。

設定項目は設定オブジェクト内へ直接記述し、各項目の前に用途のコメントを置きます。設定を組み立てるためだけに項目別の定数へ切り出すことはしません。設定全体に型を付けてからexportする形は使用でき、Stylelint・Markuplintは`const config: Config = { ... }`を`export default config`で公開します。Nuxt・UIテーマはソース解析との互換性のため、`defineNuxtConfig`・`defineAppConfig`へ直接記述します。複数の処理で共有する公開URLなどの定数は、引き続き共有定義を参照します。

設定ファイルの形式は、利用するツールが対応する範囲で次の順に選びます。TSを読み込むためだけのラッパーは追加しません。

1. `.ts`が使える場合はTypeScript。
2. TS非対応でも型定義がある場合は、`// @ts-check`と型定義を使うJavaScript（`.js`・`.mjs`・`.cjs`）。
3. 型定義がなくてもJavaScriptで書ける場合はJavaScript。
4. JavaScript非対応の場合は、JSONC・JSON5などコメントに対応したJSON形式。
5. JSONC・JSON5の拡張子は非対応でもコメントを読み飛ばせる場合は、`.json`にコメントを記載。
6. いずれも使えない場合は、コメントなしのJSON。

GitHub ActionsのYAML、NetlifyのTOML、`.npmrc`など、JSONも使えず専用の形式が必要な設定はその形式を維持します。翻訳・アイコンのデータJSONと、自動生成するロックファイルは設定ファイルの形式変更方針の対象外です。コンテンツ一覧は型検査のため`app/data/*.ts`で定義します。

ESLint・Stylelint・Markuplint・Nuxt・多言語設定・共有の公開設定はTS、Secretlintは型定義付きのCommonJS、lockfile-lintは型定義がないため`@ts-check`付きのESMを使います。Renovateは`.github/renovate.json`をJSONCとして読み込むため、拡張子を維持してコメントを記載します。`tsconfig.json`は拡張子を維持したままコメントを記載できます。`package.json`はコメントに対応しないため、通常のJSONのままにします。

リンターは公式の推奨設定・共有設定を基本とし、設定ファイルは簡潔に保ちます。少数の箇所だけに必要な例外は、ルール全体を上書きせず、対象コードの理由付きdisableコメントで扱います。ルール名を指定し、行単位など必要最小限の範囲に限定します。ツールがdisableコメントに対応しない場合だけ、対象を絞った例外設定を使います。プロジェクト共通の検査方針としてルールを追加・変更する場合は、設定の直前に理由を記載します。

関数・クラス・型・意味や制約のある変数には、TSDoc形式の`/** ... */`コメントを積極的に記載します。ファイル全体の責務は冒頭の説明コメント、引数は`@param`、戻り値は`@returns`、副作用や設計上の注意は`@remarks`、例外は`@throws`で説明します。独自に定義するオブジェクト型・props・公開設定の各プロパティにもTSDocコメントを記載します。関数宣言と名前付き関数は、`void`・`undefined`を含め戻り値の型を明記します。短い説明は1行の`/** 説明 */`にまとめ、複数のタグや長い説明は複数行で記述します。TypeScriptの型をコメントで繰り返すより、用途・単位・前提条件・変更理由を優先します。JavaScriptでは、必要な型情報をJSDocの型構文で補います。処理途中の判断理由やテンプレート内の説明は、通常のコメントを併用します。

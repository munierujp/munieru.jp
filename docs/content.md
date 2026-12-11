# 内容の更新ガイド

プロフィール、リンク、スキル、作品、書籍、登壇と、日本語・英語の更新先をまとめます。
記載するソースパスとコマンドの実行場所は、リポジトリのルートを基準とします。

## 内容の更新

トップページの本文は `shared/data/home.yaml` を編集します。HTMLと公開Markdownは同じYAMLを読み込み、セクションも各一覧の項目も記載順で表示します。ヘッダー・フッターの構成、操作ラベル、SEO用のサイト名と説明は、それぞれVueコンポーネントや `i18n/locales/*.json` にあります。

- プロフィール: `profile` に日英の名前・段落・プロフィール画像を定義します。各言語の最初の段落は人物の構造化データにも使います。
- セクション ID は任意の名前です。`layout` は `profile`、`links`（リンク一覧）、`badges`（バッジ一覧）、`cards`（カード一覧）から選びます。プロフィール以外のセクションには日英の `title` と `items` を書きます。
- カードは `appearance` で `icon`（小さなアイコン）、`portrait`（小さな表紙）、`landscape`（横幅を使う画像）の見た目を選びます。各項目に必要な情報だけ書けます。
- カードの `url` は主リンク、`links` は補助リンクです。発表資料を主リンク、イベントページを補助リンクにできます。補助リンクに `icon` を指定すると、カードの上部にアイコン付きで表示します。
- ヘッダー・フッターの文面と操作ラベル: `i18n/locales/ja.json`・`i18n/locales/en.json`。フッターの著作権表記に載せる名前はYAMLのプロフィールから取得します。
- 制作者紹介: `public/humans.txt`。日英の紹介文、X、ソースコードへのリンクを日英共通の `/humans.txt` で配信します。UTF-8で保存してください。
- トップページの検索・共有用のサイト名と説明文: `i18n/locales/ja.json`・`i18n/locales/en.json` の `nuxtSiteConfig.name` と `nuxtSiteConfig.description`。人物の活動と掲載内容に合わせて日英を更新します。
- 画像: `public/`。サービスアイコンのICOは最大解像度をPNG化して置きます。 [画像の説明](service-icons.md)
- エラー画面: 案内文は翻訳辞書の `ui.error`、透過イラストは `public/404.png`。

公開終了した作品は `linkDisabled: true` で主リンクを無効にし、日英の `badge` を付けます。GitHubは `links` に残します。画像は `image` にパス・寸法・代替テキストを書きます。アイコン型では `thumbnail` に小さな画像、`fallbackIcon` に代替のアイコンを指定できます。

### イラストのセクションを追加する

画像を `public/illustrations/` に置き、`home.yaml` の `sections` の表示したい位置に次のような項目を追加します。`markdown: true` を指定した画像はMarkdown版にも出ます。

```yaml
- id: illustrations
  layout: cards
  appearance: landscape
  title:
    ja: イラスト
    en: Illustrations
  items:
    - key: evening-walk
      title:
        ja: 夕暮れの散歩
        en: Evening walk
      image:
        src: /illustrations/evening-walk.png
        width: 1200
        height: 800
        alt:
          ja: 夕暮れの街を歩く人のイラスト
          en: Illustration of a person walking through a city at dusk
        markdown: true
```

## Markdown版の更新

日英トップのMarkdown版はHTMLと同じ `shared/data/home.yaml` の本文を使って静的生成します。本文や項目の変更はHTMLとMarkdownの両方に反映されます。入口の説明やリンク先を変える場合は `public/llms.txt` を編集します。

## OGP画像の更新

名前（`home.yaml` の `profile.name`）、副題（`scripts/generate-ogp.ts`の`OGP_SUBTITLE`）、公開URL（`shared/utils/site.ts`の`BASE_URL`）、プロフィール画像（`home.yaml` の `profile.image.src` が参照する画像）を変更した場合は、`npm run generate:ogp`で日本語・英語のOGP画像を再生成してください。
ビルドやCIでは自動生成しないため、生成したPNGも変更に含めます。出力先は`public/ogp.png`・`public/en/ogp.png`に固定しています。
実行にはmacOSのヒラギノ角ゴシックが必要です。Takumiの公式Node APIで生成します。[OGP画像の生成手順](ogp.md#再生成)を参照してください。

## 日本語・英語の更新

- 日本語版: `/`、英語版: `/en/`。ブラウザ言語・保存した言語による自動転送は行わず、アクセスしたURLの言語を表示します。ヘッダーの言語切り替えアイコンを押し、`UDropdownMenu`の言語別リンク（`日本語`・`English`）から切り替えます。国旗と検索欄は表示しません。
- プロフィール: `shared/data/home.yaml`の`profile.paragraphs.ja`・`profile.paragraphs.en`で日英の本文を編集します。
- 見出し・操作ラベル: 日本語は`i18n/locales/ja.json`、英語は`i18n/locales/en.json`の、それぞれ`ui`を編集します。
- 作品・書籍・登壇など: `home.yaml`の各項目に日英の表示文をまとめます。作品の説明は`description: { ja, en }`、書籍の紹介文は`description: { ja, en }`、形式は`format: { ja, en }`です。スキル名・支援先名は共通なら文字列、言語別なら`{ ja, en }`にします。
- URL・日付・画像・並び順は共有します。リンク先や作品の正式名称を認識しやすくするため、固有名詞は基本的に元の表記を使い、原題と、必要な参考英訳を表示します。
- サービス名・作品名・登壇タイトルの原題に言語指定が必要な場合は、データの`titleLang`へ`ja`などの言語タグを記述します。登壇イベントの原名も補助リンクの`titleLang`で指定します。HTMLの`lang`属性へ直接渡し、文字種からの自動判定はしません。省略した名称はページの言語を継承します。
- YAMLでは日付を `"YYYY-MM-DD"` の形で文字列として書き、HTMLの`datetime`属性にも同じ日付を使います。HTMLでの表示はVue I18n標準の`d(date, 'date')`で日本語の「2026年11月3日」、英語の「Nov 3, 2026」に整形します。書式は`i18n/i18n.config.ts`で管理し、日付が端末のタイムゾーンでずれないようUTCに固定しています。
- 登壇の題名・イベント名は英語版でも原名を主に表示します。参考英訳はカードの`subtitle.en`と補助リンクの`note.en`に記述し、補足として添えます。
- 書籍の紹介・寄稿内容は書籍項目の`description`に日英それぞれの文章で記述します。寄稿章専用の項目は設けず、章名や参考英訳が必要な場合は紹介文に含めます。原題部分だけの言語指定や、参考英訳を別行にする専用処理は行いません。
- 言語・UI翻訳・ルーティングは`@nuxtjs/i18n`（内部でVue I18nを使用）で管理します。`/`は日本語、`/en/`は英語を常に表示し、利用者が言語を切り替えると対応するURLへ移動します。言語Cookieによる表示言語の上書きは行いません。
- 見出しと各項目の日英の文面はYAMLから取得し、操作ラベルはVue I18nの`t()`で取得します。YAMLはビルド時にスキーマで検査します。言語切り替えは`AppLanguageSelect.vue`内の`useSwitchLocalePath()`で言語別URLを生成し、メニューのリンク先へ渡します。生成済みURLの再変換を防ぐため、項目に`locale: false`を指定します。エラー画面では通常のページ読み込みで遷移します。選択肢は`locales`、選択中の言語名は`localeProperties.name`から取得し、`nuxt.config.ts`の言語設定に追従させます。
- トップページの言語属性・canonical・hreflangは`useLocaleHead()`で生成します。トップページの検索・共有用の説明は`i18n/locales/*.json`の`nuxtSiteConfig.description`、人物の構造化データの説明は`home.yaml`の言語別の最初のプロフィール段落、エラー画面の説明は`ui.error.notFoundDescription`・`ui.error.description`を編集します。
- Nuxt I18nの`prefix_except_default`構成を使い、日本語・英語とも静的HTMLを生成します。入口専用のCSR用HTMLのコピー処理はありません。
- ヘッダーは`UHeader`を使い、言語選択は`UDropdownMenu`と`UButton`、テーマ選択は`UColorModeSelect`で提供します。トリガーは44pxの円形アイコンとし、選択肢には文字を表示します。言語には国旗を使わず、検索欄も表示しません。寸法・配色は`app/app.config.ts`の共通テーマで調整し、テーマ選択のアイコン表示は`app/utils/iconSelectUi.ts`で指定します。
- 両言語を静的HTMLとして生成し、それぞれに`lang`・canonical・OGP説明と、相互参照の`hreflang`を出力します。

翻訳キーを追加・改名する際は、日英両方の辞書と呼び出し側を一緒に更新します。翻訳lintは静的に参照したキーの存在を検査しますが、各言語の全キーの一致までは保証しません。プロフィール本文の変更だけではOGP画像の再生成は不要です。画像内の名前なども変える場合は、前述のOGP画像の更新手順に従ってください。

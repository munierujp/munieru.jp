# 開発者向け用語集

実装やレビューで使う用語と、画面の表記・翻訳キー・データ上の名称の対応をまとめます。編集するファイルや手順は[内容の更新ガイド](content.md)、画面の構成や操作は[UI・設計ガイド](design.md)を参照してください。

## サイトと人物の名前

| 用語 | 日本語版 | 英語版 | 用途と参照先 |
| --- | --- | --- | --- |
| サイト名 | ムニエル OFFICIAL SITE | Munieru OFFICIAL SITE | ヘッダーの見出しなどで公式サイトを指す名前。`nuxtSiteConfig.name` |
| プロフィールの表示名（主名義） | ムニエル | Munieru | 本人を指す名前。プロフィールと著作権表記に使う。`site.name` |
| 別表記 | Munieru | ムニエル | プロフィールで主名義に併記するもう一方の言語の名前。`site.alternateName` |

ドメイン名は日英共通の `munieru.jp` です。リンクやメタ情報で使う公開URLには、スキームと末尾のスラッシュを含めた `https://munieru.jp/`（`shared/utils/site.ts` の `BASE_URL`）を使います。

## 掲載内容

プロフィールには独立した見出しがないため、英語欄には概念名を記載します。ほかの行は日英の見出し（`ui.headings`）に対応します。

| 日本語 | 英語 | 指す範囲 | データ名・型または翻訳キー |
| --- | --- | --- | --- |
| プロフィール | Profile | 本人の画像、名前、自己紹介、個人開発、趣味。本文はサイト全体の説明文（`nuxtSiteConfig.description`）と区別する。 | 本文は `profile.summary`、`profile.development`、`profile.hobbies` |
| リンク | Links | SNSなど外部サービスでの活動先。個々の項目を「サービスリンク」と呼ぶ。 | `serviceLinks`・`ServiceLink` |
| スキル | Skills | 扱う技術。技術名とアイコンを表示し、リンクは付けない。 | `skills`・`Skill` |
| 作品 | Works | 自分で開発したウェブアプリ、Chrome拡張機能、ライブラリ、CLI。 | `works`・`Work` |
| 書籍 | Books | 執筆や寄稿に関わった本。寄稿した章は書籍の紹介文に含める。 | `books`・`Book` |
| 登壇 | Talks | イベントで行った発表。発表を1件として扱う。 | `talks`・`Talk` |
| 活動を支援する | Support my work | 活動を支援できるページへの案内。リンク先を「支援先」と呼ぶ。 | `supportLinks`・`SupportLink` |

同じ「Chrome拡張機能」でも、開発できる技術ならスキル（`Skill.name`）、個々の作品の種類なら作品の分類（`Work.category` の `extension`）です。英語では前者を「Chrome Extensions」、後者を「Chrome extensions」と表記します。

## カード内の用語

- **公開終了（Discontinued）** は作品の公開を終えた状態です。`Work.publicationEnded` が `true` の場合、作品ページ（`Work.url`）への主リンクを外し、ソースコード（`Work.github`）へのリンクは残します。
- **発表資料（Slides）** は登壇で使ったスライドです。「登壇資料」も同じ意味で、リンクの読み上げ名（`ui.slidesInfo`）では「発表資料」を使います。登壇カードの主リンク（`Talk.url`）は発表資料を開きます。
- **イベント（Event）** は発表の場です。イベント名（`Talk.eventTitle`）から開催情報（`Talk.eventUrl`）を開きます。英語版でも発表の原題（`Talk.title`）とイベントの原名を残し、参考英訳にはそれぞれ `englishTitle` と `englishEventTitle` を使います。

## アイコンと表紙

画像の用途が分かるように、`image` が何を表すかを明記します。

| 用語 | 英語 | 用途 | データ上の名称 |
| --- | --- | --- | --- |
| [作品アイコン](work-icons.md) | Work icon | 個々の作品を識別する画像。未指定時や読み込み失敗時は作品の種類を表す分類アイコンを使う。 | `Work.image`、分類は `Work.category` |
| [サービスアイコン](service-icons.md) | Service icon | リンク先や支援先のサービスを識別する画像。 | `ServiceLink.image`、`SupportLink.image` |
| [スキルアイコン](skill-icons.md) | Skill icon | スキル名に添える技術の画像。 | `Skill.image` |
| [書籍の表紙](book-covers.md) | Book cover | 書籍そのものの表紙。 | `Book.image` |
| [登壇資料の表紙](talk-covers.md) | Slide deck cover | 発表資料の表紙スライド。 | `Talk.image` |

## 更新方針

コンテンツの種類を追加したときや、用語の意味・表記・対応する内部名称を変更したときは、同じ変更で該当する定義と日英の対応を更新します。似た用語がある場合は、どちらを使うか判断できる例を添えます。

見出しや操作ラベルの翻訳は `i18n/locales/ja.json` と `i18n/locales/en.json`、個々の掲載項目の表示文は `app/data/` で管理します。既存の種類に作品を1件追加するなど、用語の使い方が変わらない更新では用語集への追記は不要です。

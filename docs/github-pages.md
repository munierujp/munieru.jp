# GitHub Pagesへの移行判断と手順

[Issue #439](https://github.com/munierujp/munieru.jp/issues/439)の移行先にGitHub Pagesを採用する。既存の静的生成と独自ドメインを維持し、公開と権限管理をGitHubにまとめる。

| 項目 | Netlifyを継続 | GitHub Pagesに移行 |
| --- | --- | --- |
| 公開 | Git連携と `netlify.toml` でビルド | Actionsの保守、環境保護、失敗時の再実行をGitHubに集約 |
| PR確認 | Deploy PreviewのURLを共有できる | 既存のLighthouseとローカルの `npm run generate` → `npm run preview` を使う。非開発者との共有には別の手段が必要 |
| 配信設定 | パス別のヘッダーと旧URLの301が使える | ファイル名と実形式を合わせる。旧ホストの転送にはNetlifyの維持が必要 |
| 切り替え | DNS・証明書の変更なし | DNS切り替えと証明書発行中にHTTPSが一時的に使えない可能性がある |

## 移行に伴う変更

- IPXは元の拡張子を保持するため、WebPへの変換を止めてPNG・JPEGのままリサイズする。Pagesでは[ファイルごとのMIME指定](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)ができない。画像によって転送量が増えるため、PRのLighthouseで確認する。
- Markdown版は日英とも生成し、HTMLの `rel="alternate"` から案内する。従来のHTTP Linkヘッダーだけを読むクライアントには案内が届かなくなる。
- [deploy-pagesのpreview機能](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/action.yml)は一般利用できない。PRから本番へは公開しない。
- 旧ホスト `munieru.netlify.app` の301転送はGitHubから設定できない。移行前にNetlifyの本番公開を固定し、旧デプロイと設定を保持する。転送が必要な間はNetlifyを解約せず、独自ドメインを外した後もパス・クエリ付きで301になるか確認する。

## 公開の設定

[参考にしたsukueraの構成](https://github.com/munierujp/sukuera/blob/main/.github/workflows/pages.yml)に合わせ、[公開ワークフロー](../.github/workflows/github-pages.yml)で生成とデプロイを分ける。こちらでは `nitro.preset: 'static'` で既に必要なHTMLを生成できる。実験的なエラーページ事前描画は使わない。

1. DNSの全レコード・TTL、Netlifyの公開コミットと設定を保存する。現状の観測値はNSがStar Domain、頂点のAが `104.198.14.52`。直前に再取得し、必要なら事前にTTLを短縮して旧TTL分待つ。GitHubのアカウント設定でドメイン所有権をTXTで検証する。
2. 移行PRのマージ前にNetlifyの自動公開を止める。Settings → Pages のSourceをGitHub Actionsにする。環境 `github-pages` の公開元を `master` に限定する。Custom domain に `munieru.jp` を保存してからDNSを変更する。Actions公開ではCNAMEファイルは不要。
3. 移行PRをマージする。再実行は `master` から手動で行う。以後は同ブランチへのpushで公開する。ビルドは読み取り権限で `npm ci`（prepareを含む）、`npm run generate` を実行し、`.output/public` を渡す。[デプロイジョブだけに pages と id-token の書き込みを許可する](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。
4. デプロイの成功を確認する。配信はドメイン直下専用。既定のプロジェクトURLの `/munieru.jp/` 配下では `/_nuxt/`、`/_ipx/`、言語リンクなどがドメイン直下を指す。そこでの表示を合否判定に使わない。
5. [公式のDNS設定](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)を再確認し、頂点のAを `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153` に置換する。IPv6を使う場合は公式のAAAAも設定し、旧配信先を混在させない。wwwを使う場合はCNAMEを `munierujp.github.io` にする。メール用のMX・TXTなどは維持する。
6. DNSチェックと証明書発行を確認し、Enforce HTTPSを有効にする。DNS反映やHTTPS設定の利用開始にはそれぞれ最大24時間かかる場合がある。移行中はNetlifyの旧デプロイを保持し、下記の確認後にTTLを戻す。

## 切り替え判定と復旧

切り替え時に実配信で以下を確認する。

- HTTPからHTTPSへの転送と証明書、`/` と `/en/` の200、言語メニューの往復を確認する。ブラウザ言語やCookieで自動転送しない。JS・CSS・最適化画像・Manifestを直接取得し、ステータスとContent-Typeを確認する。
- [ルートの404.html](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)を未知URLへの応答に使う。`/unknown/path?q=1#part` と `/en/unknown/path?q=1#part` でHTTP 404、アドレス維持、日英の案内・OGP・画像、各言語のトップへの復帰を確認する。JS無効時は専用案内とOGPを利用できない。
- 日英の初期HTMLでlang、canonical、hreflang、og:imageを比較する。URLは本番の `https://munieru.jp` を維持する。`robots.txt` から `sitemap_index.xml` と日英の子サイトマップを辿り、公開URLと一致することを確認する。
- HTTPS障害、主要ページ・画像の欠落、404や言語切り替えの不具合があれば、Actionsで公開ワークフローを無効化し、進行中の公開を止める。Netlifyの旧デプロイ・独自ドメイン・証明書を確認し、保存したDNSに戻す。旧デプロイの固定を解く前に移行PRをrevertし、Netlifyのビルド設定と転送ルールを復元する。反映後に上記を再確認する。Pagesを指すDNSが残っている間はPagesのドメイン設定を解除しない。

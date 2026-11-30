# アクセス解析

Google Analytics 4（GA4）のGoogleタグを、コミュニティ製の`nuxt-gtag` 5系で読み込みます。旧Nuxt 2向けの`@nuxtjs/google-analytics`は使いません。PVはGA4の拡張計測に任せ、Nuxtのルーターから手動送信しません。

現在の言語選択は、Manifestの言語も切り替えるためHTML全体を再読み込みします。その動作を維持し、通常のページ読み込みとNuxtのクライアント遷移の両方にGoogle標準の計測方法を使います。

## 本番の設定

1. [Google アナリティクス](https://analytics.google.com/)で、このサイトに使うGA4プロパティを選びます。未作成ならプロパティとウェブデータストリームを作成します。
2. 「管理」→「データの収集と修正」→「データ ストリーム」→対象のウェブストリームで、`G-`から始まる測定IDを確認します（[Googleの手順](https://support.google.com/analytics/answer/12270356?hl=ja)）。旧`UA-`形式のID・数字だけのプロパティIDやストリームIDは使えません。
3. ストリームの「拡張計測機能」で「ページビュー」を有効にし、詳細設定の「ブラウザの履歴イベントに基づくページの変更」も有効にします。閲覧状況の把握に不要なその他の拡張計測は無効にします。GTMやNetlify側のスニペット挿入で同じタグを重複導入しません。
4. Googleシグナル・広告のパーソナライズ・広告サービスとのリンクは使いません。プロパティのイベントデータ保持期間は必要最小限（まず2か月）に設定し、Googleとのデータ共有設定も用途に必要な範囲に限定します。
5. このサイトの測定IDは`netlify.toml`の`[context.production.environment]`に`GOOGLE_ANALYTICS_ID`として設定済みです。変更する場合は手順2で確認したIDへ更新します。本番ビルドだけへ渡され、管理画面での追加登録は不要です。設定ファイルの値は、管理画面・CLI・APIで設定した同名変数より優先されます（[Netlifyの仕様](https://docs.netlify.com/build/environment-variables/overview/#overrides)）。
6. 本番を再デプロイし、以下の確認を行います。静的生成時に埋め込む値なので、環境変数を変更しただけでは公開済みファイルには反映されません。

`nuxt.config.ts`は`NODE_ENV=production`かつNetlifyの`CONTEXT=production`の場合だけ測定IDを公開設定へ渡します。さらにブラウザで`BASE_URL`と同じホスト名か確認します。このためローカル生成・開発・Deploy Preview・ブランチデプロイと、本番生成物を別ホストで表示した場合はGoogleタグを読み込みません。測定IDが空の場合も無効です。`NUXT_PUBLIC_GTAG_ID`などによる上書きは使わず、指定した環境変数だけを設定してください。

`nuxt-gtag`を`initMode: 'manual'`で設定し、同意後に`useGtag().initialize()`でGoogleの`gtag.js`を直接読み込みます。同意前のタグ読み込み・事前接続は行わず、バンドルやサーバープロキシも使いません。静的配信にサーバー機能は追加しません。測定IDは秘密情報ではなく、同意後の通信先にも現れる公開識別子です。APIシークレットや管理用の認証情報は設定しません。

## 利用者への案内と同意

本番で測定IDが設定されている場合、フッターに日英の「アクセス解析とプライバシー」を表示します。未選択の場合は同じ案内を初回に開き、同意・拒否を同じ見た目のボタンで選べます。閉じる操作だけでは同意扱いにしません。どの選択でもサイトの内容を利用できます。

- 同意前・拒否後はGoogleタグを読み込まず、Googleへの解析通信や事前接続も行いません。拒否時のCookieless pingも送る方式ではありません。
- 同意すると閲覧ページ・参照元・端末情報などをGoogleへ送信し、GAのCookieを保存します。Googleシグナルと広告のパーソナライズをコード側でも無効にし、広告関連のConsent Mode v2の3項目を拒否します。
- 同意・拒否は必要な設定Cookie `analytics-consent`に180日間保存します。日本語と英語で共有し、フッターからいつでも変更できます。Cookieを削除した場合や保存期限を過ぎた場合は再度選択します。
- 同意を撤回すると、`useGtag().disableAnalytics()`で送信を止め、今回の導入で使う`_ga`・`_ga_<測定IDのG-以降>` Cookieを削除し、ページを再読み込みします。Cookie削除の範囲を明確にするため、GA側も`cookie_domain: 'none'`のホスト限定Cookieにします。既に送信したデータは撤回操作では削除されません。
- 案内から[Googleによるデータの利用](https://policies.google.com/technologies/partner-sites)を開けます。文面は`i18n/locales/ja.json`・`en.json`の`analytics`で管理します。

同意しない閲覧と広告ブロッカー等で遮断された閲覧は集計できません。計測開始前の操作を遡って送信する処理もありません。数値はサイトの全アクセス数とは異なります。収集項目や広告連携を増やす場合は、案内・同意内容と設定をあわせて見直してください。

## 動作確認

本番での確認時は、自分のテストアクセスも計測対象になることに注意してください。GA4のDebugViewを使う場合は、Google Analytics Debuggerなどで一時的にデバッグを有効にし、確認後に無効へ戻します。コードに`debug_mode`は固定しません。

| 条件・操作 | 確認すること |
| --- | --- |
| ローカル・Deploy Preview・測定ID未設定 | 案内が出ず、Googleタグと解析リクエストがない |
| 本番生成物をlocalhost・別ホストで配信 | 同意済みCookieがあってもGoogleへの通信がない |
| 本番の未選択状態・案内を閉じる・拒否 | Googleへの解析通信・事前接続・GA Cookieがない |
| 日本語`/`で同意 | タグの読み込みが1回で、現在のページの`page_view`が1件 |
| 英語`/en/`へ同意済みで直接アクセス | 英語ページの`page_view`が1件、案内は英語 |
| 日英切り替え・戻る・進む | 表示したページごとに`page_view`が1件、タグと`config`の重複なし |
| ページ内アンカー移動・テーマ切り替え | ページビューが意図せず増えない |
| 再読み込み・再訪・言語切り替え | 選択が維持され、同意の再入力を要求しない |
| フッターから同意を撤回 | ページを再読み込みし、設定Cookie以外のGA Cookieが消え、以後の解析通信がない |
| 同じサイトの別タブで撤回 | 同意済みのタブでも計測を停止する |
| 未知URLの404・通常ページへの復帰 | 日英の案内・復帰操作・パスが維持され、タグを重複初期化しない |

ブラウザのNetworkで`googletagmanager.com/gtag/js`と`google-analytics.com`への通信、ApplicationでCookie、GA4のDebugViewで`page_view`のURL・参照元と件数を確認します。言語別のタイトルやURLも確認し、通常の生成HTMLの日英canonical・hreflangは本番URLのままであることを確認してください。

測定ID未設定やGoogleタグを差し替えたローカル検証だけでは、GA4での実際の受信や拡張計測の重複を検証したことにはなりません。最終確認は実際の測定IDと本番のGA4設定で行います。

## 参照

- [nuxt-gtagの設定・同意後の初期化・計測停止API](https://nuxt.com/modules/gtag)
- [GoogleのSPA計測手順](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications)
- [Google Analyticsのプライバシー開示ポリシー](https://support.google.com/analytics/answer/7318509)
- [Googleの基本同意モード](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic)
- [Netlifyのビルド環境変数](https://docs.netlify.com/build/configure-builds/environment-variables/)

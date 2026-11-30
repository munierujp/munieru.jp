// @ts-check

/** TS非対応のLHCI標準ローダーへ公開する、静的サイトの計測設定。 */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを対象とし、ポートはstaticDistDirの配信時にLHCIが自動設定する。
    url: ['http://localhost/', 'http://localhost/en/']
  },
  // 代表レポートを一時公開する。filesystemへ切り替える場合は全実行をこの出力先へ保存する。
  upload: { target: 'temporary-public-storage', outputDir: './lighthouse-reports' }
}

// @ts-check

/** TS非対応のLHCI標準ローダーへ公開する、静的サイトの計測設定。 */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを対象とし、ポートはstaticDistDirの配信時にLHCIが自動設定する。
    url: ['http://localhost/', 'http://localhost/en/']
  },
  // 公開ストレージへ送信せず、全実行のHTML・JSONを成果物保存用に出力する。
  upload: { target: 'filesystem', outputDir: './lighthouse-reports' }
}

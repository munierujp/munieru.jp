// @ts-check

/** TS非対応のLHCI標準ローダーへ公開する、静的サイトの計測設定。 */
// 設定全体の型がnpm未配布のため、このサイトで使う項目をJSDocで検査する。
/** @satisfies {{ collect: { staticDistDir: string, url: string[] }, upload: { target: 'filesystem', outputDir: string } }} */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを対象とし、ポートはstaticDistDirの配信時にLHCIが自動設定する。
    url: ['http://localhost/', 'http://localhost/en/']
  },
  // 公開ストレージへ送信せず、全実行のHTML・JSONを成果物保存用に出力する。
  upload: { target: 'filesystem', outputDir: './lighthouse-reports' }
}

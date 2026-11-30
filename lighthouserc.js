// @ts-check

/** Node 26のrequire(ESM)でLHCIへ公開する、静的サイトの計測設定。 */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを計測し、404・フォールバックHTMLは対象にしない。
    url: ['http://localhost/', 'http://localhost/en/'],
    numberOfRuns: 3,
    settings: {
      formFactor: 'mobile',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
    }
  },
  // assertを使わず、全実行のHTML・JSONをローカルへ出力する。
  upload: { target: 'filesystem', outputDir: './lighthouse-reports' }
}

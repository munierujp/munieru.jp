// @ts-check

/** TS非対応のLHCI標準ローダーへ公開する、静的サイトの計測設定。 */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを対象とし、ポートはstaticDistDirの配信時にLHCIが自動設定する。
    url: ['http://localhost/', 'http://localhost/en/'],
    settings: /** @satisfies {import('lighthouse').Flags} */ ({
      // 表示速度・アクセシビリティ・実装品質・SEOを確認する初期の計測範囲。
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
    })
  },
  // 公開ストレージへ送信せず、全実行のHTML・JSONを成果物保存用に出力する。
  upload: { target: 'filesystem', outputDir: './lighthouse-reports' }
}

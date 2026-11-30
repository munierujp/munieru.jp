// @ts-check

/** TS非対応のLHCI標準ローダーへ公開する、静的サイトの計測設定。 */
export const ci = {
  collect: {
    staticDistDir: './.output/public',
    // 日英トップだけを対象とし、ポートはstaticDistDirの配信時にLHCIが自動設定する。
    url: ['http://localhost/', 'http://localhost/en/'],
    // LHCIの既定と同じ3回で計測の振れを扱い、初期導入の実行時間を抑える。
    numberOfRuns: 3,
    settings: /** @satisfies {import('lighthouse').Flags} */ ({
      // 低速端末を模した条件での変化を先に拾う。アクセス比率を根拠とした選択ではない。
      formFactor: 'mobile',
      // 表示速度・アクセシビリティ・実装品質・SEOを確認する初期の計測範囲。
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
    })
  },
  // 公開ストレージへ送信せず、全実行のHTML・JSONを成果物保存用に出力する。
  upload: { target: 'filesystem', outputDir: './lighthouse-reports' }
}

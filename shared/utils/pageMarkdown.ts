/** Markdownを公開するページの正規パス（末尾スラッシュ付き）と、llms.txtで使うリンク名。 */
export const markdownPages = {
  '/': 'トップページ（日本語）',
  '/en/': 'Home (English)'
}

/**
 * 静的HTMLのディレクトリと同じ位置に置くMarkdownのパスを返す。
 * @param pagePath - 末尾スラッシュ付きの正規パス
 * @returns Markdown版のパス
 */
export function pageMarkdownPath (pagePath: string) {
  return pagePath + 'index.md'
}

/**
 * ページの公開パスからMarkdown版のパスを求める。
 * @param pagePath - ページの公開パス
 * @returns Markdown版の公開パス
 */
export function getPageMarkdownPath (pagePath: string): string {
  return pagePath + (pagePath.endsWith('/') ? 'index.md' : '.md')
}

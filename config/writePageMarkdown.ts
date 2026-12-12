import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { htmlToMarkdown } from '@mdream/js'
import { clean } from '@mdream/js/clean'
import { filterPlugin, frontmatterPlugin } from '@mdream/js/plugins'
import type { NitroHooks } from 'nitropack/types'
import { getPageMarkdownPath } from '../shared/utils/pageMarkdown'
import { BASE_URL } from '../shared/utils/site'

/** Markdown版を公開するページのパス。 */
const markdownRoutes = new Set(['/', '/en/'])

/**
 * 対象ページの事前描画HTMLをMarkdownに変換し、配信用ファイルに書き出す。
 * @param page - Nitroが事前描画したルート
 * @param nitro - 静的生成の出力先を持つNitroインスタンス
 */
export const writePageMarkdown: NitroHooks['prerender:generate'] = async (page, nitro): Promise<void> => {
  if (page.error || page.skip || !markdownRoutes.has(page.route)) return

  if (!page.contents) throw new Error(`事前描画したHTMLが空です: ${page.route}`)

  const markdown = htmlToMarkdown(page.contents, {
    origin: new URL(page.route, BASE_URL).href,
    // リンク横のロゴなど、代替テキストがない装飾画像を省く。
    clean: clean({ emptyImages: true }),
    plugins: [
      frontmatterPlugin(),
      filterPlugin({
        // headからタイトルを取り、mainだけを本文にする。
        include: ['head', 'main'],
        // フロントマターはタイトルに絞る。
        exclude: ['meta']
      })
    ]
  })
  if (!markdown.startsWith('---\ntitle: ')) throw new Error(`HTMLのページタイトルが空です: ${page.route}`)
  if (!markdown.includes('\n---\n\n')) throw new Error(`変換結果のMarkdownが空です: ${page.route}`)

  const output = path.join(nitro.options.output.publicDir, getPageMarkdownPath(page.route))
  await mkdir(path.dirname(output), { recursive: true })
  await writeFile(output, markdown + '\n')
}

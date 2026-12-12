import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { htmlToMarkdown } from '@mdream/js'
import { extractionPlugin, filterPlugin } from '@mdream/js/plugins'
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

  let title = ''
  const markdown = htmlToMarkdown(page.contents, {
    origin: new URL(page.route, BASE_URL).href,
    plugins: [
      extractionPlugin({
        title: (element): void => {
          if (element.parent?.name === 'head') title = element.textContent.trim()
        }
      }),
      filterPlugin({
        // ページタイトルと本文を対象にし、ヘッダーやフッターを除く。
        include: ['title', 'main'],
        // リンク横のロゴなど、本文に情報を足さない装飾画像を省く。
        exclude: ['img[alt=""]']
      })
    ]
  })
  if (!title) throw new Error(`HTMLのページタイトルが空です: ${page.route}`)
  if (!markdown) throw new Error(`変換結果のMarkdownが空です: ${page.route}`)

  const output = path.join(nitro.options.output.publicDir, getPageMarkdownPath(page.route))
  await mkdir(path.dirname(output), { recursive: true })
  const heading = title.replaceAll(/\s+/gu, ' ').replaceAll(/[\\`*_[\]<>~&#]/gu, String.raw`\$&`)
  await writeFile(output, `# ${heading}\n\n${markdown}\n`)
}

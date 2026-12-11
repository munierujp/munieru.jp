import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { htmlToMarkdown } from '@mdream/js'
import { filterPlugin, frontmatterPlugin, isolateMainPlugin } from '@mdream/js/plugins'
import type { NitroHooks } from 'nitropack/types'
import { markdownPages, pageMarkdownPath } from '../shared/utils/pageMarkdown'
import { BASE_URL } from '../shared/utils/site'

/**
 * 公開対象ページの静的HTMLから、公開する本文のMarkdownを生成する。
 * @param page - Nitroが描画したページ
 * @param nitro - 静的生成の出力先を持つNitroインスタンス
 */
export const writePageMarkdown: NitroHooks['prerender:generate'] = async (page, nitro) => {
  if (!Object.hasOwn(markdownPages, page.route) || page.error || page.skip) return

  const html = page.contents
  if (!html || !/<main[\s>]/i.test(html)) {
    throw new Error(`Markdownの変換元になる本文がありません: ${page.route}`)
  }

  const pageUrl = new URL(page.route, BASE_URL).href
  const markdown = htmlToMarkdown(html, {
    origin: pageUrl,
    plugins: [
      // HTMLのメタ情報と正規URLを先頭のYAMLに記録する。
      frontmatterPlugin({ additionalFields: { canonical_url: pageUrl } }),
      // ヘッダーやフッターを除き、本文のみに絞る。
      isolateMainPlugin(),
      // 操作用の要素と装飾を省き、本文内のリンクや意味のある画像を残す。
      filterPlugin({ exclude: ['nav', 'button', 'svg', '[aria-hidden="true"]', 'img[alt=""]'] })
    ]
  })

  const output = path.join(nitro.options.output.publicDir, pageMarkdownPath(page.route))
  await mkdir(path.dirname(output), { recursive: true })
  await writeFile(output, markdown.trimEnd() + '\n')
}

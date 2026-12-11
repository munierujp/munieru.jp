import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { htmlToMarkdown } from '@mdream/js'
import { filterPlugin, frontmatterPlugin, isolateMainPlugin } from '@mdream/js/plugins'
import type { NitroHooks } from 'nitropack/types'
import { BASE_URL, homeMarkdownPaths } from '../shared/utils/site'

/**
 * 日英トップの静的HTMLから、公開する本文のMarkdownを生成する。
 * @param page - Nitroが描画したページ
 * @param nitro - 静的生成の出力先を持つNitroインスタンス
 */
export const writeHomeMarkdown: NitroHooks['prerender:generate'] = async (page, nitro) => {
  if (page.route !== '/' && page.route !== '/en/') return
  if (page.error || page.skip) return

  const html = page.contents
  if (!html || !/<main[\s>]/i.test(html)) {
    throw new Error(`Markdownの変換元になる本文がありません: ${page.route}`)
  }

  const pageUrl = new URL(page.route, BASE_URL).href
  const markdown = htmlToMarkdown(html, {
    origin: pageUrl,
    plugins: [
      frontmatterPlugin({ additionalFields: { canonical_url: pageUrl } }),
      isolateMainPlugin(),
      filterPlugin({ exclude: ['nav', 'button', 'svg', '[aria-hidden="true"]', 'img[alt=""]'] })
    ]
  })

  const output = path.join(nitro.options.output.publicDir, page.route === '/' ? homeMarkdownPaths.ja : homeMarkdownPaths.en)
  await mkdir(path.dirname(output), { recursive: true })
  await writeFile(output, markdown.trimEnd() + '\n')
}

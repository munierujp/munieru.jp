import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { htmlToMarkdown } from '@mdream/js'
import { filterPlugin } from '@mdream/js/plugins'
import type { NitroHooks } from 'nitropack/types'
import { BASE_URL, homeMarkdownPaths } from '../shared/utils/site'

const bodyFilter = filterPlugin({
  include: ['main'],
  exclude: ['nav', 'button', 'svg', '[aria-hidden="true"]', 'img[alt=""]']
})

/**
 * 日英トップの事前描画HTMLからMarkdown版を生成する。
 * @param page - Nitroが事前描画したルート
 * @param nitro - 静的生成の出力先を持つNitroインスタンス
 */
export const writeHomeMarkdown: NitroHooks['prerender:generate'] = async (page, nitro): Promise<void> => {
  if (page.error || page.skip || (page.route !== '/' && page.route !== '/en/')) return

  const markdown = htmlToMarkdown(page.contents ?? '', {
    origin: new URL(page.route, BASE_URL).href,
    plugins: [bodyFilter]
  }).trimEnd()
  if (!markdown) throw new Error(`Markdownの変換元になる本文がありません: ${page.route}`)

  const output = path.join(nitro.options.output.publicDir, homeMarkdownPaths[page.route === '/' ? 'ja' : 'en'])
  await mkdir(path.dirname(output), { recursive: true })
  await writeFile(output, markdown + '\n')
}

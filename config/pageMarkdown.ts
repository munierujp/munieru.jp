import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NuxtModule } from '@nuxt/schema'
import type { MdreamLlmsTxtGeneratePayload } from '@mdream/nuxt/runtime/types'
import { inspectMarkdownPage } from './mdreamPage'
import { BASE_URL } from '../shared/utils/site'

/**
 * Markdownを公開するページの正規URLを返す。
 * @param html - Nitroが静的生成したHTML
 * @param sourceUrl - Markdownを生成した元のページURL
 * @returns 公開対象の正規URL
 */
function markdownPageUrl (html: string, sourceUrl: URL) {
  const { canonical, hasMain, noindex } = inspectMarkdownPage(html)
  const url = new URL(canonical || sourceUrl.href, sourceUrl)
  if (!hasMain || noindex || url.origin !== sourceUrl.origin ||
      url.pathname.replace(/\/$/, '') !== sourceUrl.pathname.replace(/\/$/, '')) return
  return url
}

/**
 * mdreamの生成結果から、正規URLに対応する公開対象を集める。
 * @param convertedPages - mdreamが変換したページ
 * @param htmlFiles - ページのルートとNitroが書き出したHTMLの対応
 * @returns 公開パスとページの対応
 */
async function collectPublishedPages (convertedPages: MdreamLlmsTxtGeneratePayload['pages'], htmlFiles: Map<string, string>) {
  const pages = new Map<string, { html: string, htmlFile: string, content: string, label: string }>()
  for (const { url, content, title, filePath } of convertedPages) {
    const sourceUrl = new URL(url.replace(/\/index\.md$/, '/').replace(/\.md$/, ''), BASE_URL)
    const htmlFile = htmlFiles.get(sourceUrl.pathname.replace(/\/$/, ''))
    if (!htmlFile || !filePath) continue
    const html = await readFile(htmlFile, 'utf8')
    const canonical = markdownPageUrl(html, sourceUrl)
    if (!canonical) continue

    const href = canonical.pathname.endsWith('/') ? canonical.pathname + 'index.md' : canonical.pathname.replace(/\.html$/, '') + '.md'
    if (href !== url && pages.has(href)) continue

    const label = (title || canonical.pathname).replaceAll(/[\\[\]]/g, String.raw`\$&`)
    pages.set(href, { html, htmlFile, content, label })
  }

  return pages
}

/**
 * モジュールの生成物を正規URLに揃え、HTMLとllms.txtにリンクを追加する。
 * @param payload - mdreamが変換したページと案内ファイルの本文
 * @param publicDir - Nitroの公開ディレクトリ
 * @param htmlFiles - ページのルートとNitroが書き出したHTMLの対応
 */
async function publishMarkdown (payload: MdreamLlmsTxtGeneratePayload, publicDir: string, htmlFiles: Map<string, string>) {
  const pages = await collectPublishedPages(payload.pages, htmlFiles)
  const publishedFiles = new Set(pages.keys().map(href => path.join(publicDir, decodeURI(href))))
  for (const { filePath } of payload.pages) {
    if (!filePath) continue
    const generated = path.join(publicDir, filePath)
    if (!publishedFiles.has(generated)) await rm(generated, { force: true })
  }

  const links = []
  const sortedPages = pages.entries().toArray().toSorted(([a], [b]) => a.localeCompare(b))
  for (const [href, page] of sortedPages) {
    const output = path.join(publicDir, decodeURI(href))
    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, page.content.trimEnd() + '\n')
    const alternate = `<link rel="alternate" type="text/markdown" href="${href.replaceAll('&', '&amp;')}">`
    await writeFile(page.htmlFile, page.html.replace('</head>', () => alternate + '</head>'))
    links.push(`- [${page.label}](<${new URL(href, BASE_URL)}>)`)
  }

  const intro = await readFile(new URL('../public/llms.txt', import.meta.url), 'utf8')
  payload.content = links.length === 0 ? intro : `${intro.trimEnd()}\n\n## Pages\n\n${links.join('\n')}\n`
  payload.fullContent = ''
}

export const setupPageMarkdown: NuxtModule = (_options, nuxt) => {
  nuxt.hook('nitro:init', (nitro) => {
    const publicDir = nitro.options.output.publicDir
    const htmlFiles = new Map<string, string>()
    nitro.hooks.hook('prerender:config', (config) => {
      const handler = fileURLToPath(new URL('mdream-directory-index.ts', import.meta.url))
      config.handlers = [{ middleware: true, handler }, ...(config.handlers ?? [])]
    })
    nitro.hooks.hook('prerender:generate', ({ route, fileName, skip, error }) => {
      if (skip || error || !fileName?.endsWith('.html') || ['/200.html', '/404.html'].includes(route)) return

      htmlFiles.set(new URL(route, BASE_URL).pathname.replace(/\/$/, ''), path.join(publicDir, fileName))
    })
    nuxt.hook('mdream:llms-txt', payload => publishMarkdown(payload, publicDir, htmlFiles))
  })
}

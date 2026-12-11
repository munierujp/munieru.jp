import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { ELEMENT_NODE, TEXT_NODE, htmlToMarkdown, type ElementNode, type TextNode } from '@mdream/js'
import { parseHtml } from '@mdream/js/parse'
import { filterPlugin, isolateMainPlugin } from '@mdream/js/plugins'
import type { NitroHooks } from 'nitropack/types'
import { BASE_URL } from '../shared/utils/site'

/**
 * 事前描画されたHTMLからMarkdown版を作り、HTMLとllms.txtから案内する。
 * @param result - Nitroが書き出したルートの一覧
 * @param publicDir - 静的生成の出力ディレクトリ
 */
export async function writePageMarkdown (result: Parameters<NitroHooks['prerender:done']>[0], publicDir: string) {
  const links = new Map<string, string>()
  for (const page of result.prerenderedRoutes) {
    // 事前描画リストにはHTML以外の出力やNuxtのSPAフォールバックも含まれる。
    if (!page.fileName?.endsWith('.html') || page.route === '/200.html' || page.route === '/404.html') continue

    const htmlFile = path.join(publicDir, page.fileName)
    const html = await readFile(htmlFile, 'utf8')
    const headEnd = html.indexOf('</head>')
    if (headEnd === -1 || !/<main[\s>]/i.test(html)) continue

    const { events } = parseHtml(html.slice(0, headEnd))
    const elements = events.filter(({ type, node }) => type === 0 && node.type === ELEMENT_NODE)
      .map(({ node }) => node as ElementNode)
    const canonical = elements.find(({ name, attributes }) => name === 'link' && attributes.rel === 'canonical')?.attributes.href
    const robots = elements.find(({ name, attributes }) => name === 'meta' && attributes.name === 'robots')?.attributes.content
    const routeUrl = new URL(page.route, BASE_URL)
    // このサイトではディレクトリの正規URLに末尾スラッシュを付ける。
    if (!path.posix.extname(routeUrl.pathname) && !routeUrl.pathname.endsWith('/')) routeUrl.pathname += '/'
    const pageUrl = canonical ? new URL(canonical, routeUrl) : routeUrl
    if (pageUrl.origin !== routeUrl.origin ||
        pageUrl.pathname.replace(/\/$/, '') !== routeUrl.pathname.replace(/\/$/, '') ||
        /\b(?:noindex|none)\b/i.test(robots ?? '')) continue

    const markdownPath = pageUrl.pathname.endsWith('/')
      ? pageUrl.pathname + 'index.md'
      : pageUrl.pathname.replace(/\.html$/, '') + '.md'
    const output = path.join(publicDir, decodeURI(markdownPath))
    const markdown = htmlToMarkdown(html, {
      origin: pageUrl.href,
      plugins: [
        // サイト共通のヘッダーやフッターを除き、本文に絞る。
        isolateMainPlugin(),
        // 本文内の操作や装飾を省き、リンクと意味のある画像を残す。
        filterPlugin({ exclude: ['nav', 'button', 'svg', '[aria-hidden="true"]', 'img[alt=""]'] })
      ]
    })

    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, markdown.trimEnd() + '\n')
    const alternate = `<link rel="alternate" type="text/markdown" href="${markdownPath.replaceAll('&', '&amp;')}">`
    await writeFile(htmlFile, html.slice(0, headEnd) + alternate + html.slice(headEnd))

    const title = events.filter(({ type, node }) => type === 0 && node.type === TEXT_NODE && node.parent?.name === 'title')
      .map(({ node }) => (node as TextNode).value).join('').trim() || pageUrl.pathname
    links.set(markdownPath, title.replaceAll(/[\\[\]]/g, String.raw`\$&`))
  }

  // public/llms.txtの案内文に、今回実際に作ったファイルへのリンクを追加する。
  const indexFile = path.join(publicDir, 'llms.txt')
  const introduction = await readFile(new URL('../public/llms.txt', import.meta.url), 'utf8')
  const pages = [...links].toSorted(([a], [b]) => a.localeCompare(b))
    .map(([url, title]) => `- [${title}](<${new URL(url, BASE_URL)}>)`)
  if (pages.length > 0) await writeFile(indexFile, [introduction.trimEnd(), '## Pages', pages.join('\n')].join('\n\n') + '\n')
}

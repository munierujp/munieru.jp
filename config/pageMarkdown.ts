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
  const pages = new Map<string, string>()
  for (const { fileName, route } of result.prerenderedRoutes) {
    if (!fileName?.endsWith('.html') || ['/200.html', '/404.html'].includes(route)) continue

    const htmlFile = path.join(publicDir, fileName)
    const html = await readFile(htmlFile, 'utf8')
    const nodes = parseHtml(html).events.map(({ node }) => node)
    const elements = nodes.filter((node): node is ElementNode => node.type === ELEMENT_NODE)
    if (elements.every(({ name }) => name !== 'main')) continue

    const canonical = elements.find(({ name, attributes }) => name === 'link' && attributes.rel === 'canonical')?.attributes.href
    const robots = elements.find(({ name, attributes }) => name === 'meta' && attributes.name === 'robots')?.attributes.content
    const routeUrl = new URL(route, BASE_URL)
    // 正規URLの指定がないディレクトリは、Nitroのindex.html配置に合わせる。
    if (fileName.endsWith('/index.html') && !routeUrl.pathname.endsWith('/')) routeUrl.pathname += '/'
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
    await writeFile(htmlFile, html.replace('</head>', () => alternate + '</head>'))

    const title = nodes.find((node): node is TextNode => node.type === TEXT_NODE && node.parent?.name === 'title')?.value.trim()
    const label = (title || pageUrl.pathname).replaceAll(/[\\[\]]/g, String.raw`\$&`)
    pages.set(markdownPath, `- [${label}](<${new URL(markdownPath, BASE_URL)}>)`)
  }

  // 案内文と、実際に生成したMarkdownの一覧を公開ファイルにまとめる。
  if (pages.size === 0) return
  const introduction = await readFile(new URL('../public/llms.txt', import.meta.url), 'utf8')
  const links = pages.entries().toArray().toSorted(([a], [b]) => a.localeCompare(b)).map(([, link]) => link).join('\n')
  await writeFile(path.join(publicDir, 'llms.txt'), `${introduction.trimEnd()}\n\n## Pages\n\n${links}\n`)
}

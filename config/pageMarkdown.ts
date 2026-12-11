import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { ELEMENT_NODE, TEXT_NODE, htmlToMarkdown, type ElementNode, type TextNode } from '@mdream/js'
import { parseHtml } from '@mdream/js/parse'
import { filterPlugin, isolateMainPlugin } from '@mdream/js/plugins'
import type { PrerenderRoute } from 'nitropack/types'
import { BASE_URL } from '../shared/utils/site'

const markdownPlugins = [
  isolateMainPlugin(),
  filterPlugin({ exclude: ['nav', 'button', 'svg', '[aria-hidden="true"]', 'img[alt=""]'] })
]

/**
 * 対象ページのMarkdown本文と案内リンクを生成する。
 * @param html - 事前描画されたHTML
 * @param routeUrl - 事前描画したルートのURL
 * @returns 公開対象ページのMarkdownとリンク
 */
function convertPage (html: string, routeUrl: URL): { href: string, markdown: string, link: string } | undefined {
  const nodes = parseHtml(html).events.map(({ node }) => node)
  const elements = nodes.filter((node): node is ElementNode => node.type === ELEMENT_NODE)
  if (elements.every(({ name }) => name !== 'main')) return

  const canonical = elements.find(({ name, attributes }) => name === 'link' && attributes.rel === 'canonical')?.attributes.href
  const robots = elements.find(({ name, attributes }) => name === 'meta' && attributes.name === 'robots')?.attributes.content
  const url = new URL(canonical || routeUrl.href, routeUrl)
  if (url.origin !== routeUrl.origin ||
      url.pathname.replace(/\/$/, '') !== routeUrl.pathname.replace(/\/$/, '') ||
      /\b(?:noindex|none)\b/i.test(robots ?? '')) return

  const href = url.pathname.endsWith('/') ? url.pathname + 'index.md' : url.pathname.replace(/\.html$/, '') + '.md'
  const title = nodes.find((node): node is TextNode => node.type === TEXT_NODE && node.parent?.name === 'title')?.value.trim()
  const label = (title || url.pathname).replaceAll(/[\\[\]]/g, String.raw`\$&`)
  const markdown = htmlToMarkdown(html, { origin: url.href, plugins: markdownPlugins })
  return { href, markdown: markdown.trimEnd() + '\n', link: `- [${label}](<${new URL(href, BASE_URL)}>)` }
}

/**
 * 事前描画したページのMarkdown版を保存し、HTMLとllms.txtにリンクを追加する。
 * @param routes - Nitroが書き出したルートの一覧
 * @param publicDir - 静的生成の出力ディレクトリ
 */
export async function writePageMarkdown (routes: PrerenderRoute[], publicDir: string): Promise<void> {
  const links = new Map<string, string>()
  for (const { fileName, route } of routes) {
    if (!fileName?.endsWith('.html') || ['/200.html', '/404.html'].includes(route)) continue

    const htmlFile = path.join(publicDir, fileName)
    const html = await readFile(htmlFile, 'utf8')
    const routeUrl = new URL(route, BASE_URL)
    if (fileName.endsWith('/index.html') && !routeUrl.pathname.endsWith('/')) routeUrl.pathname += '/'
    const page = convertPage(html, routeUrl)
    if (!page) continue

    const output = path.join(publicDir, decodeURI(page.href))
    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, page.markdown)
    const alternate = `<link rel="alternate" type="text/markdown" href="${page.href.replaceAll('&', '&amp;')}">`
    await writeFile(htmlFile, html.replace('</head>', () => alternate + '</head>'))
    links.set(page.href, page.link)
  }

  if (links.size === 0) return
  const intro = await readFile(new URL('../public/llms.txt', import.meta.url), 'utf8')
  const pages = links.entries().toArray().toSorted(([a], [b]) => a.localeCompare(b)).map(([, link]) => link)
  await writeFile(path.join(publicDir, 'llms.txt'), [intro.trimEnd(), '## Pages', pages.join('\n') + '\n'].join('\n\n'))
}

import { ELEMENT_NODE, type ElementNode } from '@mdream/js'
import { parseHtml } from '@mdream/js/parse'

/**
 * 事前描画したページから、Markdownの公開とURL解決に必要な情報を取り出す。
 * @param html - Nitroが生成したHTML
 * @returns 正規URLと本文・インデックス指定の情報
 */
export function inspectMarkdownPage (html: string) {
  const elements = parseHtml(html).events.map(({ node }) => node)
    .filter((node): node is ElementNode => node.type === ELEMENT_NODE)
  const canonical = elements.find(({ name, attributes }) => name === 'link' && attributes.rel === 'canonical')?.attributes.href
  const robots = elements.find(({ name, attributes }) => name === 'meta' && attributes.name === 'robots')?.attributes.content
  return {
    canonical,
    hasBase: elements.some(({ name, attributes }) => name === 'base' && attributes.href),
    hasMain: elements.some(({ name }) => name === 'main'),
    noindex: /\b(?:noindex|none)\b/i.test(robots ?? '')
  }
}

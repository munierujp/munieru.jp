import { defineEventHandler, getHeader } from 'h3'
import { useNitroApp } from 'nitropack/runtime'
import { inspectMarkdownPage } from './mdreamPage'
import { BASE_URL } from '../shared/utils/site'

// @mdream/nuxt 3.0.0が入れ子のindex.mdから取り除くのは.mdだけ。
export default defineEventHandler(async (event) => {
  if (getHeader(event, 'x-nitro-prerender') || !event.path.endsWith('/index')) return

  const source = new URL(event.path.slice(0, -'index'.length), BASE_URL)
  const response = await useNitroApp().localFetch(source.pathname)
  if (!response.ok || !response.headers.get('content-type')?.startsWith('text/html')) return response

  let html = await response.text()
  const { canonical, hasBase } = inspectMarkdownPage(html)
  // 変換エンジンが相対リンクを元のページURLから解決できるようにする。
  if (!hasBase) {
    const base = new URL(canonical || source.href, source).href.replaceAll('&', '&amp;')
    html = html.replace('</head>', () => `<base href="${base}"></head>`)
  }
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8' }
  })
})

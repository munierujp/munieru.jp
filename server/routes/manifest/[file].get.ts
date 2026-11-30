import ja from '../../../i18n/locales/ja.json' with { type: 'json' }
import en from '../../../i18n/locales/en.json' with { type: 'json' }

/**
 * 翻訳辞書の主名義からホーム画面用のManifestを返し、ビルド時に静的生成する。
 */
export default defineEventHandler((event) => {
  const file = getRouterParam(event, 'file')
  if (file !== 'ja.webmanifest' && file !== 'en.webmanifest') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  const locale = file === 'en.webmanifest' ? 'en' : 'ja'

  setHeader(event, 'Content-Type', 'application/manifest+json')
  return {
    name: locale === 'en' ? en.site.name : ja.site.name,
    short_name: locale === 'en' ? en.site.name : ja.site.name,
    lang: locale,
    start_url: locale === 'en' ? '/en/' : '/',
    display: 'browser',
    icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }]
  }
})

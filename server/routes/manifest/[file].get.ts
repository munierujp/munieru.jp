import home from '#shared/data/home.yaml'

/** プロフィールの言語別の名前からホーム画面用のManifestを返し、ビルド時に静的生成する。 */
export default defineEventHandler((event) => {
  const file = getRouterParam(event, 'file')
  if (file !== 'ja.webmanifest' && file !== 'en.webmanifest') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  const locale = file === 'en.webmanifest' ? 'en' : 'ja'

  setHeader(event, 'Content-Type', 'application/manifest+json')
  return {
    name: home.profile.name[locale],
    short_name: home.profile.name[locale],
    lang: locale,
    start_url: locale === 'en' ? '/en/' : '/',
    display: 'browser',
    icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }]
  }
})

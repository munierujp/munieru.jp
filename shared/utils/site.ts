/** 静的生成とOGP生成で共有する、ルート配信専用の公開定数。 */

/** フッターから案内する、このサイトのソースコードURL。 */
export const REPOSITORY_URL = 'https://github.com/munierujp/munieru.jp'

/** 公開サイトのルートURL。末尾のスラッシュを含める。 */
export const BASE_URL = 'https://munieru.jp/'

/** HTML、llms.txt、静的生成で共用する言語別のMarkdown版のパス。 */
export const homeMarkdownPaths = { ja: '/index.md', en: '/en/index.md' }

/** メタ情報とフッターで共有する、先頭の`@`を含まないXアカウント名。 */
export const X_ID = 'munieru_jp'

/** フッターから案内するXアカウントのURL。 */
export const X_URL = `https://x.com/${X_ID}`

/** 日本語OGPの固定出力先。public配下の相対パス。 */
export const OG_IMAGE_PATH = 'ogp.png'

/** 英語OGPの固定出力先。public配下の相対パス。 */
export const OG_IMAGE_PATH_EN = 'en/ogp.png'

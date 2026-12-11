import { markdownPages, pageMarkdownPath } from '#shared/utils/pageMarkdown'
import { BASE_URL } from '#shared/utils/site'

/** 公開対象ページのMarkdown版を案内する。 */
export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return [
    '# ムニエル / Munieru',
    '',
    '> ムニエルの公式サイト。プロフィール、個人開発の作品、書籍、登壇を掲載しています。',
    '> Munieru’s official site, with a profile, personal projects, books, and talks.',
    '',
    '## Pages',
    '',
    ...Object.entries(markdownPages).map(([route, title]) => `- [${title}](${new URL(pageMarkdownPath(route), BASE_URL)})`),
    ''
  ].join('\n')
})

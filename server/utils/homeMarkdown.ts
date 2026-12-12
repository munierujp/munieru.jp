import { books } from '~/data/books'
import { serviceLinks } from '~/data/serviceLinks'
import { skills } from '~/data/skills'
import { supportLinks } from '~/data/supportLinks'
import { talks } from '~/data/talks'
import { works } from '~/data/works'
import en from '../../i18n/locales/en.json' with { type: 'json' }
import ja from '../../i18n/locales/ja.json' with { type: 'json' }
import { BASE_URL } from '../../shared/utils/site'

const messages = { ja, en }

/**
 * リンクのラベルに含まれる角括弧とバックスラッシュをエスケープする。
 * @param label - 表示名
 * @param url - リンク先
 * @returns Markdownリンク
 */
function link (label: string, url: string): string {
  const escapedLabel = label.replaceAll(/[\\[\]]/g, String.raw`\$&`)
  return `[${escapedLabel}](<${url}>)`
}

/**
 * HTMLの一覧と同じく公開日が新しい項目から並べる。
 * @param items - 元の一覧
 * @returns 日付の降順に並べた一覧
 */
function newestFirst<T extends { date: string }> (items: T[]): T[] {
  return items.toSorted((a, b) => b.date.localeCompare(a.date))
}

/**
 * 公開データと翻訳から、言語別トップページのMarkdownを組み立てる。
 * @param locale - 出力する言語
 * @returns Markdownのレスポンス
 */
export function homeMarkdownResponse (locale: keyof typeof messages): Response {
  const { site, nuxtSiteConfig, profile, ui } = messages[locale]
  const homeUrl = locale === 'en' ? new URL('en/', BASE_URL).href : BASE_URL

  const workEntries = newestFirst(works).map(work => {
    const title = work.publicationEnded ? `${work.title}（${ui.publicationEnded}）` : link(work.title, work.url)
    const source = work.publicationEnded || work.github !== work.url ? link('GitHub', work.github) : ''
    return [
      `### ${title}`,
      `${ui.categories[work.category]} / ${work.date}`,
      work.description[locale],
      source
    ].filter(Boolean).join('\n\n')
  })

  const bookEntries = newestFirst(books).map(book => [
    `### ${link(book.title, book.url)}`,
    `${book.format[locale]} / ${book.date}`,
    book.description[locale],
    `!${link(ui.cover.replace('{title}', () => book.title), new URL(book.image, BASE_URL).href)}`
  ].join('\n\n'))

  const talkEntries = newestFirst(talks).map(talk => [
    `### ${link(talk.title, talk.url)}`,
    locale === 'en' ? talk.englishTitle : undefined,
    `${talk.format} / ${talk.date}`,
    link(talk.eventTitle, talk.eventUrl),
    locale === 'en' ? talk.englishEventTitle : undefined,
    `!${link(ui.cover.replace('{title}', () => talk.title), new URL(talk.image, BASE_URL).href)}`
  ].filter(Boolean).join('\n\n'))

  const markdown = [
    `# ${site.name} (${site.alternateName})`,
    link(nuxtSiteConfig.name, homeUrl),
    profile.summary,
    profile.development,
    profile.hobbies,
    `!${link(ui.profileImage, new URL('/profile.png', BASE_URL).href)}`,
    `## ${ui.headings.links}`,
    serviceLinks.map(({ title, url }) => `- ${link(title, url)}`).join('\n'),
    `## ${ui.headings.skills}`,
    skills.map(({ name }) => `- ${typeof name === 'string' ? name : name[locale]}`).join('\n'),
    `## ${ui.headings.works}`,
    ...workEntries,
    `## ${ui.headings.books}`,
    ...bookEntries,
    `## ${ui.headings.talks}`,
    ...talkEntries,
    `## ${ui.headings.support}`,
    supportLinks.map(({ title, url }) => `- ${link(typeof title === 'string' ? title : title[locale] ?? url, url)}`).join('\n')
  ].join('\n\n')

  return new Response(`${markdown}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

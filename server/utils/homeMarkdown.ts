import home from '#shared/data/home.yaml'
import { newestFirst } from '#shared/utils/newestFirst'
import { books } from '~/data/books'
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
function link (label: string, url: string) {
  const escapedLabel = label.replaceAll(/[\\[\]]/g, String.raw`\$&`)
  return `[${escapedLabel}](<${url}>)`
}

/**
 * HTMLと同じ公開データから、言語別トップページの本文とリンクを生成する。
 * @param locale - 出力する言語
 * @returns Markdownのレスポンス
 */
export function homeMarkdownResponse (locale: keyof typeof messages) {
  const { site, nuxtSiteConfig, ui } = messages[locale]
  const { summary, development, hobbies } = home.profile[locale]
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
    book.description[locale]
  ].join('\n\n'))

  const talkEntries = newestFirst(talks).map(talk => [
    `### ${link(talk.title, talk.url)}`,
    locale === 'en' ? talk.englishTitle : undefined,
    `${talk.format} / ${talk.date}`,
    link(talk.eventTitle, talk.eventUrl),
    locale === 'en' ? talk.englishEventTitle : undefined
  ].filter(Boolean).join('\n\n'))

  const sections = {
    profile: [summary, development, hobbies],
    links: [
      `## ${ui.headings.links}`,
      home.links.map(({ title, url }) => `- ${link(title, url)}`).join('\n')
    ],
    skills: [
      `## ${ui.headings.skills}`,
      skills.map(({ name }) => `- ${typeof name === 'string' ? name : name[locale]}`).join('\n')
    ],
    works: [`## ${ui.headings.works}`, ...workEntries],
    books: [`## ${ui.headings.books}`, ...bookEntries],
    talks: [`## ${ui.headings.talks}`, ...talkEntries],
    support: [
      `## ${ui.headings.support}`,
      supportLinks.map(({ title, url }) => `- ${link(typeof title === 'string' ? title : title[locale] ?? url, url)}`).join('\n')
    ]
  } satisfies Record<(typeof home.sections)[number], string[]>

  const markdown = [
    `# ${site.name} (${site.alternateName})`,
    link(nuxtSiteConfig.name, homeUrl),
    ...home.sections.flatMap(section => sections[section])
  ].join('\n\n')

  return new Response(`${markdown}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

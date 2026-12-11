import home from '#shared/data/home.yaml'
import type { HomeSection } from '../../config/homeContent'
import en from '../../i18n/locales/en.json' with { type: 'json' }
import ja from '../../i18n/locales/ja.json' with { type: 'json' }
import { BASE_URL } from '../../shared/utils/site'

const messages = { ja, en }
type Locale = keyof typeof messages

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
 * YAMLのセクションを、表示順を保ったMarkdownの項目に変換する。
 * @param section - プロフィール以外のセクション
 * @param locale - 出力する言語
 * @returns 項目ごとのMarkdown
 */
function renderItems (section: Exclude<HomeSection, { type: 'profile' }>, locale: Locale): string[] {
  switch (section.type) {
    case 'links':
      return [section.items.map(({ title, url }) => `- ${link(title, url)}`).join('\n')]
    case 'skills':
      return [section.items.map(({ name }) => `- ${typeof name === 'string' ? name : name[locale]}`).join('\n')]
    case 'works':
      return section.items.map(work => {
        const title = work.publicationEnded ? `${work.title}（${section.discontinued[locale]}）` : link(work.title, work.url)
        const source = work.publicationEnded || work.github !== work.url ? link('GitHub', work.github) : ''
        return [
          `### ${title}`,
          `${section.categories[work.category][locale]} / ${work.date}`,
          work.description[locale],
          source
        ].filter(Boolean).join('\n\n')
      })
    case 'books':
      return section.items.map(book => [
        `### ${link(book.title, book.url)}`,
        `${book.format[locale]} / ${book.date}`,
        book.description[locale]
      ].join('\n\n'))
    case 'talks':
      return section.items.map(talk => [
        `### ${link(talk.title, talk.url)}`,
        locale === 'en' ? talk.englishTitle : undefined,
        `${talk.format} / ${talk.date}`,
        link(talk.eventTitle, talk.eventUrl),
        locale === 'en' ? talk.englishEventTitle : undefined
      ].filter(Boolean).join('\n\n'))
    case 'support':
      return [section.items.map(({ title, url }) => `- ${link(typeof title === 'string' ? title : title[locale], url)}`).join('\n')]
  }
}

/**
 * HTMLと同じ公開データから、言語別トップページの本文とリンクを生成する。
 * @param locale - 出力する言語
 * @returns Markdownのレスポンス
 */
export function homeMarkdownResponse (locale: Locale) {
  const { nuxtSiteConfig } = messages[locale]
  const { name, paragraphs } = home.profile
  const alternateLocale = locale === 'en' ? 'ja' : 'en'
  const homeUrl = locale === 'en' ? new URL('en/', BASE_URL).href : BASE_URL
  const markdown = [
    `# ${name[locale]} (${name[alternateLocale]})`,
    link(nuxtSiteConfig.name, homeUrl),
    ...home.sections.flatMap(section => section.type === 'profile'
      ? paragraphs[locale]
      : [`## ${section.title[locale]}`, ...renderItems(section, locale)])
  ].join('\n\n')

  return new Response(`${markdown}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

import Mustache from 'mustache'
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
 * @returns Markdownリンク用のラベル
 */
function linkLabel (label: string): string {
  return label.replaceAll(/[\\[\]]/g, String.raw`\$&`)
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
export async function homeMarkdownResponse (locale: keyof typeof messages): Promise<Response> {
  const template = await useStorage('assets:server').getItem<string>('home.md.mustache')
  if (template === null) {
    throw new Error('Markdownテンプレート home.md.mustache が見つかりません')
  }

  const { site, nuxtSiteConfig, profile, ui } = messages[locale]
  const markdown = Mustache.render(template, {
    site,
    profile,
    ui,
    siteLinkLabel: linkLabel(nuxtSiteConfig.name),
    homeUrl: locale === 'en' ? new URL('en/', BASE_URL).href : BASE_URL,
    profileImageLabel: linkLabel(ui.profileImage),
    profileImageUrl: new URL('/profile.png', BASE_URL).href,
    serviceLinks: serviceLinks.map(({ title, url }) => ({ label: linkLabel(title), url })),
    skills: skills.map(({ name }) => typeof name === 'string' ? name : name[locale]),
    works: newestFirst(works).map(work => ({
      title: work.publicationEnded ? work.title : linkLabel(work.title),
      url: work.publicationEnded ? undefined : work.url,
      category: ui.categories[work.category],
      date: work.date,
      description: work.description[locale],
      sourceUrl: work.publicationEnded || work.github !== work.url ? work.github : undefined
    })),
    books: newestFirst(books).map(book => ({
      title: linkLabel(book.title),
      url: book.url,
      format: book.format[locale],
      date: book.date,
      description: book.description[locale],
      coverLabel: linkLabel(ui.cover.replace('{title}', () => book.title)),
      coverUrl: new URL(book.image, BASE_URL).href
    })),
    talks: newestFirst(talks).map(talk => ({
      title: linkLabel(talk.title),
      url: talk.url,
      englishTitle: locale === 'en' ? talk.englishTitle : undefined,
      format: talk.format,
      date: talk.date,
      eventTitle: linkLabel(talk.eventTitle),
      eventUrl: talk.eventUrl,
      englishEventTitle: locale === 'en' ? talk.englishEventTitle : undefined,
      coverLabel: linkLabel(ui.cover.replace('{title}', () => talk.title)),
      coverUrl: new URL(talk.image, BASE_URL).href
    })),
    supportLinks: supportLinks.map(({ title, url }) => ({
      label: linkLabel(typeof title === 'string' ? title : title[locale] ?? url),
      url
    }))
  })

  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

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
import template from '../templates/home.mustache.md'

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
export function homeMarkdownResponse (locale: keyof typeof messages): Response {
  const { nuxtSiteConfig, profile, ui } = messages[locale]
  const isEnglish = locale === 'en'
  const localize = (text: string | Record<string, string>) => typeof text === 'string' ? text : text[locale]

  // 書籍と登壇に共通する表紙の表示データを作る。
  const withCover = <T extends { title: string, image: string }>(item: T) => ({
    ...item,
    coverLabel: ui.cover.replace('{title}', () => item.title),
    coverUrl: new URL(item.image, BASE_URL).href
  })

  const view = {
    profile,
    headings: ui.headings,
    publicationEndedLabel: ui.publicationEnded,
    siteName: nuxtSiteConfig.name,
    title: nuxtSiteConfig.name,
    isEnglish,
    homeUrl: isEnglish ? new URL('en/', BASE_URL).href : BASE_URL,
    profileImageAlt: ui.profileImage,
    profileImageUrl: new URL('/profile.png', BASE_URL).href,
    serviceLinks,
    skills: skills.map(({ name }) => localize(name)),
    works: newestFirst(works).map(work => ({
      ...work,
      category: ui.categories[work.category],
      description: work.description[locale],
      sourceUrl: work.publicationEnded || work.github !== work.url ? work.github : undefined
    })),
    books: newestFirst(books).map(book => ({
      ...withCover(book),
      format: book.format[locale],
      description: book.description[locale]
    })),
    talks: newestFirst(talks).map(talk => withCover(talk)),
    supportLinks: supportLinks.map(({ title, url }) => ({ title: localize(title) ?? url, url }))
  }

  return new Response(Mustache.render(template, view, undefined, { escape: linkLabel }), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

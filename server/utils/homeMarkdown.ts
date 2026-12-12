import Handlebars from 'handlebars'
import { books } from '~/data/books'
import { serviceLinks } from '~/data/serviceLinks'
import { skills } from '~/data/skills'
import { supportLinks } from '~/data/supportLinks'
import { talks } from '~/data/talks'
import { works } from '~/data/works'
import en from '../../i18n/locales/en.json' with { type: 'json' }
import ja from '../../i18n/locales/ja.json' with { type: 'json' }
import { newestFirst } from '../../shared/utils/newestFirst'
import { BASE_URL } from '../../shared/utils/site'
import template from '../templates/home.handlebars.md'

const messages = { ja, en }
const renderMarkdown = Handlebars.compile(template)

/**
 * リンクのラベルに含まれる角括弧とバックスラッシュをエスケープする。
 * @param label - 表示名
 * @returns Markdownリンク用のラベル
 */
function linkLabel (label: string): string {
  return label.replaceAll(/[\\[\]]/g, String.raw`\$&`)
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

  const templateData = {
    locale,
    profile,
    headings: ui.headings,
    categories: ui.categories,
    publicationEndedSuffix: isEnglish ? ` (${ui.publicationEnded})` : `（${ui.publicationEnded}）`,
    title: nuxtSiteConfig.name,
    profileImageAlt: ui.profileImage,
    profileImageUrl: new URL('/profile.png', BASE_URL).href,
    serviceLinks,
    skills: skills.map(({ name }) => localize(name)),
    works: newestFirst(works).map(work => ({
      ...work,
      sourceUrl: work.publicationEnded || work.github !== work.url ? work.github : undefined
    })),
    books: newestFirst(books).map(book => withCover(book)),
    talks: newestFirst(talks).map(talk => ({
      ...withCover(talk),
      englishTitle: isEnglish ? talk.englishTitle : undefined,
      englishEventTitle: isEnglish ? talk.englishEventTitle : undefined
    })),
    supportLinks: supportLinks.map(({ title, url }) => ({ title: localize(title) ?? url, url }))
  }

  const markdown = renderMarkdown(templateData, { helpers: { linkLabel } })
  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

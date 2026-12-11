import home from '#shared/data/home.yaml'
import { localized } from '#shared/utils/localized'
import type { ContentCard, HomeSection } from '../../config/homeContent'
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
 * カードの本文・補助リンク・公開対象の画像をMarkdownで表す。
 * @param card - カードの内容
 * @param locale - 出力する言語
 * @returns カードのMarkdown
 */
function renderCard (card: ContentCard, locale: Locale) {
  const title = localized(card.title, locale)
  const heading = card.url ? link(title, card.url) : title
  const badge = card.badge ? `（${localized(card.badge, locale)}）` : ''
  const image = card.image?.markdown
    ? '!' + link(localized(card.image.alt, locale), new URL(card.image.src, BASE_URL).href)
    : ''
  const links = card.links?.filter(item => item.url !== card.url) ?? []
  return [
    `### ${heading}${badge}`,
    card.subtitle?.[locale],
    [card.meta && localized(card.meta, locale), card.date].filter(Boolean).join(' / '),
    image,
    card.description && localized(card.description, locale),
    ...links.flatMap(item => [link(localized(item.title, locale), item.url), item.note?.[locale]])
  ].filter(Boolean).join('\n\n')
}

/**
 * セクションの表示形式に合わせて本文を出力する。
 * @param section - YAMLのセクション
 * @param locale - 出力する言語
 * @returns セクションのMarkdown
 */
function renderSection (section: HomeSection, locale: Locale): string[] {
  if (section.layout === 'profile') return home.profile.paragraphs[locale]
  const heading = `## ${section.title[locale]}`
  if (section.layout === 'cards') return [heading, ...section.items.map(item => renderCard(item, locale))]
  const list = section.items.map(item => {
    const title = localized(item.title, locale)
    return `- ${'url' in item ? link(title, item.url) : title}`
  })
  return [heading, list.join('\n')]
}

/**
 * HTMLと同じ公開データから、言語別トップページの本文とリンクを生成する。
 * @param locale - 出力する言語
 * @returns Markdownのレスポンス
 */
export function homeMarkdownResponse (locale: Locale) {
  const { nuxtSiteConfig } = messages[locale]
  const { name } = home.profile
  const alternateLocale = locale === 'en' ? 'ja' : 'en'
  const homeUrl = locale === 'en' ? new URL('en/', BASE_URL).href : BASE_URL
  const markdown = [
    `# ${name[locale]} (${name[alternateLocale]})`,
    link(nuxtSiteConfig.name, homeUrl),
    ...home.sections.flatMap(section => renderSection(section, locale))
  ].join('\n\n')

  return new Response(`${markdown}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  })
}

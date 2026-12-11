import type { DisplayText } from '../../config/homeContent'

/**
 * 共通または言語別の表示文から、指定言語の文面を取得する。
 * @param text - 共通の文面または日英の文面
 * @param locale - 表示する言語
 * @returns 表示文
 */
export function localized (text: DisplayText, locale: 'ja' | 'en') {
  return typeof text === 'string' ? text : text[locale]
}

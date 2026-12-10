/**
 * コンテンツを日付の降順に並べ、HTMLとMarkdownで同じ一覧順を使う。
 * @param items - 日付を持つ項目の一覧
 * @returns 日付の新しい項目から並べた一覧
 */
export function newestFirst<T extends { date: string }> (items: T[]) {
  return items.toSorted((a, b) => b.date.localeCompare(a.date))
}

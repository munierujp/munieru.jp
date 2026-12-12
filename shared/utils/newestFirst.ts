/**
 * 日付の降順に並べたコピーを返す。
 * @param items - 日付を持つ項目の一覧
 * @returns 新しい日付から並べた一覧
 */
export function newestFirst<T extends { date: string }> (items: readonly T[]): T[] {
  return items.toSorted((a, b) => b.date.localeCompare(a.date))
}

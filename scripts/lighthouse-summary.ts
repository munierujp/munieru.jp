/** Lighthouseの全レポートを検証し、中央値と計測条件を保存する。 */
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { platform, release, arch } from 'node:os'

/** filesystem出力の、検証に必要な参照情報。 */
interface Report {
  /** 計測を要求したURL。 */
  url: string
  /** 出力済みHTMLの絶対パス。 */
  htmlPath: string
  /** 出力済みJSONの絶対パス。 */
  jsonPath: string
}

/** Lighthouse JSONの、集計と実行条件の記録に使うフィールド。 */
interface LighthouseResult {
  /** リクエスト時のURL。 */
  requestedUrl: string
  /** ブラウザが最終的に表示したURL。 */
  finalDisplayedUrl: string
  /** ナビゲーションなど、計測自体の失敗。 */
  runtimeError?: { message: string }
  /** 計測エンジンの実バージョン。 */
  lighthouseVersion: string
  /** Chromeの実バージョンを含むUser-Agent。 */
  userAgent: string
  /** Lighthouseが記録したホスト環境。 */
  environment: unknown
  /** スロットリング・画面サイズなどの有効な計測条件。 */
  configSettings: unknown
  /** 0〜1のカテゴリ別スコア。 */
  categories: Record<string, { score: number | null }>
  /** LCP・CLS・TBTなど、個別監査の数値。 */
  audits: Record<string, { numericValue?: number }>
}

/**
 * 不足・NaN・範囲外を検出してから中央値を求める。
 * @param values - 3回分のスコアまたは指標値
 * @param maximum - スコアの上限（指標値は上限なし）
 * @returns 3回分の中央値
 */
function median (values: (number | null | undefined)[], maximum = Infinity): number {
  if (values.length !== 3 || values.some(value => typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > maximum)) {
    throw new Error('3回分の有効な計測値が必要です')
  }
  return (values as number[]).toSorted((a, b) => a - b)[1]!
}

const reports = JSON.parse(await readFile('lighthouse-reports/manifest.json', 'utf8')) as Report[]
if (reports.length !== 6) throw new Error('日英各3回、合計6件のレポートが必要です')
const results: LighthouseResult[] = []
for (const report of reports) {
  // HTMLの欠落も集計失敗にし、JSONの計測エラーやリダイレクトも確認する。
  const html = await readFile(report.htmlPath, 'utf8')
  if (!html.trim()) throw new Error('HTMLレポートが空です')
  const result = JSON.parse(await readFile(report.jsonPath, 'utf8')) as LighthouseResult
  if (result.runtimeError) throw new Error(result.runtimeError.message)
  if (result.requestedUrl !== report.url || new URL(result.finalDisplayedUrl).pathname !== new URL(report.url).pathname) {
    throw new Error('計測対象と結果のURLが一致しません')
  }
  results.push(result)
}

const categories = ['performance', 'accessibility', 'best-practices', 'seo']
const metrics = ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time']
const lines = [
  '## Lighthouse（モバイル・各3回の中央値）',
  '',
  '| ページ | Performance | Accessibility | Best Practices | SEO | LCP (ms) | CLS | TBT (ms) |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'
]
for (const pathname of ['/', '/en/']) {
  const runs = results.filter(result => new URL(result.requestedUrl).pathname === pathname)
  const scores = categories.map(category => Math.round(median(runs.map(run => run.categories[category]?.score), 1) * 100))
  const values = metrics.map(metric => median(runs.map(run => run.audits[metric]?.numericValue)))
  lines.push(`| ${pathname} | ${scores.join(' | ')} | ${values.map(value => Number(value.toFixed(3))).join(' | ')} |`)
}

const first = results[0]!
const conditions = {
  // eslint-disable-next-line sonarjs/no-os-command-from-path -- ローカル・CI共通のgitを、固定引数のみで起動する。
  measuredCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  sourceCommit: process.env['LIGHTHOUSE_HEAD_SHA'] ?? 'unknown',
  runUrl: process.env['GITHUB_SERVER_URL'] && process.env['GITHUB_REPOSITORY'] && process.env['GITHUB_RUN_ID']
    ? `${process.env['GITHUB_SERVER_URL']}/${process.env['GITHUB_REPOSITORY']}/actions/runs/${process.env['GITHUB_RUN_ID']}`
    : 'unknown',
  node: process.version,
  os: `${platform()} ${release()} ${arch()}`,
  runnerImage: process.env['ImageOS'] ?? 'unknown',
  runnerImageVersion: process.env['ImageVersion'] ?? 'unknown',
  lighthouseVersion: first.lighthouseVersion,
  // CIとCHROME_PATH指定時は完全なバージョン、Chrome自動検出時はレポートのUAを記録する。
  chromeVersion: process.env['CHROME_PATH']
    ? execFileSync(process.env['CHROME_PATH'], ['--version'], { encoding: 'utf8' }).trim()
    : first.userAgent,
  userAgent: first.userAgent,
  environment: first.environment,
  configSettings: first.configSettings
}
await writeFile('lighthouse-reports/conditions.json', `${JSON.stringify(conditions, undefined, 2)}\n`)
lines.push('', '```json', JSON.stringify(conditions, undefined, 2), '```', '',
  'スコアによる合否判定は行いません。CI上のシミュレーション値であり、実ユーザーやNetlify配信の性能を示すものではありません。',
  '詳細は成果物 lighthouse-reports の全6回分のHTML・JSONとconditions.jsonを参照してください。実行環境の変化による振れがあります。', '')
const summary = lines.join('\n')
console.log(summary)
if (process.env['GITHUB_STEP_SUMMARY']) await appendFile(process.env['GITHUB_STEP_SUMMARY'], summary)

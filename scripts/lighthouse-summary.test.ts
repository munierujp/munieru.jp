/** 集計の成功と、欠落・無効な結果を失敗にする契約を検証する。 */
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const script = fileURLToPath(new URL('lighthouse-summary.ts', import.meta.url))
// eslint-disable-next-line sonarjs/no-os-command-from-path -- 固定引数のgitでテスト元のリポジトリだけを参照する。
const gitDirectory = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { encoding: 'utf8' }).trim()

for (const scenario of ['valid', 'missing-run', 'missing-html', 'runtime-error', 'invalid-score', 'missing-metric', 'redirect']) {
  test(scenario, async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'lighthouse-summary-'))
    try {
      const output = path.join(directory, 'lighthouse-reports')
      await mkdir(output)
      const manifest = []
      for (let index = 0; index < (scenario === 'missing-run' ? 5 : 6); index++) {
        const url = `http://localhost:1234/${index < 3 ? '' : 'en/'}`
        const htmlPath = path.join(output, `${index}.html`)
        const jsonPath = path.join(output, `${index}.json`)
        if (scenario !== 'missing-html' || index !== 0) await writeFile(htmlPath, '<html>report</html>')
        const fixture = {
          requestedUrl: url,
          finalDisplayedUrl: scenario === 'redirect' ? `${url}other/` : url,
          ...((scenario === 'runtime-error') && { runtimeError: { message: 'failed audit' } }),
          lighthouseVersion: 'test',
          userAgent: 'test Chrome',
          environment: {},
          configSettings: {},
          categories: Object.fromEntries(['performance', 'accessibility', 'best-practices', 'seo'].map(category => [category, {
            score: scenario === 'invalid-score' ? undefined : [0.9, 0.5, 0.7][index % 3]
          }])),
          audits: scenario === 'missing-metric'
            ? {}
            : {
                'largest-contentful-paint': { numericValue: 1234 },
                'cumulative-layout-shift': { numericValue: 0.012 },
                'total-blocking-time': { numericValue: 50 }
              }
        }
        await writeFile(jsonPath, JSON.stringify(fixture))
        manifest.push({ url, htmlPath, jsonPath })
      }
      await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest))
      const result = spawnSync(process.execPath, [script], {
        cwd: directory,
        encoding: 'utf8',
        env: { ...process.env, GIT_DIR: gitDirectory, GITHUB_STEP_SUMMARY: path.join(directory, 'summary.md') }
      })
      if (scenario === 'valid') {
        assert.equal(result.status, 0, result.stderr)
        assert.match(result.stdout, /\| \/ \| 70 \| 70 \| 70 \| 70 \| 1234 \| 0.012 \| 50 \|/u)
        assert.match(result.stdout, /\| \/en\/ \| 70 \|/u)
        assert.equal(await readFile(path.join(directory, 'summary.md'), 'utf8'), result.stdout.slice(0, -1))
        const conditions = JSON.parse(await readFile(path.join(output, 'conditions.json'), 'utf8'))
        assert.equal(conditions.node, process.version)
        assert.equal(conditions.userAgent, 'test Chrome')
        assert.match(conditions.measuredCommit, /^[a-f0-9]{40}$/u)
      } else {
        assert.notEqual(result.status, 0)
      }
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })
}

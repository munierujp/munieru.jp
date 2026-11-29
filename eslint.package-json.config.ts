/**
 * コード・翻訳・汎用JSONと設定を分け、package.json固有の記載だけを検査する。
 */
import { defineConfig } from 'eslint/config'
import packageJson from 'eslint-plugin-package-json'

export default defineConfig(
  // ESLintが既定で探索するJSを除外し、ルートのpackage.jsonだけを対象にする。
  { ignores: ['**/*.{js,mjs,cjs}'] },
  {
    files: ['package.json'],
    // @eslint/json向けの実験的APIは使わず、安定版の推奨設定を採用する。
    extends: [packageJson.configs.recommended],
    settings: {
      // npmへ公開しないサイトには、公開用フィールドの記載を要求しない。
      packageJson: { enforceForPrivate: false }
    },
    rules: {
      // scriptsは説明とコマンドの組を維持し、依存関係だけを名前順に検査する。
      'package-json/sort-collections': ['error', ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']],
      // npmのsave-exact設定に加え、手編集したsemver範囲にも完全固定を要求する。
      'package-json/restrict-dependency-ranges': ['error', { rangeType: 'pin' }]
    }
  }
)

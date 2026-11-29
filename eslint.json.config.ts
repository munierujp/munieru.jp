/**
 * 翻訳検査とは異なるASTを使うため、JSON・JSONCの汎用検査を別のESLint実行で行う。
 */
import json from '@eslint/json'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  // ESLintが既定で探索するJSを除外し、下記のJSON・JSONCだけを対象にする。
  { ignores: ['**/*.{js,mjs,cjs}'] },
  {
    // 通常のJSONはコメントを許可せず、公式の推奨ルールで検査する。
    files: ['package.json', 'i18n/locales/*.json'],
    plugins: { json },
    language: 'json/json',
    extends: ['json/recommended']
  },
  {
    // 拡張子が.jsonでも、設定で使うコメントを維持する。
    files: ['tsconfig.json', 'tsconfig.tools.json', '.github/renovate.json'],
    plugins: { json },
    language: 'json/jsonc',
    extends: ['json/recommended']
  }
)

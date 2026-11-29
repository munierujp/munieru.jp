/**
 * コード・翻訳検査と分け、YAMLの構文と意図しない記述を検査する。
 */
import { defineConfig } from 'eslint/config'
import yml from 'eslint-plugin-yml'

export default defineConfig(
  // 既定で探索するJSと、依存・Nuxt生成物を検査対象から除外する。
  { ignores: ['**/*.{js,mjs,cjs}', '**/node_modules/**', '.nuxt/**', '.output/**', 'dist/**'] },
  {
    files: ['**/*.{yaml,yml}'],
    // 整形ルールは加えず、公式の推奨設定をそのまま適用する。
    extends: [yml.configs.recommended]
  }
)

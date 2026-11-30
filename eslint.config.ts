/** CLI・CI・エディターで、同じ入口からファイル形式ごとの検査を適用する。 */
import withNuxt from './.nuxt/eslint.config.mjs'
import { defineConfig, globalIgnores } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config-typescript'
import vue from 'eslint-plugin-vue'
import vueI18n from '@intlify/eslint-plugin-vue-i18n'
import jsonc from 'eslint-plugin-jsonc'
import packageJson from 'eslint-plugin-package-json'
import yml from 'eslint-plugin-yml'
import toml from 'eslint-plugin-toml'

export default defineConfig(
  // 隠しディレクトリの設定は検査し、依存・生成物・自動生成のlockfileを除外する。
  globalIgnores(['**/node_modules/**', '.nuxt/**', '.output/**', '.data/**', '.nitro/**', 'dist/**', '.lighthouseci/**', 'lighthouse-reports/**', 'package-lock.json']),
  {
    // 翻訳設定を先に適用し、コードのパーサーは後段のNuxt設定を優先する。
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}', 'i18n/locales/*.json'],
    // @ts-expect-error -- 外部プリセットの型定義がexactOptionalPropertyTypesに未対応のため、この参照だけを除外する。
    extends: [vueI18n.configs.recommended],
    settings: {
      'vue-i18n': {
        // Nuxtの設定は自動継承されないため、検査する外部辞書を指定する。
        localeDir: 'i18n/locales/*.json',
        // 構文の世代は自動判定されないため、Vue I18n 11の構文を指定する。
        messageSyntaxVersion: '^11.0.0'
      }
    }
  },
  {
    // Nuxtや共有プリセットの汎用ルールも、JSON・YAML・TOMLには適用しない。
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}'],
    extends: [await withNuxt().insertBefore(
      // Vue公式の推奨設定を使い、ページ名などのNuxt固有の例外は後段で維持する。
      'nuxt/disables/routes',
      ...vue.configs['flat/recommended']
    ).prepend(
      // script setupにもTS規約を適用し、パーサー・自動インポートはNuxtを優先する。
      // Standard系規約・制御コメント・SonarJS・Unicorn・JSDoc/TSDocを共有設定へ任せる。
      ...munieru({ filesTs: ['**/*.vue'] })
    )]
  },
  {
    // 翻訳・package.jsonも、同じJSONのASTで汎用検査と専用検査を併用する。
    files: ['**/*.json'],
    ignores: ['tsconfig.json', 'tsconfig.tools.json', '.github/renovate.json', '.vscode/*.json'],
    extends: [jsonc.configs['recommended-with-json']]
  },
  {
    // コメント付きの設定は拡張子が.jsonでもJSONCとして扱う。
    files: ['**/*.jsonc', 'tsconfig.json', 'tsconfig.tools.json', '.github/renovate.json', '.vscode/*.json'],
    extends: [jsonc.configs['recommended-with-jsonc']]
  },
  {
    files: ['package.json'],
    // 実験的な@eslint/json連携を使わず、安定版の推奨設定を適用する。
    extends: [packageJson.configs.recommended]
  },
  {
    files: ['**/*.{yaml,yml}'],
    // Actions固有の検査はactionlintに任せ、YAMLの推奨ルールを使う。
    extends: [yml.configs.recommended]
  },
  {
    files: ['**/*.toml'],
    // Netlify固有の動作検証とは別に、TOMLの推奨ルールを使う。
    extends: [toml.configs.recommended]
  }
)

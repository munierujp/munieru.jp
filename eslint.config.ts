/**
 * CLI・CI・エディターで、同じ入口からファイル形式ごとの検査を適用する。
 */
import withNuxt from './.nuxt/eslint.config.mjs'
import { defineConfig, globalIgnores } from 'eslint/config'
import { neostandard } from 'neostandard'
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import tsdoc from 'eslint-plugin-tsdoc'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import vue from 'eslint-plugin-vue'
import vueI18n from '@intlify/eslint-plugin-vue-i18n'
import jsonc from 'eslint-plugin-jsonc'
import packageJson from 'eslint-plugin-package-json'
import yml from 'eslint-plugin-yml'
import toml from 'eslint-plugin-toml'

export default defineConfig(
  // 隠しディレクトリの設定は検査し、依存・生成物・自動生成のlockfileを除外する。
  globalIgnores(['**/node_modules/**', '.nuxt/**', '.output/**', '.data/**', '.nitro/**', 'dist/**', 'package-lock.json']),
  {
    // 翻訳設定を先に適用し、コードのパーサーは後段のNuxt設定を優先する。
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}', 'i18n/locales/*.json'],
    // @ts-expect-error -- 外部プリセットの型定義がexactOptionalPropertyTypesに未対応のため、この参照だけを除外する。
    extends: [vueI18n.configs.recommended],
    settings: {
      'vue-i18n': {
        localeDir: 'i18n/locales/*.json',
        messageSyntaxVersion: '^11.0.0'
      }
    }
  },
  {
    // Nuxtや共有プリセットの汎用ルールも、JSON・YAML・TOMLには適用しない。
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,vue}'],
    extends: [await withNuxt(
      // 無制限の無効化や無効化・再有効化の対応ミスは、公式の推奨設定で検出する。
      eslintComments.recommended,
      {
        // バグ候補と複雑度は公式推奨設定で検査し、既存のパーサーを維持する。
        ...sonarjs.configs.recommended,
        files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}']
      },
      {
        name: 'app/tsdoc',
        files: ['**/*.{ts,mts,cts,vue}'],
        plugins: { tsdoc },
        rules: {
          // 積極的に記載するTSDocのタグや記法を、TSとVueのscript内で検査する。
          'tsdoc/syntax': 'error'
        }
      },
      {
        ...jsdoc.configs['flat/recommended-error'],
        name: 'app/jsdoc-javascript',
        files: ['**/*.{js,mjs,cjs}']
      },
      {
        ...jsdoc.configs['flat/recommended-tsdoc-error'],
        name: 'app/jsdoc-tsdoc',
        files: ['**/*.{ts,mts,cts,vue}']
      }
    ).insertBefore(
      // Vue公式の推奨設定を使い、ページ名などのNuxt固有の例外は後段で維持する。
      'nuxt/disables/routes',
      ...vue.configs['flat/recommended']
    ).prepend(
      // script setupにもTS規約を適用し、パーサー・自動インポートはNuxtを優先する。
      // JSXは使わないため、対応するルールは読み込まない。
      ...neostandard({ ts: true, filesTs: ['**/*.vue'], noJsx: true })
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
    extends: [jsonc.configs['recommended-with-jsonc']],
    rules: {
      // 従来のJSONC検査と同じく、コメントは許可し末尾カンマは禁止する。
      'jsonc/comma-dangle': ['error', 'never']
    }
  },
  {
    files: ['package.json'],
    // 実験的な@eslint/json連携を使わず、安定版の推奨設定を適用する。
    extends: [packageJson.configs.recommended],
    settings: {
      // npmへ公開しないサイトには、公開用フィールドの記載を要求しない。
      packageJson: { enforceForPrivate: false }
    }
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

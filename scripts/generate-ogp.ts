/** Takumiの公式Node APIで日英のOGP画像を描画し、公開用PNGへ直接書き出す。 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Renderer } from '@takumi-rs/core'
import type { Node } from '@takumi-rs/core'
import { BASE_URL, OG_IMAGE_PATH, OG_IMAGE_PATH_EN } from '../shared/utils/site.ts'
import { OGP_WIDTH, OGP_HEIGHT } from '../shared/utils/ogp.ts'
import { parse } from 'yaml'
import { homeContentSchema } from '../config/homeContent.ts'

// 必要な書体がない環境では、代替フォントで公開画像を上書きしない。
if (process.platform !== 'darwin') throw new Error('OGPの再生成にはヒラギノのあるmacOSが必要です')
/** OGP画像で名前の下に表示する副題。日英共通。 */
const OGP_SUBTITLE = 'OFFICIAL SITE'
/** 実行ディレクトリに依存せず、サイト内の画像と出力先を解決する。 */
const root = new URL('../', import.meta.url)
/** フォントを一度だけ登録し、日英2枚で共有する描画エンジン。 */
const renderer = new Renderer()
// TTCの実書体を使い、名前W9・副題W6・URL W3をCSSのウェイトへ対応させる。
for (const weight of [3, 6, 9]) {
  await renderer.registerFont({ name: 'OGP Hiragino', weight: weight * 100, style: 'normal', data: await readFile(`/System/Library/Fonts/ヒラギノ角ゴシック W${weight}.ttc`) })
}
/** ネットワーク取得や一時コピーをせず、サイトと同じプロフィール画像を渡す。 */
const yaml = await readFile(new URL('shared/data/home.yaml', root), 'utf8')
const { profile } = homeContentSchema.parse(parse(yaml))
const images = [{ src: profile.image.src, data: await readFile(new URL('public' + profile.image.src, root)) }]
// 英語名も画像との余白を確保する、比較済みの文字サイズを使う。
for (const [locale, nameSize, outputPath] of [['ja', 128, OG_IMAGE_PATH], ['en', 113, OG_IMAGE_PATH_EN]] as const) {
  const name = profile.name[locale]
  /** 位置・字間・円形クリップはCSSで宣言し、計測と描画はTakumiへ任せる。 */
  const node: Node = {
    type: 'container',
    style: { display: 'flex', position: 'relative', width: OGP_WIDTH, height: OGP_HEIGHT, backgroundColor: '#9CC9DA', color: '#242824', fontFamily: 'OGP Hiragino' },
    children: [
      { type: 'text', text: name, style: { display: 'flex', position: 'absolute', left: 64, top: 176, fontSize: nameSize, fontWeight: 900, lineHeight: 1, letterSpacing: -2, whiteSpace: 'nowrap' } },
      { type: 'text', text: OGP_SUBTITLE, style: { display: 'flex', position: 'absolute', left: 64, top: 328, fontSize: 64, fontWeight: 600, lineHeight: 1, letterSpacing: -1, whiteSpace: 'nowrap' } },
      { type: 'text', text: BASE_URL, style: { display: 'flex', position: 'absolute', left: 64, top: 414, fontSize: 44, fontWeight: 300, lineHeight: 1, whiteSpace: 'nowrap' } },
      { type: 'image', src: profile.image.src, width: 448, height: 448, style: { position: 'absolute', left: 688, top: 91, width: 448, height: 448, borderRadius: 224, objectFit: 'cover' } }
    ]
  }
  const output = new URL('public/' + outputPath, root)
  await mkdir(new URL('./', output), { recursive: true })
  await writeFile(output, await renderer.render(node, { width: OGP_WIDTH, height: OGP_HEIGHT, format: 'png', images }))
  console.log(fileURLToPath(output))
}

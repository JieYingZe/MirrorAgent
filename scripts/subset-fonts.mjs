/**
 * 生成运行时字体子集：npm run assets:fonts
 *
 * 剧情全部来自本地数据，用到哪些字是确定的，因此可以精确裁剪：
 * 两款思源字体从 40 MB 裁到几百 KB，任何系统上看到的字形都一致。
 * 改动剧情或界面文案之后要重跑一次；tests/fontCoverage.test.ts 会在漏字时报错。
 *
 * 源字体（OFL 1.1，来自 google/fonts）下载后缓存在 .cache/fonts，不进仓库。
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import subsetFont from 'subset-font'
import { collectCharset } from './fonts/charset'

const CACHE = '.cache/fonts'
const OUT = 'src/assets/fonts'
const SOURCE = 'https://raw.githubusercontent.com/google/fonts/main/ofl'

const FONTS = [
  { file: 'NotoSerifSC.ttf', url: 'notoserifsc/NotoSerifSC%5Bwght%5D.ttf', out: 'serif-sc.woff2', wght: 400 },
  { file: 'NotoSansSC.ttf', url: 'notosanssc/NotoSansSC%5Bwght%5D.ttf', out: 'sans-sc.woff2', wght: 400 },
  {
    file: 'LibreCaslonDisplay-Regular.ttf',
    url: 'librecaslondisplay/LibreCaslonDisplay-Regular.ttf',
    out: 'display-latin.woff2',
    text: 'MirorAgent YOU_v2.0123456789%',
  },
]

mkdirSync(CACHE, { recursive: true })
mkdirSync(OUT, { recursive: true })
const charset = collectCharset()

for (const font of FONTS) {
  const cached = join(CACHE, font.file)
  if (!existsSync(cached)) {
    const response = await fetch(`${SOURCE}/${font.url}`)
    if (!response.ok) throw new Error(`下载失败：${font.url} ${response.status}`)
    writeFileSync(cached, Buffer.from(await response.arrayBuffer()))
  }
  const result = await subsetFont(readFileSync(cached), font.text ?? charset, {
    targetFormat: 'woff2',
    ...(font.wght ? { variationAxes: { wght: font.wght } } : {}),
  })
  writeFileSync(join(OUT, font.out), result)
  console.log(`${font.out}  ${(result.length / 1024).toFixed(0)} KB`)
}

writeFileSync(join(OUT, 'charset.txt'), charset)
console.log(`${[...charset].length} 个字符  ${createHash('sha1').update(charset).digest('hex').slice(0, 8)}`)

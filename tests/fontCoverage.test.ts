import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { collectCharset } from '../scripts/fonts/charset'

/** 随包字体是按文案裁出来的：改了文案却没重新裁，新字会掉回系统字体。 */
describe('字体子集', () => {
  it('覆盖剧情与界面用到的每一个字（漏字时运行 npm run assets:fonts）', () => {
    const baked = new Set(readFileSync('src/assets/fonts/charset.txt', 'utf8'))
    const missing = [...collectCharset()].filter((char) => !baked.has(char))

    expect(missing.join('')).toBe('')
  })
})

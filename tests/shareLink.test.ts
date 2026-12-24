import { describe, expect, it } from 'vitest'
import jsQR from 'jsqr'
import { resolveShareUrl } from '../src/utils/share/shareLink'
import { encodeQr } from '../src/utils/share/qrCode'

const PAGES = 'https://jieyingze.github.io/MirrorAgent/'

describe('resolveShareUrl', () => {
  it('部署在子路径下时指向游戏首页，去掉查询串与 #', () => {
    expect(resolveShareUrl({ href: `${PAGES}index.html?x=1#end`, base: '/MirrorAgent/', embedded: false })).toBe(PAGES)
  })

  it('相对路径构建也解析到所在目录', () => {
    expect(resolveShareUrl({ href: 'https://example.com/games/mirror/index.html', base: './', embedded: false })).toBe(
      'https://example.com/games/mirror/',
    )
  })

  it('构建时给的地址优先，嵌在框架里也照用', () => {
    const configured = 'https://claude.ai/artifact/abc'
    expect(resolveShareUrl({ configured, href: 'https://frame.example/_f/v1/', base: './', embedded: true })).toBe(configured)
  })

  it('嵌在框架里又没有给地址时不画二维码', () => {
    expect(resolveShareUrl({ href: 'https://frame.example/_f/v1/', base: './', embedded: true })).toBeNull()
  })

  it('不是网页地址时不画二维码', () => {
    expect(resolveShareUrl({ href: 'file:///C:/game/index.html', base: './', embedded: false })).toBeNull()
    expect(resolveShareUrl({ configured: 'javascript:alert(1)', href: PAGES, base: '/', embedded: false })).toBeNull()
  })

  it('只有空白的配置等于没有配置', () => {
    expect(resolveShareUrl({ configured: '  ', href: PAGES, base: '/MirrorAgent/', embedded: false })).toBe(PAGES)
  })
})

/** 按肖像卡的画法铺成像素（每格 cell 像素、四格留白），再交给独立的解码器读回来。 */
function decode(text: string, cell = 5): string | null {
  const qr = encodeQr(text)
  if (!qr) return null
  const span = qr.size + 8
  const side = span * cell
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255)
  for (let y = 0; y < side; y += 1) {
    for (let x = 0; x < side; x += 1) {
      const mx = Math.floor(x / cell) - 4
      const my = Math.floor(y / cell) - 4
      if (qr.modules[my]?.[mx]) pixels.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3)
    }
  }
  return jsQR(pixels, side, side)?.data ?? null
}

describe('encodeQr', () => {
  it.each([PAGES, 'https://claude.ai/artifact/MxgDJSqy9t19uqbNe2FMBq', 'http://127.0.0.1:5173/'])('能被读回原地址：%s', (url) => {
    expect(decode(url)).toBe(url)
  })

  it('常见长度的地址在 216 像素的底板里每格至少 5 像素', () => {
    const qr = encodeQr('https://claude.ai/artifact/MxgDJSqy9t19uqbNe2FMBq')
    expect(qr).not.toBeNull()
    expect(Math.floor(216 / (qr!.size + 8))).toBeGreaterThanOrEqual(5)
  })
})

import { encode } from 'uqr'

export type QrMatrix = {
  /** 每边的模块数，不含留白。 */
  size: number
  /** `modules[y][x]` 为 true 的格子是深色。 */
  modules: boolean[][]
}

/**
 * 编码二维码。纠错用 M 级：图片被聊天软件压缩、缩小转发以后仍然认得出。
 * 不带留白，留白由画的一方负责（标准要求四格）。失败时返回 null。
 */
export function encodeQr(text: string): QrMatrix | null {
  try {
    const result = encode(text, { ecc: 'M', border: 0 })
    return { size: result.size, modules: result.data }
  } catch {
    return null
  }
}

/**
 * 镜中人点云的二进制格式（M01）。
 *
 * 由 scripts/bake-mirror.ts 写、由这里读，两侧共用下面两个常量。
 * 每个点 17 字节：位置 3×int16、扫描线位置 3×int16、法线 3×int8、
 * 环境光遮蔽 uint8、成形次序 7 位 + 虹膜标记 1 位。
 */
export const BUST_STRIDE = 17
export const BUST_UNITS = 12000

export type BustCloud = {
  count: number
  positions: Float32Array
  /** 同一个点吸附到等高扫描线之后的位置：「被整理过」的版本。 */
  rings: Float32Array
  normals: Float32Array
  /** 每个点四个 0–1 随机数，供着色器做错峰、漂移与闪烁。 */
  seeds: Float32Array
  /** 每点三项：是否虹膜、成形次序（脸的正面最晚）、环境光遮蔽。 */
  traits: Float32Array
}

/** mulberry32：可复现，同一份点云每次打开都是同一张脸。 */
function createRandom(seed: number): () => number {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 长度对不上就返回 null：素材损坏时宁可没有人像，也不画出一团错位的点。 */
export function decodeBustCloud(buffer: ArrayBuffer): BustCloud | null {
  if (buffer.byteLength === 0 || buffer.byteLength % BUST_STRIDE !== 0) return null

  const count = buffer.byteLength / BUST_STRIDE
  const view = new DataView(buffer)
  const random = createRandom(7)
  const cloud: BustCloud = {
    count,
    positions: new Float32Array(count * 3),
    rings: new Float32Array(count * 3),
    normals: new Float32Array(count * 3),
    seeds: new Float32Array(count * 4),
    traits: new Float32Array(count * 3),
  }

  for (let index = 0; index < count; index += 1) {
    const offset = index * BUST_STRIDE

    for (let axis = 0; axis < 3; axis += 1) {
      cloud.positions[index * 3 + axis] = view.getInt16(offset + axis * 2, true) / BUST_UNITS
      cloud.rings[index * 3 + axis] = view.getInt16(offset + 6 + axis * 2, true) / BUST_UNITS
      cloud.normals[index * 3 + axis] = view.getInt8(offset + 12 + axis) / 127
    }

    for (let slot = 0; slot < 4; slot += 1) cloud.seeds[index * 4 + slot] = random()

    const packed = view.getUint8(offset + 16)

    cloud.traits[index * 3] = packed & 128 ? 1 : 0
    cloud.traits[index * 3 + 1] = (packed & 127) / 127
    cloud.traits[index * 3 + 2] = view.getUint8(offset + 15) / 255
  }

  return cloud
}

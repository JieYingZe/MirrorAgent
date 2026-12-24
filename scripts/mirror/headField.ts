/**
 * 镜中人的形体（M01），只在构建素材时使用，不进入运行时打包。
 *
 * 一尊由距离场描述的无发胸像：没有模型文件、没有贴图，
 * 形体完全由下面这几十个基本体的平滑并集决定，改一个数字就换一张脸。
 *
 * 坐标约定：y 向上，z 朝向观众，头顶 y≈1、下巴 y≈-0.93、肩线 y≈-1.6。
 */

export const EYE_CENTERS = [
  [-0.215, 0.045, 0.632],
  [0.215, 0.045, 0.632],
] as const

/** mulberry32：够用、可复现，不引入依赖。 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

/** 平滑并集：k 越大，两个体块之间的过渡越像皮肤而不是接缝。 */
function join(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

/** 平滑相减：从 a 里挖掉 b。 */
function carve(a: number, b: number, k: number): number {
  return -join(-a, b, k)
}

function ellipsoid(
  x: number, y: number, z: number,
  cx: number, cy: number, cz: number,
  rx: number, ry: number, rz: number,
): number {
  const px = x - cx, py = y - cy, pz = z - cz
  const k0 = Math.hypot(px / rx, py / ry, pz / rz)
  const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz))
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1
}

/** 两端半径可以不同的胶囊。 */
function limb(
  x: number, y: number, z: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  ra: number, rb: number,
): number {
  const dx = bx - ax, dy = by - ay, dz = bz - az
  const px = x - ax, py = y - ay, pz = z - az
  const t = clamp01((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))
  return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t)
}

/** 胸像的有符号距离。左右对称，所以只用 |x| 计算成对的部件。 */
export function bustDistance(x: number, y: number, z: number): number {
  const ax = Math.abs(x)

  // 肩颈与头部相距很远，分开算省掉一半开销。
  let body = limb(x, y, z, 0, -0.62, -0.24, 0, -1.5, -0.32, 0.285, 0.32)
  body = join(body, limb(ax, y, z, 0.05, -1.24, -0.38, 0.98, -1.68, -0.36, 0.2, 0.27), 0.3)
  body = join(body, ellipsoid(x, y, z, 0, -2.12, -0.24, 1.0, 0.74, 0.42), 0.28)
  // 胸锁乳突肌：给颈部两条斜向的光。
  body = join(body, limb(ax, y, z, 0.3, -0.5, -0.2, 0.09, -1.42, 0.02, 0.05, 0.06), 0.12)
  body = join(body, limb(ax, y, z, 0.1, -1.47, 0.04, 0.82, -1.52, -0.16, 0.045, 0.05), 0.12)

  if (y < -1.25) return body

  let head = ellipsoid(x, y, z, 0, 0.36, -0.13, 0.635, 0.645, 0.79)
  head = join(head, ellipsoid(x, y, z, 0, -0.1, 0.09, 0.5, 0.72, 0.56), 0.16)
  head = join(head, ellipsoid(x, y, z, 0, -0.56, 0.17, 0.37, 0.33, 0.42), 0.16)
  // 下颌线
  head = join(head, limb(ax, y, z, 0.47, -0.36, -0.06, 0.13, -0.82, 0.42, 0.075, 0.085), 0.15)
  head = join(head, ellipsoid(x, y, z, 0, -0.82, 0.47, 0.15, 0.1, 0.12), 0.12)
  // 颧骨
  head = join(head, limb(ax, y, z, 0.3, -0.14, 0.5, 0.49, -0.04, 0.18, 0.085, 0.07), 0.14)
  // 眉弓
  head = join(head, limb(ax, y, z, 0.09, 0.2, 0.645, 0.37, 0.215, 0.5, 0.058, 0.05), 0.1)

  // 眼窝与合着的眼睑
  head = carve(head, ellipsoid(ax, y, z, 0.215, 0.055, 0.755, 0.15, 0.1, 0.13), 0.08)
  head = join(head, ellipsoid(ax, y, z, 0.215, 0.045, 0.53, 0.125, 0.09, 0.115), 0.03)
  head = carve(head, limb(ax, y, z, 0.115, 0.012, 0.64, 0.315, 0.012, 0.585, 0.009, 0.009), 0.022)

  // 鼻
  head = join(head, limb(x, y, z, 0, 0.14, 0.64, 0, -0.27, 0.83, 0.042, 0.062), 0.085)
  head = join(head, ellipsoid(x, y, z, 0, -0.3, 0.83, 0.075, 0.066, 0.075), 0.05)
  head = join(head, ellipsoid(ax, y, z, 0.082, -0.325, 0.735, 0.052, 0.05, 0.07), 0.045)
  head = carve(head, ellipsoid(ax, y, z, 0.043, -0.385, 0.775, 0.024, 0.024, 0.036), 0.025)

  // 口
  head = join(head, ellipsoid(x, y, z, 0, -0.545, 0.53, 0.2, 0.155, 0.13), 0.13)
  head = join(head, limb(ax, y, z, 0.035, -0.5, 0.7, 0.15, -0.538, 0.6, 0.036, 0.015), 0.026)
  head = join(head, limb(ax, y, z, 0, -0.602, 0.69, 0.125, -0.567, 0.602, 0.048, 0.017), 0.026)
  head = carve(head, limb(ax, y, z, 0, -0.547, 0.75, 0.165, -0.547, 0.625, 0.013, 0.01), 0.016)
  head = carve(head, ellipsoid(x, y, z, 0, -0.68, 0.7, 0.11, 0.035, 0.06), 0.06)
  // 人中
  head = carve(head, limb(x, y, z, 0, -0.4, 0.765, 0, -0.475, 0.735, 0.012, 0.014), 0.03)

  // 耳
  let ear = ellipsoid(ax, y, z, 0.645, -0.02, -0.1, 0.05, 0.19, 0.115)
  ear = carve(ear, ellipsoid(ax, y, z, 0.7, 0.0, -0.075, 0.04, 0.11, 0.06), 0.03)
  head = join(head, ear, 0.05)

  return join(head, body, 0.17)
}

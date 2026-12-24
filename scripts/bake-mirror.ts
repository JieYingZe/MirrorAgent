import { mkdirSync, writeFileSync } from 'node:fs'
import { EYE_CENTERS, bustDistance, createRandom } from './mirror/headField'
import { BUST_STRIDE, BUST_UNITS } from '../src/utils/mirror/bustCloud'

/**
 * 烘焙镜中人的点云：npm run assets:mirror
 *
 * 离线做三件运行时做不起的事：在距离场表面均匀取点、按最小间距剔除成蓝噪声、
 * 为每个点算环境光遮蔽。产物是 src/assets/mirror/bust.bin，格式见 bustCloud.ts。
 */
const POINTS = 21000
const EYE_POINTS = 280
const RING_STEP = 0.036
const random = createRandom(20260822)

type Point = { p: number[]; n: number[]; ring: number[]; ao: number; order: number; eye: boolean }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function gradient(x: number, y: number, z: number): number[] {
  const e = 0.004
  const g = [
    bustDistance(x + e, y, z) - bustDistance(x - e, y, z),
    bustDistance(x, y + e, z) - bustDistance(x, y - e, z),
    bustDistance(x, y, z + e) - bustDistance(x, y, z - e),
  ]
  const l = Math.hypot(...g) || 1
  return g.map((v) => v / l)
}

/** 沿梯度把点压到表面；lockY 时只在水平面内移动，用来得到扫描线上的对应点。 */
function project(start: number[], lockY: boolean): number[] {
  let [x, y, z] = start
  for (let i = 0; i < 24; i += 1) {
    const d = bustDistance(x, y, z)
    if (Math.abs(d) < 0.0006) break
    const g = gradient(x, y, z)
    if (lockY) {
      const l = Math.hypot(g[0], g[2])
      if (l < 0.12) break
      x -= (d * 0.8 * g[0]) / l
      z -= (d * 0.8 * g[2]) / l
    } else {
      x -= d * g[0]
      y -= d * g[1]
      z -= d * g[2]
    }
  }
  return [x, y, z]
}

/** 沿法线往外走几步，看实际离表面多远：凹处走不远，就暗下去。 */
function occlusion(p: number[], n: number[]): number {
  let sum = 0
  let weight = 1
  for (let i = 1; i <= 6; i += 1) {
    const h = 0.018 + i * 0.034
    const d = bustDistance(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)
    sum += Math.max(h - d, 0) * weight
    weight *= 0.8
  }
  return clamp01(1 - sum * 2.1)
}

const candidates: Array<{ p: number[]; n: number[]; radius: number }> = []

while (candidates.length < POINTS * 4) {
  const x = (random() * 2 - 1) * 1.36
  const y = -2.08 + random() * 3.14
  const z = -1.02 + random() * 2.0
  if (Math.abs(bustDistance(x, y, z)) > 0.012) continue

  const p = project([x, y, z], false)
  if (p[1] < -2.05) continue
  const n = gradient(p[0], p[1], p[2])
  const face = smoothstep(0.12, 0.5, p[2]) * smoothstep(-1.0, -0.75, p[1]) * smoothstep(-0.1, 0.35, n[2] + 0.2)
  const back = smoothstep(0.1, -0.5, p[2])
  // 脸最密，后脑与肩背放稀。
  const radius = 0.0215 * (1 - face * 0.46) * (1 + back * 0.35) * (p[1] < -1.05 ? 1.3 : 1)
  if (random() < (0.0135 / radius) ** 1.2) candidates.push({ p, n, radius })
}

// 最小间距剔除：点与点之间不再结块，观感从「撒沙」变成「排布」。
const cell = 0.03
const grid = new Map<string, typeof candidates>()
const key = (p: number[], dx = 0, dy = 0, dz = 0) =>
  `${Math.floor(p[0] / cell) + dx},${Math.floor(p[1] / cell) + dy},${Math.floor(p[2] / cell) + dz}`

function select(factor: number): typeof candidates {
  grid.clear()
  const kept: typeof candidates = []
  for (const candidate of candidates) {
    const min = candidate.radius * factor
    let clash = false
    for (let dx = -1; dx <= 1 && !clash; dx += 1)
      for (let dy = -1; dy <= 1 && !clash; dy += 1)
        for (let dz = -1; dz <= 1 && !clash; dz += 1)
          for (const other of grid.get(key(candidate.p, dx, dy, dz)) ?? []) {
            const d = Math.hypot(other.p[0] - candidate.p[0], other.p[1] - candidate.p[1], other.p[2] - candidate.p[2])
            if (d < min) {
              clash = true
              break
            }
          }
    if (clash) continue
    kept.push(candidate)
    const k = key(candidate.p)
    const bucket = grid.get(k)
    if (bucket) bucket.push(candidate)
    else grid.set(k, [candidate])
  }
  return kept
}

let low = 0.3
let high = 1.35
let chosen = select(high)
for (let i = 0; i < 7; i += 1) {
  const mid = (low + high) / 2
  const kept = select(mid)
  if (kept.length >= POINTS - EYE_POINTS) {
    low = mid
    chosen = kept
  } else high = mid
}

const points: Point[] = []

for (let i = 0; i < EYE_POINTS; i += 1) {
  const eye = EYE_CENTERS[i % 2]
  const angle = random() * Math.PI * 2
  const radius = random() < 0.8 ? 0.037 + random() * 0.007 : Math.sqrt(random()) * 0.012
  const p = [eye[0] + Math.cos(angle) * radius, eye[1] + Math.sin(angle) * radius * 0.92, eye[2]]
  points.push({ p, n: [0, 0, 1], ring: p, ao: 1, order: 1, eye: true })
}

for (const { p, n } of chosen.slice(0, POINTS - EYE_POINTS)) {
  const front = smoothstep(0.1, 0.52, p[2]) * smoothstep(-1.0, -0.72, p[1])
  points.push({
    p,
    n,
    ring: project([p[0], Math.round(p[1] / RING_STEP) * RING_STEP, p[2]], true),
    ao: occlusion(p, n),
    order: clamp01(random() * 0.5 + front * 0.5),
    eye: false,
  })
}

// 眼睛留在最前面，其余打乱：运行时为了帧率可以从尾部少画一截，不会缺一块。
const body = points.slice(EYE_POINTS)
for (let i = body.length - 1; i > 0; i -= 1) {
  const j = Math.floor(random() * (i + 1))
  ;[body[i], body[j]] = [body[j], body[i]]
}
const ordered = [...points.slice(0, EYE_POINTS), ...body]

const buffer = new ArrayBuffer(ordered.length * BUST_STRIDE)
const view = new DataView(buffer)
ordered.forEach((point, index) => {
  let o = index * BUST_STRIDE
  for (const v of [...point.p, ...point.ring]) {
    view.setInt16(o, Math.round(v * BUST_UNITS), true)
    o += 2
  }
  for (const v of point.n) {
    view.setInt8(o, Math.round(v * 127))
    o += 1
  }
  view.setUint8(o, Math.round(point.ao * 255))
  // 最高位留给「是不是虹膜」，其余 7 位是成形次序。
  view.setUint8(o + 1, Math.round(point.order * 127) | (point.eye ? 128 : 0))
})

mkdirSync('src/assets/mirror', { recursive: true })
writeFileSync('src/assets/mirror/bust.bin', Buffer.from(buffer))
console.log(`已写入 ${ordered.length} 个点，${(buffer.byteLength / 1024).toFixed(0)} KB`)

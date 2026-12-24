import type { MirrorTraits } from './mirrorTraits'

/** 一尊人像在一帧里的全部外观参数，由 mirrorRenderer 直接送进着色器。 */
export type FigureUniforms = {
  /** 画布归一化坐标（-1–1）下的中心与每单位高度。 */
  centerX: number
  centerY: number
  scale: number
  yaw: number
  pitch: number
  roll: number
  /** 0 = 一团没有形状的点，1 = 完全成形。 */
  formation: number
  /** 0 = 自由分布，1 = 全部吸附到扫描线上。 */
  order: number
  /** 不服从形体的游离量。 */
  drift: number
  /** 0 冷 – 1 暖。 */
  warmth: number
  /** 明暗对比。 */
  clarity: number
  /** 睁眼程度。 */
  gaze: number
  /** 右侧警示光。 */
  alert: number
  /** 散去程度。 */
  dissolve: number
  /** 一次选择落下时扫过人像的光。 */
  pulse: number
  intensity: number
}

/**
 * 外观参数 + 站位 → 一尊或两尊人像的绘制参数。
 *
 * 动画循环与分享卡共用这一份构图，静态导出的肖像与屏幕上的是同一个姿势。
 */
export type FigureFrame = {
  /** 人像框在画布里的位置，画布归一化坐标（-1–1，y 向上）。 */
  centerX: number
  centerY: number
  /** 框高的一半，同一坐标系。 */
  halfHeight: number
  /** 框宽 / 画布宽，限制两尊人像并排时的大小。 */
  halfWidth: number
  /** 画布宽 / 画布高。 */
  aspect: number
  yaw: number
  pitch: number
  roll: number
  pulse: number
  /** 第二尊人像的显现程度，0–1。 */
  doubleAmount: number
}

/** 头顶到胸口约 3 个单位；框高对应的缩放与视觉中心偏移。 */
const UNITS_IN_FRAME = 2.95
const VISUAL_CENTER = 0.44

/** 两尊人像的中心各偏离多远、一侧总共占多宽，单位与点云一致。 */
const PAIR_LAYOUT = {
  none: { offset: 0, extent: 1 },
  overlap: { offset: 0, extent: 1 },
  other: { offset: 0.78, extent: 1.42 },
  beside: { offset: 0.72, extent: 1.36 },
  facing: { offset: 1.02, extent: 1.78 },
} as const satisfies Record<MirrorTraits['double'], { offset: number; extent: number }>

export function composeFigures(traits: MirrorTraits, frame: FigureFrame): FigureUniforms[] {
  const amount = frame.doubleAmount
  const facing = traits.double === 'facing'
  const pair = PAIR_LAYOUT[traits.double]
  const single = (frame.halfHeight * 2) / UNITS_IN_FRAME
  // 并排时缩到两个人都站得进框里。
  const paired = pair.offset > 0 ? Math.min(single, (frame.halfWidth * frame.aspect) / pair.extent) : single
  const scale = single + (paired - single) * amount
  const spread = (pair.offset * scale * amount) / frame.aspect
  const yaw = traits.turned ?? frame.yaw

  const main: FigureUniforms = {
    centerX: frame.centerX - spread,
    centerY: frame.centerY + VISUAL_CENTER * scale,
    scale,
    yaw: facing ? yaw * (1 - amount) + (1.18 + frame.yaw * 0.12) * amount : yaw,
    pitch: frame.pitch * (facing ? 1 - amount * 0.7 : 1),
    roll: frame.roll,
    formation: traits.formation,
    order: traits.order,
    drift: traits.drift,
    warmth: traits.warmth,
    clarity: traits.clarity,
    gaze: traits.gaze,
    alert: traits.alert,
    dissolve: traits.dissolve,
    pulse: frame.pulse,
    intensity: traits.intensity,
  }

  if (traits.double === 'none' || amount < 0.01) return [main]

  const second: FigureUniforms = { ...main, centerX: frame.centerX + spread, pulse: 0 }

  switch (traits.double) {
    case 'other':
      // 对方：看得出是一个人，看不清是谁。
      Object.assign(second, {
        formation: 0.5,
        order: 0,
        drift: 0.9,
        warmth: 0,
        clarity: 0,
        gaze: 0,
        yaw: main.yaw * -0.4 - 0.35,
        intensity: 0.62 * amount,
      })
      break
    case 'beside':
      // YOU_v2.0：同一张脸，没有一个点在错误的位置上。
      Object.assign(second, {
        formation: 1,
        order: 1,
        drift: 0,
        warmth: 0,
        clarity: 1,
        gaze: 1,
        roll: 0,
        intensity: amount,
      })
      main.intensity *= 1 - 0.28 * amount
      break
    case 'overlap':
      Object.assign(second, {
        centerX: frame.centerX + frame.halfHeight * 0.045,
        formation: 1,
        order: 1,
        drift: 0,
        clarity: 1,
        gaze: 0.6,
        yaw: main.yaw + 0.1,
        intensity: 0.5 * amount,
      })
      main.intensity *= 1 - 0.35 * amount
      break
    case 'facing':
      Object.assign(second, {
        yaw: -1.18 + frame.yaw * 0.12,
        order: 1,
        warmth: 0,
        clarity: 1,
        drift: 0,
        intensity: amount,
      })
      break
  }

  return [main, second]
}

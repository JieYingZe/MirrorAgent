/**
 * 界面 → 镜中人的瞬时信号（M01）。
 *
 * 这些信号每帧都可能变，走 React 状态只会带来无意义的重渲染，
 * 所以放在一个模块级对象里：界面负责写，MirrorStage 的绘制循环负责读。
 * 它们只影响人像往哪看、什么时候亮一下，不影响任何剧情状态。
 */
type Point = { x: number; y: number; at: number }

const signals = {
  /** 玩家最近一次指向的位置（视口像素）。 */
  pointer: null as Point | null,
  /** 系统认为玩家会选的那一项；控制欲高时，它会先看过去。 */
  predicted: null as Element | null,
  /** 玩家正按住的那一项，按得越久越靠近。 */
  held: null as Element | null,
  pulseAt: -Infinity,
}

export const mirrorSignals: Readonly<typeof signals> = signals

export function pointMirrorAt(x: number, y: number): void {
  signals.pointer = { x, y, at: performance.now() }
}

/** 键盘焦点没有坐标，用元素中心代替。 */
export function pointMirrorAtElement(element: Element): void {
  const rect = element.getBoundingClientRect()
  pointMirrorAt(rect.left + Math.min(rect.width / 2, 220), rect.top + rect.height / 2)
}

export function setPredictedElement(element: Element | null): void {
  signals.predicted = element
}

export function setHeldElement(element: Element | null): void {
  signals.held = element
}

/** 一次选择落下：一道光从头扫到肩。 */
export function pulseMirror(): void {
  signals.pulseAt = performance.now()
}

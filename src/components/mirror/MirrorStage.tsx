import { useEffect, useRef } from 'react'
import type { MirrorTraits } from '../../utils/mirror/mirrorTraits'
import { composeFigures } from '../../utils/mirror/figures'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { MirrorRenderer } from './mirrorRenderer'
import { mirrorSignals, pointMirrorAt } from './mirrorSignals'
import { loadBust } from './loadBust'

/**
 * 镜中人的舞台（M01）。
 *
 * 全局只有一块画布，铺满视口、固定在背景之上与页面之下，从不卸载。
 * 页面用一个带 `data-mirror-slot` 的空元素声明「人像站在这里」，
 * 画布每帧读它的位置并平滑移过去 —— 所以换页、换章时它是走过去的，不是消失再出现。
 *
 * 失败时什么都不画：拿不到 WebGL、点云没下载下来、上下文丢失，
 * 页面都只是少一尊人像，不影响任何操作。
 */
const MAX_PIXEL_RATIO = 1.75
const PULSE_MS = 1500

/**
 * 跟不上时逐级降低开销。最后一级停成静帧：完整的点数，只在内容变化时重画 ——
 * 宁可它不动，也不能让它拖慢阅读。
 */
const QUALITY_STEPS = [
  { pixelRatio: MAX_PIXEL_RATIO, density: 1, frozen: false },
  { pixelRatio: 1, density: 1, frozen: false },
  { pixelRatio: 1, density: 0.6, frozen: false },
  { pixelRatio: 1, density: 1, frozen: true },
] as const
const SLOW_FRAME_S = 0.03
/** 一帧超过这个时长说明差得很远，不必慢慢试。 */
const VERY_SLOW_FRAME_S = 0.06
const SLOW_FRAME_BUDGET = 30
const SLOT_SELECTOR = '[data-mirror-slot]'

type NumericTrait = Exclude<
  { [K in keyof MirrorTraits]: MirrorTraits[K] extends number ? K : never }[keyof MirrorTraits],
  undefined
>

const NUMERIC_TRAITS: readonly NumericTrait[] = [
  'formation', 'order', 'drift', 'warmth', 'clarity', 'gaze', 'alert', 'dissolve', 'intensity', 'lead',
]

/** 每秒向目标靠近的速率。散去与成形要看得见过程，明灭可以快一点。 */
const TRAIT_RATE: Partial<Record<NumericTrait, number>> = {
  formation: 1.1,
  order: 1.5,
  dissolve: 0.85,
  intensity: 2.6,
}

function approach(current: number, target: number, rate: number, dt: number): number {
  return target + (current - target) * Math.exp(-rate * dt)
}

function clamp(value: number, limit: number): number {
  return Math.min(limit, Math.max(-limit, value))
}

type SlotRect = { x: number; y: number; w: number; h: number }

function readSlot(): SlotRect | null {
  const slots = document.querySelectorAll(SLOT_SELECTOR)
  const rect = slots[slots.length - 1]?.getBoundingClientRect()

  return rect && rect.width > 0 && rect.height > 0
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width, h: rect.height }
    : null
}

export function MirrorStage({ traits }: { traits: MirrorTraits }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const targetRef = useRef(traits)
  const reducedMotion = usePrefersReducedMotion()

  targetRef.current = traits

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    let renderer: MirrorRenderer | null = null
    let frameId = 0
    let disposed = false
    let last = performance.now()
    let slowFrames = 0
    let quality = 0
    let drawnKey = ''

    const now = { ...targetRef.current }
    let doubleAmount = 0
    let slot = readSlot()
    let visible = 0
    const look = { x: 0, y: 0, vx: 0, vy: 0 }

    /** 人像此刻应该看向哪里，返回相对人像中心、以视口为单位的方向。 */
    function resolveLook(time: number, center: SlotRect): { x: number; y: number } {
      const { pointer, predicted, held } = mirrorSignals
      const focus = held ?? (now.lead > 0.12 && predicted?.isConnected ? predicted : null)
      const pointerAge = pointer ? time - pointer.at : Infinity
      let x = 0
      let y = 0

      if (focus && (held || pointerAge > 260)) {
        // 预判：玩家的手还没动，它已经看着那一项了。
        const rect = focus.getBoundingClientRect()
        x = rect.left + Math.min(rect.width / 2, 220) - center.x
        y = rect.top + rect.height / 2 - center.y
      } else if (pointer && pointerAge < 9000) {
        x = pointer.x - center.x
        y = pointer.y - center.y
      } else {
        // 没有人在看它时，它自己缓慢地转。
        return { x: Math.sin(time * 0.00021) * 0.28, y: Math.sin(time * 0.00013) * 0.08 }
      }

      return { x: x / window.innerWidth, y: y / window.innerHeight }
    }

    function draw(time: number) {
      if (disposed) return
      frameId = requestAnimationFrame(draw)

      if (!renderer || document.hidden) {
        last = time
        return
      }

      const elapsed = (time - last) / 1000
      const dt = Math.min(elapsed, 0.08)
      last = time

      const target = targetRef.current
      const nextSlot = readSlot()
      const { density, frozen, ...step } = QUALITY_STEPS[quality]
      const pixelRatio = Math.min(window.devicePixelRatio || 1, step.pixelRatio)
      const still = reducedMotion || frozen

      // 站位：位置与大小一起平滑过去；第一次出现时直接就位。
      if (nextSlot) {
        const rate = still ? 1000 : 3.4
        slot = slot
          ? {
              x: approach(slot.x, nextSlot.x, rate, dt),
              y: approach(slot.y, nextSlot.y, rate, dt),
              w: approach(slot.w, nextSlot.w, rate, dt),
              h: approach(slot.h, nextSlot.h, rate, dt),
            }
          : nextSlot
      }

      visible = approach(visible, nextSlot ? 1 : 0, still ? 1000 : 3, dt)

      for (const key of NUMERIC_TRAITS) {
        now[key] = approach(now[key], target[key], still ? 1000 : (TRAIT_RATE[key] ?? 1.8), dt)
      }

      now.turned = target.turned
      // 换一种双人站位之前，先等上一尊淡出。
      if (target.double !== 'none' && doubleAmount < 0.02) now.double = target.double
      const wantsDouble = target.double !== 'none' && target.double === now.double
      doubleAmount = approach(doubleAmount, wantsDouble ? 1 : 0, still ? 1000 : 1.7, dt)
      if (doubleAmount < 0.02 && !wantsDouble) now.double = 'none'

      if (!slot || visible * now.intensity < 0.004) {
        if (drawnKey !== 'empty') renderer.render([], 0)
        drawnKey = 'empty'
        return
      }

      // 视线：控制欲低时拖在后面，控制欲高时提前到达。
      const aim = still ? { x: 0, y: 0 } : resolveLook(time, slot)
      const lag = Math.max(0.09, 0.2 - now.lead * 0.55)
      const stiffness = 1 / (lag * lag)
      const damping = 2 / lag
      const ahead = Math.max(0, now.lead) * 0.5
      look.vx += ((aim.x - look.x) * stiffness - look.vx * damping) * dt
      look.vy += ((aim.y - look.y) * stiffness - look.vy * damping) * dt
      look.x = clamp(look.x + look.vx * dt, 1)
      look.y = clamp(look.y + look.vy * dt, 1)

      const viewWidth = window.innerWidth
      const viewHeight = window.innerHeight
      const seconds = still ? 4 : time / 1000
      const pulseAge = (time - mirrorSignals.pulseAt) / PULSE_MS

      const figures = composeFigures(now, {
        centerX: (slot.x / viewWidth) * 2 - 1,
        centerY: 1 - (slot.y / viewHeight) * 2,
        halfHeight: slot.h / viewHeight,
        halfWidth: slot.w / viewWidth,
        aspect: viewWidth / viewHeight,
        yaw: clamp((look.x + look.vx * ahead * 0.2) * 1.15, 0.78),
        pitch: clamp((look.y + look.vy * ahead * 0.2) * 0.62, 0.34),
        roll: still ? 0 : Math.sin(seconds * 0.33) * 0.014 * (1 - now.order),
        pulse: still || pulseAge >= 1 || pulseAge < 0 ? 0 : pulseAge,
        doubleAmount,
      })

      for (const figure of figures) figure.intensity *= visible

      renderer.resize(Math.round(viewWidth * pixelRatio), Math.round(viewHeight * pixelRatio))

      if (still) {
        // 减少动态模式：只有内容真的变了才重画一帧。
        const key = JSON.stringify([figures, viewWidth, viewHeight])
        if (key === drawnKey) return
        drawnKey = key
      } else {
        drawnKey = ''
      }

      renderer.render(figures, seconds, density)

      if (still) return
      if (elapsed > SLOW_FRAME_S) slowFrames += elapsed > VERY_SLOW_FRAME_S ? 4 : 1
      else slowFrames = Math.max(0, slowFrames - 0.5)
      if (slowFrames > SLOW_FRAME_BUDGET && quality < QUALITY_STEPS.length - 1) {
        slowFrames = 0
        quality += 1
        canvas?.setAttribute('data-quality', String(quality))
      }
    }

    function setup() {
      void loadBust().then((cloud) => {
        if (disposed || !cloud || !canvas) return
        try {
          renderer = new MirrorRenderer(canvas, cloud)
          canvas.dataset.ready = 'true'
        } catch (error) {
          console.warn('[mirror] 人像不可用，本次会话只显示背景。', error)
        }
      })
    }

    function handlePointer(event: PointerEvent) {
      pointMirrorAt(event.clientX, event.clientY)
    }

    function handleLost(event: Event) {
      event.preventDefault()
      renderer = null
    }

    setup()
    frameId = requestAnimationFrame(draw)
    window.addEventListener('pointermove', handlePointer, { passive: true })
    window.addEventListener('pointerdown', handlePointer, { passive: true })
    canvas.addEventListener('webglcontextlost', handleLost)
    canvas.addEventListener('webglcontextrestored', setup)

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', handlePointer)
      window.removeEventListener('pointerdown', handlePointer)
      canvas.removeEventListener('webglcontextlost', handleLost)
      canvas.removeEventListener('webglcontextrestored', setup)
    }
  }, [reducedMotion])

  return <canvas ref={canvasRef} className="mirror-canvas" aria-hidden="true" />
}

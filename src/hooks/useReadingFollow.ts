import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject, UIEvent } from 'react'
import type { PendingProgrammaticScroll } from '../utils/readingScroll'
import {
  classifyReadingScroll,
  isTargetVisibleInContainer,
  resolveContainerScrollDelta,
} from '../utils/readingScroll'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/** 平滑滚动一次最多认领这么久的 scroll 事件，之后的滚动都算玩家自己的。 */
const SMOOTH_SCROLL_GUARD_MS = 900
/** 视野上下留出的边：上缘有渐隐，下缘要给下一句留位置。 */
const TOP_INSET = 0.1
const BOTTOM_INSET = 0.16
/** 选项出现时尽量多留一点它上面的正文。 */
const INTERACTIONS_BOTTOM_INSET = 0.04

type FollowOptions = {
  containerRef: RefObject<HTMLElement | null>
  /** 展示序列换了就重新开始跟随。 */
  sequenceKey: string
  /** 任何一项变化时检查一次「当前要看的东西」在不在视野里。 */
  watch: readonly unknown[]
}

/** 当前要让玩家看见的元素：交互区出现以后是它，否则是正在揭示的那一块。 */
function findTarget(container: HTMLElement): Element | null {
  const interactions = container.querySelector('[data-follow="interactions"]')
  if (interactions) return interactions

  const active = container.querySelector('[data-reading="active"]')
  if (active) return active.lastElementChild

  const lists = container.querySelectorAll('.story-blocks')
  return lists[lists.length - 1]?.lastElementChild ?? null
}

/**
 * 剧情容器内部的自动跟随（I01 建立，U02 改为平滑滚动）。
 *
 * 只在开始新块、块补全、整段完成和选项出现时检查，不逐字滚动；
 * 只调整容器自己的 scrollTop，不动 window；玩家主动往回读时不把他拉回来。
 */
export function useReadingFollow({ containerRef, sequenceKey, watch }: FollowOptions) {
  const followingRef = useRef(true)
  /**
   * 最近一次真实滚动输入（滚轮、触摸、滚动键）的时间戳。
   * 用时间戳而不是布尔量：滚到底还继续滚轮时不会有 scroll 事件，布尔量会一直停在 true。
   */
  const userIntentAtRef = useRef(0)
  /** 进行中的程序滚动；它发出的 scroll 事件不参与跟随判断。 */
  const pendingRef = useRef<PendingProgrammaticScroll | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  const markUserScroll = useCallback(() => {
    userIntentAtRef.current = Date.now()
  }, [])

  /** 玩家主动要下一段，就是要看下一段：恢复跟随。 */
  const resumeFollowing = useCallback(() => {
    followingRef.current = true
    userIntentAtRef.current = 0
  }, [])

  const handleScroll = useCallback((event: UIEvent<HTMLElement>) => {
    const container = event.currentTarget
    const decision = classifyReadingScroll({
      now: Date.now(),
      lastUserIntentAt: userIntentAtRef.current,
      pending: pendingRef.current,
      scrollTop: container.scrollTop,
    })

    if (!decision.keepPending) pendingRef.current = null
    if (!decision.fromUser) return

    const target = findTarget(container)
    if (!target) return

    followingRef.current = isTargetVisibleInContainer(
      container.getBoundingClientRect(),
      target.getBoundingClientRect(),
    )
  }, [])

  // 换展示序列：旧序列的滚动判断不影响新序列。
  useEffect(() => {
    resumeFollowing()
    pendingRef.current = null
  }, [resumeFollowing, sequenceKey])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || !followingRef.current) return

    const target = findTarget(container)
    if (!target) return

    const bounds = container.getBoundingClientRect()
    const top = bounds.top + bounds.height * TOP_INSET
    const inset = target.matches('[data-follow]') ? INTERACTIONS_BOTTOM_INSET : BOTTOM_INSET
    const bottom = bounds.bottom - bounds.height * inset
    const delta = resolveContainerScrollDelta(
      { top, bottom, height: bottom - top },
      target.getBoundingClientRect(),
    )

    if (Math.abs(delta) < 1) return

    const limit = container.scrollHeight - container.clientHeight
    const next = Math.min(limit, Math.max(0, Math.round(container.scrollTop + delta)))
    if (Math.abs(next - container.scrollTop) < 1) return

    container.scrollTo({ top: next, behavior: reducedMotion ? 'auto' : 'smooth' })
    pendingRef.current = { top: next, deadline: Date.now() + SMOOTH_SCROLL_GUARD_MS }
    // 依赖由调用方给出：它们描述的是「内容变了」，不是这个 hook 内部用到的值。
  }, [containerRef, reducedMotion, sequenceKey, ...watch])

  return { handleScroll, markUserScroll, resumeFollowing }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { choiceContent } from '../../data/uiContent'
import { setHeldElement } from '../mirror/mirrorSignals'

type HoldButtonProps = {
  className: string
  disabled: boolean
  children: ReactNode
  /** 递增即视为按了一次对应的数字键：第一次准备，第二次确认。 */
  shortcut: number
  onCommit: (keyboard: boolean) => void
  /** 按下又松开，没有确认。 */
  onRelease: () => void
  /** 正在按住或已经准备好时为 true，供人像预演后果。 */
  onArmedChange?: (armed: boolean) => void
}

const HOLD_MS = 900
/** 短于这个时长算一次轻点：不要求长按，再按一次即可确认。 */
const TAP_MS = 260
const ARMED_MS = 5000

/**
 * 按住才会提交的选项（N03）。
 *
 * 剧本里关闭系统时「没有第二个确认弹窗」，但不可撤回的选择又需要一次确认。
 * 于是确认就是按下去的过程本身：按满即提交，中途松开就什么都没发生。
 * 不方便长按的人可以轻点两次；键盘的 Enter / 空格与数字键同样支持两种方式。
 */
export function HoldButton({
  className,
  disabled,
  children,
  shortcut,
  onCommit,
  onRelease,
  onArmedChange,
}: HoldButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const [holding, setHolding] = useState(false)
  const [armed, setArmed] = useState(false)
  const startedAtRef = useRef<number | null>(null)
  const holdTimerRef = useRef<number | undefined>(undefined)
  const armTimerRef = useRef<number | undefined>(undefined)
  const armedRef = useRef(false)
  const committedRef = useRef(false)
  /** 指针与键盘已经处理过的那一次，不再响应随后合成的 click。 */
  const handledAtRef = useRef(0)

  const setArmedState = useCallback((next: boolean) => {
    window.clearTimeout(armTimerRef.current)
    armedRef.current = next
    setArmed(next)
    if (next) armTimerRef.current = window.setTimeout(() => setArmedState(false), ARMED_MS)
  }, [])

  const commit = useCallback(
    (keyboard: boolean) => {
      if (committedRef.current) return
      committedRef.current = true
      setHeldElement(null)
      onCommit(keyboard)
    },
    [onCommit],
  )

  function begin(keyboard: boolean) {
    if (disabled || startedAtRef.current !== null) return
    startedAtRef.current = performance.now()
    setHolding(true)
    setHeldElement(buttonRef.current)
    holdTimerRef.current = window.setTimeout(() => commit(keyboard), HOLD_MS)
  }

  function end(keyboard: boolean, cancelled = false) {
    const startedAt = startedAtRef.current
    if (startedAt === null) return
    startedAtRef.current = null
    handledAtRef.current = performance.now()
    window.clearTimeout(holdTimerRef.current)
    setHolding(false)
    setHeldElement(null)
    if (committedRef.current || cancelled) return

    if (performance.now() - startedAt < TAP_MS) {
      if (armedRef.current) commit(keyboard)
      else setArmedState(true)
      return
    }

    setArmedState(false)
    onRelease()
  }

  useEffect(() => {
    onArmedChange?.(holding || armed)
  }, [armed, holding, onArmedChange])

  // 数字键：与轻点两次同一套流程。
  const shortcutRef = useRef(shortcut)
  useEffect(() => {
    if (shortcut === shortcutRef.current) return
    shortcutRef.current = shortcut
    if (disabled) return
    if (armedRef.current) commit(true)
    else setArmedState(true)
  }, [commit, disabled, setArmedState, shortcut])

  useEffect(
    () => () => {
      window.clearTimeout(holdTimerRef.current)
      window.clearTimeout(armTimerRef.current)
      setHeldElement(null)
    },
    [],
  )

  const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' '

  return (
    <button
      ref={buttonRef}
      type="button"
      className={className}
      disabled={disabled}
      data-hold="true"
      data-holding={holding}
      data-armed={armed}
      onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return
        begin(false)
      }}
      onPointerUp={() => end(false)}
      onPointerLeave={() => end(false, true)}
      onPointerCancel={() => end(false, true)}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isActivationKey(event)) return
        event.preventDefault()
        if (!event.repeat) begin(true)
      }}
      onKeyUp={(event) => {
        if (isActivationKey(event)) end(true)
      }}
      onBlur={() => end(true, true)}
      onClick={(event) => {
        event.stopPropagation()
        // 读屏软件只发 click：同样走「两次确认」。
        if (performance.now() - handledAtRef.current < 400) return
        if (armedRef.current) commit(true)
        else setArmedState(true)
      }}
    >
      <span className="choice__fill" aria-hidden="true" />
      {children}
      <span className="choice__hold" aria-live="polite">
        {armed ? choiceContent.holdArmed : choiceContent.holdHint}
      </span>
    </button>
  )
}

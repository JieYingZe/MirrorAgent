import { useEffect, useRef, useState } from 'react'
import type { StoryChoice } from '../../types/story'
import type { ChoiceStaging } from '../../utils/story/staging'
import { choiceContent } from '../../data/uiContent'
import { pointMirrorAtElement, setPredictedElement } from '../mirror/mirrorSignals'
import { HoldButton } from './HoldButton'

type ChoiceListProps = {
  choices: readonly StoryChoice[]
  staging: ChoiceStaging
  /** 选项出现以后仍锁住的秒数（安全暂停）。 */
  lockSeconds?: number
  /** 系统预判的那一项，只用来决定人像看向哪里，不在界面上透露。 */
  predictedId: string | null
  disabled: boolean
  layout?: 'list' | 'confront'
  onSelect: (choice: StoryChoice, index: number, keyboard: boolean) => void
  onReady: () => void
  onApproach: (choice: StoryChoice, index: number) => void
  onRelease: (choice: StoryChoice, index: number) => void
  onUnfold: () => void
  /** 正指着或按着哪一个最终行为；离开时为 null。 */
  onPreview?: (choice: StoryChoice | null) => void
}

/** 停留超过这个时长才算「靠近」，路过不算。 */
const APPROACH_MS = 600
/** 选项刚出现时短暂不接受点击，免得连点正文时误选。 */
const GUARD_MS = 380

function fill(template: string, value: number): string {
  return template.replace('{n}', String(value))
}

/**
 * 选项列表。
 *
 * 只渲染传入的选项；条件过滤与「正文是否读完」的判断都在上层完成。
 * 不展示选择类型，也不展示变量变化。
 *
 * 界面演出（N03）在这里兑现：系统收起其余选项、安全暂停期间按钮锁住、
 * 重要的选项需要按住。三件事都不减少玩家真正能选的范围 ——
 * 被收起的可以立刻展开，锁会自己解开，按住可以用轻点两次代替。
 */
export function ChoiceList({
  choices,
  staging,
  lockSeconds = 0,
  predictedId,
  disabled,
  layout = 'list',
  onSelect,
  onReady,
  onApproach,
  onRelease,
  onUnfold,
  onPreview,
}: ChoiceListProps) {
  const [unfolded, setUnfolded] = useState(staging.kind !== 'fold')
  const [lockLeft, setLockLeft] = useState(lockSeconds)
  const [guarded, setGuarded] = useState(true)
  const [shortcuts, setShortcuts] = useState<Record<string, number>>({})
  const listRef = useRef<HTMLUListElement | null>(null)
  const dwellRef = useRef<number | undefined>(undefined)

  const suggestedId = staging.kind === 'open' ? null : staging.suggestedId
  const visible = unfolded ? choices : choices.filter((choice) => choice.id === suggestedId)
  const foldedCount = choices.length - visible.length
  const locked = lockLeft > 0
  const blocked = disabled || locked || guarded

  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    if (lockLeft > 0) {
      const timer = window.setTimeout(() => setLockLeft(lockLeft - 1), 1000)
      return () => window.clearTimeout(timer)
    }

    onReadyRef.current()
    const timer = window.setTimeout(() => setGuarded(false), GUARD_MS)
    return () => window.clearTimeout(timer)
  }, [lockLeft])

  useEffect(() => {
    if (locked) return
    const element = predictedId
      ? listRef.current?.querySelector(`[data-choice-id="${predictedId}"]`)
      : null
    setPredictedElement(element ?? null)
    return () => setPredictedElement(null)
  }, [locked, predictedId, unfolded])

  useEffect(() => () => window.clearTimeout(dwellRef.current), [])

  function commit(choice: StoryChoice, index: number, keyboard: boolean) {
    window.clearTimeout(dwellRef.current)
    onSelect(choice, index, keyboard)
  }

  const commitRef = useRef(commit)
  commitRef.current = commit

  // 数字键：界面上本来就写着 1–4。
  useEffect(() => {
    if (blocked) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (document.querySelector('[aria-modal="true"]')) return

      const position = Number(event.key)
      const choice = Number.isInteger(position) ? choices[position - 1] : undefined

      if (!choice || !visible.includes(choice)) return

      event.preventDefault()
      if (choice.ui?.confirm) {
        setShortcuts((prev) => ({ ...prev, [choice.id]: (prev[choice.id] ?? 0) + 1 }))
      } else {
        commitRef.current(choice, position, true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  function enter(choice: StoryChoice, index: number) {
    window.clearTimeout(dwellRef.current)
    if (choice.effects?.finalChoice) onPreview?.(choice)
    if (!blocked) dwellRef.current = window.setTimeout(() => onApproach(choice, index), APPROACH_MS)
  }

  function leave() {
    window.clearTimeout(dwellRef.current)
    onPreview?.(null)
  }

  return (
    <div className="choices" data-layout={layout} data-locked={locked}>
      {locked && (
        <p className="choices__notice" role="status">
          {fill(choiceContent.lockNotice, lockLeft)}
        </p>
      )}

      <ul ref={listRef} className="choices__list" data-count={visible.length}>
        {visible.map((choice) => {
          const index = choices.indexOf(choice) + 1
          const emphasis = choice.ui?.emphasis ?? 'normal'
          const className = `choice choice--${emphasis}${choice.type === 'final' ? ' choice--final' : ''}`
          const body = (
            <>
              <span className="choice__index" aria-hidden="true">
                {index}
              </span>
              <span className="choice__body">
                <span className="choice__text">{choice.text}</span>
                {choice.label && <span className="choice__label">{choice.label}</span>}
              </span>
              {choice.id === suggestedId && (
                <span className="choice__tag">{choiceContent.suggested}</span>
              )}
            </>
          )

          return (
            <li
              key={choice.id}
              className="choices__item"
              data-choice-id={choice.id}
              data-type={choice.type}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') enter(choice, index)
              }}
              onPointerLeave={leave}
              onFocus={(event) => {
                if (!event.target.matches(':focus-visible')) return
                pointMirrorAtElement(event.currentTarget)
                enter(choice, index)
              }}
              onBlur={leave}
            >
              {choice.ui?.confirm ? (
                <HoldButton
                  className={className}
                  disabled={blocked}
                  shortcut={shortcuts[choice.id] ?? 0}
                  onCommit={(keyboard) => commit(choice, index, keyboard)}
                  onRelease={() => onRelease(choice, index)}
                  onArmedChange={
                    choice.effects?.finalChoice
                      ? (armed) => {
                          if (armed) onPreview?.(choice)
                        }
                      : undefined
                  }
                >
                  {body}
                </HoldButton>
              ) : (
                <button
                  type="button"
                  className={className}
                  disabled={blocked}
                  onClick={(event) => {
                    event.stopPropagation()
                    commit(choice, index, event.detail === 0)
                  }}
                >
                  {body}
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {foldedCount > 0 && (
        <p className="choices__folded">
          <span>{fill(choiceContent.foldedNotice, foldedCount)}</span>
          <button
            type="button"
            className="text-button"
            disabled={blocked}
            onClick={(event) => {
              event.stopPropagation()
              setUnfolded(true)
              onUnfold()
            }}
          >
            {choiceContent.unfold}
          </button>
        </p>
      )}
    </div>
  )
}

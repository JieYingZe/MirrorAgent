import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { History } from 'lucide-react'
import type { Stats } from '../types/game'
import type {
  FinalChoiceId,
  StoryBlock,
  StoryChapterMeta,
  StoryChoice,
  StoryNode,
  StoryState,
} from '../types/story'
import type { LogRecord } from '../utils/observation/observation'
import type { ObservationApi } from '../hooks/useObservation'
import type { UserPreferences } from '../utils/userPreferences'
import type { ReadingRevealEvent } from '../utils/story/readingReveal'
import { StoryBlockList } from '../components/story/StoryBlockRenderer'
import { ChoiceList } from '../components/story/ChoiceList'
import { AutoplayToggle } from '../components/story/AutoplayToggle'
import { AiStatusPanel } from '../components/status/AiStatusPanel'
import { SettingsButton } from '../components/overlay/SettingsButton'
import { ReviewDialog } from '../components/overlay/ReviewDialog'
import { getVisibleBlocks, getVisibleChoices, nodeSequenceKey } from '../utils/story'
import { resolveChoiceStaging } from '../utils/story/staging'
import { predictChoice } from '../utils/observation/prediction'
import { TEXT_PACE } from '../utils/userPreferences'
import { useStoryReadingSequence } from '../hooks/useStoryReadingSequence'
import { useReadingFollow } from '../hooks/useReadingFollow'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { chapterCardContent, gameContent, reviewContent } from '../data/uiContent'

type GamePageProps = {
  node: StoryNode
  chapter: StoryChapterMeta
  /** 用于条件过滤的状态；显示选项专属回应时是选择前的快照，避免正文中途变化。 */
  state: StoryState
  /** 最新变量值：显示回应时 `state` 是快照，而状态面板必须立即反映新值。 */
  currentStats: Stats
  /** 非 null 表示正在显示选项专属回应，此时隐藏选项、只显示继续。 */
  responseBlocks: StoryBlock[] | null
  /** 回应的展示序列标识；只用于阅读状态，不进存档。 */
  responseKey: string | null
  preferences: UserPreferences
  /** 以前的轮次里读完过这个节点：点击一次显示整页。 */
  alreadyRead: boolean
  log: readonly LogRecord[]
  observe: ObservationApi
  onAutoplayEnabledChange: (next: boolean) => void
  onOpenSettings: () => void
  onChoose: (choice: StoryChoice) => void
  onContinue: () => void
  /** 正指着或按着哪一个最终行为，供镜中人预演。 */
  onPreviewFinal: (choice: FinalChoiceId | null) => void
  /** 揭示进度的订阅者（A03 的打字机音效）。 */
  onReadingReveal?: (event: ReadingRevealEvent) => void
}

/**
 * 不该触发阅读推进的目标。
 *
 * 所有排除规则集中在这一个选择器里。需要新增例外时给元素加
 * `data-no-story-advance`，不要再写按 class 名的判断。
 */
const NON_ADVANCING_SELECTOR =
  'button, a, input, textarea, select, [role="button"], [data-no-story-advance]'

function isNonAdvancingTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(NON_ADVANCING_SELECTOR) !== null
}

/** 超过这个位移就当成滚动或拖动，随后的 click 不推进。 */
const POINTER_DRAG_THRESHOLD_PX = 10

/** 按在滚动条上不是阅读推进。 */
function isScrollbarPress(event: PointerEvent<HTMLElement>): boolean {
  const target = event.target

  if (!(target instanceof HTMLElement)) return false
  if (target.scrollHeight <= target.clientHeight) return false

  return event.clientX > target.getBoundingClientRect().left + target.clientWidth
}

/** 会滚动阅读区的按键；其余按键不是滚动意图。 */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'])

/** 转场结束以前正文不开始（N03）。 */
const TRANSITION_HOLD_MS = { normal: 0, slow: 900, abrupt: 520 } as const

/** 继续按钮刚出现时短暂不接受点击，免得连点正文时直接翻过去。 */
const CONTINUE_GUARD_MS = 260

/**
 * 剧情游玩页。
 *
 * 不针对具体节点 ID 编写剧情逻辑，所有分支判断都在数据和引擎里；
 * 页面只按 `node.ui` 里声明的演出提示改变呈现方式。
 *
 * 布局（V04）：左边是一整列正文，选项直接接在正文下面，读到哪里就在哪里选；
 * 右边是镜中人、四行状态与实时日志。整个舞台的非交互空白都是推进热区。
 *
 * 阅读节奏（I01）：当前块逐字揭示；自动播放只在序列内部推进，
 * 绝不自动点击继续、自动选择或自动进入下一个节点。
 */
export default function GamePage({
  node,
  chapter,
  state,
  currentStats,
  responseBlocks,
  responseKey,
  preferences,
  alreadyRead,
  log,
  observe,
  onAutoplayEnabledChange,
  onOpenSettings,
  onChoose,
  onContinue,
  onPreviewFinal,
  onReadingReveal,
}: GamePageProps) {
  // ref 拦截同一帧内的重复事件，state 只负责按钮的禁用样式。
  const lockedRef = useRef(false)
  const [locked, setLocked] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [settledNodeId, setSettledNodeId] = useState<string | null>(null)
  const [continueReady, setContinueReady] = useState(false)

  const readerRef = useRef<HTMLDivElement | null>(null)
  const continueRef = useRef<HTMLButtonElement | null>(null)
  /** 最近一次操作是否来自键盘，决定要不要在换段后接回焦点。 */
  const keyboardModeRef = useRef(false)
  /** 本次 pointer 交互是不是滚动／拖动／按滚动条，是的话随后的 click 不推进。 */
  const pointerBlockedRef = useRef(false)
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const touchOnly = useMediaQuery('(hover: none)')

  const { autoplayEnabled } = preferences
  const showingResponse = responseBlocks !== null && responseKey !== null

  // 条件过滤的结果必须保持引用稳定，否则每次重渲染都会重建揭示计划。
  const nodeBlocks = useMemo(() => getVisibleBlocks(node.blocks, state), [node.blocks, state])
  const visibleChoices = useMemo(
    () => (showingResponse ? [] : getVisibleChoices(node.choices, state)),
    [node.choices, showingResponse, state],
  )

  const sequenceBlocks = showingResponse ? responseBlocks : nodeBlocks
  const sequenceKey = showingResponse ? responseKey : nodeSequenceKey(node.id)

  const transition = node.ui?.transition ?? 'normal'
  const holdMs = reducedMotion ? 0 : TRANSITION_HOLD_MS[transition]
  const suspended = holdMs > 0 && settledNodeId !== node.id

  useEffect(() => {
    if (!suspended) return
    const timer = window.setTimeout(() => setSettledNodeId(node.id), holdMs)
    return () => window.clearTimeout(timer)
  }, [holdMs, node.id, suspended])

  const { skipLine } = observe
  const handleReveal = useCallback(
    (event: ReadingRevealEvent) => {
      if (event.cause === 'skip' || event.cause === 'complete') skipLine()
      onReadingReveal?.(event)
    },
    [onReadingReveal, skipLine],
  )

  const reading = useStoryReadingSequence(sequenceBlocks, sequenceKey, {
    autoplayEnabled,
    alreadyRead,
    suspended: suspended || reviewOpen,
    pace: TEXT_PACE[preferences.textSpeed],
    onReveal: handleReveal,
  })

  // 正文没读完之前，选项与继续按钮既不渲染也就无法点击或聚焦。
  const interactionsReady = reading.sequenceComplete && !suspended
  const choicesVisible = interactionsReady && visibleChoices.length > 0
  const continueVisible = interactionsReady && visibleChoices.length === 0

  const staging = useMemo(
    () => resolveChoiceStaging(node, visibleChoices, state),
    [node, state, visibleChoices],
  )
  // 人格模型在第三章建成，从那时起系统才开始预判。
  const predictedId = useMemo(
    () => (chapter.order >= 3 ? predictChoice(state, visibleChoices) : null),
    [chapter.order, state, visibleChoices],
  )

  const confronting =
    node.ui?.layout === 'confront' && choicesVisible && nodeBlocks.length === 0
  const layout = confronting ? 'confront' : node.ui?.layout === 'bare' ? 'bare' : 'split'

  const { handleScroll, markUserScroll, resumeFollowing } = useReadingFollow({
    containerRef: readerRef,
    sequenceKey: reading.sequenceKey,
    watch: [reading.blockIndex, reading.blockComplete, interactionsReady],
  })

  useEffect(() => {
    lockedRef.current = false
    setLocked(false)
    onPreviewFinal(null)
  }, [node.id, onPreviewFinal, responseBlocks])

  useEffect(() => {
    setContinueReady(false)
    if (!continueVisible) return
    const timer = window.setTimeout(() => setContinueReady(true), CONTINUE_GUARD_MS)
    return () => window.clearTimeout(timer)
  }, [continueVisible, reading.sequenceKey])

  // 用键盘读到这里时，焦点直接落到继续按钮上，不必再按一次 Tab。
  useEffect(() => {
    if (continueReady && keyboardModeRef.current) {
      continueRef.current?.focus({ preventScroll: true })
    }
  }, [continueReady])

  // 换段后焦点会掉回 body；只接回丢掉的焦点，不抢正在使用的焦点。
  useEffect(() => {
    if (!keyboardModeRef.current) return
    if (document.activeElement !== null && document.activeElement !== document.body) return
    readerRef.current?.focus({ preventScroll: true })
  }, [reading.sequenceKey])

  function withLock(action: () => void) {
    if (lockedRef.current) return
    lockedRef.current = true
    setLocked(true)
    action()
  }

  const { advance } = reading
  const advanceReading = useCallback(() => {
    if (!advance()) return
    resumeFollowing()
  }, [advance, resumeFollowing])

  /* ---------- 阅读推进：整个舞台的非交互空白都算热区 ---------- */

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    keyboardModeRef.current = false
    pointerStartRef.current = { x: event.clientX, y: event.clientY }
    pointerBlockedRef.current = isScrollbarPress(event)
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const start = pointerStartRef.current

    if (!start || pointerBlockedRef.current) return

    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > POINTER_DRAG_THRESHOLD_PX) {
      pointerBlockedRef.current = true
    }
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    const blockedByPointer = pointerBlockedRef.current

    pointerBlockedRef.current = false
    pointerStartRef.current = null

    if (blockedByPointer || isNonAdvancingTarget(event.target)) return

    advanceReading()
  }

  /*
    键盘推进挂在 window 上：刚从开始页或章节卡进来时焦点还在 body，
    挂在 main 上的监听收不到那一次按键。
  */
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) {
        markUserScroll()
        return
      }
      if (event.key !== 'Enter' && event.key !== ' ') return
      if (isNonAdvancingTarget(event.target)) return
      if (document.querySelector('[aria-modal="true"]')) return

      // 空格不能顺带滚动阅读区域；长按自动重复不算独立输入。
      event.preventDefault()
      if (event.repeat) return

      keyboardModeRef.current = true
      advanceReading()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [advanceReading, markUserScroll])

  /** 焦点在阅读区以外时，滚动键仍然能翻正文。 */
  function handleReaderKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (SCROLL_KEYS.has(event.key)) markUserScroll()
  }

  const sectionTitle = node.sectionTitle ?? chapter.shortTitle

  const continueLabel =
    !showingResponse && node.role === 'ending_gate'
      ? gameContent.endingGateAction
      : gameContent.continueAction

  const readingHint = autoplayEnabled
    ? gameContent.readingHintAutoplay
    : alreadyRead
      ? gameContent.readingHintRead
      : touchOnly
        ? gameContent.readingHintTouch
        : gameContent.readingHintManual

  // 只播报一句状态，不逐字播报正文。
  const liveMessage = !interactionsReady
    ? ''
    : visibleChoices.length > 0
      ? gameContent.choicesReadyHint
      : gameContent.readingCompleteHint

  const shownBlocks = showingResponse
    ? [...nodeBlocks, ...responseBlocks.slice(0, reading.blockIndex + 1)]
    : nodeBlocks.slice(0, reading.blockIndex + 1)

  const choiceList = choicesVisible && (
    <ChoiceList
      key={node.id}
      choices={visibleChoices}
      staging={staging}
      lockSeconds={node.ui?.lockChoicesSeconds}
      predictedId={predictedId}
      disabled={locked}
      layout={confronting ? 'confront' : 'list'}
      onReady={() => observe.openChoices({ nodeId: node.id, predicted: predictedId })}
      onApproach={(choice, index) => observe.approach(choice.id, index)}
      onRelease={(choice, index) => observe.release(choice.id, index)}
      onUnfold={observe.unfold}
      onPreview={(choice) => onPreviewFinal(choice?.effects?.finalChoice ?? null)}
      onSelect={(choice, index, keyboard) => {
        keyboardModeRef.current = keyboard
        withLock(() => {
          observe.commit(choice.id, index)
          onChoose(choice)
        })
      }}
    />
  )

  return (
    <main
      className="screen game"
      data-mode={node.ui?.mode ?? 'normal'}
      data-layout={layout}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      <header className="topbar">
        <div className="topbar__lead">
          <p className="topbar__chapter">
            {chapterCardContent.chapterNames[chapter.order]}
            {sectionTitle !== chapter.shortTitle && <span>{chapter.shortTitle}</span>}
          </p>
          <h1 id="section-title" className="topbar__section">
            {sectionTitle}
          </h1>
        </div>

        <div className="topbar__tools" data-no-story-advance="true">
          <AutoplayToggle enabled={autoplayEnabled} onChange={onAutoplayEnabledChange} />
          <button
            type="button"
            className="icon-button"
            aria-label={reviewContent.open}
            title={reviewContent.open}
            onClick={() => {
              setReviewOpen(true)
              observe.lookback()
            }}
          >
            <History size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <SettingsButton onOpen={onOpenSettings} />
        </div>
      </header>

      <div className="game__stage">
        {confronting ? (
          <>
            <div className="confront__mirror" data-mirror-slot="confront" />
            <section className="confront__choices" aria-labelledby="section-title">
              {choiceList}
            </section>
          </>
        ) : (
          <>
            {/* 唯一的滚动容器：正文与选项在同一条流里。 */}
            <section
              ref={readerRef}
              className="reader"
              aria-labelledby="section-title"
              tabIndex={0}
              onScroll={handleScroll}
              onWheel={markUserScroll}
              onTouchMove={markUserScroll}
              onKeyDown={handleReaderKeyDown}
            >
              <div
                key={node.id}
                className="reader__flow"
                data-transition={transition}
                data-empty={sequenceBlocks.length === 0}
              >
                <StoryBlockList
                  blocks={nodeBlocks}
                  idPrefix={node.id}
                  className="story-blocks"
                  // 显示回应时，节点正文早已读完，保持完整显示。
                  reveal={showingResponse ? undefined : reading}
                />

                {showingResponse && (
                  <StoryBlockList
                    blocks={responseBlocks}
                    idPrefix={`${node.id}-response`}
                    className="story-blocks story-blocks--response"
                    reveal={reading}
                  />
                )}

                {interactionsReady && (
                  <div
                    className="reader__interactions"
                    data-follow="interactions"
                    data-no-story-advance="true"
                  >
                    {choiceList}

                    {continueVisible && (
                      <button
                        ref={continueRef}
                        type="button"
                        className="button button--continue"
                        disabled={locked || !continueReady}
                        onClick={(event) => {
                          event.stopPropagation()
                          keyboardModeRef.current = event.detail === 0
                          withLock(onContinue)
                        }}
                      >
                        {continueLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>

            <p className="reader__hint" data-visible={!interactionsReady && !suspended}>
              {readingHint}
            </p>

            <aside className="observer" data-no-story-advance="true">
              <div className="observer__mirror" data-mirror-slot="observer" />
              {node.ui?.hideStatusPanel !== true && (
                <AiStatusPanel stats={currentStats} log={log} mode={node.ui?.mode} />
              )}
            </aside>
          </>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {liveMessage}
      </p>

      {reviewOpen && (
        <ReviewDialog
          state={state}
          current={{ node, blocks: shownBlocks }}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </main>
  )
}

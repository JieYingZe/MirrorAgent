import { useEffect, useMemo, useRef, useState } from 'react'
import { Copy, Image as ImageIcon, RotateCcw } from 'lucide-react'
import type { EndingDefinition, EndingVariant, StoryState } from '../types/story'
import type { EndingResolution } from '../utils/story'
import type { MirrorArchive } from '../utils/mirrorArchive'
import type { Observation } from '../utils/observation/observation'
import { chapterMetaList, endingRates, endingVariantIds, nodeIndex } from '../data/story'
import {
  buildEndingReportText,
  buildEndingView,
  logEndingSummary,
  toEndingRatePercent,
} from '../utils/story'
import { buildDelegationTrail } from '../utils/story/review'
import { deriveFindings } from '../utils/observation/observation'
import { describeFindings } from '../utils/observation/describe'
import { deriveMirrorTraits } from '../utils/mirror/mirrorTraits'
import { countReached } from '../utils/mirrorArchive'
import { StoryBlockList } from '../components/story/StoryBlockRenderer'
import { EndingStatSummary } from '../components/status/EndingStatSummary'
import { ArchiveDialog } from '../components/overlay/ArchiveDialog'
import { SettingsButton } from '../components/overlay/SettingsButton'
import { Dialog } from '../components/overlay/Dialog'
import { renderPortrait } from '../components/share/renderPortrait'
import { currentShareUrl } from '../utils/share/shareLink'
import { useClipboardCopy } from '../hooks/useClipboardCopy'
import { appendixContent } from '../data/observationContent'
import {
  archiveContent,
  chapterCardContent,
  endingContent,
  endingReportLabels,
} from '../data/uiContent'

type EndingPageProps = {
  /** 结局家族：正文与共用报告。 */
  ending: EndingDefinition
  /** 命中的玩家可见结局。页面不参与判断，只渲染上层已经解析好的结果。 */
  variant: EndingVariant
  resolution: EndingResolution
  state: StoryState
  observation: Observation
  archive: MirrorArchive
  onRestart: () => void
  onOpenSettings: () => void
}

type ShareState = { status: 'idle' | 'pending' | 'failed' } | { status: 'ready'; url: string }

/** 选项 ID → 选项原文，供附录引用。 */
function findChoiceText(choiceId: string): string | undefined {
  for (const node of nodeIndex.values()) {
    const choice = node.choices?.find((item) => item.id === choiceId)
    if (choice) return choice.text
  }
  return undefined
}

/**
 * 结局页（V04）。
 *
 * 左边是这一轮最终的肖像，始终停在原处；右边是一篇连续的长文：
 * 正文 → 镜像报告 → 授权记录 → 未被询问的记录 → 状态摘要。
 * 不再把正文与报告塞进两个各自滚动的面板，读完一件再读下一件。
 */
export default function EndingPage({
  ending,
  variant,
  resolution,
  state,
  observation,
  archive,
  onRestart,
  onOpenSettings,
}: EndingPageProps) {
  const view = useMemo(() => buildEndingView(ending, variant, state), [ending, variant, state])
  const trail = useMemo(() => buildDelegationTrail(state), [state])
  const appendix = useMemo(
    () => describeFindings(deriveFindings(observation), findChoiceText),
    [observation],
  )

  // 只能显示“理论路径占比”，不是玩家达成率（docs/06 §15）。按玩家可见结局取值。
  const rate = endingRates.rates[variant.id]
  const ratePercent = toEndingRatePercent(rate)

  const { status: copyStatus, copy, reset: resetCopy } = useClipboardCopy()
  const fallbackRef = useRef<HTMLTextAreaElement | null>(null)
  const [share, setShare] = useState<ShareState>({ status: 'idle' })
  const [archiveOpen, setArchiveOpen] = useState(false)

  const reportText = useMemo(
    () => buildEndingReportText(view, state.stats, endingReportLabels),
    [view, state.stats],
  )

  // 变量裸数字、规则 ID 和整条选择路径只进控制台，不出现在页面上。
  useEffect(() => {
    logEndingSummary(resolution, state, rate)
  }, [resolution, state, rate])

  useEffect(() => {
    resetCopy()
    setShare({ status: 'idle' })
  }, [variant.id, resetCopy])

  // 写剪贴板失败时把全文放进只读文本框并选中，一个 Ctrl+C 就能拿走（docs/03 §6.3）。
  useEffect(() => {
    if (copyStatus !== 'failed') return
    fallbackRef.current?.focus()
    fallbackRef.current?.select()
  }, [copyStatus])

  async function handleShare() {
    setShare({ status: 'pending' })
    const url = await renderPortrait({
      traits: deriveMirrorTraits({
        surface: 'ending',
        stats: state.stats,
        choiceCount: state.choiceHistory.length,
        chapterOrder: 5,
        ending: variant.id,
      }),
      stats: state.stats,
      title: view.title,
      subtitle: view.subtitle,
      footer: endingContent.shareFooter,
      shareUrl: currentShareUrl(),
    })
    setShare(url ? { status: 'ready', url } : { status: 'failed' })
  }

  const feedback =
    share.status === 'failed'
      ? endingContent.shareFailed
      : copyStatus === 'copied'
        ? endingContent.copiedFeedback
        : copyStatus === 'failed'
          ? endingContent.copyFailedFeedback
          : ''

  return (
    <main className="screen ending" data-ending={variant.id}>
      <SettingsButton className="settings-corner" onOpen={onOpenSettings} />

      <div className="ending__layout">
        <div className="ending__portrait" data-mirror-slot="ending" />

        <article className="ending__article">
          <header className="ending__header">
            <p className="ending__eyebrow">{endingContent.eyebrow}</p>
            <h1 className="ending__title">{view.title}</h1>
            <p className="ending__subtitle">{view.subtitle}</p>
            <p className="ending__rate" title={endingContent.rateHint}>
              {endingContent.rateLabel}　{endingContent.rateValuePrefix}
              {ratePercent}%
            </p>
          </header>

          <section className="ending__body" aria-label={endingContent.bodyTitle}>
            <StoryBlockList
              blocks={view.bodyBlocks}
              idPrefix={`${variant.id}-body`}
              className="story-blocks"
            />
            <StoryBlockList
              blocks={view.finalLineBlocks}
              idPrefix={`${variant.id}-final`}
              className="story-blocks ending__final"
            />
          </section>

          <section className="ending__section" aria-labelledby="report-title">
            <h2 id="report-title" className="ending__heading">
              {ending.report.title ?? endingContent.reportTitle}
            </h2>

            {/* 状态摘要按变体取：同一家族的不同结局在这里就应该看出差别。 */}
            {view.statusLines.length > 0 && (
              <dl className="block__lines report__lines">
                {view.statusLines.map((line) => (
                  <div key={line.label} className="block__line">
                    <dt>{line.label}</dt>
                    <dd>{line.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <StoryBlockList
              blocks={view.reportBlocks}
              idPrefix={`${variant.id}-report`}
              className="story-blocks"
            />
            <StoryBlockList
              blocks={view.echoBlocks}
              idPrefix={`${variant.id}-echo`}
              className="story-blocks"
            />
          </section>

          <EndingStatSummary stats={state.stats} />

          <section className="ending__section" aria-labelledby="trail-title">
            <h2 id="trail-title" className="ending__heading">
              {endingContent.trailTitle}
            </h2>
            <ol className="trail">
              {trail.map((step) => {
                const order = chapterMetaList.findIndex((item) => item.id === step.chapterId)
                return (
                  <li key={step.choiceId} className="trail__step" data-mark={step.mark}>
                    <span className="trail__chapter">{chapterCardContent.chapterNames[order]}</span>
                    <span className="trail__text">{step.text}</span>
                    <span className="trail__mark">{endingContent.trailMarks[step.mark]}</span>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="ending__section appendix" aria-labelledby="appendix-title">
            <h2 id="appendix-title" className="ending__heading">
              {appendixContent.title}
            </h2>
            <p className="appendix__intro">{appendixContent.intro.join('')}</p>
            {appendix.map((item) => (
              <div key={item.text} className="appendix__item">
                <p>{item.text}</p>
                {item.quote && <blockquote>{item.quote}</blockquote>}
                {item.after && <p>{item.after}</p>}
              </div>
            ))}
          </section>

          <footer className="ending__footer">
            <div className="ending__actions">
              <button type="button" className="button button--primary" onClick={onRestart}>
                <RotateCcw size={16} strokeWidth={1.6} aria-hidden="true" />
                {endingContent.primaryAction}
              </button>
              <button
                type="button"
                className="button"
                disabled={share.status === 'pending'}
                onClick={() => void handleShare()}
              >
                <ImageIcon size={16} strokeWidth={1.6} aria-hidden="true" />
                {share.status === 'pending' ? endingContent.sharePending : endingContent.shareAction}
              </button>
              <button type="button" className="button" onClick={() => void copy(reportText)}>
                <Copy size={16} strokeWidth={1.6} aria-hidden="true" />
                {endingContent.copyAction}
              </button>
            </div>

            <p className="ending__feedback" aria-live="polite">
              {feedback}
            </p>

            {copyStatus === 'failed' && (
              <label className="ending__fallback">
                <span className="sr-only">{endingContent.copyFallbackLabel}</span>
                <textarea ref={fallbackRef} readOnly rows={6} value={reportText} />
              </label>
            )}

            <button type="button" className="text-button" onClick={() => setArchiveOpen(true)}>
              {archiveContent.open}　{countReached(archive)} / {endingVariantIds.length}
            </button>
          </footer>
        </article>
      </div>

      {archiveOpen && <ArchiveDialog archive={archive} onClose={() => setArchiveOpen(false)} />}

      {share.status === 'ready' && (
        <Dialog
          title={endingContent.shareTitle}
          closeLabel={endingContent.shareClose}
          variant="center"
          onClose={() => setShare({ status: 'idle' })}
        >
          <div className="share">
            <img className="share__image" src={share.url} alt={`${view.title}。${view.subtitle}`} />
            <p className="share__hint">{endingContent.shareHint}</p>
            <a className="button" href={share.url} download={`mirror-agent-${variant.id}.png`}>
              {endingContent.shareSave}
            </a>
          </div>
        </Dialog>
      )}
    </main>
  )
}

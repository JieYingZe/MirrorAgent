import { useLayoutEffect, useMemo, useRef } from 'react'
import type { StoryBlock, StoryNode, StoryState } from '../../types/story'
import { buildReview } from '../../utils/story/review'
import { getChapterMeta } from '../../utils/story'
import { reviewContent } from '../../data/uiContent'
import { StoryBlockList } from '../story/StoryBlockRenderer'
import { Dialog } from './Dialog'

type ReviewDialogProps = {
  state: StoryState
  /** 正停留的节点，以及其中已经显示出来的块。 */
  current: { node: StoryNode; blocks: readonly StoryBlock[] }
  onClose: () => void
}

/** 回看（N05）：这一轮里你读过的每一段，和你当时选了什么。 */
export function ReviewDialog({ state, current, onClose }: ReviewDialogProps) {
  const entries = useMemo(() => buildReview(state), [state])
  const endRef = useRef<HTMLDivElement | null>(null)

  // 打开时停在最近的地方，往上翻才是更早。
  useLayoutEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [])

  let lastChapter = ''

  function renderChapter(chapterId: string) {
    if (chapterId === lastChapter) return null
    lastChapter = chapterId
    return <h3 className="review__chapter">{getChapterMeta(chapterId)?.title}</h3>
  }

  const isEmpty = entries.length === 0 && current.blocks.length === 0

  return (
    <Dialog
      title={reviewContent.title}
      closeLabel={reviewContent.close}
      variant="drawer"
      onClose={onClose}
    >
      <div className="review">
        {isEmpty && <p className="review__empty">{reviewContent.empty}</p>}

        {entries.map((entry, index) => (
          <section key={`${entry.nodeId}-${index}`} className="review__entry">
            {renderChapter(entry.chapterId)}
            <StoryBlockList blocks={entry.blocks} idPrefix={`review-${index}`} className="story-blocks" />
            {entry.choiceText && (
              <p className="review__choice">
                <span className="review__choice-label">{reviewContent.choiceLabel}</span>
                {entry.choiceText}
              </p>
            )}
            <StoryBlockList
              blocks={entry.response}
              idPrefix={`review-${index}-response`}
              className="story-blocks"
            />
          </section>
        ))}

        <section className="review__entry">
          {renderChapter(current.node.chapterId)}
          <StoryBlockList blocks={current.blocks} idPrefix="review-current" className="story-blocks" />
        </section>
        <div ref={endRef} />
      </div>
    </Dialog>
  )
}

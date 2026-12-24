import type {
  DialogueBlock,
  DividerBlock,
  NarrationBlock,
  QuoteBlock,
  StoryBlock,
} from '../../types/story'
import type { BlockRevealState } from './blockReveal'

/**
 * 正文类文本块：旁白、对话、引语、分隔。
 *
 * 这些组件只根据块自身的字段渲染，不认识任何节点 ID，也不读取游戏状态。
 * 传入 reveal 时按 grapheme 逐字显示，不传时一次显示完整文本。
 */

/** 把 emphasis 转成语义类名，具体样式留给 styles/blocks.css。 */
export function emphasisClass(block: StoryBlock): string {
  return block.emphasis && block.emphasis !== 'normal' ? ` block--${block.emphasis}` : ''
}

/** 按空行分段。每段记下自己在整段字素里的起点，逐字显示时才知道该画到哪里。 */
function toParagraphs(graphemes: readonly string[]): Array<{ start: number; end: number }> {
  const paragraphs: Array<{ start: number; end: number }> = []
  let start = 0

  for (let index = 0; index <= graphemes.length; index += 1) {
    const isBreak = graphemes[index] === '\n' && graphemes[index + 1] === '\n'

    if (!isBreak && index !== graphemes.length) continue

    if (index > start) paragraphs.push({ start, end: index })
    while (graphemes[index] === '\n') index += 1
    start = index
    index -= 1
    if (start >= graphemes.length) break
  }

  return paragraphs
}

/**
 * 逐字显示中的文本。
 *
 * 剧本用空行分段，段与段之间只留一小段间距，不占一整行。
 *
 * 逐字时每段三层结构，各管一件事：
 * - `.sr-only` 承载完整语义文本，屏幕阅读器读到的始终是完整句子，不是一个个字；
 * - 已显示部分正常渲染；
 * - 未显示部分保留在文档流里但不可见，因此换行位置从一开始就固定，不会抖动。
 */
export function RevealedText({
  text,
  reveal,
}: {
  text: string
  reveal?: BlockRevealState
}) {
  if (!reveal || reveal.complete || reveal.plan.mode !== 'chars') {
    return text
      .split(/\n{2,}/)
      .filter((paragraph) => paragraph !== '')
      .map((paragraph, index) => (
        <span key={index} className="block__para">
          {paragraph}
        </span>
      ))
  }

  const { graphemes } = reveal.plan
  const cut = Math.min(Math.max(reveal.revealed, 0), graphemes.length)

  return (
    <>
      <span className="sr-only">{text}</span>
      {toParagraphs(graphemes).map(({ start, end }) => {
        const middle = Math.min(end, Math.max(start, cut))

        return (
          <span key={start} className="block__para" aria-hidden="true">
            {graphemes.slice(start, middle).join('')}
            <span data-pending="true">{graphemes.slice(middle, end).join('')}</span>
          </span>
        )
      })}
    </>
  )
}

type RevealProps = { reveal?: BlockRevealState }

export function NarrationBlockView({
  block,
  reveal,
}: { block: NarrationBlock } & RevealProps) {
  return (
    <p className={`block block--narration${emphasisClass(block)}`}>
      <RevealedText text={block.text} reveal={reveal} />
    </p>
  )
}

const SPEAKER_LABELS: Record<DialogueBlock['speaker'], string> = {
  agent: 'Mirror Agent',
  player: '你',
  other: '对方',
}

export function speakerLabelOf(block: DialogueBlock): string {
  return block.speakerLabel ?? SPEAKER_LABELS[block.speaker]
}

export function DialogueBlockView({
  block,
  reveal,
  continued = false,
}: { block: DialogueBlock; continued?: boolean } & RevealProps) {
  const label = speakerLabelOf(block)

  return (
    <div
      className={`block block--dialogue block--dialogue-${block.speaker}${emphasisClass(block)}`}
      data-delivery={block.delivery ?? 'calm'}
      data-continued={continued ? 'true' : undefined}
    >
      {/* 同一个人连着说话时只标一次名字；读屏仍然每段都读得到是谁在说。 */}
      <span className={continued ? 'sr-only' : 'block__speaker'}>{label}</span>
      <p className="block__text">
        <RevealedText text={block.text} reveal={reveal} />
      </p>
    </div>
  )
}

export function QuoteBlockView({ block, reveal }: { block: QuoteBlock } & RevealProps) {
  return (
    <p className={`block block--quote${emphasisClass(block)}`}>
      <RevealedText text={block.text} reveal={reveal} />
    </p>
  )
}

/** 分隔线整体立即显示，只做一次很轻的淡入。 */
export function DividerBlockView({ block, reveal }: { block: DividerBlock } & RevealProps) {
  return (
    <div
      className={`block block--divider${emphasisClass(block)}${reveal ? ' reading-reveal' : ''}`}
      role="separator"
    >
      {block.label && <span>{block.label}</span>}
    </div>
  )
}

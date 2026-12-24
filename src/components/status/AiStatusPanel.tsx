import type { Stats } from '../../types/game'
import type { NodeUiHints } from '../../types/story'
import type { LogRecord } from '../../utils/observation/observation'
import { deriveAiStatusItems } from '../../utils/aiStatus'
import { statusPanelContent } from '../../data/uiContent'
import { ObservationLog } from './ObservationLog'

type AiStatusPanelProps = {
  /** 当前变量值；显示选项专属回应时也应传入选择之后的最新值。 */
  stats: Stats
  log: readonly LogRecord[]
  /** 当前节点的 ui.mode，只用于克制的 warning 状态，不参与状态映射。 */
  mode?: NodeUiHints['mode']
}

/**
 * AI 状态面板。
 *
 * 纯展示：不更新变量、不查结局、不写存档，也不认识任何节点 ID。
 * 变量到状态文案的映射全部在 utils/aiStatus.ts。
 *
 * 四行状态写在镜中人脚下：玩家先看到它变成了什么样子，再读到那个样子叫什么。
 * 单独一项的文案变化时只有那一行刷新。
 */
export function AiStatusPanel({ stats, log, mode }: AiStatusPanelProps) {
  const items = deriveAiStatusItems(stats)
  const hint = mode === 'control' ? statusPanelContent.hints.control : statusPanelContent.hints.normal

  return (
    <div className="status" data-mode={mode ?? 'normal'}>
      <div className="status__head">
        <h2 className="status__title">{statusPanelContent.title}</h2>
        <p className="status__hint">{hint}</p>
      </div>

      <dl className="status__list">
        {items.map((item) => (
          <div key={item.key} className="status__item">
            <dt className="status__label">{item.label}</dt>
            <dd key={item.value} className="status__value">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <ObservationLog log={log} />
    </div>
  )
}

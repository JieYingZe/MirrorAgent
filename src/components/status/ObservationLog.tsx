import type { LogRecord } from '../../utils/observation/observation'
import { describeLogEntry } from '../../utils/observation/describe'
import { observationLogContent } from '../../data/observationContent'

const VISIBLE_ENTRIES = 4

/** 实时日志（N01）：状态面板底部的最近几行。新的一行在最下面，旧的逐渐变淡。 */
export function ObservationLog({ log }: { log: readonly LogRecord[] }) {
  return (
    <div className="log">
      <h3 className="log__title">{observationLogContent.title}</h3>
      <ol className="log__list">
        {log.slice(-VISIBLE_ENTRIES).map((entry) => (
          <li key={entry.id} className="log__entry" data-kind={entry.kind}>
            {describeLogEntry(entry)}
          </li>
        ))}
      </ol>
    </div>
  )
}

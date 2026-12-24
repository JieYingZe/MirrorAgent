import type { LogEntry, ObservationFindings } from './observation'
import { appendixContent, observationLogContent } from '../../data/observationContent'

/** 把观察记录翻译成文字。模板在 data/observationContent.ts，这里只填空。 */
function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
}

/** 十秒以内保留一位小数：3.4 秒与 3 秒读起来是两种犹豫。 */
function toSeconds(value: number): string {
  return value < 10 ? (Math.round(value * 10) / 10).toFixed(1) : String(Math.round(value))
}

export function describeLogEntry(entry: LogEntry): string {
  const content = observationLogContent

  switch (entry.kind) {
    case 'started':
    case 'resumed':
      return fill(content[entry.kind], { clock: entry.clock })
    case 'lingering':
    case 'away':
      return fill(content[entry.kind], { seconds: Math.round(entry.seconds) })
    case 'approached':
    case 'released':
      return fill(content[entry.kind], { index: entry.index })
    case 'chosen':
      return fill(content.chosen, { index: entry.index, seconds: toSeconds(entry.seconds) })
    case 'predicted':
      return entry.hit ? content.predictedHit : content.predictedMiss
    case 'skipped':
      return fill(content.skipped, { count: entry.count })
    case 'shift':
      return fill(content.shift, { label: entry.label, value: entry.value })
    case 'sealed':
    case 'lookback':
    case 'unfolded':
      return content[entry.kind]
  }
}

export type AppendixItem = { text: string; quote?: string; after?: string }

const SKIPPED_MIN = 5

export function describeFindings(
  findings: ObservationFindings,
  /** 选项 ID → 选项原文；找不到时整条不显示。 */
  textOf: (choiceId: string) => string | undefined,
): AppendixItem[] {
  const content = appendixContent
  const items: AppendixItem[] = [
    { text: fill(content.presence, { clock: findings.startedClock, minutes: findings.minutes }) },
  ]

  if (findings.longest) {
    const quote = textOf(findings.longest.choiceId)
    if (quote) items.push({ text: fill(content.longest, { seconds: findings.longest.seconds }), quote })
  }

  if (findings.unsaid) {
    const quote = textOf(findings.unsaid.choiceId)
    if (quote) {
      items.push({
        text: findings.unsaid.held
          ? content.held
          : fill(content.approached, { times: findings.unsaid.times }),
        quote,
      })
    }
  }

  const { total, hits } = findings.predictions

  if (total > 0) {
    const rate = hits / total
    items.push({
      text: fill(content.predictions, { total, hits }),
      after:
        rate >= 0.7
          ? content.predictionsHigh
          : rate <= 0.35
            ? content.predictionsLow
            : content.predictionsMiddle,
    })
  }

  if (findings.skippedLines >= SKIPPED_MIN) {
    items.push({ text: fill(content.skipped, { count: findings.skippedLines }) })
  }

  if (findings.awayMinutes >= 1) {
    items.push({ text: fill(content.away, { minutes: findings.awayMinutes }) })
  }

  return items
}

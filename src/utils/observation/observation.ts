/**
 * 观察记录（N01）。
 *
 * 序章里它说：「我会学习问题出现以前的部分：你反复确认什么，避开什么。」
 * 这个模块让那句话成为事实 —— 记录玩家在每次选择以前真实发生过的停顿、
 * 靠近与放弃，供剧情页的实时日志和结局页的附录使用。
 *
 * 边界：
 * - 只在本机计算，不联网，不进剧情存档，也不影响四个变量和结局判定；
 * - 只记事实（秒数、次数、哪一项），不记录任何解释；
 * - 不可变更新，时间由调用方传入，因此可以直接单测。
 */
export const OBSERVATION_VERSION = 1

export type ChoiceObservation = {
  nodeId: string
  choiceId: string
  /** 从选项可点到按下的毫秒数，已扣除离开页面的时间。 */
  latencyMs: number
  /** 靠近过但没有按下的选项 → 次数。 */
  approached: Record<string, number>
  /** 按住又松开的选项 → 次数。 */
  released: Record<string, number>
  predicted: string | null
}

export type LogEntry =
  | { kind: 'started'; clock: string }
  | { kind: 'resumed'; clock: string }
  | { kind: 'lingering'; seconds: number }
  | { kind: 'approached'; index: number }
  | { kind: 'released'; index: number }
  | { kind: 'chosen'; index: number; seconds: number }
  | { kind: 'sealed' }
  | { kind: 'predicted'; hit: boolean }
  | { kind: 'skipped'; count: number }
  | { kind: 'lookback' }
  | { kind: 'away'; seconds: number }
  | { kind: 'unfolded' }
  | { kind: 'shift'; label: string; value: string }

export type LogRecord = LogEntry & { id: number }

export type Observation = {
  version: typeof OBSERVATION_VERSION
  /** 本地时间 HH:MM。 */
  startedClock: string
  activeMs: number
  awayMs: number
  skippedLines: number
  lookbacks: number
  choices: ChoiceObservation[]
  log: LogRecord[]
  nextId: number
}

const LOG_LIMIT = 24

export function toClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function createObservation(now: Date): Observation {
  const clock = toClock(now)

  return {
    version: OBSERVATION_VERSION,
    startedClock: clock,
    activeMs: 0,
    awayMs: 0,
    skippedLines: 0,
    lookbacks: 0,
    choices: [],
    log: [{ kind: 'started', clock, id: 0 }],
    nextId: 1,
  }
}

export function appendLog(observation: Observation, ...entries: LogEntry[]): Observation {
  if (entries.length === 0) return observation

  const records = entries.map((entry, index) => ({ ...entry, id: observation.nextId + index }))

  return {
    ...observation,
    log: [...observation.log, ...records].slice(-LOG_LIMIT),
    nextId: observation.nextId + entries.length,
  }
}

export function recordChoice(
  observation: Observation,
  choice: ChoiceObservation,
  /** 选中的那一项在界面上的序号，从 1 开始。 */
  index: number,
): Observation {
  const entries: LogEntry[] = [{ kind: 'chosen', index, seconds: choice.latencyMs / 1000 }]

  if (choice.predicted !== null) {
    entries.push({ kind: 'predicted', hit: choice.predicted === choice.choiceId })
  }

  return appendLog({ ...observation, choices: [...observation.choices, choice] }, ...entries)
}

export type ObservationFindings = {
  startedClock: string
  minutes: number
  /** 停得最久的一次选择。 */
  longest: { choiceId: string; seconds: number } | null
  /** 靠近次数最多、最终没有按下的选项。 */
  unsaid: { choiceId: string; times: number; held: boolean } | null
  predictions: { total: number; hits: number }
  skippedLines: number
  awayMinutes: number
}

const LONGEST_MIN_MS = 5000

export function deriveFindings(observation: Observation): ObservationFindings {
  let longest: ObservationFindings['longest'] = null
  let unsaid: ObservationFindings['unsaid'] = null
  let unsaidWeight = 0
  let total = 0
  let hits = 0

  for (const choice of observation.choices) {
    if (choice.latencyMs >= LONGEST_MIN_MS && choice.latencyMs / 1000 > (longest?.seconds ?? 0)) {
      longest = { choiceId: choice.choiceId, seconds: Math.round(choice.latencyMs / 1000) }
    }

    if (choice.predicted !== null) {
      total += 1
      if (choice.predicted === choice.choiceId) hits += 1
    }

    const ids = new Set([...Object.keys(choice.approached), ...Object.keys(choice.released)])

    for (const id of ids) {
      if (id === choice.choiceId) continue

      const held = choice.released[id] ?? 0
      const times = (choice.approached[id] ?? 0) + held
      // 按住又松开，比只是靠近更接近一次没说完的话。
      const weight = times + held * 2

      if (weight > unsaidWeight) {
        unsaidWeight = weight
        unsaid = { choiceId: id, times, held: held > 0 }
      }
    }
  }

  return {
    startedClock: observation.startedClock,
    minutes: Math.max(1, Math.round(observation.activeMs / 60000)),
    longest,
    unsaid,
    predictions: { total, hits },
    skippedLines: observation.skippedLines,
    awayMinutes: Math.round(observation.awayMs / 60000),
  }
}

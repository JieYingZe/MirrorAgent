import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LogEntry, Observation } from '../utils/observation/observation'
import {
  appendLog,
  createObservation,
  recordChoice,
  toClock,
} from '../utils/observation/observation'
import {
  clearObservation,
  loadObservation,
  saveObservation,
} from '../utils/observation/observationStore'

/** 一次选择开始等待时由剧情页登记。 */
export type ChoiceWindow = {
  nodeId: string
  predicted: string | null
}

export type ObservationApi = {
  start: () => void
  resume: () => void
  /** 选项可以点了：开始计时。 */
  openChoices: (window: ChoiceWindow) => void
  approach: (choiceId: string, index: number) => void
  release: (choiceId: string, index: number) => void
  commit: (choiceId: string, index: number) => void
  skipLine: () => void
  lookback: () => void
  unfold: () => void
  shift: (changes: readonly { label: string; value: string }[]) => void
}

type OpenWindow = ChoiceWindow & {
  openedAt: number
  hiddenMs: number
  approached: Record<string, number>
  released: Record<string, number>
}

/** 停留多久以后记一笔，毫秒。只记两次，日志不是计时器。 */
const LINGER_MARKS = [8000, 25000]
const AWAY_MIN_MS = 3000

function bump(counts: Record<string, number>, id: string): Record<string, number> {
  return { ...counts, [id]: (counts[id] ?? 0) + 1 }
}

/**
 * 观察记录的唯一所有者（N01）。
 *
 * 计时、离开页面、停留提醒都在这里；页面只报告「发生了什么」。
 * 记录存在独立的 localStorage key 里，重新初始化时清空。
 */
export function useObservation(running: boolean): { observation: Observation; api: ObservationApi } {
  const [observation, setObservation] = useState<Observation>(
    () => loadObservation() ?? createObservation(new Date()),
  )
  const latestRef = useRef(observation)
  const windowRef = useRef<OpenWindow | null>(null)
  const skippedRef = useRef(0)
  const lingerTimersRef = useRef<number[]>([])

  const update = useCallback((next: Observation) => {
    latestRef.current = next
    setObservation(next)
    saveObservation(next)
  }, [])

  const log = useCallback(
    (...entries: LogEntry[]) => update(appendLog(latestRef.current, ...entries)),
    [update],
  )

  const clearLinger = useCallback(() => {
    lingerTimersRef.current.forEach((timer) => window.clearTimeout(timer))
    lingerTimersRef.current = []
  }, [])

  /** 连续跳过的若干段合并成一行，在下一件别的事发生时写出。 */
  const flushSkipped = useCallback((): LogEntry[] => {
    const count = skippedRef.current
    skippedRef.current = 0

    return count >= 3 ? [{ kind: 'skipped', count }] : []
  }, [])

  // 在场与离开。
  useEffect(() => {
    if (!running) return

    let since = Date.now()
    let hidden = document.hidden

    const settle = () => {
      const now = Date.now()
      const elapsed = now - since
      since = now
      return elapsed
    }

    const handleVisibility = () => {
      const elapsed = settle()

      if (hidden) {
        if (windowRef.current) windowRef.current.hiddenMs += elapsed
        const next = { ...latestRef.current, awayMs: latestRef.current.awayMs + elapsed }
        update(elapsed >= AWAY_MIN_MS ? appendLog(next, { kind: 'away', seconds: elapsed / 1000 }) : next)
      } else {
        update({ ...latestRef.current, activeMs: latestRef.current.activeMs + elapsed })
      }

      hidden = document.hidden
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      const elapsed = settle()
      if (!hidden) update({ ...latestRef.current, activeMs: latestRef.current.activeMs + elapsed })
      clearLinger()
    }
  }, [clearLinger, running, update])

  const api = useMemo<ObservationApi>(
    () => ({
      start() {
        clearObservation()
        clearLinger()
        windowRef.current = null
        skippedRef.current = 0
        update(createObservation(new Date()))
      },
      resume() {
        log({ kind: 'resumed', clock: toClock(new Date()) })
      },
      openChoices(choiceWindow) {
        clearLinger()
        windowRef.current = {
          ...choiceWindow,
          openedAt: Date.now(),
          hiddenMs: 0,
          approached: {},
          released: {},
        }
        const entries = flushSkipped()
        if (choiceWindow.predicted !== null) entries.push({ kind: 'sealed' })
        if (entries.length > 0) log(...entries)
        lingerTimersRef.current = LINGER_MARKS.map((delay) =>
          window.setTimeout(() => {
            if (!document.hidden) log({ kind: 'lingering', seconds: delay / 1000 })
          }, delay),
        )
      },
      approach(choiceId, index) {
        const open = windowRef.current
        if (!open) return
        const first = open.approached[choiceId] === undefined
        open.approached = bump(open.approached, choiceId)
        if (first) log({ kind: 'approached', index })
      },
      release(choiceId, index) {
        const open = windowRef.current
        if (!open) return
        open.released = bump(open.released, choiceId)
        log({ kind: 'released', index })
      },
      commit(choiceId, index) {
        const open = windowRef.current
        clearLinger()
        windowRef.current = null
        if (!open) return
        update(
          recordChoice(
            latestRef.current,
            {
              nodeId: open.nodeId,
              choiceId,
              latencyMs: Math.max(0, Date.now() - open.openedAt - open.hiddenMs),
              approached: open.approached,
              released: open.released,
              predicted: open.predicted,
            },
            index,
          ),
        )
      },
      skipLine() {
        skippedRef.current += 1
        latestRef.current = {
          ...latestRef.current,
          skippedLines: latestRef.current.skippedLines + 1,
        }
      },
      lookback() {
        update(
          appendLog(
            { ...latestRef.current, lookbacks: latestRef.current.lookbacks + 1 },
            { kind: 'lookback' },
          ),
        )
      },
      unfold() {
        log({ kind: 'unfolded' })
      },
      shift(changes) {
        if (changes.length > 0) log(...changes.map((change) => ({ kind: 'shift' as const, ...change })))
      },
    }),
    [clearLinger, flushSkipped, log, update],
  )

  return { observation, api }
}

import { isRecord, readLocal, removeLocal, writeLocal } from '../localStore'
import type { Observation } from './observation'
import { OBSERVATION_VERSION } from './observation'

export const OBSERVATION_KEY = 'mirror-agent:observation'

const COUNTERS = ['activeMs', 'awayMs', 'skippedLines', 'lookbacks', 'nextId'] as const

/** 逐项检查后才采用；任何一处不对就整份放弃，观察记录丢了不影响剧情。 */
export function validateObservation(value: unknown): Observation | null {
  if (!isRecord(value) || value.version !== OBSERVATION_VERSION) return null
  if (typeof value.startedClock !== 'string') return null
  if (!COUNTERS.every((key) => Number.isFinite(value[key]))) return null
  if (!Array.isArray(value.choices) || !Array.isArray(value.log)) return null

  const choicesOk = value.choices.every(
    (item) =>
      isRecord(item) &&
      typeof item.nodeId === 'string' &&
      typeof item.choiceId === 'string' &&
      Number.isFinite(item.latencyMs) &&
      isRecord(item.approached) &&
      isRecord(item.released) &&
      (item.predicted === null || typeof item.predicted === 'string'),
  )
  const logOk = value.log.every((item) => isRecord(item) && typeof item.kind === 'string')

  return choicesOk && logOk ? (value as Observation) : null
}

export const loadObservation = () => readLocal(OBSERVATION_KEY, validateObservation)
export const saveObservation = (observation: Observation) => writeLocal(OBSERVATION_KEY, observation)
export const clearObservation = () => removeLocal(OBSERVATION_KEY)

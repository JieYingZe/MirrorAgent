import { afterEach, describe, expect, it, vi } from 'vitest'
import { getStoryNode } from '../src/utils/story/getStoryNode'
import { describeFindings, describeLogEntry } from '../src/utils/observation/describe'
import type { ChoiceObservation, Observation } from '../src/utils/observation/observation'
import {
  appendLog,
  createObservation,
  deriveFindings,
  recordChoice,
} from '../src/utils/observation/observation'
import {
  OBSERVATION_KEY,
  clearObservation,
  loadObservation,
  saveObservation,
  validateObservation,
} from '../src/utils/observation/observationStore'
import { predictChoice } from '../src/utils/observation/prediction'
import { STORY_SAVE_KEY } from '../src/utils/story/storySave'
import { playStory } from './support/playthrough'

/** 观察记录只记真实发生过的事：没有依据就不说，也不能影响剧情本身。 */
const NOW = new Date(2026, 7, 22, 23, 41)

const choice = (overrides: Partial<ChoiceObservation> = {}): ChoiceObservation => ({
  nodeId: 'n',
  choiceId: 'a',
  latencyMs: 1000,
  approached: {},
  released: {},
  predicted: null,
  ...overrides,
})

const withChoices = (...choices: ChoiceObservation[]): Observation => ({
  ...createObservation(NOW),
  choices,
})

afterEach(() => vi.unstubAllGlobals())

describe('observation', () => {
  it('记录开始时写下本地时间', () => {
    const observation = createObservation(NOW)

    expect(observation.startedClock).toBe('23:41')
    expect(describeLogEntry(observation.log[0])).toBe('23:41　记录开始。')
  })

  it('选择写进日志；有预判时如实写对错', () => {
    const observation = recordChoice(
      createObservation(NOW),
      choice({ choiceId: 'b', latencyMs: 3400, predicted: 'a' }),
      2,
    )

    expect(observation.log.slice(1).map(describeLogEntry)).toEqual(['第 2 项。用时 3.4 秒。', '与预判不符。'])
    expect(observation.choices).toHaveLength(1)
  })

  it('不修改传入的对象，日志有上限且编号连续递增', () => {
    const original = createObservation(NOW)
    let observation = original

    for (let index = 0; index < 60; index += 1) observation = appendLog(observation, { kind: 'lookback' })

    expect(original.log).toHaveLength(1)
    expect(observation.log.length).toBeLessThan(60)
    expect(new Set(observation.log.map((entry) => entry.id)).size).toBe(observation.log.length)
    expect(observation.log.at(-1)?.id).toBe(60)
  })
})

describe('deriveFindings', () => {
  it('最长的停顿要够长才算数', () => {
    expect(deriveFindings(withChoices(choice({ latencyMs: 2000 }))).longest).toBeNull()
    expect(
      deriveFindings(withChoices(choice({ latencyMs: 9000 }), choice({ choiceId: 'b', latencyMs: 21400 }))).longest,
    ).toEqual({ choiceId: 'b', seconds: 21 })
  })

  it('按住又松开的一项，优先于只是靠近过的一项', () => {
    const findings = deriveFindings(
      withChoices(choice({ approached: { b: 2 } }), choice({ released: { c: 1 } })),
    )

    expect(findings.unsaid).toEqual({ choiceId: 'c', times: 1, held: true })
  })

  it('最后真的选了的那一项，不算没说出口', () => {
    expect(deriveFindings(withChoices(choice({ approached: { a: 5 } }))).unsaid).toBeNull()
  })

  it('没有内容时附录只剩在场时间，不编造其他条目', () => {
    expect(describeFindings(deriveFindings(createObservation(NOW)), () => undefined)).toHaveLength(1)
  })

  it('附录引用选项原文；找不到原文时整条不出现', () => {
    const findings = deriveFindings(withChoices(choice({ latencyMs: 12000, approached: { b: 3 } })))

    expect(describeFindings(findings, (id) => `原文 ${id}`).map((item) => item.quote)).toEqual([
      undefined,
      '原文 a',
      '原文 b',
    ])
    expect(describeFindings(findings, () => undefined)).toHaveLength(1)
  })

  it('没有占位符漏填', () => {
    const observation = {
      ...withChoices(choice({ latencyMs: 12000, approached: { b: 3 }, predicted: 'a' })),
      skippedLines: 9,
      awayMs: 180000,
    }
    const texts = describeFindings(deriveFindings(observation), (id) => id).map((item) => item.text)

    expect(texts).toHaveLength(6)
    for (const text of texts) expect(text).not.toMatch(/[{}]|undefined|NaN/)
  })
})

describe('predictChoice', () => {
  const choicesOf = (nodeId: string) => {
    const choices = getStoryNode(nodeId)?.choices
    if (!choices) throw new Error(`节点 ${nodeId} 没有选项。`)
    return choices
  }

  it('选择太少时不预判', () => {
    const { state } = playStory({ stopAtNodeId: 'ch1.planning_authority' })

    expect(predictChoice({ ...state, choiceHistory: state.choiceHistory.slice(0, 2) }, choicesOf('ch1.planning_authority'))).toBeNull()
  })

  it('一路交出权限的人，预判他会继续交出；一路收回的人，预判相反', () => {
    const last = 'ch5.final_confirmation'
    const history = (pick: 'max' | 'min') => {
      const { state } = playStory({ stopAtNodeId: last })

      return {
        ...state,
        choiceHistory: state.choiceHistory.map((record) => {
          const options = choicesOf(record.nodeId)
          const control = (id: string) =>
            options.find((item) => item.id === id)?.effects?.stats?.control ?? 0
          const sorted = [...options].sort((a, b) => control(a.id) - control(b.id))
          const picked = pick === 'max' ? sorted.at(-1) : sorted[0]

          return { ...record, choiceId: picked?.id ?? record.choiceId }
        }),
      }
    }

    const byFinal = (id: string | null) =>
      choicesOf(last).find((item) => item.id === id)?.effects?.finalChoice

    expect(byFinal(predictChoice(history('max'), choicesOf(last)))).toBe('permanent_agent')
    expect(byFinal(predictChoice(history('min'), choicesOf(last)))).toBe('close_agent')
  })

  it('只有一个选项或选项之间没有差别时不预判', () => {
    const { state } = playStory({ stopAtNodeId: 'ch5.final_confirmation' })
    const same = [
      { id: 'x', type: 'key' as const, text: 'x', next: 'n' },
      { id: 'y', type: 'key' as const, text: 'y', next: 'n' },
    ]

    expect(predictChoice(state, same.slice(0, 1))).toBeNull()
    expect(predictChoice(state, same)).toBeNull()
  })
})

describe('observationStore', () => {
  const install = (store: Record<string, string> = {}) => {
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value
      },
      removeItem: (key: string) => {
        delete store[key]
      },
    })

    return store
  }

  it('写入后能原样读回，且不碰剧情存档', () => {
    const store = install({ [STORY_SAVE_KEY]: 'story' })
    const observation = withChoices(choice({ predicted: 'a' }))

    saveObservation(observation)
    expect(loadObservation()).toEqual(observation)
    clearObservation()
    expect(store).toEqual({ [STORY_SAVE_KEY]: 'story' })
  })

  it.each(['不是 JSON', '{}', '[]', '{"version":1,"choices":[{}]}'])('损坏的内容整份放弃：%s', (raw) => {
    install({ [OBSERVATION_KEY]: raw })
    expect(loadObservation()).toBeNull()
  })

  it('没有 localStorage 时静默降级', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => saveObservation(createObservation(NOW))).not.toThrow()
    expect(loadObservation()).toBeNull()
  })

  it('选择记录字段类型不对时拒绝', () => {
    expect(validateObservation(withChoices({ ...choice(), latencyMs: Number.NaN }))).toBeNull()
  })
})

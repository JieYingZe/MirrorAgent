import type { StatKey } from '../../types/game'
import type { FinalChoiceId, StoryChoice, StoryState } from '../../types/story'
import { STAT_KEYS } from '../../data/initialGameState'
import { getStoryNode } from '../story/getStoryNode'

/**
 * 系统预判（N02）。
 *
 * 在玩家选择以前猜他会选哪一项，算法是真的，不是演的：
 * 过去每一次选择里，「选中的那一项」相对「同一节点平均选项」多偏了哪个方向，
 * 把这些偏差累加起来就是玩家显露出来的倾向；再挑出当前选项里与它最一致的一项。
 *
 * 猜不出来就返回 null。系统宁可说「无法预判」，也不假装知道。
 */
type Vector = Record<StatKey, number>

/** 最终行为不改变量，但方向是明确的，这里只供预判使用，不参与任何结算。 */
const FINAL_LEAN: Record<FinalChoiceId, Vector> = {
  permanent_agent: { gentleness: 1, honesty: 0, control: 3, selfAcceptance: -2 },
  tool_only: { gentleness: 0, honesty: 1, control: -1, selfAcceptance: 2 },
  close_agent: { gentleness: -1, honesty: 1, control: -3, selfAcceptance: 2 },
}

const MIN_HISTORY = 4

function toVector(choice: StoryChoice): Vector {
  const lean = choice.effects?.finalChoice ? FINAL_LEAN[choice.effects.finalChoice] : undefined

  return Object.fromEntries(
    STAT_KEYS.map((key) => [key, (choice.effects?.stats?.[key] ?? 0) + (lean?.[key] ?? 0)]),
  ) as Vector
}

function average(vectors: readonly Vector[]): Vector {
  return Object.fromEntries(
    STAT_KEYS.map((key) => [
      key,
      vectors.reduce((sum, vector) => sum + vector[key], 0) / Math.max(vectors.length, 1),
    ]),
  ) as Vector
}

export function deriveLeaning(state: StoryState): Vector {
  const leaning = average([])

  for (const record of state.choiceHistory) {
    const choices = getStoryNode(record.nodeId)?.choices
    const picked = choices?.find((choice) => choice.id === record.choiceId)

    if (!choices || !picked) continue

    const mean = average(choices.map(toVector))
    const vector = toVector(picked)

    for (const key of STAT_KEYS) leaning[key] += vector[key] - mean[key]
  }

  return leaning
}

export function predictChoice(state: StoryState, choices: readonly StoryChoice[]): string | null {
  if (state.choiceHistory.length < MIN_HISTORY || choices.length < 2) return null

  const leaning = deriveLeaning(state)
  const mean = average(choices.map(toVector))
  const scored = choices
    .map((choice) => {
      const vector = toVector(choice)
      return {
        id: choice.id,
        score: STAT_KEYS.reduce((sum, key) => sum + leaning[key] * (vector[key] - mean[key]), 0),
      }
    })
    .sort((a, b) => b.score - a.score)

  // 前两名分不出高下时不猜。
  return scored[0].score - scored[1].score > 0.01 ? scored[0].id : null
}

import type { StoryChoice, StoryNode, StoryState } from '../../types/story'
import { FOLD_CHOICE_IDS } from '../../data/stagingRules'

/**
 * 界面演出（N03）：把剧情数据里的 `ui.reduceChoices` 变成真的发生的事。
 *
 * 系统总是把「让它拿到更多控制权」的那一项摆到前面 —— 这不是随机的装饰，
 * 是从选项自己的变量影响里算出来的。玩家此前交出过人格辅助权限时，
 * 其余选项会被收起，必须自己动手展开；没有交出过，系统只能加一个「建议」标记。
 */
export type ChoiceStaging =
  | { kind: 'open' }
  | { kind: 'suggest'; suggestedId: string }
  | { kind: 'fold'; suggestedId: string }

export function resolveChoiceStaging(
  node: StoryNode,
  choices: readonly StoryChoice[],
  state: StoryState,
): ChoiceStaging {
  if (!node.ui?.reduceChoices || choices.length < 2) return { kind: 'open' }

  let suggested = choices[0]

  for (const choice of choices) {
    if ((choice.effects?.stats?.control ?? 0) > (suggested.effects?.stats?.control ?? 0)) {
      suggested = choice
    }
  }

  const permitted = state.choiceHistory.some((record) =>
    (FOLD_CHOICE_IDS as readonly string[]).includes(record.choiceId),
  )

  return { kind: permitted ? 'fold' : 'suggest', suggestedId: suggested.id }
}

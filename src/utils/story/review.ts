import type { StoryBlock, StoryChoice, StoryState } from '../../types/story'
import { STRONG_DELEGATION_CHOICE_IDS, BOUNDARY_RECOVERY_CHOICE_IDS } from '../../data/story/rules/endingRules'
import { advanceToNext, applyChoice } from './applyChoice'
import { getChapterMeta, getStoryNode } from './getStoryNode'
import { getVisibleBlocks } from './getVisibleBlocks'
import { createInitialStoryState } from './storyState'

/**
 * 回看（N05）与授权记录（N06）。
 *
 * 不额外保存任何东西：剧情是确定的，用选择历史从头重放一遍，
 * 就能得到玩家当时在每个节点上真正看到的条件文本。
 */
export type ReviewEntry = {
  nodeId: string
  chapterId: string
  title: string
  blocks: StoryBlock[]
  choiceText: string | null
  response: StoryBlock[]
}

const MAX_STEPS = 200

export function buildReview(state: StoryState): ReviewEntry[] {
  const entries: ReviewEntry[] = []
  const pending = [...state.choiceHistory]
  let cursor = createInitialStoryState()

  for (let step = 0; step < MAX_STEPS; step += 1) {
    if (cursor.currentNodeId === state.currentNodeId && pending.length === 0) break

    const node = getStoryNode(cursor.currentNodeId)

    if (!node) break

    const entry: ReviewEntry = {
      nodeId: node.id,
      chapterId: node.chapterId,
      title: node.sectionTitle ?? getChapterMeta(node.chapterId)?.shortTitle ?? '',
      blocks: getVisibleBlocks(node.blocks, cursor),
      choiceText: null,
      response: [],
    }
    const record = pending[0]
    const choice =
      record?.nodeId === node.id ? node.choices?.find((item) => item.id === record.choiceId) : undefined

    if (choice) {
      const result = applyChoice(cursor, node, choice)

      pending.shift()
      cursor = result.state
      entry.choiceText = choice.text
      entry.response = result.response
    } else {
      const next = advanceToNext(cursor, node)

      if (!next) break
      cursor = next
    }

    entries.push(entry)
  }

  return entries
}

export type DelegationMark = 'delegated' | 'partial' | 'recovered' | 'kept'

export type DelegationStep = {
  choiceId: string
  chapterId: string
  text: string
  mark: DelegationMark
}

function markOf(choice: StoryChoice): DelegationMark {
  if (choice.effects?.finalChoice) {
    return choice.effects.finalChoice === 'permanent_agent' ? 'delegated' : 'recovered'
  }
  if ((STRONG_DELEGATION_CHOICE_IDS as readonly string[]).includes(choice.id)) return 'delegated'
  if ((BOUNDARY_RECOVERY_CHOICE_IDS as readonly string[]).includes(choice.id)) return 'recovered'

  return (choice.effects?.stats?.control ?? 0) > 0 ? 'partial' : 'kept'
}

/**
 * 每一次关键选择，以及它在权限上意味着交出、交出一部分、收回，还是保留。
 *
 * 「交出」与「收回」和结局规则用同一份选项清单，报告里写的与判定依据的是同一件事。
 */
export function buildDelegationTrail(state: StoryState): DelegationStep[] {
  return state.choiceHistory.flatMap((record) => {
    const choice = getStoryNode(record.nodeId)?.choices?.find((item) => item.id === record.choiceId)

    // 身份追问不涉及权限。
    if (!choice || choice.effects?.setFlags?.askedIdentity) return []
    if (choice.type !== 'key' && choice.type !== 'final') return []

    return [
      { choiceId: choice.id, chapterId: record.chapterId, text: choice.text, mark: markOf(choice) },
    ]
  })
}

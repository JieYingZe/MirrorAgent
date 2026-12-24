import { describe, expect, it } from 'vitest'
import { endingManifest } from '../src/data/story/endings/manifest'
import { FOLD_CHOICE_IDS } from '../src/data/stagingRules'
import { EMPTY_ARCHIVE, archiveRun, countReached, validateArchive } from '../src/utils/mirrorArchive'
import { getStoryNode } from '../src/utils/story/getStoryNode'
import { getVisibleChoices } from '../src/utils/story/getVisibleBlocks'
import { buildDelegationTrail, buildReview } from '../src/utils/story/review'
import { resolveChoiceStaging } from '../src/utils/story/staging'
import { findStagingIssues } from '../src/utils/story/validateStory'
import { playStory } from './support/playthrough'

/** 界面演出、回看、授权记录与档案：都从剧情数据和选择历史推导，不另存一份事实。 */
const REDUCED_NODE = 'ch4.protection_protocol'

function stagingAt(nodeId: string, picks: readonly string[]) {
  const { state } = playStory({ picks, stopAtNodeId: nodeId })
  const node = getStoryNode(nodeId)

  if (!node?.choices) throw new Error(nodeId)

  return { staging: resolveChoiceStaging(node, getVisibleChoices(node.choices, state), state), node }
}

describe('resolveChoiceStaging', () => {
  it('节点没有 reduceChoices 时原样展开', () => {
    expect(stagingAt('ch1.planning_authority', []).staging).toEqual({ kind: 'open' })
  })

  it.each(FOLD_CHOICE_IDS)('交出过 %s：其余选项被收起', (id) => {
    expect(stagingAt(REDUCED_NODE, [id]).staging.kind).toBe('fold')
  })

  it('没有交出过人格辅助权限：只能加建议标记，不能收起', () => {
    const others = getStoryNode('ch3.personality_permission')?.choices
      ?.map((choice) => choice.id)
      .filter((id) => !(FOLD_CHOICE_IDS as readonly string[]).includes(id))

    expect(others?.length).toBeGreaterThan(0)
    for (const id of others ?? []) expect(stagingAt(REDUCED_NODE, [id]).staging.kind).toBe('suggest')
  })

  it('建议的总是最增加它控制权的那一项', () => {
    const { staging, node } = stagingAt(REDUCED_NODE, [FOLD_CHOICE_IDS[0]])
    const controls = node.choices?.map((choice) => choice.effects?.stats?.control ?? 0) ?? []
    const suggested = node.choices?.find(
      (choice) => staging.kind !== 'open' && choice.id === staging.suggestedId,
    )

    expect(suggested?.effects?.stats?.control).toBe(Math.max(...controls))
  })
})

describe('findStagingIssues', () => {
  const base = getStoryNode(REDUCED_NODE)

  if (!base) throw new Error(REDUCED_NODE)

  it('正式数据没有问题', () => {
    expect(findStagingIssues(base)).toEqual([])
  })

  it('挡住玩家太久、没有选项可演、倒计时不是数字，都会被指出', () => {
    expect(findStagingIssues({ ...base, ui: { lockChoicesSeconds: 60 } })).toHaveLength(1)
    expect(findStagingIssues({ ...base, choices: undefined, ui: { layout: 'confront' } })).toHaveLength(1)
    expect(
      findStagingIssues({
        ...base,
        blocks: [
          { kind: 'quote', text: '一', holdAfterMs: 60000 },
          { kind: 'system', variant: 'status', lines: [{ label: '倒计时', value: '十', live: 'countdown' }] },
        ],
      }),
    ).toHaveLength(2)
  })
})

describe('buildReview', () => {
  it.each([0, 1, 2, 3])('重放出的节点与真实经过的一致（路线 %i）', (fallbackIndex) => {
    const { state, visited } = playStory({ fallbackIndex, stopAtNodeId: 'ch5.final_confirmation' })
    const review = buildReview(state)

    expect(review.map((entry) => entry.nodeId)).toEqual(visited.filter((id) => id !== state.currentNodeId))
    expect(review.filter((entry) => entry.choiceText).length).toBe(state.choiceHistory.length)
  })

  it('还没做过任何选择时为空', () => {
    expect(buildReview(playStory({ stopAtNodeId: 'prologue.initialization' }).state)).toEqual([])
  })
})

describe('buildDelegationTrail', () => {
  it('永久代理记为交出，关闭记为收回；每一步都能对上选项原文', () => {
    const permanent = buildDelegationTrail(playStory({ picks: ['ch5_enable_permanent_agent'] }).state)
    const closed = buildDelegationTrail(playStory({ picks: ['ch5_close_agent'] }).state)

    expect(permanent.at(-1)?.mark).toBe('delegated')
    expect(closed.at(-1)?.mark).toBe('recovered')
    expect(permanent.length).toBeGreaterThan(4)
    for (const step of permanent) expect(step.text).not.toBe('')
  })

  it('身份追问不涉及权限，不进授权记录', () => {
    const { state } = playStory({ picks: ['ch5_ask_identity'] })

    expect(buildDelegationTrail(state).some((step) => step.choiceId === 'ch5_ask_identity')).toBe(false)
  })
})

describe('mirrorArchive', () => {
  const [first, second] = endingManifest.order

  it('累计抵达次数，节点去重', () => {
    const once = archiveRun(EMPTY_ARCHIVE, first, ['a', 'b'])
    const twice = archiveRun(once, first, ['b', 'c'])

    expect(twice.reached).toEqual({ [first]: 2 })
    expect(twice.readNodeIds).toEqual(['a', 'b', 'c'])
    expect(countReached(archiveRun(twice, second, []))).toBe(2)
    expect(EMPTY_ARCHIVE.reached).toEqual({})
  })

  it('读入时丢弃不认识的结局与非法次数', () => {
    expect(validateArchive({ version: 1, reached: { nope: 3, [first]: -1, [second]: 2 }, readNodeIds: ['a', 1] })).toEqual({
      version: 1,
      reached: { [second]: 2 },
      readNodeIds: ['a'],
    })
    expect(validateArchive({ version: 9 })).toBeNull()
    expect(validateArchive(null)).toBeNull()
  })
})

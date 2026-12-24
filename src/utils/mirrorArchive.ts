import type { EndingVariantId, StoryNodeId } from '../types/story'
import { endingManifest } from '../data/story/endings/manifest'
import { isRecord, readLocal, writeLocal } from './localStore'

/**
 * 镜像档案（N04）：这台设备上抵达过哪些结局、读过哪些节点。
 *
 * 跨轮次保留，重新初始化不清除。它不是成就系统：不计分、不排名，
 * 界面上也不把没抵达的结局写成「未解锁的奖励」。
 */
export const ARCHIVE_KEY = 'mirror-agent:archive'

export type MirrorArchive = {
  version: 1
  /** 抵达次数。没抵达过的结局不出现在这里。 */
  reached: Partial<Record<EndingVariantId, number>>
  /** 以前的轮次里读完过的节点；再次经过时允许一次点击看完整页。 */
  readNodeIds: StoryNodeId[]
}

export const EMPTY_ARCHIVE: MirrorArchive = { version: 1, reached: {}, readNodeIds: [] }

export function validateArchive(value: unknown): MirrorArchive | null {
  if (!isRecord(value) || value.version !== 1) return null

  const reachedSource = isRecord(value.reached) ? value.reached : {}
  const reached: MirrorArchive['reached'] = {}

  for (const id of endingManifest.order) {
    const count = reachedSource[id]
    if (typeof count === 'number' && count > 0) reached[id] = Math.floor(count)
  }

  const readNodeIds = Array.isArray(value.readNodeIds)
    ? value.readNodeIds.filter((id): id is string => typeof id === 'string')
    : []

  return { version: 1, reached, readNodeIds }
}

/** 一轮结束时调用：结局计数加一，这一轮经过的节点并入已读。 */
export function archiveRun(
  archive: MirrorArchive,
  variantId: EndingVariantId,
  visitedNodeIds: readonly StoryNodeId[],
): MirrorArchive {
  return {
    version: 1,
    reached: { ...archive.reached, [variantId]: (archive.reached[variantId] ?? 0) + 1 },
    readNodeIds: [...new Set([...archive.readNodeIds, ...visitedNodeIds])],
  }
}

export function countReached(archive: MirrorArchive): number {
  return Object.keys(archive.reached).length
}

export const loadArchive = () => readLocal(ARCHIVE_KEY, validateArchive) ?? EMPTY_ARCHIVE
export const saveArchive = (archive: MirrorArchive) => writeLocal(ARCHIVE_KEY, archive)

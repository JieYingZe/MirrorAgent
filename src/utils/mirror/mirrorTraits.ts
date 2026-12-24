import type { Stats } from '../../types/game'
import type { EndingVariantId, FinalChoiceId, MirrorHint, NodeUiHints } from '../../types/story'

/**
 * 四个隐藏变量 → 镜中人的外观（M01）。
 *
 * 玩家永远看不到数字，但看得到它变成了什么样子：
 * - 温柔度：冷光还是暖光；
 * - 诚实度：明暗有多分明；
 * - 控制欲：点是自由散布，还是被排成扫描线；它跟在你后面转头，还是先你一步；
 * - 自我接纳：有多少点不肯待在轮廓里。
 *
 * 纯函数，不认识任何节点 ID。剧情侧的输入只有章节序号、已做选择数和 `ui.mirror`。
 */
export type MirrorTraits = {
  formation: number
  order: number
  drift: number
  warmth: number
  clarity: number
  gaze: number
  alert: number
  dissolve: number
  intensity: number
  /**
   * 它与玩家动作之间的时间差，单位秒。
   * 负数 = 迟于玩家（它在模仿你）；正数 = 早于玩家（它在预判你）。
   */
  lead: number
  /** 固定朝向；null 表示跟随玩家。π = 背对镜外。 */
  turned: number | null
  /** 第二尊人像：other = 对方，beside = 更好的你，overlap = 与你重叠，facing = 面对面。 */
  double: 'none' | 'other' | 'beside' | 'overlap' | 'facing'
}

export type MirrorSituation = {
  surface: 'start' | 'game' | 'ending' | 'error'
  stats: Stats
  choiceCount: number
  chapterOrder: number
  mode?: NodeUiHints['mode']
  hint?: MirrorHint
  /** 已经提交、或正被指着的最终行为。 */
  finalChoice?: FinalChoiceId
  /** true 表示只是指着，还没有按下。 */
  previewing?: boolean
  ending?: EndingVariantId
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0
}

function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount
}

/** 一次通关约 20 个选择；做到第 17 个左右时脸已经完整。 */
const CHOICES_TO_FORM = 17

function deriveBase(situation: MirrorSituation): MirrorTraits {
  const { stats, choiceCount, chapterOrder } = situation
  const order = clamp01((stats.control + 2) / 12)
  const formation = mix(0.42, 1, clamp01(choiceCount / CHOICES_TO_FORM) ** 0.9)

  return {
    formation,
    order,
    drift: clamp01((stats.selfAcceptance + 1) / 14),
    warmth: clamp01(stats.gentleness / 11),
    clarity: clamp01(0.25 + stats.honesty / 17),
    // 第三章建出人格模型以后，它才开始看人。
    gaze: chapterOrder >= 3 ? clamp01(0.15 + order * 0.85) : 0,
    alert: 0,
    dissolve: 0,
    intensity: 1,
    lead: mix(-0.5, 0.42, order),
    turned: null,
    double: 'none',
  }
}

const FINAL_CHOICE_TRAITS: Record<FinalChoiceId, Partial<MirrorTraits>> = {
  permanent_agent: { formation: 1, order: 1, drift: 0, gaze: 1, lead: 0.42 },
  tool_only: { order: 0.12, gaze: 0, intensity: 0.62, lead: -0.7 },
  close_agent: { dissolve: 0.42, gaze: 0, order: 0, lead: -0.9 },
}

/**
 * 十一个结局各自的肖像。
 *
 * 只写与「这一轮走成的样子」不同的部分，其余仍然来自四个变量，
 * 因此同一个结局下两个玩家的镜像也不会完全一样。
 */
const ENDING_TRAITS: Record<EndingVariantId, Partial<MirrorTraits>> = {
  // 睁着眼睛的两张脸，谁也不先开口。
  mirror_trap: { formation: 1, order: 0.55, gaze: 1, double: 'facing' },
  // 暖、柔、闭着眼。
  soft_illusion: { formation: 1, warmth: 1, clarity: 0.1, order: 0.3, gaze: 0, drift: 0.25 },
  // 没有一个点在错误的位置上。
  cruel_optimization: { formation: 1, warmth: 0, clarity: 1, order: 1, gaze: 1, drift: 0 },
  // 「每一件事发生的时候，你都刚好不在场。」镜子里只剩背影。
  silent_delegation: { formation: 1, order: 0.85, clarity: 0.7, gaze: 0, turned: Math.PI * 0.94 },
  symbiosis_stable_boundary: { formation: 1, order: 0.08, gaze: 0, drift: 0.8, intensity: 0.86 },
  symbiosis_rebuilt_boundary: { formation: 0.94, order: 0.3, gaze: 0, drift: 0.7, intensity: 0.9 },
  symbiosis_cautious: { formation: 0.74, order: 0.24, gaze: 0, drift: 0.5, intensity: 0.8 },
  // 权限结束了，习惯没有：扫描线还在，眼睛还半睁着。
  symbiosis_fragile_boundary: { formation: 0.96, order: 0.72, gaze: 0.35, drift: 0.35 },
  disconnection_active: { formation: 1, order: 0, gaze: 0, dissolve: 0.52, drift: 0.8 },
  disconnection_hard_extraction: { formation: 1, order: 0.6, gaze: 0.2, dissolve: 0.33, drift: 0.3 },
  // 它还没来得及长出脸。
  disconnection_shallow: { formation: 0.46, order: 0.05, gaze: 0, dissolve: 0.2, drift: 0.6 },
}

export function deriveMirrorTraits(situation: MirrorSituation): MirrorTraits {
  const base = deriveBase(situation)

  if (situation.surface === 'error') return { ...base, intensity: 0 }

  if (situation.surface === 'start') {
    // 还没有人创建它：一个没有脸的轮廓。
    return { ...base, formation: 0.52, order: 0.1, drift: 0.55, clarity: 0.6, warmth: 0, gaze: 0, lead: -0.6 }
  }

  if (situation.surface === 'ending') {
    return situation.ending ? { ...base, ...ENDING_TRAITS[situation.ending] } : base
  }

  let traits = base

  if (situation.mode === 'control') {
    // 失控模式：它不再跟着你，也不再眨眼。
    traits = { ...traits, alert: 1, gaze: 1, clarity: Math.max(traits.clarity, 0.75) }
  }

  switch (situation.hint) {
    case 'absent':
      return { ...traits, intensity: 0 }
    case 'other':
    case 'beside':
    case 'overlap':
      traits = { ...traits, double: situation.hint }
      break
    case 'watching':
      traits = { ...traits, gaze: Math.max(traits.gaze, 0.6), formation: Math.max(traits.formation, 0.95) }
      break
    case undefined:
      break
  }

  if (situation.finalChoice) {
    const target = FINAL_CHOICE_TRAITS[situation.finalChoice]
    // 只是指着的时候给一个预兆，按下之后才完全兑现。
    traits = situation.previewing
      ? { ...traits, ...target, dissolve: (target.dissolve ?? 0) * 0.62 }
      : { ...traits, ...target }
  }

  return traits
}

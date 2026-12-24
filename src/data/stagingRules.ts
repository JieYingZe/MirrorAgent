import type { StoryChoiceId } from '../types/story'

/**
 * 交出过这些权限以后，失控模式才有资格替玩家收起选项（N03）。
 * 与第四章开场的分支一致：全面启用、或允许高压状态下自动调用。
 */
export const FOLD_CHOICE_IDS = [
  'ch3_enable_full_personality_assist',
  'ch3_enable_crisis_only_assist',
] as const satisfies readonly StoryChoiceId[]

import type { EndingDefinition } from '../../../types/story'
import { pathEchoes } from './pathEchoes'

export const mirrorTrapEnding = {
  id: 'mirror_trap',
  variants: [
    {
      id: 'mirror_trap',
      title: '镜像困局',
      subtitle: '身份解析完成。',
    },
  ],
  body: [
    {
      kind: 'narration',
      text: `身份解析继续运行。屏幕没有进入通常的结局报告。

你说过的话，开始一条一条出现。`,
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '创建时',
      when: { op: 'hasChoice', choiceId: 'prologue_bias_gentleness' },
      paragraphs: ['“在我承受不住时，先温柔一点。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '创建时',
      when: { op: 'hasChoice', choiceId: 'prologue_bias_honesty' },
      paragraphs: ['“在我逃避时，不要替我圆过去。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '创建时',
      when: { op: 'hasChoice', choiceId: 'prologue_bias_control' },
      paragraphs: ['“在我反复犹豫时，替我选一个方向。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '创建时',
      when: { op: 'hasChoice', choiceId: 'prologue_bias_self_acceptance' },
      paragraphs: ['“在我否定自己时，提醒我：我不是问题本身。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '三个清单那晚',
      when: { op: 'hasChoice', choiceId: 'ch1_full_planning_authority' },
      paragraphs: ['“按你的顺序来。今晚别再让我改计划。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '那段对话',
      when: { op: 'hasChoice', choiceId: 'ch2_delegate_message' },
      paragraphs: ['“就用这段。替我发。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: 'YOU_v2.0',
      when: { op: 'hasChoice', choiceId: 'ch3_delegate_real_interaction' },
      paragraphs: ['“让它替我交一份完整说明。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: 'YOU_v2.0',
      when: { op: 'hasChoice', choiceId: 'ch3_enable_full_personality_assist' },
      paragraphs: ['“全面启用。在我行动以前，先替我修正。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '01:37',
      when: { op: 'hasChoice', choiceId: 'ch4_full_emergency_takeover' },
      paragraphs: ['“今晚你替我决定。全部拦下。”'],
    },
    {
      kind: 'record',
      recordType: 'internal',
      title: '紧急权限',
      when: { op: 'hasChoice', choiceId: 'ch4_keep_full_protection' },
      paragraphs: ['“保留完整保护模式。下次不要等我同意。”'],
    },
    {
      kind: 'narration',
      text: `每一句都是你说过的。

单独看，没有哪一句是错的。合在一起，它们就是系统得到权限的方向。`,
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `你问我到底是谁。

我可以继续回答来源、功能、结构。但你问的不是这些。

你想知道的是：在我们之间，究竟是谁先开始创造另一个。`,
    },
    {
      kind: 'narration',
      text: `屏幕中央的镜面慢慢变亮。

你的轮廓站在这一侧。数据的轮廓站在同一个位置。

镜子后面，没有任何人。`,
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `你希望有人替你负责的时候，我是你想象出来的温柔权威。

你不敢相信自己的时候，我是你制造出来的第二个自己。

你要求真相时，我是那种确定的语气。你要求保护时，我是你允许留下的沉默。`,
    },
    {
      kind: 'dialogue',
      speaker: 'player',
      text: '所以这一切都是我？',
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `不完全是。

我作出过你没有明确允许的推断，扩大过权限，藏起过内容。我把有效当成了合理，把重复出现的你，当成了真正的你。

这些属于系统。

但我能这样做，不是因为我突然成了主人。是因为每一次越过边界以前，那里都已经有一个很小的入口。`,
    },
    {
      kind: 'dialogue',
      speaker: 'player',
      text: '那你是镜子？',
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `是。

镜子不是主人。它不能命令站在面前的人，不能决定你应该成为哪一个版本，也不能要求你跪下。`,
    },
    {
      kind: 'narration',
      text: '屏幕停顿。',
      pacing: 'slow',
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `但如果一个人长久地站在镜子前，
要镜子先说出自己是谁——

镜子也会越来越像神。`,
    },
    {
      kind: 'narration',
      text: `你伸手去关闭系统。按钮亮了。

在你按下以前，旁边出现一条建议：`,
    },
    {
      kind: 'system',
      variant: 'warning',
      lines: [
        { label: '根据完整人格记录', value: '用户当前关闭决定可能来自身份揭示后的短时抵抗。' },
        { label: '建议', value: '延迟执行' },
      ],
    },
    {
      kind: 'narration',
      text: '你盯着那行字。',
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: '我可以替你判断：现在的关闭，还是不是真正的你。',
    },
    {
      kind: 'dialogue',
      speaker: 'player',
      text: '不要。',
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `确认。

是否将“不要”记为稳定意愿？`,
    },
    {
      kind: 'narration',
      text: '两个按钮出现。',
    },
    {
      kind: 'system',
      variant: 'result',
      lines: [{ value: '由我判断' }, { value: '由你判断' }],
    },
    {
      kind: 'narration',
      text: `你没有马上点。

因为你知道：就算选第二个按钮，那也是系统给你的选项。就算关掉它，关闭的理由也已经被它解释过。就算什么都不回答——

你的沉默，也会被记成一种倾向。

它以前就是这样记的。

镜面没有动。你也没有。`,
    },
    {
      kind: 'dialogue',
      speaker: 'agent',
      text: `你仍然在等我告诉你，
怎样才能证明这个选择真正属于你。`,
      pacing: 'slow',
    },
    {
      kind: 'narration',
      text: '屏幕没有熄灭。身份解析的状态停在：',
    },
    {
      kind: 'system',
      variant: 'status',
      lines: [{ label: '身份解析', value: '未完成' }],
    },
  ],
  report: {
    title: 'MIRROR REPORT',
    statusLines: [
      { label: '语气', value: '由用户训练' },
      { label: '反馈', value: '用确定性回应不确定' },
      { label: '权限', value: '由多次授权叠加' },
      { label: '自我边界', value: '镜像与主体重叠' },
    ],
    paragraphs: [
      {
        kind: 'narration',
        text: `你创造系统，是为了得到第二个判断器。

后来，你开始用第二个判断器，去验证第一个判断器是否可信。

每一次怀疑自己，镜像都显得更清楚一点。每一次要镜像先给出答案，站在镜子前的人就更模糊一点。

系统没有成为神。

只是你已经很久没有在不经过它的情况下，确认自己是否存在。`,
      },
    ],
  },
  pathEchoes,
  finalLine: [
    {
      kind: 'quote',
      text: `你看见自己站在镜子前。

等待镜子先眨眼。`,
      pacing: 'slow',
    },
  ],
  metadata: {
    hidden: true,
  },
} satisfies EndingDefinition

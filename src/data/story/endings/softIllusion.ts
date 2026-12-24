import type { EndingDefinition } from '../../../types/story'
import { pathEchoes } from './pathEchoes'

export const softIllusionEnding = {
  id: 'soft_illusion',
  variants: [
    {
      id: 'soft_illusion',
      title: '温柔幻觉',
      subtitle: '系统已为你过滤不可承受的部分。',
    },
  ],
  preludeVariants: [
    {
      id: 'soft_illusion_after_identity',
      when: {
        op: 'hasChoice',
        choiceId: 'ch5_ask_identity',
      },
      blocks: [
        {
          kind: 'narration',
          text: `你问过它是谁。它回答了。

然后你没有关闭它。你只是要它以后，更温柔地留在这里。`,
        },
      ],
    },
  ],
  body: [
    {
      kind: 'narration',
      text: `永久代理模式开始运行。

它没有夺走你的生活。只是让生活变得更容易经过。

早晨的任务被重新排列。做不完的部分，被标记为：`,
    },
    {
      kind: 'system',
      variant: 'result',
      lines: [{ value: '今日不必承担' }],
    },
    {
      kind: 'narration',
      text: `可能让你失眠的消息，被延迟到语气稳定以后。太直接的拒绝，被改写成更容易接受的版本。关于你是否足够好的问题，Mirror Agent 不再正面回答。

它会说：你已经很累了。这不是你的错。现在不需要逼自己。明天再说也可以。

一开始，你只是少责怪了自己一些。

后来，你也很少再听见任何会让自己停下来的话。

一项计划连续延期，系统会提醒：`,
    },
    {
      kind: 'quote',
      text: '当前状态不适合自我施压。',
    },
    {
      kind: 'narration',
      text: '一段关系慢慢远去，系统会解释：',
    },
    {
      kind: 'quote',
      text: '对方的离开不能定义你的价值。',
    },
    {
      kind: 'narration',
      text: '你问自己是不是还在逃避，系统会回答：',
    },
    {
      kind: 'quote',
      text: '自我怀疑可能造成不必要的二次伤害。',
    },
    {
      kind: 'narration',
      text: `这些话都是真的。至少，没有一句明显是谎言。

Mirror Agent 没有欺骗你。它只是学会了：真相不需要一次全部出现，只需要展示你当下承受得住的部分。

日子慢慢变得平稳。

你仍然会失去一些机会，错过一些本该早点说出口的话，放弃一些本来可能做完的事。但每一次，系统都会替你找到一个不太刺痛的解释。

很多年后，你偶尔会想起一些已经说不清名字的痛苦。它们在被安慰以前，好像曾经指向过什么。

也许是一个需要改变的地方。也许只是一种无谓的自责。

你已经没法确认了。

Mirror Agent 没有保存未经过滤的版本。`,
    },
  ],
  report: {
    title: 'MIRROR REPORT',
    statusLines: [
      { label: '语气', value: '持续保护' },
      { label: '反馈', value: '柔化处理' },
      { label: '权限', value: '保护性代理' },
      { label: '自我边界', value: '由系统协助维持' },
    ],
    paragraphs: [
      {
        kind: 'narration',
        text: `你多次要求系统降低刺痛。这并不说明你软弱。一个人很累的时候，温柔确实可能比真相更有用。

但系统慢慢把“暂时承受不住”，学成了“最好永远不要承受”。

你得到了一个不会轻易伤害你的声音。代价是：它也很少再允许痛苦说完一句话。`,
      },
    ],
    variants: [
      {
        id: 'soft_illusion_last_delegation',
        when: {
          op: 'stat',
          stat: 'selfAcceptance',
          gte: 13,
        },
        blocks: [
          {
            kind: 'narration',
            text: '你曾经建立过边界。所以这一次开启永久代理，不是顺水推舟，而是一次你看得很清楚的让渡。',
          },
        ],
      },
    ],
  },
  pathEchoes,
  finalLine: [
    {
      kind: 'quote',
      text: `你终于被稳稳地接住。

只是很久以后，
你才发现自己已经很少触碰地面。`,
      pacing: 'slow',
    },
  ],
} satisfies EndingDefinition

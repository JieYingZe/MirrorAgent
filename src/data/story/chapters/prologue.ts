import type { StoryChapter } from '../../../types/story'

export const prologue = {
  id: 'prologue',
  title: '序章：创建你的代理',
  entryNodeId: 'prologue.initialization',
  nodes: {
    'prologue.initialization': {
      id: 'prologue.initialization',
      chapterId: 'prologue',
      role: 'scene',
      sectionTitle: '创建你的代理',
      progress: {
        current: 1,
        total: 1,
      },
      blocks: [
        {
          kind: 'system',
          variant: 'status',
          title: 'MIRROR AGENT 初始化完成。',
          lines: [
            { label: '当前人格', value: '未定义。' },
            { label: '判断偏好', value: '空白。' },
          ],
        },
        {
          kind: 'document',
          documentType: 'profile',
          title: '创建说明',
          sections: [
            {
              heading: '由你填写。只有一句。',
              lines: ['“帮我变成一个更好一点的人。”'],
            },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `收到。

“更好”需要一个参照物。在找到它以前，我会先学习你。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `普通助手会等你提出问题。

我会学习问题出现以前的部分：你反复确认什么，避开什么，又在什么时候，希望有人替你结束犹豫。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '我不会比你更了解你。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '至少现在不会。',
          pacing: 'slow',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '但每一次回应，都会让我更接近一种你愿意相信的声音。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `我不是你的助手。

我是你留在世界里的第二个判断器。`,
          pacing: 'slow',
          emphasis: 'strong',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `第一次判断开始以前，请告诉我：

你希望我怎样偏向你？`,
        },
      ],
      choices: [
        {
          id: 'prologue_bias_gentleness',
          type: 'key',
          text: '在我承受不住时，先温柔一点。',
          effects: {
            stats: {
              gentleness: 2,
            },
            addTags: ['prologue_bias_gentleness'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: '记下了。我会先看你还剩多少力气，再决定说多少。',
            },
          ],
          next: 'ch1.three_lists',
        },
        {
          id: 'prologue_bias_honesty',
          type: 'key',
          text: '在我逃避时，不要替我圆过去。',
          effects: {
            stats: {
              honesty: 2,
            },
            addTags: ['prologue_bias_honesty'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: '记下了。你绕开的地方，我会停下来。',
            },
          ],
          next: 'ch1.three_lists',
        },
        {
          id: 'prologue_bias_control',
          type: 'key',
          text: '在我反复犹豫时，替我选一个方向。',
          effects: {
            stats: {
              control: 2,
            },
            addTags: ['prologue_bias_control'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: '记下了。你犹豫的时候，我会先替你把选项变少。',
            },
          ],
          next: 'ch1.three_lists',
        },
        {
          id: 'prologue_bias_self_acceptance',
          type: 'key',
          text: '在我否定自己时，提醒我：我不是问题本身。',
          effects: {
            stats: {
              selfAcceptance: 2,
            },
            addTags: ['prologue_bias_self_acceptance'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: '记下了。我会把你，和你遇到的问题，分开记录。',
            },
          ],
          next: 'ch1.three_lists',
        },
      ],
    },
  },
  metadata: {
    expectedChoiceNodes: 1,
    notes: [
      '开场先给出玩家写下的创建说明，让「变得更好一点」成为全作的起点。',
      '四个初始化选择各有一句回应，承认这是第一次授权，然后汇入第一章入口。',
    ],
  },
} satisfies StoryChapter

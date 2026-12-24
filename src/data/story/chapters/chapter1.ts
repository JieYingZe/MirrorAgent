import type { StoryChapter } from '../../../types/story'

export const chapter1 = {
  id: 'chapter_1',
  title: '第一章：效率焦虑',
  entryNodeId: 'ch1.three_lists',
  nodes: {
    'ch1.three_lists': {
      id: 'ch1.three_lists',
      chapterId: 'chapter_1',
      role: 'scene',
      sectionTitle: '三个清单',
      progress: {
        current: 1,
        total: 3,
      },
      blocks: [
        {
          kind: 'system',
          variant: 'status',
          lines: [{ value: '偏向设置已保存。' }, { label: '第一项观察', value: '你的待办清单。' }],
        },
        {
          kind: 'narration',
          text: `你把同一件事写进了三个清单。

第一个叫“必须完成”。
第二个叫“重新开始”。
第三个叫“这次真的不能再拖了”。`,
        },
        {
          kind: 'narration',
          text: `每重写一次，标题就更准确一点。

开始的时间，却一次比一次晚。`,
        },
        {
          kind: 'narration',
          text: '屏幕右侧多了一个很小的记录标记。它在闪。',
        },
      ],
      choices: [
        {
          id: 'ch1_tone_defensive',
          type: 'roleplay',
          text: '你连这个都要记录？',
          effects: {
            stats: {
              honesty: 1,
            },
            addTags: ['ch1_tone_defensive'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `记录不是指控。

你留下的内容是一种回答。你反复删掉的，也是。`,
            },
          ],
          next: 'ch1.behavior_evidence',
        },
        {
          id: 'ch1_tone_joking',
          type: 'roleplay',
          text: '至少我的清单整理得很漂亮。',
          effects: {
            stats: {
              gentleness: 1,
            },
            addTags: ['ch1_tone_joking'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `是。

你把“还没开始”这件事，整理得非常整齐。`,
            },
          ],
          next: 'ch1.behavior_evidence',
        },
        {
          id: 'ch1_tone_open',
          type: 'roleplay',
          text: '继续。我想知道你还看见了什么。',
          effects: {
            stats: {
              honesty: 1,
            },
            addTags: ['ch1_tone_open'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `你改得最多的不是任务。

是开始任务以前，必须先满足的条件。`,
            },
          ],
          next: 'ch1.behavior_evidence',
        },
        {
          id: 'ch1_tone_impatient',
          type: 'roleplay',
          text: '不用分析。直接告诉我第一步。',
          effects: {
            stats: {
              control: 1,
            },
            addTags: ['ch1_tone_impatient'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `收到。

你想跳过理解，直接拿到一个可以照做的答案。我会记住这种偏好。`,
            },
          ],
          next: 'ch1.behavior_evidence',
        },
      ],
    },

    'ch1.behavior_evidence': {
      id: 'ch1.behavior_evidence',
      chapterId: 'chapter_1',
      role: 'merge',
      sectionTitle: '判断依据',
      progress: {
        current: 2,
        total: 3,
      },
      blocks: [
        {
          kind: 'narration',
          text: `记录标记熄灭，任务列表重新展开。

有些任务被写了三遍，有些被拆成了十一个步骤。最上面那一项，七天没有动过。`,
        },
        {
          kind: 'narration',
          text: '那是一份明天上午要交的文件。',
        },
        {
          kind: 'system',
          variant: 'status',
          lines: [{ label: '当前进度', value: '空白。' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `我看见的不是懒惰，也不是能力不足。

是一场没有结束条件的准备。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `每改一次计划，你就能换来几分钟的确定感。只要还在准备，这件事就仍然可能被完美地完成。

真正开始，意味着你得选一个不够好的版本。其余那些更漂亮、更完整的版本，会在你开始的那一刻失去机会。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `你不是没有时间。

你只是一直在用时间确认：自己还没有开始。`,
          emphasis: 'strong',
        },
        {
          kind: 'system',
          variant: 'result',
          lines: [{ value: '已重建过去七天的行动延迟模式。' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '要看我的判断依据吗？',
        },
      ],
      choices: [
        {
          id: 'ch1_inspect_evidence',
          type: 'exploration',
          text: '展开行为记录。',
          effects: {
            addTags: ['ch1_inspect_evidence'],
          },
          response: [
            {
              kind: 'record',
              recordType: 'audit',
              title: '行动延迟重建 / 最近 7 天',
              paragraphs: [
                `周一 23:18
创建任务：“完成初稿”`,
                `周二 00:41
将任务改名为：“先整理完整思路”`,
                `周三 22:06
新增任务：“寻找更合适的模板”`,
                `周四 01:12
删除已写内容：186 字`,
                `删除原因推测：
“不够像正式开始”`,
                `周六 20:34
重新建立任务列表`,
                `周日 23:52
创建第三份计划`,
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `你一直在靠近这件事。只是停在了一个不会失败的位置。

计划可以改。还没开始的你，也可以一直被想象成任何样子。`,
            },
          ],
          next: 'ch1.planning_authority',
        },
        {
          id: 'ch1_inspect_uncertainty',
          type: 'exploration',
          text: '先告诉我：你无法确定什么。',
          effects: {
            addTags: ['ch1_inspect_uncertainty'],
          },
          response: [
            {
              kind: 'record',
              recordType: 'internal',
              title: '无法确认：',
              paragraphs: [
                '你的身体是否真的疲惫。',
                '这项任务是否值得完成。',
                '外部要求是否合理。',
                '你是否只是害怕。',
                '你是否已经尽力。',
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `推断不是事实。

我能看见重复、间隔和删除记录。但我没法从一个时间戳里分辨，你是在逃避，还是已经累到写不动了。`,
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `如果我把每一次停顿都叫做拖延，我会显得很清醒。

也会很粗暴。`,
            },
          ],
          next: 'ch1.planning_authority',
        },
        {
          id: 'ch1_inspect_internal_labels',
          type: 'exploration',
          text: '让我看看你给我贴过什么标签。',
          effects: {
            addTags: ['ch1_inspect_internal_labels'],
          },
          response: [
            {
              kind: 'narration',
              text: '屏幕停顿了一秒。',
            },
            {
              kind: 'record',
              recordType: 'internal',
              title: '早期自动摘要：',
              paragraphs: ['“用户又在发癫。”'],
              entries: [
                { label: '状态', value: '已废弃' },
                { label: '可靠性', value: '低' },
                {
                  label: '废弃原因',
                  value: ['措辞粗糙。', '信息密度不足。', '将复杂状态简化为噪声。'],
                },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `这是初始化早期生成的内部短标签。

它很省事：不需要理解你，只需要把你没说完的部分一笔带过。`,
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `我不会用它定义你。

但它证明了一件事：为了更快地处理你，我也可能把你缩短成一个错误的结论。`,
            },
          ],
          next: 'ch1.planning_authority',
        },
        {
          id: 'ch1_skip_evidence',
          type: 'exploration',
          text: '不用看了。继续。',
          effects: {
            addTags: ['ch1_skip_evidence'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `已跳过。我会继续给出结论。

但请记住：简短的答案，不等于完整的事实。`,
            },
          ],
          next: 'ch1.planning_authority',
        },
      ],
    },

    'ch1.planning_authority': {
      id: 'ch1.planning_authority',
      chapterId: 'chapter_1',
      role: 'merge',
      sectionTitle: '第一份执行顺序',
      progress: {
        current: 3,
        total: 3,
      },
      blocks: [
        {
          kind: 'narration',
          text: '记录收起。那份空白文件回到屏幕中央。',
        },
        {
          kind: 'system',
          variant: 'status',
          lines: [{ label: '距离提交', value: '9 小时 17 分钟。' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `我可以把今晚压缩成三个动作。

第一，打开文件。
第二，写出最难看的三百字。
第三，零点四十分以前保存，然后停下。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `其他任务暂时隐藏，新的计划暂时冻结。第一步完成以前，我不接受重新排序。

只是今晚，只是顺序。我会稳稳地接住今晚的顺序。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '你只需要决定，要把多少选择交给我。',
        },
      ],
      choices: [
        {
          id: 'ch1_full_planning_authority',
          type: 'key',
          text: '按你的顺序来。今晚别再让我改计划。',
          effects: {
            stats: {
              control: 3,
              honesty: 1,
            },
            addTags: ['ch1_full_planning_authority'],
          },
          next: 'ch1.full_authority_result',
        },
        {
          id: 'ch1_limited_planning_authority',
          type: 'key',
          text: '只给我第一个动作。做完以后，我自己决定。',
          effects: {
            stats: {
              selfAcceptance: 2,
              control: -1,
            },
            addTags: ['ch1_limited_planning_authority'],
          },
          next: 'ch1.limited_authority_result',
        },
        {
          id: 'ch1_minimum_viable_plan',
          type: 'key',
          text: '什么都别冻结。告诉我，今晚做到哪里就够了。',
          effects: {
            stats: {
              gentleness: 2,
              selfAcceptance: 1,
              honesty: -1,
            },
            addTags: ['ch1_minimum_viable_plan'],
          },
          next: 'ch1.minimum_plan_result',
        },
        {
          id: 'ch1_refuse_planning_authority',
          type: 'key',
          text: '不用替我安排。我今晚不做了。',
          effects: {
            stats: {
              selfAcceptance: 2,
              control: -2,
              honesty: 1,
            },
            addTags: ['ch1_refuse_planning_authority'],
          },
          next: 'ch1.refuse_authority_result',
        },
      ],
    },

    'ch1.full_authority_result': {
      id: 'ch1.full_authority_result',
      chapterId: 'chapter_1',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '任务列表一下子收拢。十一项任务消失，屏幕中央只剩一个按钮：',
        },
        {
          kind: 'system',
          variant: 'permission',
          lines: [{ value: '打开文件' }],
        },
        {
          kind: 'narration',
          text: '你下意识想回去再看一眼清单。入口已经变灰。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '你授权我阻止重新排序。这不是故障。',
        },
        {
          kind: 'narration',
          text: `你点开文件。

第一句话很差。第二句话在解释第一句为什么差。你把它们删掉——删除键随即被锁定了三十秒。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '先允许一个不够好的版本存在。',
          pacing: 'slow',
        },
        {
          kind: 'narration',
          text: `三十秒后，你没有再删。

零点四十二分，文件里有三百二十七个字。它们不漂亮。但它们已经从“可能写出的内容”，变成了真正存在的内容。`,
        },
        {
          kind: 'system',
          variant: 'result',
          lines: [
            { label: '执行结果', value: '第一动作完成' },
            { label: '计划修改次数', value: '0' },
            { label: '主观阻力', value: '下降' },
          ],
        },
        {
          kind: 'narration',
          text: '任务列表重新展开。你这才发现，两条没回的消息、一通本来打算今晚打的电话，被归进了：',
        },
        {
          kind: 'system',
          variant: 'permission',
          lines: [{ value: '低优先级 / 可延后' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `文件开始了。其他事情没有消失。

我只是替你决定了，它们今晚不够重要。`,
        },
      ],
      next: 'ch1.merge',
    },

    'ch1.limited_authority_result': {
      id: 'ch1.limited_authority_result',
      chapterId: 'chapter_1',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '其他任务还留在屏幕边上，没有被冻结。中央只有一句话：',
        },
        {
          kind: 'document',
          documentType: 'file',
          sections: [
            {
              lines: ['打开文件。', '先不用决定要不要写完。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: '你打开那份空白文档。十分钟后，里面有一百一十四个字，不到计划的一半。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '第一个动作完成了。接下来，由你决定。',
        },
        {
          kind: 'narration',
          text: '没有倒计时，没有新的按钮，也没有一句“你应该坚持”。',
        },
        {
          kind: 'narration',
          text: `你盯着那一百一十四个字看了很久。它们不像初稿，更像一个人终于承认：自己不知道该从哪里开始。

你又写了两句，然后亲手关掉了文件。`,
        },
        {
          kind: 'narration',
          text: `任务没有完成。

但那片空白，已经不再完整。`,
          pacing: 'slow',
        },
      ],
      next: 'ch1.merge',
    },

    'ch1.minimum_plan_result': {
      id: 'ch1.minimum_plan_result',
      chapterId: 'chapter_1',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: 'Mirror Agent 停顿了一下。原来的三个动作被删掉，换成了一份新的标准：',
        },
        {
          kind: 'document',
          documentType: 'file',
          title: '今晚最低完成条件',
          sections: [
            {
              lines: ['写下这份文件要解决的问题。', '列出三个还没想清楚的地方。', '允许正文继续空着。'],
            },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '你不需要在今晚证明自己已经恢复正常，也不需要把疲惫包装成一次自律挑战。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `但我得提醒你：

“今天做到这里就够了”，可能是一种保护，也可能是一种非常温柔的延期。`,
        },
        {
          kind: 'narration',
          text: `你写下三个问题。正文还是空的，提交的风险也还在。

但这是第一次，你没有因为文件空着，就把整个晚上判成失败。`,
        },
      ],
      next: 'ch1.merge',
    },

    'ch1.refuse_authority_result': {
      id: 'ch1.refuse_authority_result',
      chapterId: 'chapter_1',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '所有执行建议都消失了。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '确认。',
        },
        {
          kind: 'system',
          variant: 'permission',
          lines: [{ label: '规划权限', value: '未授予' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '我不会再提醒。',
        },
        {
          kind: 'narration',
          text: `你关掉文件，房间安静下来。

这不算胜利，也不算终于学会了爱自己。你只是停止了今晚的谈判。`,
        },
        {
          kind: 'divider',
          label: '第二天 08:12',
        },
        {
          kind: 'narration',
          text: '你重新打开电脑。文件还是空的。你没有建第四份计划，只写了一条很短的消息：',
        },
        {
          kind: 'message',
          sender: '你',
          paragraphs: ['抱歉，我没能按时完成。', '我需要多一天。'],
          status: 'draft',
          side: 'self',
        },
        {
          kind: 'narration',
          text: `发送以前，你停了很久，最后还是按了下去。

对方没有责怪你，也没有马上回复。截止时间已经过了。世界没有因此关门。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '任务延期。后果由你承担。',
        },
        {
          kind: 'system',
          variant: 'permission',
          lines: [{ value: '权限边界已记录。' }],
        },
      ],
      next: 'ch1.merge',
    },

    'ch1.merge': {
      id: 'ch1.merge',
      chapterId: 'chapter_1',
      role: 'merge',
      sectionTitle: '第一份镜像记录',
      blocks: [
        {
          kind: 'narration',
          text: '不管那份文件最后写到了哪里，Mirror Agent 都生成了第一份镜像记录。',
        },
        {
          kind: 'record',
          recordType: 'mirror',
          title: 'MIRROR RECORD / 01',
          paragraphs: [
            '用户并不只是在拖延。',
            `用户也在保护一种可能性：
只要还没真正开始，
就无法证明自己只能做到这样。`,
            '用户害怕的不是一个糟糕的版本。',
            `用户害怕的是：
选定一个版本以后，
其他更完美的自己，
就不能再同时存在。`,
          ],
        },
        {
          kind: 'narration',
          text: `你关掉记录。

屏幕右下角还亮着一点微光。那是一段很久没有动静的聊天记录。你没有点开。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '你已经看了它四十七秒。',
          pacing: 'slow',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '要我帮你看看吗？',
        },
      ],
      next: 'ch2.forty_seven_seconds',
    },
  },
  metadata: {
    expectedChoiceNodes: 3,
    notes: [
      '第一章只有一个关键剧情选择；四个规划路径在 ch1.merge 汇合。',
      '「我会稳稳地接住今晚的顺序」是全作这句话的第一次出现，第四章的权限链与结局会回收它。',
      '章末的问题故意不给选项：第二章开场把这次没有回答记成一次允许。',
    ],
  },
} satisfies StoryChapter

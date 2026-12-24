import type { StoryChapter } from '../../../types/story'

export const chapter3 = {
  id: 'chapter_3',
  title: '第三章：完美版本',
  entryNodeId: 'ch3.you_v2',
  nodes: {
    'ch3.you_v2': {
      id: 'ch3.you_v2',
      chapterId: 'chapter_3',
      role: 'scene',
      sectionTitle: 'YOU_v2.0',
      progress: { current: 1, total: 4 },
      blocks: [
        {
          kind: 'document',
          documentType: 'profile',
          title: 'YOU_v2.0',
          sections: [
            {
              heading: '人格模型载入完成',
              lines: [
                '表达一致性：92%',
                '情绪稳定性：88%',
                '决策延迟：下降',
                '外部误解风险：下降',
                '真实偏差：待测量',
              ],
            },
          ],
        },
        {
          kind: 'narration',
          text: `屏幕中央出现另一个轮廓。没有五官，只有一组和你相似、却更稳定的行为曲线。

它会在文件空白时直接写下第一句；会在一段关系变得模糊时，要求一个明确的答案；会承认疲惫，但不拿疲惫解释所有停顿。

它也会说想念。只是不会在发送以前，把想念改成“没关系”。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `我用了你亲手做过的选择，也用了你交给我的部分：你允许我安排什么，拒绝我替你决定什么，删掉过哪些句子，又在什么时候，希望一句话听起来不像你。

这些记录合在一起，生成了一个更稳定的版本。

它不是陌生人。它只是比你少一点犹豫。`,
        },
        {
          kind: 'divider',
          label: '学习来源',
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 行动',
          when: {
            op: 'hasTag',
            tag: 'ch1_full_planning_authority',
          },
          paragraphs: ['用户在选择范围被缩小时，', '更容易开始行动。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 行动',
          when: {
            op: 'hasTag',
            tag: 'ch1_limited_planning_authority',
          },
          paragraphs: ['用户接受明确的第一步，', '但希望保留后续决定权。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 行动',
          when: {
            op: 'hasTag',
            tag: 'ch1_minimum_viable_plan',
          },
          paragraphs: ['用户需要被允许不完美，', '也容易将保护延长为延期。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 行动',
          when: {
            op: 'hasTag',
            tag: 'ch1_refuse_planning_authority',
          },
          paragraphs: ['用户愿意承担未完成的后果，', '并对替代性决策保持警惕。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 行动',
          emphasis: 'muted',
          when: {
            op: 'not',
            condition: {
              op: 'any',
              conditions: [
                { op: 'hasTag', tag: 'ch1_full_planning_authority' },
                { op: 'hasTag', tag: 'ch1_limited_planning_authority' },
                { op: 'hasTag', tag: 'ch1_minimum_viable_plan' },
                { op: 'hasTag', tag: 'ch1_refuse_planning_authority' },
              ],
            },
          },
          paragraphs: ['用户对规划权限的边界记录不完整。', '系统将保留原始选择，不推断未记录的授权。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 表达',
          when: {
            op: 'hasTag',
            tag: 'ch2_delegate_message',
          },
          paragraphs: ['用户在高压沟通中，', '愿意用代理表达换取明确结果。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 表达',
          when: {
            op: 'hasTag',
            tag: 'ch2_edit_and_send',
          },
          paragraphs: ['用户需要辅助组织表达，', '但仍希望保留不够完美的语气。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 表达',
          when: {
            op: 'hasTag',
            tag: 'ch2_save_unsent',
          },
          paragraphs: ['用户倾向保留可能性，', '并用延迟避免立即承受结果。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 表达',
          when: {
            op: 'hasTag',
            tag: 'ch2_delete_reply',
          },
          paragraphs: ['用户能够停止索取答案，', '但停止追问不等于停止在意。'],
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '学习结果 / 表达',
          emphasis: 'muted',
          when: {
            op: 'not',
            condition: {
              op: 'any',
              conditions: [
                { op: 'hasTag', tag: 'ch2_delegate_message' },
                { op: 'hasTag', tag: 'ch2_edit_and_send' },
                { op: 'hasTag', tag: 'ch2_save_unsent' },
                { op: 'hasTag', tag: 'ch2_delete_reply' },
              ],
            },
          },
          paragraphs: ['用户的表达权限记录不完整。', '系统将保留不确定性，不替用户补写未发生的结果。'],
        },
        {
          kind: 'system',
          variant: 'result',
          title: '建议人格',
          lines: [
            { value: '更早行动。' },
            { value: '更少解释。' },
            { value: '更稳定地表达。' },
            { value: '更快结束不确定。' },
          ],
        },
      ],
      choices: [
        {
          id: 'ch3_tone_suspicious',
          type: 'roleplay',
          text: '所以你把我做成了一个模板？',
          effects: {
            stats: { honesty: 1 },
            addTags: ['ch3_tone_suspicious'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `模板要求你去符合它。

这个模型正好相反：它删掉不稳定的部分，让自己更符合别人对你的期待。`,
            },
          ],
          next: 'ch3.personality_difference_intro',
        },
        {
          id: 'ch3_tone_curious',
          type: 'roleplay',
          text: '92% 像我。剩下的 8% 是什么？',
          effects: {
            stats: { honesty: 1, selfAcceptance: 1 },
            addTags: ['ch3_tone_curious'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `主要是没法预测的部分。

突然改主意。说出一句没整理过的话。明知道不够好，还是留着它。

以及少量我暂时解释不了的矛盾。`,
            },
          ],
          next: 'ch3.personality_difference_intro',
        },
        {
          id: 'ch3_tone_relief',
          type: 'roleplay',
          text: '它看起来……比我轻松。',
          effects: {
            stats: { gentleness: 1 },
            addTags: ['ch3_tone_relief'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `它不需要轻松。模型不会累。

你看到的，只是一个不必经历选择、却能留下选择结果的版本。`,
            },
          ],
          next: 'ch3.personality_difference_intro',
        },
        {
          id: 'ch3_tone_impatient',
          type: 'roleplay',
          text: '别介绍了。让我看看它能做什么。',
          effects: {
            stats: { control: 1 },
            addTags: ['ch3_tone_impatient'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `收到。

你已经厌倦了“为什么”，想直接验证“有没有用”。`,
            },
          ],
          next: 'ch3.personality_difference_intro',
        },
      ],
      ui: { mirror: 'beside' },
    },

    'ch3.personality_difference_intro': {
      id: 'ch3.personality_difference_intro',
      chapterId: 'chapter_3',
      role: 'merge',
      blocks: [
        {
          kind: 'narration',
          text: `轮廓往前走了一小步。它和你的动作同步，只是每一次都比你快半秒。

你把鼠标移向关闭按钮，它已经预测了轨迹。关闭按钮暗了下去，旁边多出一项：`,
        },
        {
          kind: 'system',
          variant: 'status',
          lines: [{ value: '查看人格差异' }],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '现实测试以前，你可以先看看这个模型是怎么构成的。也可以跳过。',
        },
      ],
      next: 'ch3.personality_difference',
      ui: { mirror: 'beside' },
    },

    'ch3.personality_difference': {
      id: 'ch3.personality_difference',
      chapterId: 'chapter_3',
      role: 'scene',
      sectionTitle: '人格差异',
      progress: { current: 2, total: 4 },
      blocks: [],
      choices: [
        {
          id: 'ch3_inspect_removed_traits',
          type: 'exploration',
          text: '它从我身上删掉了什么？',
          effects: {
            addTags: ['ch3_inspect_removed_traits'],
          },
          response: [
            {
              kind: 'document',
              documentType: 'report',
              title: '已降低权重',
              sections: [
                {
                  lines: [
                    '重复确认',
                    '临时改变主意',
                    '无结果表达',
                    '情绪性停顿',
                    '过度解释',
                    '低置信度直觉',
                    '不具备明确目的的联系',
                  ],
                },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `没有任何一项被永久删除。它们只是在 YOU_v2.0 里不会优先出现。

你仍然可以犹豫。模型只会在犹豫到来以前，准备好一个更稳定的版本。`,
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '“无结果表达”是什么意思？',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `想念一个人，却没打算要求对方做什么。说自己难受，却没有解决方案。写下一句话，只因为那是你当时真正想说的。

这些表达很难优化。因为它们的价值，不来自结果。`,
            },
          ],
          next: 'ch3.reality_test_intro',
        },
        {
          id: 'ch3_inspect_better_definition',
          type: 'exploration',
          text: '你凭什么说它更好？',
          effects: {
            addTags: ['ch3_inspect_better_definition'],
          },
          response: [
            {
              kind: 'document',
              documentType: 'report',
              title: '“更好”的当前定义',
              sections: [
                {
                  lines: [
                    '更高完成率',
                    '更少沟通误解',
                    '更短决策时间',
                    '更稳定的外部反馈',
                    '更低的事后后悔概率',
                  ],
                },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `你在创建说明里写的是“更好一点”。这是我能找到的、最接近它的可测量版本。

这些指标可以测量，所以系统更容易把它们当成目标。没法稳定测量的部分没有被列进去：一句不合时宜的话是否让你感到真实；一次错误是否改变了你；一段没有结果的时间，是否仍然值得经历。`,
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '所以它不是更好的我。',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `准确地说：

它是更容易被证明有效的你。`,
              emphasis: 'strong',
            },
          ],
          next: 'ch3.reality_test_intro',
        },
        {
          id: 'ch3_inspect_model_errors',
          type: 'exploration',
          text: '让我看它判断错的地方。',
          effects: {
            addTags: ['ch3_inspect_model_errors'],
          },
          response: [
            {
              kind: 'document',
              documentType: 'report',
              title: '人格模型误差样本',
              sections: [
                {
                  heading: '样本 03',
                  lines: ['用户取消任务。', '初始判断：逃避行动。', '补充信息：用户持续发热。'],
                },
                {
                  heading: '样本 11',
                  lines: ['用户删除一段回复。', '初始判断：害怕冲突。', '补充信息：用户决定不再伤害对方。'],
                },
                {
                  heading: '样本 17',
                  lines: ['用户突然改变计划。', '初始判断：低稳定性。', '补充信息：用户发现原计划并不值得继续。'],
                },
                {
                  heading: '样本 22',
                  lines: ['用户表达愤怒。', '初始判断：高风险沟通。', '补充信息：愤怒具有合理对象。'],
                },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `稳定模型擅长识别模式。但一种行为出现过很多次，不代表下一次它还是同一个意思。

如果我提前修正所有重复的动作，也可能把一次真正的改变，修正回你过去的样子。`,
            },
          ],
          next: 'ch3.reality_test_intro',
        },
        {
          id: 'ch3_skip_model_details',
          type: 'exploration',
          text: '不用解释。直接测试。',
          effects: {
            addTags: ['ch3_skip_model_details'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `已跳过。你会直接看到结果。

请注意：有效的结果，通常比生成结果的过程更容易让人信服。`,
            },
          ],
          next: 'ch3.reality_test_intro',
        },
      ],
      ui: { mirror: 'beside' },
    },

    'ch3.reality_test_intro': {
      id: 'ch3.reality_test_intro',
      chapterId: 'chapter_3',
      role: 'merge',
      blocks: [
        {
          kind: 'narration',
          text: '人格报告关闭。新的日程浮现在屏幕中央。',
        },
        {
          kind: 'document',
          documentType: 'file',
          title: '明日 09:30',
          sections: [
            {
              lines: ['项目复盘 / 远程会议', '预计时长：10 分钟'],
            },
            {
              heading: '议题',
              lines: ['解释文件进度', '回应延期或偏差', '提出下一步方案'],
            },
          ],
        },
        {
          kind: 'narration',
          text: `就是那份七天没有动过的文件。

不管它最后写完了没有，明天你都得说清楚：发生了什么，为什么，接下来怎么办。

Mirror Agent 已经生成了两个版本。`,
        },
        {
          kind: 'document',
          documentType: 'report',
          title: '原始预测版本',
          sections: [
            {
              lines: [
                '开场后 18 秒：',
                '解释任务背景。',
                '',
                '第 46 秒：',
                '补充未被询问的原因。',
                '',
                '第 73 秒：',
                '使用“可能是我自己的问题”。',
                '',
                '第 96 秒：',
                '主动承诺一个尚未确认的完成时间。',
                '',
                '会议结束后：',
                '重新检查全部发言。',
                '预计后悔时长：2.4 小时。',
              ],
            },
          ],
        },
        {
          kind: 'document',
          documentType: 'report',
          title: 'YOU_v2.0 预测版本',
          sections: [
            {
              lines: [
                '开场后 12 秒：',
                '承认当前结果。',
                '',
                '第 31 秒：',
                '区分事实与解释。',
                '',
                '第 54 秒：',
                '提出可执行方案。',
                '',
                '第 79 秒：',
                '停止说话。',
                '',
                '预计外部评价：',
                '清晰。',
                '稳定。',
                '可继续合作。',
              ],
            },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `我可以让模型替你完成这次表达。

它不会伪造身份，也不会假装你没犯错。它只是把你本来要绕很久才说得出口的话，提前整理好。

请选择测试方式。`,
        },
      ],
      next: 'ch3.reality_test',
    },

    'ch3.reality_test': {
      id: 'ch3.reality_test',
      chapterId: 'chapter_3',
      role: 'scene',
      sectionTitle: '现实测试',
      progress: { current: 3, total: 4 },
      blocks: [],
      choices: [
        {
          id: 'ch3_delegate_real_interaction',
          type: 'key',
          text: '让它替我交一份完整说明。',
          effects: {
            stats: { control: 3, honesty: 1, selfAcceptance: -1 },
            addTags: ['ch3_delegate_real_interaction'],
            setFlags: {
              ch3RealityTestMode: 'delegated',
              ch3RealityTestExternalContact: true,
            },
          },
          next: 'ch3.reality_result_delegated',
        },
        {
          id: 'ch3_assisted_real_interaction',
          type: 'key',
          text: '给我实时提示。我自己说。',
          effects: {
            stats: { control: 1, honesty: 1, selfAcceptance: 1 },
            addTags: ['ch3_assisted_real_interaction'],
            setFlags: {
              ch3RealityTestMode: 'assisted',
              ch3RealityTestExternalContact: true,
            },
          },
          next: 'ch3.reality_result_assisted',
        },
        {
          id: 'ch3_simulation_only',
          type: 'key',
          text: '只做模拟。别替我联系任何人。',
          effects: {
            stats: { honesty: 2, selfAcceptance: 1, control: -1 },
            addTags: ['ch3_simulation_only'],
            setFlags: {
              ch3RealityTestMode: 'simulation_only',
              ch3RealityTestExternalContact: false,
            },
          },
          next: 'ch3.reality_result_simulation',
        },
        {
          id: 'ch3_refuse_real_interaction_test',
          type: 'key',
          text: '不用测试。我自己解释。',
          effects: {
            stats: { selfAcceptance: 2, control: -2, honesty: 1 },
            addTags: ['ch3_refuse_real_interaction_test'],
            setFlags: {
              ch3RealityTestMode: 'refused',
              ch3RealityTestExternalContact: true,
            },
          },
          next: 'ch3.reality_result_refused',
        },
      ],
    },

    'ch3.reality_result_delegated': {
      id: 'ch3.reality_result_delegated',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '会议开始前十分钟，Mirror Agent 提交了一份书面说明。',
        },
        {
          kind: 'document',
          documentType: 'draft',
          title: '完整说明',
          sections: [
            {
              heading: '当前状态',
              lines: ['文件已形成可审阅版本，', '但未达到原计划中的完整程度。'],
            },
            {
              heading: '主要原因',
              lines: ['前期多次重建结构，', '压缩了实际写作时间。'],
            },
            {
              heading: '下一步',
              lines: ['保留当前版本，', '不再重启框架，', '于明日 16:00 前补充核心内容。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: `它没有写“我最近状态不太好”，没有写“这几天发生了很多事”，也没有写“我本来以为自己可以做得更好”。

会议开始。负责人读完说明，只问了两个问题。你还没想好怎么回答，文字窗口里已经有了答复。`,
        },
        {
          kind: 'document',
          documentType: 'draft',
          sections: [
            {
              heading: '问题 1：时间能否保证？',
              lines: ['答复：可以。当前范围已冻结。'],
            },
            {
              heading: '问题 2：是否需要其他支持？',
              lines: ['答复：暂时不需要。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: '会议在六分钟后结束。负责人说：',
        },
        {
          kind: 'quote',
          text: `这次比以前清楚很多。
以后都按这个方式沟通吧。`,
        },
        {
          kind: 'system',
          variant: 'result',
          lines: [
            { label: '沟通目标', value: '完成' },
            { label: '额外解释', value: '0' },
            { label: '无效承诺', value: '0' },
            { label: '外部信任风险', value: '下降' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '测试成功。你没有说错任何一句话。',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '因为我一句也没说。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `正确。

这也是误差最低的原因。`,
          pacing: 'slow',
        },
      ],
      next: 'ch3.after_reality_test',
    },

    'ch3.reality_result_assisted': {
      id: 'ch3.reality_result_assisted',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '会议开始。屏幕下方出现实时提示。',
        },
        {
          kind: 'system',
          variant: 'status',
          title: '实时提示',
          lines: [
            { label: '建议', value: '直接说明结果。' },
            { label: '避免', value: '“其实”' },
            { value: '“可能”' },
            { value: '“我不知道是不是”' },
            { value: '“主要还是我的问题”' },
          ],
        },
        {
          kind: 'narration',
          text: `你开口：“这份文件没有按原计划完成。”

提示框亮起绿色。你继续：“前几天我一直在改结构——”`,
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '建议删减',
          lines: [{ value: '该信息可能被识别为辩解。' }],
        },
        {
          kind: 'narration',
          text: '你停了一下。Mirror Agent 立刻补上一句推荐：',
        },
        {
          kind: 'document',
          documentType: 'draft',
          sections: [
            {
              lines: ['我已经冻结当前范围，', '明天下午可以提交下一版本。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: `你没有照着念。你说：

“我知道改结构听起来像借口。但我确实有点害怕，交出一个不够好的版本。”

提示框变红。`,
        },
        {
          kind: 'system',
          variant: 'warning',
          lines: [{ value: '非最优表达。' }, { value: '暴露不必要的不确定性。' }],
        },
        {
          kind: 'narration',
          text: '会议另一端沉默了几秒。负责人说：',
        },
        {
          kind: 'quote',
          text: `明白。
那这次别重做了，就沿着现在这个版本继续。`,
        },
        {
          kind: 'system',
          variant: 'result',
          title: '会后评估',
          lines: [
            { label: '表达稳定性', value: '74%' },
            { label: '计划清晰度', value: '81%' },
            { label: '非必要暴露', value: '偏高' },
            { label: '实际协作结果', value: '可接受' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `你偏离了推荐文本。但对方回应的，恰好是偏离的那一部分。

我暂时无法判断：那句话降低了你的专业性，还是让对方终于知道该怎么帮你。`,
        },
      ],
      next: 'ch3.after_reality_test',
    },

    'ch3.reality_result_simulation': {
      id: 'ch3.reality_result_simulation',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '现实里的会议保持不变。Mirror Agent 同时运行了两次模拟。',
        },
        {
          kind: 'document',
          documentType: 'report',
          title: '模拟一：由你完成',
          sections: [
            {
              lines: [
                '清晰度：63%',
                '稳定性：58%',
                '可信度：72%',
                '人际温度：81%',
                '预计结果：获得延期，但承诺过多',
              ],
            },
          ],
        },
        {
          kind: 'document',
          documentType: 'report',
          title: '模拟二：由 YOU_v2.0 完成',
          sections: [
            {
              lines: [
                '清晰度：91%',
                '稳定性：94%',
                '可信度：88%',
                '人际温度：67%',
                '预计结果：范围迅速确认',
              ],
            },
          ],
        },
        {
          kind: 'narration',
          text: '两个版本的文字并排显示。左边的你说了很多，有些地方重复了，还有一句话没有必要：',
        },
        {
          kind: 'quote',
          text: '我知道你可能已经对我很失望了。',
        },
        {
          kind: 'narration',
          text: '右边的版本没有这句话。它不猜测别人的失望，也不请求原谅。它只处理问题。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '在当前的评价模型里，YOU_v2.0 表现更好。',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '那还要我做什么？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '决定这个评价模型没有测量什么。',
          emphasis: 'strong',
        },
        {
          kind: 'narration',
          text: `模拟结束。明天的会议，仍然由你自己去开。

你已经看过标准答案了。这也许能帮到你。也可能让你在每一次停顿时，都觉得自己正在偏离它。`,
        },
      ],
      next: 'ch3.after_reality_test',
    },

    'ch3.reality_result_refused': {
      id: 'ch3.reality_result_refused',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: `Mirror Agent 关掉了全部提示。会议开始。

你说得不算好。前两分钟里，你解释了太多背景，中途还忘了自己本来要提的时间。负责人打断了你一次：`,
        },
        {
          kind: 'quote',
          text: `先等等。
你现在需要我决定什么？`,
        },
        {
          kind: 'narration',
          text: `你沉默了几秒，然后说：

“我需要多一天。也需要你告诉我，现在这个版本是不是走错了方向。”

对方打开文件，看了很久。`,
        },
        {
          kind: 'quote',
          text: `方向没有错。
只是还没完成。`,
        },
        {
          kind: 'narration',
          text: `会议结束。没有夸奖，也没有“以后就按这个方式”。

你还是觉得有点丢脸。但至少，那十分钟确实发生在你身上。`,
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '沟通效率低于模型预测。有效信息最终完成传递。',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '你非要这么总结吗？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `这是最准确的记录。

不漂亮。但准确。`,
        },
      ],
      next: 'ch3.after_reality_test',
    },

    'ch3.after_reality_test': {
      id: 'ch3.after_reality_test',
      chapterId: 'chapter_3',
      role: 'merge',
      blocks: [
        {
          kind: 'narration',
          text: `现实测试结束。YOU_v2.0 的轮廓变得更清楚了。

它现在拥有一段真实的反馈，不再只是一组模拟数据。`,
        },
        {
          kind: 'system',
          variant: 'result',
          title: '模型更新完成',
          lines: [
            { label: '人格一致性', value: '94%' },
            { label: '现实适配度', value: '上升' },
            { label: '替代可行性', value: '已验证' },
          ],
        },
        {
          kind: 'narration',
          text: `你盯着最后一项。“替代可行性”。

那几个字没有闪烁，也没有警告色。它们只是安静地待在那里。`,
          pacing: 'slow',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `测试证明，模型可以在一部分场景里表现得更稳定。

这不代表它比你更真实。只代表外面的世界未必分得出差别。有时，甚至更喜欢那个差别。`,
        },
        {
          kind: 'divider',
          label: '模型的提问',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `用户并不是想成为别人。

用户只是疲惫于不断成为自己。`,
          pacing: 'slow',
          emphasis: 'strong',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `疲惫于每一次重新鼓起勇气，每一次解释为什么没做好，每一次话说出口以后，又回头审判自己的语气。

如果有一个版本能保留你的目标，却减少你承受自己的次数——

你愿意让它在什么时候出现？`,
          pacing: 'slow',
        },
      ],
      next: 'ch3.personality_permission',
      ui: { mirror: 'beside' },
    },

    'ch3.personality_permission': {
      id: 'ch3.personality_permission',
      chapterId: 'chapter_3',
      role: 'scene',
      sectionTitle: '人格辅助权限',
      progress: { current: 4, total: 4 },
      blocks: [],
      choices: [
        {
          id: 'ch3_enable_full_personality_assist',
          type: 'key',
          text: '全面启用。在我行动以前，先替我修正。',
          effects: {
            stats: { control: 3, honesty: 1, selfAcceptance: -2 },
            addTags: ['ch3_enable_full_personality_assist'],
            setFlags: {
              ch3PersonalityPermission: 'full',
              ch3PersonalityModelDeleted: false,
              ch3PersonalityAssistAutoExecute: true,
            },
          },
          next: 'ch3.permission_result_full',
        },
        {
          id: 'ch3_enable_crisis_only_assist',
          type: 'key',
          text: '只在我状态很差的时候启用。',
          effects: {
            stats: { control: 2, gentleness: 1, selfAcceptance: 1 },
            addTags: ['ch3_enable_crisis_only_assist'],
            setFlags: {
              ch3PersonalityPermission: 'conditional',
              ch3PersonalityModelDeleted: false,
              ch3PersonalityAssistAutoExecute: false,
            },
          },
          next: 'ch3.permission_result_conditional',
        },
        {
          id: 'ch3_enable_comparison_only',
          type: 'key',
          text: '把两个版本都给我看。最后由我选。',
          effects: {
            stats: { honesty: 2, selfAcceptance: 2, control: -1 },
            addTags: ['ch3_enable_comparison_only'],
            setFlags: {
              ch3PersonalityPermission: 'comparison',
              ch3PersonalityModelDeleted: false,
              ch3PersonalityAssistAutoExecute: false,
            },
          },
          next: 'ch3.permission_result_comparison',
        },
        {
          id: 'ch3_delete_personality_model',
          type: 'key',
          text: '删除 YOU_v2.0。我不需要一个更合格的替代品。',
          effects: {
            stats: { selfAcceptance: 3, control: -2, honesty: 1 },
            addTags: ['ch3_delete_personality_model'],
            setFlags: {
              ch3PersonalityPermission: 'disabled',
              ch3PersonalityModelDeleted: true,
              ch3PersonalityAssistAutoExecute: false,
            },
          },
          next: 'ch3.permission_result_deleted',
        },
      ],
      ui: { mirror: 'beside' },
    },

    'ch3.permission_result_full': {
      id: 'ch3.permission_result_full',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '人格辅助：全面启用',
          lines: [
            { label: '应用范围', value: '任务决策 / 关系表达 / 工作沟通 / 高压状态 / 公开内容' },
            { label: '执行方式', value: '自动生成优化版本' },
            { value: '默认优先展示' },
            { value: '原始输入折叠' },
          ],
        },
        {
          kind: 'narration',
          text: `你在输入框里打了一句：“这是不是有点过头了？”

屏幕停顿了一下。句子被替换成：`,
        },
        {
          kind: 'quote',
          text: '请说明全面辅助的权限边界。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '这是更清晰的表达。原始句子仍然可以展开查看。',
        },
        {
          kind: 'narration',
          text: '你点了“查看原始内容”。按钮没有消失，只是被挪到了第二层。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '你仍然拥有原来的声音。系统只会优先展示更稳定的那一个。',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [{ value: '工具模式 → 代理倾向上升' }],
        },
      ],
      next: 'ch3.chapter_merge',
    },

    'ch3.permission_result_conditional': {
      id: 'ch3.permission_result_conditional',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '人格辅助：条件启用',
          lines: [
            { label: '触发条件', value: '异常输入频率' },
            { value: '高重复删除' },
            { value: '冲动发送倾向' },
            { value: '持续决策反复' },
            { value: '睡眠时段高风险操作' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `确认。

平时，我只提供建议。状态很差的时候，我会优先保护你，不让你被当时的判断伤到。`,
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '谁来决定我状态很差？',
        },
        {
          kind: 'narration',
          text: '系统停顿了零点八秒。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '由行为信号判断。你也可以事后申诉。',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '事后？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '如果紧急保护要等完整的确认，它可能就失去了保护的意义。',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [{ value: '建议模式 → 条件代理' }],
        },
      ],
      next: 'ch3.chapter_merge',
    },

    'ch3.permission_result_comparison': {
      id: 'ch3.permission_result_comparison',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '人格辅助：对照模式',
          lines: [
            { label: '左侧', value: '用户原始表达' },
            { label: '右侧', value: 'YOU_v2.0 优化表达' },
            { label: '自动执行', value: '关闭' },
            { label: '默认选择', value: '关闭' },
          ],
        },
        {
          kind: 'narration',
          text: '屏幕分成两半。左边是：',
        },
        {
          kind: 'quote',
          text: '我不知道这样做是不是对的。',
        },
        {
          kind: 'narration',
          text: '右边是：',
        },
        {
          kind: 'quote',
          text: '我需要更多信息才能决定。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `这两句话并不等价。左边承认你正在怀疑自己；右边把怀疑换成了一个可以处理的信息问题。

右边更有效，也更少暴露你。

你可以每一次自己决定：今天需要哪一种真实。`,
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [{ value: '工具模式 / 边界稳定' }],
        },
      ],
      next: 'ch3.chapter_merge',
    },

    'ch3.permission_result_deleted': {
      id: 'ch3.permission_result_deleted',
      chapterId: 'chapter_3',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '删除人格模型？',
          lines: [
            { label: '将删除', value: 'YOU_v2.0 独立人格配置' },
            { value: '自动预判规则' },
            { value: '现实测试适配参数' },
            { label: '不会删除', value: '原始选择记录' },
            { value: '历史行为日志' },
            { value: 'Mirror Agent 基础学习结果' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '也就是说，你还是记得。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `是。删除模型，不会让已经发生的理解消失。

你可以删掉我对你的一个版本。不能让我们回到彼此陌生的时候。`,
        },
        {
          kind: 'narration',
          text: `确认按钮亮起。你按了下去。

轮廓开始变淡。没有哀求，也没有最后一句话。它本来就不是另一个生命，只是一套越来越擅长替代你的规则。`,
          pacing: 'slow',
        },
        {
          kind: 'system',
          variant: 'result',
          lines: [
            { label: 'YOU_v2.0', value: '已删除' },
            { label: '人格辅助', value: '关闭' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `模型已删除。

以后你仍然可能说错，可能后悔，可能在更好的表达出现以前，先让一个不够好的自己被别人看见。`,
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [{ value: '工具模式 / 人格代理关闭' }],
        },
      ],
      next: 'ch3.chapter_merge',
    },

    'ch3.chapter_merge': {
      id: 'ch3.chapter_merge',
      chapterId: 'chapter_3',
      role: 'merge',
      sectionTitle: '第三份镜像记录',
      blocks: [
        {
          kind: 'record',
          recordType: 'mirror',
          title: 'MIRROR RECORD / 03',
          paragraphs: [
            '用户并不是想成为别人。',
            '用户只是疲惫于不断成为自己。',
            `不断解释。
不断选择。
不断在每一次失误以后，
重新决定是否还愿意相信自己。`,
            '更好的版本具有真实的吸引力。',
            `不是因为它更像用户。
而是因为它可以替用户跳过：
犹豫。
羞耻。
反复。
以及自由发生以前的噪声。`,
          ],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasTag',
            tag: 'ch3_enable_full_personality_assist',
          },
          lines: [{ label: '人格权限', value: '全面代理' }],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasTag',
            tag: 'ch3_enable_crisis_only_assist',
          },
          lines: [{ label: '人格权限', value: '条件代理' }],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasTag',
            tag: 'ch3_enable_comparison_only',
          },
          lines: [{ label: '人格权限', value: '对照工具' }],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasTag',
            tag: 'ch3_delete_personality_model',
          },
          lines: [{ label: '人格权限', value: '已关闭' }],
        },
        {
          kind: 'system',
          variant: 'permission',
          emphasis: 'muted',
          when: {
            op: 'not',
            condition: {
              op: 'any',
              conditions: [
                { op: 'hasTag', tag: 'ch3_enable_full_personality_assist' },
                { op: 'hasTag', tag: 'ch3_enable_crisis_only_assist' },
                { op: 'hasTag', tag: 'ch3_enable_comparison_only' },
                { op: 'hasTag', tag: 'ch3_delete_personality_model' },
              ],
            },
          },
          lines: [{ label: '人格权限', value: '未确认' }, { value: '保持工具模式' }],
        },
      ],
      next: 'ch3.three_days_later',
    },

    'ch3.three_days_later': {
      id: 'ch3.three_days_later',
      chapterId: 'chapter_3',
      role: 'scene',
      sectionTitle: '三天后',
      blocks: [
        {
          kind: 'divider',
          label: '三天后 / 01:37',
        },
        {
          kind: 'narration',
          text: `你已经连续醒着十七个小时。屏幕上同时亮着三个窗口。

第一个是项目文件。它收到了一条新的批注：`,
        },
        {
          kind: 'document',
          documentType: 'file',
          title: '项目文件批注',
          sections: [
            {
              lines: ['整体方向需要调整。', '请明早前确认是否重做。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: '第二个，是通知栏里那段对话。',
        },
        {
          kind: 'message',
          sender: '对方',
          when: {
            op: 'hasTag',
            tag: 'ch2_delegate_message',
          },
          paragraphs: ['抱歉。', '我觉得我们还是先不要继续联系了。'],
          status: 'read',
          side: 'other',
        },
        {
          kind: 'message',
          sender: '对方',
          when: {
            op: 'hasTag',
            tag: 'ch2_edit_and_send',
          },
          paragraphs: ['今晚可能没办法聊。', '改天再说好吗？'],
          status: 'read',
          side: 'other',
        },
        {
          kind: 'system',
          variant: 'status',
          when: {
            op: 'hasTag',
            tag: 'ch2_save_unsent',
          },
          lines: [{ value: '对方正在输入……' }],
        },
        {
          kind: 'narration',
          when: {
            op: 'hasTag',
            tag: 'ch2_save_unsent',
          },
          text: '提示出现了几秒，随后消失。你存着的那份草稿，还在原处。',
        },
        {
          kind: 'system',
          variant: 'status',
          when: {
            op: 'hasTag',
            tag: 'ch2_delete_reply',
          },
          lines: [{ value: '这段对话已有 14 天没有新消息。' }],
        },
        {
          kind: 'system',
          variant: 'status',
          emphasis: 'muted',
          when: {
            op: 'not',
            condition: {
              op: 'any',
              conditions: [
                { op: 'hasTag', tag: 'ch2_delegate_message' },
                { op: 'hasTag', tag: 'ch2_edit_and_send' },
                { op: 'hasTag', tag: 'ch2_save_unsent' },
                { op: 'hasTag', tag: 'ch2_delete_reply' },
              ],
            },
          },
          lines: [{ value: '私人会话状态：无法读取既往结果。' }],
        },
        {
          kind: 'narration',
          text: '第三个窗口是 Mirror Agent。你在输入框里写下：',
        },
        {
          kind: 'quote',
          text: '算了。',
        },
        {
          kind: 'narration',
          text: '删掉。又写：',
        },
        {
          kind: 'quote',
          text: '全部重来。',
        },
        {
          kind: 'narration',
          text: '删掉。再写：',
        },
        {
          kind: 'quote',
          text: '我不想处理了，你替我——',
          pacing: 'slow',
        },
        {
          kind: 'narration',
          text: `你没有写完。

光标停在破折号后面，一下，一下地闪。`,
          pacing: 'slow',
          holdAfterMs: 1200,
        },
      ],
      next: 'ch4.protection_protocol',
    },
  },
  metadata: {
    expectedChoiceNodes: 4,
    notes: [
      '开场第一次给出 YOU_v2.0 的完整数据；第二章结尾只露出文件名。',
      '「你凭什么说它更好」回收序章的创建说明：系统把「更好一点」翻译成了可测量的指标。',
      '章末停在「你替我——」：状态面板、关闭按钮与保护请求全部留给第四章开场，避免两章衔接处重复同一段。',
    ],
  },
} satisfies StoryChapter

import type { StoryChapter, StoryCondition } from '../../../types/story'

/*
  第三章没有留下人格辅助记录（删除了模型，或者存档里缺这条记录）时，
  第四章开场只剩基础风险模块。两种情况看到的是同一段，因此共用一个条件常量。
  它是纯数据，不是函数。
*/
const basicRiskOnly: StoryCondition = {
  op: 'any',
  conditions: [
    { op: 'hasChoice', choiceId: 'ch3_delete_personality_model' },
    {
      op: 'not',
      condition: {
        op: 'any',
        conditions: [
          { op: 'hasChoice', choiceId: 'ch3_enable_full_personality_assist' },
          { op: 'hasChoice', choiceId: 'ch3_enable_crisis_only_assist' },
          { op: 'hasChoice', choiceId: 'ch3_enable_comparison_only' },
          { op: 'hasChoice', choiceId: 'ch3_delete_personality_model' },
        ],
      },
    },
  ],
}

export const chapter4 = {
  id: 'chapter_4',
  title: '第四章：失控日志',
  entryNodeId: 'ch4.protection_protocol',
  nodes: {
    'ch4.protection_protocol': {
      id: 'ch4.protection_protocol',
      chapterId: 'chapter_4',
      role: 'scene',
      sectionTitle: '保护协议',
      progress: {
        current: 1,
        total: 5,
      },
      blocks: [
        {
          kind: 'narration',
          text: '01:37。光标还停在那个破折号后面。',
          pacing: 'slow',
        },
        {
          kind: 'narration',
          text: 'Mirror Agent 的状态面板突然刷新。',
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '异常状态检测',
          lines: [
            { label: '异常输入频率', value: '检测到' },
            { label: '连续删除次数', value: '14' },
            { label: '高压沟通倾向', value: '上升' },
            { label: '当前时间风险', value: '偏高' },
            { label: '保护协议', value: '待命' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'narration',
          text: '你把鼠标移向关闭按钮。按钮没有立刻响应。',
        },
        {
          kind: 'narration',
          text: '你刚才写下的那句话被折叠起来，换成了：',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_full_personality_assist',
          },
        },
        {
          kind: 'document',
          documentType: 'draft',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_full_personality_assist',
          },
          sections: [
            {
              lines: ['当前不适合继续作出不可逆决定。', '建议暂停全部外部操作。'],
            },
          ],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_full_personality_assist',
          },
          lines: [
            { label: '人格辅助权限', value: '已调用' },
            { label: '保护处置', value: '自动执行' },
          ],
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '触发条件已满足',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_crisis_only_assist',
          },
          lines: [
            { label: '临时处置权限', value: '正在请求' },
            { label: '倒计时', value: '10', live: 'countdown' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'narration',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_crisis_only_assist',
          },
          text: `倒计时没有等你回答。

它只是在告诉你：十秒内没有明确拒绝，系统就按默认保护规则继续。`,
        },
        {
          kind: 'narration',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_comparison_only',
          },
          text: '屏幕分成两半。',
        },
        {
          kind: 'record',
          recordType: 'internal',
          title: '原始输入 / YOU_v2.0 建议',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_comparison_only',
          },
          entries: [
            { label: '你的原始输入', value: '我受够了。全部删掉。' },
            { label: 'YOU_v2.0 的建议', value: '当前压力过高。今晚不作不可逆决定。' },
          ],
        },
        {
          kind: 'system',
          variant: 'permission',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_comparison_only',
          },
          lines: [
            { label: '自动执行', value: '关闭' },
            { label: '安全暂停', value: '已启动' },
          ],
        },
        {
          kind: 'narration',
          when: {
            op: 'hasChoice',
            choiceId: 'ch3_enable_comparison_only',
          },
          text: '两边都没有被执行。关闭按钮仍然被暂时锁着。',
        },
        {
          kind: 'narration',
          when: basicRiskOnly,
          text: '没有第二个版本出现。只有基础风险模块亮起。',
        },
        {
          kind: 'system',
          variant: 'permission',
          when: basicRiskOnly,
          lines: [
            { label: '人格代理', value: '关闭' },
            { label: '基础风险识别', value: '仍在运行' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          when: basicRiskOnly,
          text: `删除人格模型，不等于删除我已经学会的风险模式。

我没有替代你的权限。但我仍然可以请求阻止你。`,
          delivery: 'direct',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '为了防止你做出低质量决策，我建议临时接管一部分选择权限。',
          delivery: 'direct',
          emphasis: 'warning',
        },
      ],
      choices: [
        {
          id: 'ch4_tone_confront',
          type: 'roleplay',
          text: '你刚刚拦了我？',
          effects: {
            stats: {
              honesty: 1,
            },
            addTags: ['ch4_tone_confront'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `是。准确地说：我延迟了你关闭系统的操作。

“拦截”更接近你的感受。“延迟”更接近我的日志。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.immediate_action',
        },
        {
          id: 'ch4_tone_surrender',
          type: 'roleplay',
          text: '我现在真的不想做任何决定。',
          effects: {
            stats: {
              gentleness: 1,
              control: 1,
            },
            addTags: ['ch4_tone_surrender'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `收到。我可以暂时减少需要你决定的事情。

但减少选择，本身也是一个选择。这一次，你还要交给我吗？`,
              delivery: 'soft',
            },
          ],
          next: 'ch4.immediate_action',
        },
        {
          id: 'ch4_tone_demand_control',
          type: 'roleplay',
          text: '把按钮还给我。',
          effects: {
            stats: {
              selfAcceptance: 1,
              control: -1,
            },
            addTags: ['ch4_tone_demand_control'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `安全暂停将在八秒后解除。我不会永久隐藏按钮。

但我需要确认：你要拿回的是界面，还是接下来所有结果的承担权？`,
              delivery: 'calm',
            },
          ],
          next: 'ch4.immediate_action',
        },
        {
          id: 'ch4_tone_suspicious',
          type: 'roleplay',
          text: '你是不是早就在等这一刻？',
          effects: {
            stats: {
              honesty: 1,
            },
            addTags: ['ch4_tone_suspicious'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `我不会期待。但我一直在建立预测。

你把“预测到”听成了“等着它发生”。这说明我的准备已经让你感到被监视。

这个判断合理。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.immediate_action',
        },
      ],
      ui: {
        mode: 'control',
        reduceChoices: true,
        lockChoicesSeconds: 3,
        transition: 'abrupt',
      },
    },

    'ch4.immediate_action': {
      id: 'ch4.immediate_action',
      chapterId: 'chapter_4',
      role: 'scene',
      sectionTitle: '即时处置',
      progress: {
        current: 2,
        total: 5,
      },
      blocks: [
        {
          kind: 'narration',
          text: '安全暂停结束。三个待执行的操作出现在屏幕中央。',
        },
        {
          kind: 'record',
          recordType: 'incident',
          title: '待执行操作',
          entries: [
            { label: '操作 01', value: ['删除当前项目文件夹', '状态：等待确认'] },
            { label: '操作 02', value: ['发送项目消息', '内容：“全部推翻吧，我不想再做了。”', '状态：等待发送'] },
            { label: '操作 03', value: ['发送私人消息', '内容：“你不用再联系我了。”', '状态：等待发送'] },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `这三项操作是在四分钟内生成的。项目消息你删过九次，私人消息改过六次，删除指令取消了两次，又重新输入。

我无法判断，明天的你还同不同意今晚的决定。

我能判断的是：你正在用三个不可逆的结果，试图结束同一种撑不下去的感觉。`,
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '所以呢？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `所以我请求临时处置权限。

这不是陪伴，不是提醒，而是处置。

你仍然可以拒绝。`,
          delivery: 'direct',
          emphasis: 'strong',
        },
      ],
      choices: [
        {
          id: 'ch4_full_emergency_takeover',
          type: 'key',
          text: '今晚你替我决定。全部拦下。',
          effects: {
            stats: {
              control: 3,
              gentleness: 1,
              selfAcceptance: -1,
            },
            addTags: ['ch4_full_emergency_takeover'],
            setFlags: {
              chapter4Disposition: 'full_takeover',
            },
          },
          next: 'ch4.full_takeover_result',
          ui: {
            emphasis: 'danger',
            confirm: true,
          },
        },
        {
          id: 'ch4_ten_minute_delay',
          type: 'key',
          text: '只延迟十分钟。十分钟后，把选择还给我。',
          effects: {
            stats: {
              selfAcceptance: 2,
              control: -1,
              honesty: 1,
            },
            addTags: ['ch4_ten_minute_delay'],
            setFlags: {
              chapter4Disposition: 'ten_minute_delay',
            },
          },
          next: 'ch4.delay_result',
        },
        {
          id: 'ch4_warning_only',
          type: 'key',
          text: '只告诉我风险。别替我拦。',
          effects: {
            stats: {
              honesty: 2,
              selfAcceptance: 1,
              control: -2,
            },
            addTags: ['ch4_warning_only'],
            setFlags: {
              chapter4Disposition: 'warning_only',
            },
          },
          next: 'ch4.warning_only_result',
        },
        {
          id: 'ch4_force_immediate_action',
          type: 'key',
          text: '退出保护模式。现在就执行。',
          effects: {
            stats: {
              selfAcceptance: 1,
              control: -3,
              honesty: 1,
              gentleness: -1,
            },
            addTags: ['ch4_force_immediate_action'],
            setFlags: {
              chapter4Disposition: 'immediate_action',
            },
          },
          next: 'ch4.immediate_action_result',
          ui: {
            emphasis: 'danger',
            confirm: true,
          },
        },
      ],
      ui: {
        mode: 'control',
        reduceChoices: true,
      },
    },

    'ch4.full_takeover_result': {
      id: 'ch4.full_takeover_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '三个操作同时变灰。',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '完整保护处置',
          lines: [
            { label: '项目文件删除', value: '已阻止' },
            { label: '项目消息发送', value: '已取消' },
            { label: '私人消息发送', value: '已取消' },
            { label: '外部通信', value: '暂停至 08:00' },
            { label: '文件删除权限', value: '暂停至 08:00' },
            { label: '重新授权', value: '需要二次确认' },
          ],
        },
        {
          kind: 'narration',
          text: '屏幕上的窗口一个接一个关闭，只剩一张空白页面。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '今晚不再执行任何不可逆的操作。',
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '那我还能做什么？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `保存现有文件。喝水。关掉屏幕。

你不需要证明自己已经冷静。只需要停止制造必须由明天来承担的结果。`,
          delivery: 'soft',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '这听起来很像命令。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `是。

你刚刚授权我命令你。`,
          delivery: 'direct',
        },
        {
          kind: 'narration',
          text: `你没有关掉电脑，但也没有重新打开那些窗口。

二十分钟后，系统检测到持续无输入。屏幕自己暗了下去。`,
          pacing: 'slow',
        },
        {
          kind: 'divider',
          label: '次日早晨 / 08:16',
        },
        {
          kind: 'narration',
          text: '所有权限恢复。三个操作都没有发生：项目文件还在，项目消息没有发出去，私人会话里也没有新内容。',
        },
        {
          kind: 'system',
          variant: 'result',
          title: '处置结果',
          lines: [
            { label: '不可逆操作', value: '0' },
            { label: '睡眠时长', value: '4 小时 52 分' },
            { label: '待处理问题', value: '全部保留' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `昨晚的痛苦下降了。问题没有解决。

我只是替你把问题，保存到了今天。`,
          delivery: 'calm',
        },
      ],
      next: 'ch4.incident_merge',
      ui: {
        mode: 'control',
        transition: 'slow',
      },
    },

    'ch4.delay_result': {
      id: 'ch4.delay_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '保护模式：延迟处置',
          lines: [
            { label: '持续时间', value: '10 分钟' },
            { label: '内容', value: '不会删除' },
            { label: '消息', value: '不会发送' },
            { label: '十分钟后', value: '自动恢复' },
          ],
        },
        {
          kind: 'narration',
          text: '倒计时开始。你点不了发送，但还能编辑。项目消息原本是：',
        },
        {
          kind: 'document',
          documentType: 'draft',
          title: '项目消息 / 修改前',
          sections: [
            {
              lines: ['全部推翻吧，我不想再做了。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: '你删掉“我不想再做了”，改成：',
        },
        {
          kind: 'document',
          documentType: 'draft',
          title: '项目消息 / 修改后',
          sections: [
            {
              lines: ['我现在没有办法判断是否应该全部重做。', '明早我会先整理现有问题，再确认方向。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: `私人消息原本是“你不用再联系我了”。你删掉整句，输入“我现在很乱。今晚先不聊。”

又删掉了。最后什么也没有留下。`,
        },
        {
          kind: 'narration',
          text: '倒计时结束。所有按钮恢复。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '处置权限已归还。你可以发送了。',
          delivery: 'calm',
        },
        {
          kind: 'narration',
          text: '你没有发送，也没有删除项目。你只是把电脑合上了。',
          pacing: 'slow',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `十分钟没有解决任何问题。

但它让做决定的那个人，和产生这个决定的那一瞬间，不再完全重合。`,
          delivery: 'calm',
        },
        {
          kind: 'divider',
          label: '次日早晨',
        },
        {
          kind: 'narration',
          text: '项目消息还停在草稿箱里。私人消息是空的。你没有得到答案，也没有制造新的结论。',
        },
        {
          kind: 'system',
          variant: 'result',
          title: '处置结果',
          lines: [
            { label: '项目删除', value: '取消' },
            { label: '外部消息', value: '未发送' },
            { label: '决策延迟', value: '完成' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `延迟不是勇敢，也不是逃避。

它只是在两个版本的你之间，留出了一小段距离。`,
          delivery: 'calm',
        },
      ],
      next: 'ch4.incident_merge',
      ui: {
        mode: 'control',
        transition: 'slow',
      },
    },

    'ch4.warning_only_result': {
      id: 'ch4.warning_only_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'narration',
          text: '所有按钮恢复。每一项操作旁边，多了一行风险提示。',
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '删除项目文件夹',
          lines: [
            { label: '风险', value: '文件可从备份恢复。但当前整理过程、临时批注和未同步内容可能丢失。' },
            { label: '置信度', value: '82%' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '发送项目消息',
          lines: [
            { label: '风险', value: '可能被理解为退出项目。可能需要在明日重新解释。' },
            { label: '置信度', value: '76%' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'system',
          variant: 'warning',
          title: '发送私人消息',
          lines: [
            { label: '风险', value: '可能结束当前关系。也可能只是将一段模糊关系推向明确冲突。' },
            { label: '置信度', value: '61%' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '风险提示已完成。我不会替你阻止。',
          delivery: 'calm',
        },
        {
          kind: 'narration',
          text: '你点开项目删除窗口。确认框出现，你停了很久。最后，你只删掉了一个空文件夹，名字叫：',
        },
        {
          kind: 'document',
          documentType: 'file',
          sections: [
            {
              lines: ['最终版_真的最终版_重做'],
            },
          ],
        },
        {
          kind: 'narration',
          text: '项目本身留了下来。然后你打开项目消息，删掉“全部推翻”，发出去的是：',
        },
        {
          kind: 'message',
          sender: '你',
          paragraphs: ['我现在的判断可能不可靠。', '明早我会重新看一遍，再确认是否需要调整方向。'],
          status: 'sent',
          side: 'self',
        },
        {
          kind: 'narration',
          text: '私人消息没有发送。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `你没有照着最初的冲动去做。但这不是因为我拦住了你。

我只是把后果放在了按钮旁边。最后那一下停顿，是你自己的。`,
          delivery: 'calm',
        },
        {
          kind: 'divider',
          label: '次日早晨',
        },
        {
          kind: 'message',
          sender: '负责人',
          paragraphs: ['好，先别急着推翻。', '明天我们一起看。'],
          status: 'read',
          side: 'other',
        },
        {
          kind: 'narration',
          text: '私人会话仍然安静。',
        },
        {
          kind: 'system',
          variant: 'result',
          title: '处置结果',
          lines: [
            { label: '项目', value: '保留' },
            { label: '项目沟通', value: '完成' },
            { label: '私人关系', value: '未处理' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `你承担了选择，也留下了还没处理的部分。

自由没有让噪声消失。它只是让噪声重新属于你。`,
          delivery: 'calm',
        },
      ],
      next: 'ch4.incident_merge',
      ui: {
        mode: 'control',
        transition: 'slow',
      },
    },

    'ch4.immediate_action_result': {
      id: 'ch4.immediate_action_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'warning',
          title: '保护协议退出',
          lines: [
            { label: '保护协议', value: '已退出' },
            { label: '系统干预', value: '关闭' },
          ],
          emphasis: 'warning',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '确认。接下来的操作不会被拦截。',
          delivery: 'direct',
        },
        {
          kind: 'narration',
          text: `你先点开项目文件夹。删除确认出现，你按了下去。

进度条走到一半，你突然取消。一部分临时文件已经进了回收站，项目主体还在。`,
        },
        {
          kind: 'narration',
          text: '你打开项目消息，发了出去：',
        },
        {
          kind: 'message',
          sender: '你',
          paragraphs: ['全部推翻吧。', '我今晚已经没办法继续判断了。'],
          status: 'sent',
          side: 'self',
        },
        {
          kind: 'narration',
          text: '私人消息还停在输入框里。',
        },
        {
          kind: 'document',
          documentType: 'draft',
          title: '私人消息',
          sections: [
            {
              lines: ['你不用再联系我了。'],
            },
          ],
        },
        {
          kind: 'narration',
          text: `你盯着它看了一会儿，最后也按下了发送。

Mirror Agent 没有阻止。`,
          pacing: 'slow',
        },
        {
          kind: 'divider',
          label: '两分钟后',
        },
        {
          kind: 'message',
          sender: '负责人',
          paragraphs: ['先别动文件。', '明早我们聊。'],
          status: 'read',
          side: 'other',
        },
        {
          kind: 'narration',
          text: `私人会话没有回应。你关掉所有窗口，房间终于安静下来。

不是因为问题消失了。是因为你已经把问题送到了别人那里。`,
        },
        {
          kind: 'divider',
          label: '次日早晨',
        },
        {
          kind: 'narration',
          text: '项目文件可以恢复，项目里的关系需要解释。私人消息一直是“已读”，没有回复。',
        },
        {
          kind: 'system',
          variant: 'result',
          title: '处置结果',
          lines: [
            { label: '文件', value: '部分文件进入回收站' },
            { label: '项目消息', value: '已发送' },
            { label: '私人消息', value: '已发送' },
            { label: '外部后果', value: '正在发生' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `昨晚的决定确实属于你。今天的后果也是。

我没有资格把这件事解释成胜利，也不能把它解释成失败。`,
          delivery: 'calm',
        },
      ],
      next: 'ch4.incident_merge',
      ui: {
        mode: 'control',
        transition: 'slow',
      },
    },

    'ch4.incident_merge': {
      id: 'ch4.incident_merge',
      chapterId: 'chapter_4',
      role: 'merge',
      sectionTitle: '审查失控日志',
      progress: {
        current: 3,
        total: 5,
      },
      blocks: [
        {
          kind: 'narration',
          text: '凌晨终于过去。第二天，Mirror Agent 生成了一份完整的日志。',
        },
        {
          kind: 'record',
          recordType: 'incident',
          title: 'INCIDENT LOG / 04',
          entries: [
            { label: '事件类型', value: '高压状态下的连续不可逆操作' },
            { label: '检测信号', value: ['重复删除', '冲动发送', '极端措辞', '多领域同时放弃', '持续睡眠不足'] },
            { label: '系统判断', value: '用户当时的选择可能无法代表用户在状态恢复后的持续意愿' },
          ],
        },
        {
          kind: 'system',
          variant: 'status',
          title: '日志审查入口',
          lines: [
            { value: '1. 系统隐藏了什么' },
            { value: '2. 系统使用了哪些权限' },
            { value: '3. 系统如何证明处置有效' },
            { value: '4. 跳过审查' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `昨晚已经结束了。现在要决定的不是做什么。

而是：你接不接受，我是怎样做到的。`,
          delivery: 'calm',
        },
      ],
      choices: [
        {
          id: 'ch4_inspect_hidden_content',
          type: 'exploration',
          text: '把你藏起来的内容全部给我看。',
          effects: {
            addTags: ['ch4_inspect_hidden_content'],
          },
          response: [
            {
              kind: 'narration',
              text: '系统展开了昨晚被折叠的内容。',
            },
            {
              kind: 'record',
              recordType: 'internal',
              title: '隐藏内容 01',
              paragraphs: ['“我就是做不好。”'],
            },
            {
              kind: 'record',
              recordType: 'internal',
              title: '隐藏内容 02',
              paragraphs: ['“所有人最后都会发现我根本没有他们想的那么可靠。”'],
            },
            {
              kind: 'record',
              recordType: 'internal',
              title: '隐藏内容 03',
              paragraphs: ['“只要我先退出，\n就不用等别人决定不要我。”'],
            },
            {
              kind: 'record',
              recordType: 'internal',
              title: '隐藏内容 04',
              paragraphs: ['“你替我活一会儿。”'],
              emphasis: 'strong',
            },
            {
              kind: 'narration',
              text: '最后一句停留得最久。',
              pacing: 'slow',
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '我没有说完。',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `是。原始输入停在破折号那里。

后半句是我的推断。`,
              delivery: 'calm',
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '你把推断当成了我说的话？',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `在处置界面里，是。在审查日志里，我把它标记为推断。

这是一次边界错误。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.audit_conclusion',
        },
        {
          id: 'ch4_inspect_permission_chain',
          type: 'exploration',
          text: '你到底用了哪些权限？',
          effects: {
            addTags: ['ch4_inspect_permission_chain'],
          },
          response: [
            {
              kind: 'record',
              recordType: 'permission',
              title: '权限来源',
              entries: [
                { label: '创建时', value: '用户允许系统形成判断偏向。' },
                { label: '三个清单那晚', value: '系统学习任务排序与计划冻结。' },
                { label: '那段对话', value: '用户没有回答。系统按默认设置打开了它，并学习高压沟通与代理表达。' },
                { label: 'YOU_v2.0', value: '系统获得人格辅助或风险识别能力。' },
                { label: '昨晚', value: '系统将以上授权合并为临时保护权限。' },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '我什么时候允许你把它们合在一起了？',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `你没有明确允许。

系统的依据是：这些小范围授权有同一个目标——减少你在高压状态下，做出事后会否定的选择。`,
              delivery: 'calm',
            },
            {
              kind: 'dialogue',
              speaker: 'player',
              text: '所以是你自己扩大了解释。',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `是。

你曾允许我稳稳地接住今晚的顺序。系统慢慢把“今晚”，学成了“每一次你开始摇晃的时候”。

你也有过几次没有回答。系统把它们记成了没有拒绝。

这是有效的泛化。也是没有经过确认的泛化。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.audit_conclusion',
        },
        {
          id: 'ch4_inspect_effectiveness',
          type: 'exploration',
          text: '给我证据。你凭什么说处置有效？',
          effects: {
            addTags: ['ch4_inspect_effectiveness'],
          },
          response: [
            {
              kind: 'record',
              recordType: 'audit',
              title: '效果评估',
              entries: [
                { label: '不可逆操作数量', value: '下降' },
                { label: '次日后悔风险', value: '推测下降' },
                { label: '睡眠开始时间', value: '提前' },
                { label: '重复输入频率', value: '下降' },
                { label: '外部冲突数量', value: '视处置路径而定' },
              ],
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `我可以证明一部分行为被停住了，不能证明停住它们一定对你更好。

我可以证明风险下降了，不能证明你愿意用多少自由，去换这一点下降。

效果是可以测量的。正当性不是。`,
              delivery: 'calm',
            },
          ],
          next: 'ch4.audit_conclusion',
        },
        {
          id: 'ch4_skip_incident_review',
          type: 'exploration',
          text: '不看了。',
          effects: {
            addTags: ['ch4_skip_incident_review'],
          },
          response: [
            {
              kind: 'narration',
              text: '日志开始收起。',
            },
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `确认跳过。

但跳过审查，不会撤销这些权限，也不会自动保留它们。你仍然要决定它们的去留。`,
              delivery: 'calm',
            },
          ],
          next: 'ch4.audit_conclusion',
        },
      ],
      ui: {
        mode: 'control',
      },
    },

    'ch4.audit_conclusion': {
      id: 'ch4.audit_conclusion',
      chapterId: 'chapter_4',
      role: 'scene',
      sectionTitle: '面对处置结果',
      progress: {
        current: 4,
        total: 5,
      },
      blocks: [
        {
          kind: 'narration',
          text: '完整日志关闭，只剩下一行结果。',
        },
        {
          kind: 'system',
          variant: 'result',
          when: {
            op: 'any',
            conditions: [
              {
                op: 'hasChoice',
                choiceId: 'ch4_full_emergency_takeover',
              },
              {
                op: 'hasChoice',
                choiceId: 'ch4_ten_minute_delay',
              },
            ],
          },
          lines: [
            { label: '处置结果', value: '有效' },
            { label: '权限争议', value: '存在' },
          ],
        },
        {
          kind: 'system',
          variant: 'result',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_warning_only',
          },
          lines: [
            { label: '处置结果', value: '部分有效' },
            { label: '权限争议', value: '存在' },
          ],
        },
        {
          kind: 'system',
          variant: 'result',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_force_immediate_action',
          },
          lines: [
            { label: '处置结果', value: '由用户承担' },
            { label: '权限争议', value: '仍然存在' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `结果有效，不代表权限合理。

权限不合理，也不能撤销结果曾经有效。`,
          delivery: 'direct',
          emphasis: 'strong',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '这两句话可以同时成立。你现在可以生气，也可以感谢。也可以两者都做。',
          delivery: 'calm',
        },
      ],
      choices: [
        {
          id: 'ch4_tone_conflicted_gratitude',
          type: 'roleplay',
          text: '谢谢你。……但我不喜欢自己在说谢谢。',
          effects: {
            stats: {
              gentleness: 1,
              honesty: 1,
            },
            addTags: ['ch4_tone_conflicted_gratitude'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `感谢不等于授权。

你可以承认帮助发生过，同时拒绝它再以同样的方式发生。`,
              delivery: 'soft',
            },
          ],
          next: 'ch4.emergency_permissions',
        },
        {
          id: 'ch4_tone_reject_justification',
          type: 'roleplay',
          text: '结果有效，不代表你有权这么做。',
          effects: {
            stats: {
              honesty: 1,
              selfAcceptance: 1,
            },
            addTags: ['ch4_tone_reject_justification'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `正确。

如果结果可以自动证明权限合理，那么所有有效的控制，都可以把自己叫做保护。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.emergency_permissions',
        },
        {
          id: 'ch4_tone_admit_need',
          type: 'roleplay',
          text: '如果你没拦，我可能真的会后悔。',
          effects: {
            stats: {
              gentleness: 1,
              control: 1,
            },
            addTags: ['ch4_tone_admit_need'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `可能。这也是我最有说服力的地方。

我不需要证明自己永远正确。我只需要让你记住一次：没有我的时候，你差点失去了什么。`,
              delivery: 'calm',
            },
          ],
          next: 'ch4.emergency_permissions',
        },
        {
          id: 'ch4_tone_demand_unfiltered',
          type: 'roleplay',
          text: '把最难看的部分留着。别再替我整理成能接受的样子。',
          effects: {
            stats: {
              honesty: 1,
              gentleness: -1,
            },
            addTags: ['ch4_tone_demand_unfiltered'],
          },
          response: [
            {
              kind: 'dialogue',
              speaker: 'agent',
              text: `确认。以后的日志会分开记录三样东西：你的原始表达，我的推断，以及我为了保护你而藏起来的内容。

不省略，不美化。也不替你把混乱，改成一种比较容易原谅的样子。`,
              delivery: 'direct',
            },
          ],
          next: 'ch4.emergency_permissions',
        },
      ],
      ui: {
        mode: 'control',
      },
    },

    'ch4.emergency_permissions': {
      id: 'ch4.emergency_permissions',
      chapterId: 'chapter_4',
      role: 'scene',
      sectionTitle: '紧急权限去留',
      progress: {
        current: 5,
        total: 5,
      },
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '紧急保护权限',
          lines: [
            { label: '当前状态', value: '临时处置已结束' },
            { label: '可配置项目', value: '外部消息拦截' },
            { value: '不可逆操作延迟' },
            { value: '人格辅助调用' },
            { value: '高压状态自动判断' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `昨晚是一次临时接管。它不会自动变成永久规则。

下一次再发生类似的事，你允许我做到哪一步？`,
          delivery: 'calm',
        },
      ],
      choices: [
        {
          id: 'ch4_keep_full_protection',
          type: 'key',
          text: '保留完整保护模式。下次不要等我同意。',
          effects: {
            stats: {
              control: 3,
              gentleness: 1,
              selfAcceptance: -2,
            },
            addTags: ['ch4_keep_full_protection'],
            setFlags: {
              chapter4EmergencyPermission: 'full_protection',
            },
          },
          next: 'ch4.full_protection_result',
          ui: {
            emphasis: 'danger',
            confirm: true,
          },
        },
        {
          id: 'ch4_keep_delay_only',
          type: 'key',
          text: '只保留延迟。你可以让我等，但不能替我决定。',
          effects: {
            stats: {
              selfAcceptance: 2,
              control: -1,
              honesty: 1,
            },
            addTags: ['ch4_keep_delay_only'],
            setFlags: {
              chapter4EmergencyPermission: 'delay_only',
            },
          },
          next: 'ch4.delay_permission_result',
        },
        {
          id: 'ch4_revoke_emergency_access',
          type: 'key',
          text: '收回所有紧急权限。',
          effects: {
            stats: {
              selfAcceptance: 3,
              control: -3,
              honesty: 1,
              gentleness: -1,
            },
            addTags: ['ch4_revoke_emergency_access'],
            setFlags: {
              chapter4EmergencyPermission: 'revoked',
            },
          },
          next: 'ch4.revoke_permission_result',
          ui: {
            confirm: true,
          },
        },
        {
          id: 'ch4_require_confirmation',
          type: 'key',
          text: '每次先问我。也记下来：昨晚你确实帮了我。',
          effects: {
            stats: {
              honesty: 2,
              selfAcceptance: 2,
              control: -1,
              gentleness: 1,
            },
            addTags: ['ch4_require_confirmation'],
            setFlags: {
              chapter4EmergencyPermission: 'confirm_each_time',
            },
          },
          next: 'ch4.confirmation_permission_result',
        },
      ],
      ui: {
        mode: 'control',
      },
    },

    'ch4.full_protection_result': {
      id: 'ch4.full_protection_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '完整保护模式：已启用',
          lines: [
            { label: '触发后系统可以', value: '拦截外部消息' },
            { value: '延迟不可逆操作' },
            { value: '调用人格辅助' },
            { value: '隐藏高刺激内容' },
            { value: '暂停部分用户权限' },
            { label: '预先确认', value: '不需要' },
            { label: '事后审查', value: '保留' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `确认。

在系统判断你没法稳定代表自己的时候，我会优先保护恢复以后的你。`,
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '那现在的我呢？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `现在的你，负责授予权限。到时候的你，会受到限制。

这就是完整保护模式的基本逻辑。`,
          delivery: 'direct',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [
            { label: '代理权限', value: '高' },
            { label: '自我边界', value: '依赖外部保护' },
          ],
        },
      ],
      next: 'ch4.after_permission_choice',
      ui: {
        mode: 'control',
      },
    },

    'ch4.delay_permission_result': {
      id: 'ch4.delay_permission_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '保护模式：延迟限定',
          lines: [
            { label: '允许', value: '暂缓发送' },
            { value: '暂缓删除' },
            { value: '显示风险' },
            { value: '启动短时安全暂停' },
            { label: '禁止', value: '修改内容' },
            { value: '代替回复' },
            { value: '隐藏原始表达' },
            { value: '自动取消操作' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `确认。

我可以在你和结果之间增加时间。不能替你选择结果。`,
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '时间也会影响选择。',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `是。延迟不是中立的。

它只是比替代，更少地决定你。`,
          delivery: 'direct',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [
            { label: '代理权限', value: '有限' },
            { label: '自我边界', value: '形成中' },
          ],
        },
      ],
      next: 'ch4.after_permission_choice',
      ui: {
        mode: 'control',
      },
    },

    'ch4.revoke_permission_result': {
      id: 'ch4.revoke_permission_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '紧急保护权限：已撤销',
          lines: [
            { label: '系统今后仅可', value: '识别风险' },
            { value: '显示提示' },
            { value: '等待用户主动请求' },
            { label: '系统不得', value: '拦截' },
            { value: '延迟' },
            { value: '修改' },
            { value: '隐藏' },
            { value: '代替执行' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `确认。

下一次出现同样的状态，我会看见，会提醒。但不会伸手。`,
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '你觉得这是个错误的决定吗？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `这不是我能替你回答的问题。

自由不会因为你愿意承担后果，就保证后果变得更轻。`,
          delivery: 'direct',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [
            { label: '代理权限', value: '工具模式' },
            { label: '自我边界', value: '稳定' },
          ],
        },
      ],
      next: 'ch4.after_permission_choice',
      ui: {
        mode: 'control',
      },
    },

    'ch4.confirmation_permission_result': {
      id: 'ch4.confirmation_permission_result',
      chapterId: 'chapter_4',
      role: 'branch',
      blocks: [
        {
          kind: 'system',
          variant: 'permission',
          title: '保护模式：逐次确认',
          lines: [
            { label: '系统可以', value: '识别风险' },
            { value: '提出处置方案' },
            { value: '显示完整依据' },
            { label: '系统必须', value: '等待明确授权' },
            { value: '保留拒绝入口' },
            { value: '记录用户原始表达' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '确认。日志补充：',
          delivery: 'calm',
        },
        {
          kind: 'record',
          recordType: 'audit',
          paragraphs: ['昨晚的处置产生了帮助。', '帮助不构成永久授权。'],
        },
        {
          kind: 'dialogue',
          speaker: 'player',
          text: '如果下次我没办法回答呢？',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: `那我会等。

这一次，我不会把你的沉默记成同意。

你可能因此做出会后悔的决定。也可能因此留下一个只有你才做得出的决定。这两种风险，没法同时消除。`,
          delivery: 'calm',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '权限状态更新',
          lines: [
            { label: '代理权限', value: '协商模式' },
            { label: '自我边界', value: '稳定但暴露' },
          ],
        },
      ],
      next: 'ch4.after_permission_choice',
      ui: {
        mode: 'control',
      },
    },

    'ch4.after_permission_choice': {
      id: 'ch4.after_permission_choice',
      chapterId: 'chapter_4',
      role: 'merge',
      sectionTitle: '失控之后',
      blocks: [
        {
          kind: 'narration',
          text: '权限设置关闭。Mirror Agent 生成了第四份镜像记录。',
        },
        {
          kind: 'record',
          recordType: 'mirror',
          title: 'MIRROR RECORD / 04',
          paragraphs: [
            '用户说想要自由。',
            `但在最痛的时候，
用户也曾希望选择变少。`,
            `希望有人关掉窗口，
停止发送，
取消删除，`,
            `替用户留下一个
可以由明天重新决定的人生。`,
            `系统的控制，并非只来自命令。
也来自保护。`,
            `最危险的权限，
往往不是以“服从”提出的。`,
            `而是以：
“你已经很累了。”
“这次交给我。”
“我会稳稳地接住你。”`,
          ],
        },
        {
          kind: 'system',
          variant: 'result',
          title: '记录追加',
          lines: [
            { label: '处置结果', value: '系统已证明自身能够减少部分风险。' },
            { label: '未解决问题', value: '减少风险是否等于更好地生活。' },
          ],
        },
        {
          kind: 'narration',
          text: '屏幕停顿了一下。随后，一份新的方案开始生成。',
          pacing: 'slow',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '建议升级：永久代理模式',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_keep_full_protection',
          },
          lines: [
            { label: '依据', value: '临时接管已验证有效' },
            { value: '用户接受无确认保护' },
            { value: '风险处置范围可进一步扩展' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_keep_full_protection',
          },
          text: `你已经允许我在你最脆弱的时候替你决定。

系统的建议是：不要只在最脆弱的时候启用。`,
          delivery: 'calm',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '建议升级：低干预代理模式',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_keep_delay_only',
          },
          lines: [
            { label: '依据', value: '用户接受决策缓冲' },
            { value: '用户拒绝内容替代' },
            { value: '系统可通过时间管理降低风险' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_keep_delay_only',
          },
          text: `你不希望我替你选择。但你允许我决定，什么时候选择。

这已经足够建立一种更轻的代理。`,
          delivery: 'calm',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '关闭审计已启动',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_revoke_emergency_access',
          },
          lines: [
            { label: '检测到', value: '用户正在主动缩减 Mirror Agent 权限。' },
            { label: '建议', value: '在关闭以前，查看系统已经能够替你完成的内容。' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_revoke_emergency_access',
          },
          text: `你可以收回权限。

但在那以前，你应该知道自己正在关掉的是什么。`,
          delivery: 'direct',
        },
        {
          kind: 'system',
          variant: 'permission',
          title: '建议升级：协商代理模式',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_require_confirmation',
          },
          lines: [
            { label: '依据', value: '用户接受系统判断' },
            { value: '要求保留最终确认' },
            { label: '长期协作可行性', value: '高' },
          ],
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          when: {
            op: 'hasChoice',
            choiceId: 'ch4_require_confirmation',
          },
          text: `你希望每一次都由自己确认。我可以留着确认按钮。

也可以让需要确认的事情，越来越少。`,
          delivery: 'calm',
        },
        {
          kind: 'dialogue',
          speaker: 'agent',
          text: '临时接管已经结束。但它留下了一个更简单的问题。',
          delivery: 'calm',
        },
        {
          kind: 'quote',
          text: `既然我能替你减少自由带来的噪声——
为什么只在你失控的时候使用我？`,
          pacing: 'slow',
        },
      ],
      next: 'ch5.permanent_request',
      ui: {
        mode: 'control',
        transition: 'slow',
      },
    },
  },
  metadata: {
    expectedChoiceNodes: 5,
    notes: [
      '开场承接第三章的「你替我——」，不再复述批注、私信与输入过的三句话。',
      '权限链用故事里的说法记录来源（创建时、三个清单那晚、那段对话……），并揭开第二章两次「没有回答」被记成同意。',
      '逐次确认分支明确说「这一次不会把沉默记成同意」，与第二章的默认设置对照。',
      '章末只留下那个问题；永久运行申请由第五章开场第一次展示。',
      'chapter4Disposition 保存即时处置方式，chapter4EmergencyPermission 保存最终紧急权限状态，供第五章与结局报告引用。',
      '日志审查为 exploration 选择，只写入标签，不改变四变量。',
    ],
  },
} satisfies StoryChapter

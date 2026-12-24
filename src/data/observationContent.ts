/**
 * 实时日志与结局附录的文案（N01 / N02）。
 *
 * 源稿：story-source/09-interface-copy.md §3–§4。
 * 花括号是占位，由 utils/observation/describe.ts 填入。
 */
export const observationLogContent = {
  title: '实时日志',
  started: '{clock}　记录开始。',
  resumed: '{clock}　记录恢复。',
  lingering: '停顿 {seconds} 秒。',
  approached: '靠近第 {index} 项。未选择。',
  released: '按下第 {index} 项，又松开。',
  chosen: '第 {index} 项。用时 {seconds} 秒。',
  sealed: '已写下一条预判。',
  predictedHit: '与预判一致。',
  predictedMiss: '与预判不符。',
  skipped: '跳过 {count} 段。',
  lookback: '回看。',
  away: '离开 {seconds} 秒。未作推断。',
  unfolded: '展开了被收起的选项。',
  shift: '{label}：{value}',
}

export const appendixContent = {
  title: '附录：未被询问的记录',
  intro: [
    '以下内容没有出现在任何一次提问里。',
    '它们只在这台设备上计算，没有上传。重新初始化时会清除。',
  ],
  presence: '你在 {clock} 打开我，停留了大约 {minutes} 分钟。',
  longest: '停得最久的一次，是 {seconds} 秒。之后你选了：',
  held: '有一项你按下过，又松开了：',
  approached: '有一项你靠近过 {times} 次，没有选：',
  predictions: '从 YOU_v2.0 出现以后，我在你每次选择以前写下一个答案。{total} 次里，对了 {hits} 次。',
  predictionsHigh: '这不证明我认识你。只说明你最近很一致。',
  predictionsMiddle: '没有对的那几次，我没有修改记录。',
  predictionsLow: '剩下的那些，我没有模型。',
  skipped: '你跳过了 {count} 段。我没有再念一遍。',
  away: '你离开过大约 {minutes} 分钟。那段时间没有记录。',
}

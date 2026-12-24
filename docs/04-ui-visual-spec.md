# 《镜中代理》UI 与视觉效果文档

版本：v0.1  
目标：定义项目的视觉方向、页面效果、字体、图标库、素材清单和 UI 细节。

更新：2026-07-28 完成一次文档一致性整理，与仓库实际结构对齐。
更新：2026-12-24 v0.2 重做了界面与视觉（见 `docs/07-upgrade-report.md`），§3.2、§4、§5、§7、§11 已改写。

---

## 1. 视觉方向

关键词：

- 极简
- 暗色
- 安静
- AI 终端感
- 心理咨询室
- 镜面反射
- 微弱蓝白光
- 数据回声
- 孤独但不压抑

一句话视觉目标：

> 像在深夜打开一个过于理解你的 AI 系统，而不是进入一个花哨的赛博朋克游戏。

---

## 2. 视觉禁区

避免：

- 高饱和霓虹灯；
- 大面积紫红赛博朋克风；
- 复杂 UI 框架质感；
- 过多玻璃拟态；
- 过度闪烁、故障风；
- 图片里出现 AI 生成的乱码文字；
- 过度恐怖化、惊吓化。

这个游戏需要“安静地刺痛”，不是“强行震撼”。

---

## 3. 推荐技术与资源

### 3.1 图标库

推荐：`lucide-react`

理由：

- 线性图标，克制；
- 适合 AI 终端、系统面板、心理报告；
- React 使用方便；
- 图标风格统一；
- 不需要引入大型 UI 框架。

可用图标方向：

| 场景 | 图标方向 |
|---|---|
| 开始页 | Bot, ScanFace, Sparkles |
| AI 状态 | Activity, Shield, Eye, SlidersHorizontal |
| 章节 | Terminal, MessageCircle, Brain, AlertTriangle |
| 结局 | FileText, Copy, RotateCcw |

使用原则：

- 每个页面最多 1–3 个图标；
- 图标只辅助氛围，不承担主要叙事；
- 不要把界面做成图标导航应用。

---

### 3.2 字体

字体随包发布，只含用到的字，三款各有分工：

| 字体 | 谁在说话 |
|---|---|
| 思源宋体 `Mirror Serif` | 叙述者、玩家、引语、标题 |
| 思源黑体 `Mirror Sans` | Mirror Agent、系统、界面控件 |
| Libre Caslon Display `Mirror Display` | 只用于「Mirror Agent」这个名字 |

不使用等宽字体，不拉开字距。加载完成前用系统宋体／黑体顶上（`font-display: swap`）。

---

## 4. 色彩系统

### 4.1 基础色

定义在 `src/styles/base.css`：

| 变量 | 值 | 用途 |
|---|---|---|
| `--night` / `--night-raised` | `#05070b` / `#0b1018` | 底色／浮层 |
| `--text` / `--text-soft` / `--text-faint` | `#e2e9f3` / `#b1bccd` / `#909db1` | 三级文字，都不低于 AA |
| `--line` / `--line-strong` | 蓝灰 16% / 34% | 边线 |
| `--edge` | `#cfe0ff` | 唯一的强调色：镜框右缘那道光 |
| `--warn` | `#e0a596` | 第四章与危险选项 |

`--edge` 只用在「此刻有反应的边」上：指着的选项、主按钮、镜框。按钮的反应方式只有一种 ——
右缘亮起来。不发光、不放大、不位移。

### 4.2 使用原则

- 背景接近黑，但不要纯黑；
- 正文使用浅灰白，避免刺眼纯白；
- 强调色使用低饱和蓝白；
- 第四章可以短暂使用 warning / danger 色，但不要大面积红色；
- 结局页根据结局可以有轻微色彩倾向，但整体仍保持统一。

---

## 5. 页面视觉设计

### 5.1 StartPage

#### 情绪

安静、神秘、邀请进入实验。

#### 构图

左侧是标题与按钮，右侧是房间里那面镜子，镜子里站着一个还没有脸的轮廓。
中文标题带一段向下淡出的倒影。人像的位置由 `useCoverRegion` 按背景图的裁切实时换算，
任何窗口比例下都站在镜框里。移动端文字移到下半屏。

启动遮罩显示期间，开始页的文字先不出现，同一个标题不在屏幕上说两遍。

#### 动效

- 页面轻微淡入；
- 按钮 hover 时边框和背景微亮；
- 背景光晕缓慢移动，可选；
- 不要强烈粒子动画。

---

### 5.2 GamePage

#### 情绪

像在和一个 AI 系统进行私密对话。

#### 布局

见 `docs/03-interaction-design.md` §5.1。正文没有底板，直接压在变暗的房间上；
右侧的镜子是唯一有边框的东西。

#### 文本样式

- 正文 18px、行高 1.95，最长约 35 个汉字；「大」字号为 21px；
- 剧本里的空行只留一小段间距；
- 同一个人连着说话只标一次名字；
- 正在读的一段最亮，读过的退到 66%，整页读完后全部恢复；
- 旁白与引语用宋体，Mirror Agent 用黑体并在左侧带一条细线。

#### 选项

单列全宽，接在正文后面。指着、聚焦或按住时右缘亮起。

---

### 5.3 AI 状态面板

#### 情绪

像系统日志，不像游戏数值面板。

#### 内容

镜子下方的四行：标签在左，状态文案在右，与实时日志相连。没有图标、英文副标和底板。
状态变化时文字短暂亮一下再落定。文案统一收在四字以内，两列才对得齐。

---

### 5.4 EndingPage

#### 情绪

仪式感、总结、余韵。

#### 元素

- 结局标题
- 结局正文
- AI 镜像报告
- 四个变量描述
- 复制报告按钮
- 重新初始化按钮

页面上不出现变量裸数字、规则 ID 或节点／选项 ID。
这些只在控制台打印一次（`utils/story/endingSummaryLog.ts`），供开发核对。

#### 构图

桌面端左侧是始终站在原处的肖像，右侧是一条正常滚动的长文：
标题 → 正文 → 镜像报告 → 状态摘要 → 授权记录 → 附录 → 操作按钮。
不再有内部滚动的面板。移动端肖像在最上方，其余单列。

#### 动效

- 结局标题慢速淡入；
- 镜像报告可以像系统生成一样逐段出现；
- 不要烟花、强特效。

---

## 6. 背景图与插画清单

本节保留生成背景图时的画面方向与提示词。素材已经生成完毕，实际文件位置与场景映射见 `docs/05-assets-map.md` §3，本节不重复维护路径。

第一版共 7 个视觉场景，桌面与移动各 7 张：开始页成稿、序章，以及第一至第五章／结局。

素材若以 PNG 出稿，用 `npm run assets:convert` 在同一目录转成 WebP（quality 100，只转格式不做任何视觉处理），
转换后自行删除或移出仓库；用法见 `docs/05-assets-map.md` §3.0.1。

建议尺寸：

- 横图：1920×1080，用于桌面背景；
- 可另裁竖图：1080×1920，用于移动端；
- 格式：WebP；
- 文件大小：尽量控制在 300KB–800KB / 张。

| 文件名建议 | 用途 | 画面方向 |
|---|---|---|
| `bg-prologue.webp` | 序章 | 与开始页同一个房间，但画面里没有任何海报文字 |
| `bg-efficiency.webp` | 第一章 | 桌面、待办、散落计划、冷色屏幕光 |
| `bg-relationship.webp` | 第二章 | 手机聊天界面光影，但不要出现可读文字 |
| `bg-perfect-self.webp` | 第三章 | 镜中另一个更清晰、更完美的人影 |
| `bg-control.webp` | 第四章 | 系统警告氛围，暗红低光，选择被收窄 |
| `bg-ending.webp` | 结局页 | 人站在巨大镜面前，镜中是数据化轮廓 |

### 6.1 通用绘图提示词方向

英文提示词：

```txt
dark minimal sci-fi room, quiet psychological atmosphere, glowing AI terminal, mirror reflection, soft blue white light, cinematic, lonely, introspective, subtle grain, no text, no logo, no readable words
```

中文提示词：

```txt
暗色极简科幻房间，安静的心理咨询氛围，微弱蓝白光，发光的 AI 终端，镜面反射，孤独、内省、电影感、轻微颗粒感，不要文字，不要 logo，不要可读字符
```

### 6.2 各章差异提示

第一章：

```txt
messy desk, unfinished todo lists, calendar blocks, quiet blue monitor light, feeling of procrastination and self-optimization, no readable text
```

第二章：

```txt
blurred phone chat interface glow, lonely night, relationship anxiety, soft reflection on glass, no readable text
```

第三章：

```txt
a person facing a mirror, the reflection looks calmer and more optimized, subtle AI data lines, quiet and unsettling, no readable text
```

第四章：

```txt
AI safety mode, narrowed choices, dark interface warning atmosphere, restrained red low light, not horror, no readable text
```

第五章 / 结局：

```txt
large dark mirror, human silhouette, data-like reflection, quiet existential atmosphere, soft blue light, no readable text
```

---

## 7. UI 组件规范

### 7.1 Button

类型：

- Primary：主要行动
- Secondary：次要行动
- Choice：剧情选项

基本规则：

- 高度不低于 44px；
- 圆角统一 3px（`--corner`）：玻璃是直角的，只磨掉一点边；浮层 6px；
- 边框细；
- hover/focus 有明显但克制的反馈；
- disabled 状态不应完全不可读。

---

### 7.2 镜中人

一尊由约两万个点组成的胸像（WebGL），全局只有一块画布，换页时它走过去，不重新出现。
外观只由状态推导（`src/utils/mirror/mirrorTraits.ts`），玩家看不到数字，但看得到它变成了什么样子：

| 状态 | 外观 |
|---|---|
| 已做选择数 | 从一团点逐渐长出完整的脸 |
| 温柔度 | 冷光 → 暖光 |
| 诚实度 | 明暗越来越分明 |
| 控制欲 | 点从自由散布被排成扫描线；从跟在你后面转头，变成先你一步看向它预判的选项 |
| 自我接纳 | 有多少点不肯待在轮廓里 |
| 失控模式 | 右侧一道暗红的光 |
| 指着「关闭」 | 眼睛闭上，扫描线散开；移开就收回 |

十一个结局各有一张肖像。拿不到 WebGL 时只是少一尊人像；
跟不上时先降分辨率，再减点数，最后停成静帧。

---

### 7.3 Status Item

用于 AI 状态面板。

结构：

```txt
小标签：状态值
辅助解释，可选
```

示例：

```txt
权限：代理倾向上升
系统开始优先给出代替性建议。
```

---

### 7.4 Stat Summary

结局页展示四个变量。

不要只显示：

```txt
control: 8
```

应显示：

```txt
[图标] 权限  建议模式  ▬▬▬──
```

三个要求：

- 标签、状态文案与图标都与剧情页的 AI 状态面板一致，读同一份映射
  （`src/utils/aiStatus.ts`）——玩家在通关那一刻看到的词，和他一路上看到的是同一批词；
- 那排点画的是**第几档**（共五档），不是变量值：变量没有上下限，
  也就没有可以归一化的量程，更不是百分比；
- 点是纯视觉，`aria-hidden`；右边的状态文案已经把同一件事说完整了。

---

## 8. 动效规范

### 8.1 可用动效

- fade in / fade out
- 轻微 translateY
- 打字机效果
- 背景光晕缓慢移动
- 状态面板轻微刷新感

### 8.2 禁用或慎用动效

- 强烈闪烁
- 大幅缩放
- 快速旋转
- 高频 glitch
- 大面积粒子
- 阻碍阅读的动画

### 8.3 时长建议

| 动效 | 时长 |
|---|---:|
| 按钮 hover | 120–180ms |
| 页面淡入 | 250–400ms |
| 章节切换 | 200–350ms |
| 打字机单字间隔 | 18–35ms |
| 状态刷新 | 150–250ms |

---

## 9. 响应式规则

断点建议：

```css
@media (max-width: 768px) {
  /* 移动端单列 */
}
```

移动端要求：

- 页面左右 padding 至少 16px；
- 选项全宽；
- 字体大小不小于 16px；
- 状态面板不抢首屏；
- 背景图必须有遮罩；
- 不出现横向滚动。

---

## 10. 页面 UI 效果图生成建议

已生成的 mockup 见 `design/ui-mockups/`，清单在 `docs/05-assets-map.md` §2。本节保留生成方法，供后续补图使用。

建议覆盖以下页面：

1. StartPage 桌面版
2. StartPage 移动版
3. GamePage 桌面版
4. GamePage 移动版
5. EndingPage 桌面版
6. EndingPage 移动版

Mockup 风格提示词：

```txt
minimal dark web game UI, interactive narrative game, AI terminal aesthetic, psychological quiet atmosphere, Chinese text layout placeholders, glass panel, soft blue white accent, clean typography, no cyberpunk neon, high readability, desktop web layout
```

注意：

- UI 效果图可以有占位文字；
- 背景图不要生成可读文字：它们是正文底下的氛围图，出现文字会和剧情打架；
- 页面截图可先作为参考，不必 100% 还原；
- 开发时应优先保证可读性，而不是完全复刻 AI 图。

---

## 11. CSS 结构建议

```txt
src/styles/
  global.css     入口，只有 @import，顺序即层叠顺序
  base.css       字体、变量、重置
  scene.css      背景层与人像画布
  controls.css   按钮、选项
  blocks.css     剧情文本块
  start.css / game.css / ending.css
  overlay.css    设置、回看、档案、肖像卡
```

---

## 12. 视觉验收标准

- 截图看起来像一个完整作品，而不是默认网页；
- 文字长时间阅读不累；
- 背景图不影响正文可读性；
- 开始页有进入实验的吸引力；
- 结局页有仪式感和分享价值；
- 移动端可以顺畅完成完整流程；
- UI 克制，不喧宾夺主。

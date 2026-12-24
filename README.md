# MirrorAgent

网页互动叙事游戏《镜中代理 / Mirror Agent》。

你创造了一个 AI。后来，它开始创造你。

在线试玩：<https://jieyingze.github.io/MirrorAgent/>

## 项目定位

《镜中代理》是一款 AI 心理寓言型网页互动叙事游戏。玩家通过一系列选择训练自己的 AI 代理，最终得到一份“AI 镜像报告”和对应结局。

第一版目标：

- Web 端运行
- GitHub Pages 静态部署
- 不接真实 AI API
- 剧情、选择、结局全部使用本地数据
- 10–15 分钟可完整通关

## 技术栈

- Vite
- React
- TypeScript
- CSS
- lucide-react

## 文档

开发前请先阅读：

```txt
CLAUDE.md                            项目工作说明
docs/00-task-progress.md             任务进度与验收标准
docs/01-requirements.md              需求文档
docs/02-game-design.md               游戏设计文档
docs/03-interaction-design.md        交互设计文档
docs/04-ui-visual-spec.md            UI 与视觉效果文档
docs/05-assets-map.md                素材位置、背景图与音频映射
docs/06-story-ending-data-format.md  剧情与结局数据格式
docs/07-upgrade-report.md            v0.2 升级说明与前后对比
docs/08-script-revision.md           v0.3 剧本修订说明
```

剧情源稿在 `story-source/`：`00`–`07` 是已确认的正式剧情源稿，`08-ending-rules.md` 是结局规则的权威来源，`09-interface-copy.md` 是日志、附录等界面文案的源稿。运行时数据由这些源稿转换而来。

## 本地开发

```bash
npm install
```

```bash
npm run dev
```

## 验证

```bash
npx tsc -b
```

```bash
npm run build
```

```bash
npm test
```

```bash
npm run validate:story
```

`npm run validate:story` 会检查剧情图结构、结局规则与理论占比数据。项目当前没有配置 lint。

## 部署

线上地址：<https://jieyingze.github.io/MirrorAgent/>

push 到 `main` 后由 `.github/workflows/deploy.yml` 自动发布：安装依赖 → `validate:story` → `test` → `build` → 上传 `dist` 作为 Pages artifact → 部署到 GitHub Pages。也可以在 Actions 页面手动触发（`workflow_dispatch`）。仓库 Settings → Pages 的 Source 需要保持 `GitHub Actions`。

站点挂在仓库名子路径下，所以 `vite.config.ts` 的 `base` 是 `/MirrorAgent/`：`npm run build` 和 `npm run preview` 都走这个前缀，`npm run dev` 仍在根路径。`public/audio/` 的文件不经过 Vite 处理，运行时由 `src/utils/audio/audioPaths.ts` 拼 `import.meta.env.BASE_URL`。改仓库名或换域名时，`base` 要跟着改。

## 肖像卡上的二维码

结局页「生成肖像卡」右下角的二维码默认指向当前页面所在的游戏首页，部署到哪里就指向哪里。

页面被嵌在别人的框架里时（例如 claude.ai 的 artifact），浏览器读不到外层的真实地址，需要构建时指定：

```bash
VITE_SHARE_URL=https://example.com/your-link npm run build
```

嵌在框架里又没有指定时，肖像卡上不画二维码。

## 素材生成

```bash
npm run assets:fonts
```

重新裁切随包字体。**改动剧情或界面文案之后必须运行**，漏字时 `npm test` 会失败并列出缺的字。首次运行会下载源字体到 `.cache/fonts`。

```bash
npm run assets:mirror
```

重新烘焙镜中人的点云；只有改了 `scripts/mirror/headField.ts` 才需要。

## 素材转换

仓库只提交运行时用的 WebP。素材如果以 PNG 出稿，在同一目录转成 WebP，再自行删除或移出仓库：

```bash
npm run assets:convert -- src/assets/backgrounds/desktop/bg-prologue.png
```

默认输出到源文件所在目录的同名 `.webp`，quality 100，只转格式不做任何视觉处理。

## 目录结构

```txt
src/
  assets/               backgrounds/、fonts/（子集）、mirror/（点云）
  components/story/     文本块渲染、选项、按住确认
  components/mirror/    镜中人：WebGL 渲染与动画
  components/overlay/   设置、回看、镜像档案
  components/visual/    场景背景层
  data/story/           manifest、chapters、endings、rules
  data/visualScenes.ts  背景资源与场景调校
  hooks/                阅读节奏、跟随滚动、观察记录
  pages/                Start / ChapterCard / Game / Ending / DataError
  styles/               global.css 为入口，其余按页面与职责拆分
  types/                game.ts、story.ts、visual.ts
  utils/story/          剧情引擎、演出、回看
  utils/observation/    观察记录与系统预判
  utils/mirror/         状态 → 镜中人外观
public/audio/           bgm/ 与 sfx/
credits/                音频与字体的来源、授权
scripts/                validate-story.ts、bake-mirror.ts、subset-fonts.mjs 等
tests/                  vitest 用例
story-source/           已确认剧情源稿
design/ui-mockups/      UI 参考图，不参与打包
docs/                   00–07
```

## 开发原则

- 优先完成完整体验，再打磨视觉和动画。
- 不要把剧情硬编码在组件里；剧情一律来自 `src/data/story/`。
- 不要在前端暴露任何 API Key。
- 文案保持克制、安静、心理寓言感。
- 音频是增强项：BGM 与静音控制为 P1，普通音效为 P2，失败时降级为无声。

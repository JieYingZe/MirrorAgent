import type { ImageRegion, ImageSceneKey, SceneKey, SceneVisual } from '../types/visual'

import bgPrologueDesktop from '../assets/backgrounds/desktop/bg-prologue.webp'
import bgEfficiencyDesktop from '../assets/backgrounds/desktop/bg-efficiency.webp'
import bgRelationshipDesktop from '../assets/backgrounds/desktop/bg-relationship.webp'
import bgPerfectSelfDesktop from '../assets/backgrounds/desktop/bg-perfect-self.webp'
import bgControlDesktop from '../assets/backgrounds/desktop/bg-control.webp'
import bgEndingDesktop from '../assets/backgrounds/desktop/bg-ending.webp'

import bgPrologueMobile from '../assets/backgrounds/mobile/bg-prologue-mobile.webp'
import bgEfficiencyMobile from '../assets/backgrounds/mobile/bg-efficiency-mobile.webp'
import bgRelationshipMobile from '../assets/backgrounds/mobile/bg-relationship-mobile.webp'
import bgPerfectSelfMobile from '../assets/backgrounds/mobile/bg-perfect-self-mobile.webp'
import bgControlMobile from '../assets/backgrounds/mobile/bg-control-mobile.webp'
import bgEndingMobile from '../assets/backgrounds/mobile/bg-ending-mobile.webp'

/**
 * 背景资源与调校参数（V02）。
 *
 * 全项目唯一维护背景图路径的地方，页面和组件都不再各自 import 图片。
 * 资源清单见 docs/05-assets-map.md §3，章节 → 场景键的映射来自
 * src/data/story/manifest.ts 的 `backgroundKey`，解析规则见 utils/visualScene.ts。
 *
 * 桌面图 1672×941，移动图 941×1672；由 `<picture>` 按断点二选一下载，
 * 不会一次性加载全部十二张。
 */

/** 必须与 styles/scene.css 里的移动端断点一致，否则会下错图。 */
export const MOBILE_SCENE_MEDIA = '(max-width: 768px)'

/** 视口比桌面图更窄时只会横向裁剪，横向百分比决定保留哪一侧。 */
const SCENE_VISUALS: Record<ImageSceneKey, SceneVisual> = {
  start: {
    key: 'start',
    /*
      与序章是同一个房间、同一张图（V04）。

      原来的开始页是一张含标题与宣传语的成稿，只能整张 contain 显示，
      文字既不清晰也读不到。现在标题是真正的 DOM 文字，
      图片只负责那面镜子，镜中人就站在里面。成稿移到了 design/ui-mockups/。
    */
    desktopSrc: bgPrologueDesktop,
    mobileSrc: bgPrologueMobile,
    desktop: { objectPosition: '100% 50%', opacity: 1 },
    mobile: { objectPosition: '50% 50%', opacity: 1 },
    description: '开始页：暗房中的一面镜子',
  },
  prologue: {
    key: 'prologue',
    desktopSrc: bgPrologueDesktop,
    mobileSrc: bgPrologueMobile,
    // 与开始页同一个房间，但画面里没有海报标题，可以正常压在正文底下。
    // 主体（发光终端）在右侧，左边整片留白正好留给剧情阅读区。
    desktop: { objectPosition: '56% 50%', opacity: 0.95 },
    mobile: { objectPosition: '50% 42%', opacity: 0.6 },
    description: '序章：暗房中的发光终端，无海报文字',
  },
  efficiency: {
    key: 'efficiency',
    desktopSrc: bgEfficiencyDesktop,
    mobileSrc: bgEfficiencyMobile,
    desktop: { objectPosition: '58% 50%', opacity: 0.95 },
    mobile: { objectPosition: '50% 58%', opacity: 0.6 },
    description: '深夜书桌与散落的计划表',
  },
  relationship: {
    key: 'relationship',
    desktopSrc: bgRelationshipDesktop,
    mobileSrc: bgRelationshipMobile,
    desktop: { objectPosition: '56% 50%', opacity: 0.95 },
    mobile: { objectPosition: '50% 55%', opacity: 0.6 },
    description: '夜里亮着的聊天界面光影',
  },
  perfect_self: {
    key: 'perfect_self',
    desktopSrc: bgPerfectSelfDesktop,
    mobileSrc: bgPerfectSelfMobile,
    desktop: { objectPosition: '54% 50%', opacity: 0.95 },
    mobile: { objectPosition: '50% 50%', opacity: 0.6 },
    description: '镜中更清晰的另一个自己',
  },
  control: {
    key: 'control',
    desktopSrc: bgControlDesktop,
    mobileSrc: bgControlMobile,
    // 第四章只允许克制的 warning 倾向：图里本来就只有一点暗红光，
    // 这里不额外叠红，只把整体压得更暗一点。
    desktop: { objectPosition: '52% 50%', opacity: 0.9 },
    mobile: { objectPosition: '50% 50%', opacity: 0.55 },
    description: '玻璃隔间与受限的低光警示',
  },
  ending: {
    key: 'ending',
    desktopSrc: bgEndingDesktop,
    mobileSrc: bgEndingMobile,
    desktop: { objectPosition: '50% 50%', opacity: 0.95 },
    mobile: { objectPosition: '50% 52%', opacity: 0.6 },
    description: '人站在巨大镜面前，镜中是数据化轮廓',
  },
}

/** 开始页那面镜子在图里的位置：镜中人站在这里。position 与上面的 objectPosition 一致。 */
export const START_MIRROR_REGIONS: Record<'desktop' | 'mobile', ImageRegion> = {
  desktop: {
    image: { width: 1672, height: 941 },
    position: { x: 1, y: 0.5 },
    box: { x: 1060, y: 170, width: 440, height: 740 },
  },
  mobile: {
    image: { width: 941, height: 1672 },
    position: { x: 0.5, y: 0.5 },
    box: { x: 560, y: 210, width: 330, height: 560 },
  },
}

/** 没有图片资源的场景（`fallback`）返回 null，由调用方只渲染渐变层。 */
export function getSceneVisual(key: SceneKey): SceneVisual | null {
  return key === 'fallback' ? null : SCENE_VISUALS[key]
}

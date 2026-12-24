import { describe, expect, it } from 'vitest'
import { endingManifest } from '../src/data/story/endings/manifest'
import { START_MIRROR_REGIONS } from '../src/data/visualScenes'
import { resolveCoverRegion } from '../src/hooks/useCoverRegion'
import type { FigureFrame } from '../src/utils/mirror/figures'
import { composeFigures } from '../src/utils/mirror/figures'
import type { MirrorSituation, MirrorTraits } from '../src/utils/mirror/mirrorTraits'
import { deriveMirrorTraits } from '../src/utils/mirror/mirrorTraits'

/** 镜中人的外观只由状态推导：同样的状态必须得到同样的样子，参数也不能越界。 */
const situation = (overrides: Partial<MirrorSituation> = {}): MirrorSituation => ({
  surface: 'game',
  stats: { gentleness: 4, honesty: 4, control: 4, selfAcceptance: 4 },
  choiceCount: 10,
  chapterOrder: 2,
  ...overrides,
})

const withStats = (stats: Partial<MirrorSituation['stats']>) =>
  deriveMirrorTraits(situation({ stats: { ...situation().stats, ...stats } }))

const UNIT_KEYS = [
  'formation',
  'order',
  'drift',
  'warmth',
  'clarity',
  'gaze',
  'alert',
  'dissolve',
  'intensity',
] as const satisfies ReadonlyArray<keyof MirrorTraits>

describe('deriveMirrorTraits', () => {
  it('四个变量各自只推动自己负责的外观', () => {
    expect(withStats({ gentleness: 9 }).warmth).toBeGreaterThan(withStats({ gentleness: 0 }).warmth)
    expect(withStats({ honesty: 9 }).clarity).toBeGreaterThan(withStats({ honesty: 0 }).clarity)
    expect(withStats({ control: 9 }).order).toBeGreaterThan(withStats({ control: 0 }).order)
    expect(withStats({ selfAcceptance: 9 }).drift).toBeGreaterThan(withStats({ selfAcceptance: 0 }).drift)
  })

  it('控制欲低时它迟于玩家，控制欲高时它先于玩家', () => {
    expect(withStats({ control: -2 }).lead).toBeLessThan(0)
    expect(withStats({ control: 10 }).lead).toBeGreaterThan(0)
  })

  it('选择越多，脸越完整', () => {
    const formation = (choiceCount: number) => deriveMirrorTraits(situation({ choiceCount })).formation

    expect(formation(0)).toBeLessThan(formation(8))
    expect(formation(8)).toBeLessThan(formation(17))
    expect(formation(40)).toBe(1)
  })

  it('第三章以前它不看人', () => {
    expect(deriveMirrorTraits(situation({ chapterOrder: 2 })).gaze).toBe(0)
    expect(deriveMirrorTraits(situation({ chapterOrder: 3 })).gaze).toBeGreaterThan(0)
  })

  it('失控模式亮起警示光，absent 让镜子空着', () => {
    expect(deriveMirrorTraits(situation({ mode: 'control' })).alert).toBe(1)
    expect(deriveMirrorTraits(situation({ hint: 'absent' })).intensity).toBe(0)
  })

  it('指着「关闭」时只是预兆，按下之后才完全兑现', () => {
    const pointed = deriveMirrorTraits(situation({ finalChoice: 'close_agent', previewing: true }))
    const pressed = deriveMirrorTraits(situation({ finalChoice: 'close_agent' }))

    expect(pointed.dissolve).toBeGreaterThan(0)
    expect(pressed.dissolve).toBeGreaterThan(pointed.dissolve)
  })

  it('十一个结局的肖像互不相同，参数都在 0–1 之间', () => {
    const portraits = endingManifest.order.map((ending) =>
      deriveMirrorTraits(situation({ surface: 'ending', ending, choiceCount: 20, chapterOrder: 5 })),
    )

    expect(new Set(portraits.map((traits) => JSON.stringify(traits))).size).toBe(endingManifest.order.length)

    for (const traits of portraits) {
      for (const key of UNIT_KEYS) {
        expect(traits[key]).toBeGreaterThanOrEqual(0)
        expect(traits[key]).toBeLessThanOrEqual(1)
      }
    }
  })

  it('变量出现非法值时不产生 NaN', () => {
    const traits = withStats({ gentleness: Number.NaN, control: Number.POSITIVE_INFINITY })

    for (const key of UNIT_KEYS) expect(Number.isFinite(traits[key])).toBe(true)
  })
})

describe('composeFigures', () => {
  const frame = (overrides: Partial<FigureFrame> = {}): FigureFrame => ({
    centerX: 0.5,
    centerY: 0,
    halfHeight: 0.6,
    halfWidth: 0.28,
    aspect: 1.6,
    yaw: 0.1,
    pitch: 0,
    roll: 0,
    pulse: 0,
    doubleAmount: 1,
    ...overrides,
  })

  it('平时只有一尊人像', () => {
    expect(composeFigures(deriveMirrorTraits(situation()), frame())).toHaveLength(1)
  })

  it.each(['other', 'beside'] as const)('%s：两尊人像的中心都在框内，且左右对称', (hint) => {
    const area = frame()
    const [left, right] = composeFigures(deriveMirrorTraits(situation({ hint })), area)

    expect(left.centerX).toBeLessThan(area.centerX)
    expect(right.centerX).toBeGreaterThan(area.centerX)
    expect(left.centerX).toBeGreaterThan(area.centerX - area.halfWidth)
    expect(right.centerX).toBeLessThan(area.centerX + area.halfWidth)
    expect(left.centerX + right.centerX).toBeCloseTo(area.centerX * 2)
  })

  it('镜像困局的两张脸朝向相反', () => {
    const traits = deriveMirrorTraits(situation({ surface: 'ending', ending: 'mirror_trap' }))
    const [left, right] = composeFigures(traits, frame({ yaw: 0 }))

    expect(left.yaw).toBeGreaterThan(0)
    expect(right.yaw).toBeLessThan(0)
  })

  it('背影结局不跟随玩家转身', () => {
    const traits = deriveMirrorTraits(situation({ surface: 'ending', ending: 'silent_delegation' }))
    const yaws = [-1, 0, 1].map((yaw) => composeFigures(traits, frame({ yaw }))[0].yaw)

    expect(new Set(yaws).size).toBe(1)
  })
})

describe('resolveCoverRegion', () => {
  it('与 object-fit: cover 的裁切一致：原尺寸时就是原位置', () => {
    const { image, box } = START_MIRROR_REGIONS.desktop

    expect(resolveCoverRegion(START_MIRROR_REGIONS.desktop, image.width, image.height)).toEqual({
      left: box.x,
      top: box.y,
      width: box.width,
      height: box.height,
    })
  })

  it('窗口变高时按高度放大，锚点一侧不动', () => {
    const region = { image: { width: 100, height: 100 }, position: { x: 1, y: 0.5 }, box: { x: 80, y: 0, width: 20, height: 100 } }

    expect(resolveCoverRegion(region, 100, 200)).toEqual({ left: 60, top: 0, width: 40, height: 200 })
  })
})

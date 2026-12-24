import type { Stats } from '../../types/game'
import type { MirrorTraits } from '../../utils/mirror/mirrorTraits'
import { composeFigures } from '../../utils/mirror/figures'
import { deriveAiStatusItems } from '../../utils/aiStatus'
import { startContent } from '../../data/uiContent'
import { MirrorRenderer } from '../mirror/mirrorRenderer'
import { loadBust } from '../mirror/loadBust'

/**
 * 肖像卡（S02）：这一轮的镜中人、结局名与四行状态，合成一张 3:4 的图片。
 *
 * 全部在本机绘制，不经过任何服务器。人像单独画在一块离屏画布上，
 * 用完立刻释放 WebGL 上下文。
 */
const WIDTH = 1080
const HEIGHT = 1440
const MARGIN = 88

const SERIF = '"Mirror Serif", serif'
const SANS = '"Mirror Sans", sans-serif'
const DISPLAY = '"Mirror Display", serif'

export type PortraitInput = {
  traits: MirrorTraits
  stats: Stats
  title: string
  subtitle: string
  footer: string
}

async function drawFigure(traits: MirrorTraits): Promise<HTMLCanvasElement | null> {
  const cloud = await loadBust()
  if (!cloud) return null

  const canvas = document.createElement('canvas')
  const renderer = new MirrorRenderer(canvas, cloud, true)

  renderer.resize(WIDTH, HEIGHT)
  renderer.render(
    composeFigures(traits, {
      centerX: 0,
      centerY: 0.26,
      halfHeight: 0.66,
      halfWidth: 0.9,
      aspect: WIDTH / HEIGHT,
      yaw: 0.34,
      pitch: 0.02,
      roll: 0,
      pulse: 0,
      doubleAmount: traits.double === 'none' ? 0 : 1,
    }),
    4,
  )

  const copy = document.createElement('canvas')
  copy.width = WIDTH
  copy.height = HEIGHT
  copy.getContext('2d')?.drawImage(canvas, 0, 0)
  renderer.destroy()

  return copy
}

/** 任何一步失败都返回 null，由界面提示改用复制报告。 */
export async function renderPortrait(input: PortraitInput): Promise<string | null> {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    const context = canvas.getContext('2d')
    if (!context) return null

    const text = input.title + input.subtitle + input.footer + startContent.titleZh
    const [figure] = await Promise.all([
      drawFigure(input.traits),
      document.fonts.load(`90px ${SERIF}`, text),
      document.fonts.load(`30px ${SANS}`, text),
      document.fonts.load(`40px ${DISPLAY}`, startContent.titleEn),
    ])

    const backdrop = context.createRadialGradient(WIDTH / 2, 520, 60, WIDTH / 2, 560, 980)
    backdrop.addColorStop(0, '#131c2b')
    backdrop.addColorStop(1, '#05070b')
    context.fillStyle = backdrop
    context.fillRect(0, 0, WIDTH, HEIGHT)

    if (figure) {
      context.globalCompositeOperation = 'lighter'
      context.drawImage(figure, 0, 0)
      context.globalCompositeOperation = 'source-over'
    }

    const veil = context.createLinearGradient(0, 780, 0, 1080)
    veil.addColorStop(0, 'rgba(5, 7, 11, 0)')
    veil.addColorStop(1, 'rgba(5, 7, 11, 0.94)')
    context.fillStyle = veil
    context.fillRect(0, 780, WIDTH, HEIGHT - 780)

    context.textBaseline = 'alphabetic'
    context.fillStyle = '#eef3fa'
    context.font = `96px ${SERIF}`
    context.fillText(input.title, MARGIN - 4, 1056)
    context.fillStyle = '#b4c0d2'
    context.font = `34px ${SERIF}`
    context.fillText(input.subtitle, MARGIN, 1122)

    const items = deriveAiStatusItems(input.stats)
    const column = (WIDTH - MARGIN * 2) / items.length
    items.forEach((item, index) => {
      const x = MARGIN + column * index
      context.fillStyle = '#8b98ab'
      context.font = `24px ${SANS}`
      context.fillText(item.label, x, 1212)
      context.fillStyle = '#dfe6f0'
      context.font = `30px ${SANS}`
      context.fillText(item.value, x, 1256)
    })

    context.fillStyle = 'rgba(190, 210, 240, 0.2)'
    context.fillRect(MARGIN, 1312, WIDTH - MARGIN * 2, 1)
    context.fillStyle = '#dfe6f0'
    context.font = `30px ${SERIF}`
    context.fillText(startContent.titleZh, MARGIN, 1368)
    const titleWidth = context.measureText(startContent.titleZh).width
    context.fillStyle = '#8b98ab'
    context.font = `30px ${DISPLAY}`
    context.fillText(startContent.titleEn, MARGIN + titleWidth + 20, 1368)
    context.font = `22px ${SANS}`
    context.textAlign = 'right'
    context.fillText(input.footer, WIDTH - MARGIN, 1366)

    return canvas.toDataURL('image/png')
  } catch (error) {
    console.warn('[share] 肖像卡生成失败。', error)
    return null
  }
}

import type { Stats } from '../../types/game'
import type { MirrorTraits } from '../../utils/mirror/mirrorTraits'
import { composeFigures } from '../../utils/mirror/figures'
import { deriveAiStatusItems } from '../../utils/aiStatus'
import { startContent } from '../../data/uiContent'
import { MirrorRenderer } from '../mirror/mirrorRenderer'
import { loadBust } from '../mirror/loadBust'
import { encodeQr } from '../../utils/share/qrCode'

/**
 * 肖像卡（S02）：这一轮的镜中人、结局名与四行状态，合成一张 3:4 的图片。
 *
 * 全部在本机绘制，不经过任何服务器。人像单独画在一块离屏画布上，
 * 用完立刻释放 WebGL 上下文。右下角的二维码也在这里现场编码，
 * 指向的地址见 utils/share/shareLink.ts。
 */
const WIDTH = 1080
const HEIGHT = 1440
const MARGIN = 88

const SERIF = '"Mirror Serif", serif'
const SANS = '"Mirror Sans", sans-serif'
const DISPLAY = '"Mirror Display", serif'

/** 二维码底板的最大边长。深色格子配浅色底：反色的码有不少扫码器认不出。 */
const QR_TILE = 216
const QR_QUIET = 4
const QR_LIGHT = '#d9e1ec'
const QR_DARK = '#070a10'
const QR_GAP = 44
/** 最后一行字的基线。二维码的下沿与它对齐。 */
const LAST_LINE = 1362

export type PortraitInput = {
  traits: MirrorTraits
  stats: Stats
  title: string
  subtitle: string
  footer: string
  /** 二维码指向的地址；null 时不画，版面其余部分不变。 */
  shareUrl: string | null
}

/** 画在右下角，返回二维码左缘的 x；没画时返回 null。 */
function drawQr(context: CanvasRenderingContext2D, url: string): number | null {
  const qr = encodeQr(url)
  if (!qr) return null

  const span = qr.size + QR_QUIET * 2
  const cell = Math.floor(QR_TILE / span)
  if (cell < 3) return null

  // 整数像素对齐：格子之间不会出现发虚的缝。
  const side = cell * span
  const left = WIDTH - MARGIN - side
  const top = LAST_LINE + 4 - side

  context.fillStyle = QR_LIGHT
  context.beginPath()
  if (typeof context.roundRect === 'function') context.roundRect(left, top, side, side, 6)
  else context.rect(left, top, side, side)
  context.fill()

  context.fillStyle = QR_DARK
  qr.modules.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (dark) context.fillRect(left + (QR_QUIET + x) * cell, top + (QR_QUIET + y) * cell, cell, cell)
    })
  })

  return left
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

    const veil = context.createLinearGradient(0, 740, 0, 1040)
    veil.addColorStop(0, 'rgba(5, 7, 11, 0)')
    veil.addColorStop(1, 'rgba(5, 7, 11, 0.94)')
    context.fillStyle = veil
    context.fillRect(0, 740, WIDTH, HEIGHT - 740)

    const qrLeft = input.shareUrl ? drawQr(context, input.shareUrl) : null
    const textRight = qrLeft === null ? WIDTH - MARGIN : qrLeft - QR_GAP

    context.textBaseline = 'alphabetic'
    context.fillStyle = '#eef3fa'
    context.font = `96px ${SERIF}`
    context.fillText(input.title, MARGIN - 4, 1020)
    context.fillStyle = '#b4c0d2'
    context.font = `34px ${SERIF}`
    context.fillText(input.subtitle, MARGIN, 1086)

    const items = deriveAiStatusItems(input.stats)
    const column = (textRight - MARGIN) / items.length
    items.forEach((item, index) => {
      const x = MARGIN + column * index
      context.fillStyle = '#8b98ab'
      context.font = `24px ${SANS}`
      context.fillText(item.label, x, 1172)
      context.fillStyle = '#dfe6f0'
      context.font = `30px ${SANS}`
      context.fillText(item.value, x, 1216)
    })

    context.fillStyle = 'rgba(190, 210, 240, 0.2)'
    context.fillRect(MARGIN, 1262, textRight - MARGIN, 1)
    context.fillStyle = '#dfe6f0'
    context.font = `30px ${SERIF}`
    context.fillText(startContent.titleZh, MARGIN, 1318)
    const titleWidth = context.measureText(startContent.titleZh).width
    context.fillStyle = '#8b98ab'
    context.font = `30px ${DISPLAY}`
    context.fillText(startContent.titleEn, MARGIN + titleWidth + 20, 1318)
    context.font = `22px ${SANS}`
    context.fillText(input.footer, MARGIN, LAST_LINE)

    return canvas.toDataURL('image/png')
  } catch (error) {
    console.warn('[share] 肖像卡生成失败。', error)
    return null
  }
}

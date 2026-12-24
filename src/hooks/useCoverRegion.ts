import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { ImageRegion } from '../types/visual'

/**
 * 把背景图里的一块区域换算成视口里的位置。
 *
 * 背景以 `object-fit: cover` 铺满，窗口比例一变，图里那面镜子就跟着移动；
 * 人像要始终站在镜子里，只能照同一套规则重算，写死百分比一定会错开。
 */
export function resolveCoverRegion(
  region: ImageRegion,
  viewWidth: number,
  viewHeight: number,
): { left: number; top: number; width: number; height: number } {
  const { image, position, box } = region
  const scale = Math.max(viewWidth / image.width, viewHeight / image.height)
  const offsetX = (viewWidth - image.width * scale) * position.x
  const offsetY = (viewHeight - image.height * scale) * position.y

  return {
    left: offsetX + box.x * scale,
    top: offsetY + box.y * scale,
    width: box.width * scale,
    height: box.height * scale,
  }
}

export function useCoverRegion(region: ImageRegion): CSSProperties {
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))

  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return resolveCoverRegion(region, size.width, size.height)
}

import bustUrl from '../../assets/mirror/bust.bin?url'
import type { BustCloud } from '../../utils/mirror/bustCloud'
import { decodeBustCloud } from '../../utils/mirror/bustCloud'

let pending: Promise<BustCloud | null> | null = null

/** 点云只下载、解码一次，剧情页与分享卡共用。失败时返回 null，界面照常可用。 */
export function loadBust(): Promise<BustCloud | null> {
  pending ??= fetch(bustUrl)
    .then((response) => (response.ok ? response.arrayBuffer() : null))
    .then((buffer) => (buffer ? decodeBustCloud(buffer) : null))
    .catch(() => {
      pending = null
      return null
    })

  return pending
}

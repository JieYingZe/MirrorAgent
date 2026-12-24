/**
 * 肖像卡上的二维码指向哪里（S02）。
 *
 * 默认取当前页面：按部署路径解析出游戏首页，去掉查询串和 #。
 * 部署到哪里，二维码就跟到哪里，换域名、换仓库名都不用改代码。
 *
 * 页面嵌在别人的框架里时（例如 claude.ai 的 artifact），当前地址只是框架内部的地址，
 * 别人打不开，外层的真实地址又读不到。这时只认构建时给的 `VITE_SHARE_URL`；
 * 没有给就不画二维码 —— 宁可没有，也不放一个打不开的链接。
 */
export type ShareLinkContext = {
  /** 构建时指定的地址，优先于一切。 */
  configured?: string
  /** 当前页面的完整地址。 */
  href: string
  /** 构建时的部署路径，`/MirrorAgent/` 或 `./`。 */
  base: string
  /** 页面是否被嵌在另一个页面的框架里。 */
  embedded: boolean
}

function asWebUrl(value: string, relativeTo?: string): URL | null {
  try {
    const url = new URL(value, relativeTo)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

export function resolveShareUrl(context: ShareLinkContext): string | null {
  const configured = context.configured?.trim()
  if (configured) return asWebUrl(configured)?.href ?? null
  if (context.embedded) return null

  const url = asWebUrl(context.base || '/', context.href)
  if (!url) return null
  url.search = ''
  url.hash = ''
  return url.href
}

/** 读取当前页面与构建配置。不在浏览器里时返回 null。 */
export function currentShareUrl(): string | null {
  if (typeof window === 'undefined') return null

  let embedded: boolean
  try {
    embedded = window.self !== window.top
  } catch {
    embedded = true
  }

  return resolveShareUrl({
    configured: import.meta.env.VITE_SHARE_URL,
    href: window.location.href,
    base: import.meta.env.BASE_URL,
    embedded,
  })
}

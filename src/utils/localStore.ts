/**
 * 新增本地数据共用的读写口：观察记录与镜像档案。
 *
 * 与剧情存档、用户偏好一样，任何一步失败都只影响「能不能记住」，不影响能否继续玩。
 */
export function readLocal<T>(key: string, validate: (value: unknown) => T | null): T | null {
  try {
    const raw = globalThis.localStorage?.getItem(key)
    return raw ? validate(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function writeLocal(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value))
  } catch {
    // 隐私模式或配额已满：本次会话照常继续。
  }
}

export function removeLocal(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key)
  } catch {
    // 同上。
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const TEXT_DIRS = ['src/data', 'src/components', 'src/pages', 'src/utils']

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* walk(path)
    else if (/\.tsx?$/.test(name)) yield path
  }
}

/** 界面上可能出现的全部字符。注释里的字不会显示，去掉它们能少裁进几百个字。 */
export function collectCharset(): string {
  const chars = new Set<string>()
  for (let code = 0x20; code < 0x7f; code += 1) chars.add(String.fromCharCode(code))
  for (const char of '，。、；：？！“”‘’（）《》「」—…·　×→←↑↓●○%') chars.add(char)

  for (const dir of TEXT_DIRS) {
    for (const path of walk(dir)) {
      const code = readFileSync(path, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '')
      for (const char of code) if ((char.codePointAt(0) ?? 0) > 0x7f) chars.add(char)
    }
  }

  return [...chars].sort().join('')
}

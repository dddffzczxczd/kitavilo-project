import { execFileSync } from 'node:child_process'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const repository = 'dddffzczxczd/kitavilo-ui'
export const releases = `https://github.com/${repository}/releases`
export const asset = 'kitavilo-ui.tgz'

// Keep the entry stable across upgrades and rollbacks. The package owns the
// live inventory and rules, while the application owns the rest of AGENTS.md.
const marker = '<!-- kitavilo-ui:guidance -->'
const guidance = [
  marker,
  '## Kitavilo UI 组件复用',
  '',
  '- 在本项目开发或修改界面前，先读取 node_modules/kitavilo-ui/README.md 中的「应用界面开发规范」和 node_modules/kitavilo-ui/dist/types/index.d.ts 中的公开组件清单。更新组件库后重新读取，按需继续查看所用控件的类型声明。',
  '- 优先从 kitavilo-ui 公开入口复用已有组件。能用现有控件、属性、插槽、回调或组合实现的界面，不要重复编写控件、样式和交互。业务逻辑留在应用层。',
  '- 沿用主题变量，检查深浅色、窄窗口和键盘操作。遵循本项目原有规范。如依赖尚未安装或旧版缺少规范，说明缺失情况，不要猜测 API。',
  ''
].join('\n')

export function ensureUiGuidance(cwd) {
  const file = join(cwd, 'AGENTS.md')
  const info = lstatSync(file, { throwIfNoEntry: false })
  if (info && (!info.isFile() || info.nlink !== 1)) throw Error('未修改 AGENTS.md，请检查文件类型或链接')
  const original = info ? new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file)) : ''
  if (original.includes(marker)) return false
  if (original.includes('\0')) throw Error('AGENTS.md 需要使用 UTF-8 编码，已保留原文件')
  const newline = original.includes('\r\n') ? '\r\n' : '\n'
  const gap = !original || original.endsWith(newline + newline) ? '' : original.endsWith(newline) ? newline : newline + newline
  appendFileSync(file, gap + guidance.replaceAll('\n', newline), { flag: info ? 'a' : 'wx' })
  return true
}

// Keep the versioned URL in both manifests. A moving URL can break npm ci integrity checks.
export async function packageUrl(version, request = fetch) {
  if (version === undefined) {
    let response
    for (let attempt = 1; ; attempt++) {
      try {
        response = await request(`${releases}/latest`, {
          redirect: 'manual', signal: AbortSignal.timeout(15000)
        })
        break
      } catch (error) {
        if (attempt >= 3 || !(error.name === 'TimeoutError' ||
            ['ECONNRESET', 'ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT'].includes(error.cause?.code))) throw error
      }
    }
    const location = new URL(response.headers.get('location') || '', releases).href
    const prefix = `${releases}/tag/v`
    if (response.status !== 302 || !location.startsWith(prefix)) {
      throw Error(`无法找到最新正式版（HTTP ${response.status}），请检查 ${releases}`)
    }
    version = location.slice(prefix.length)
  }
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('版本号格式应为 0.1.0')
  return `${releases}/download/v${version}/${asset}`
}

if (import.meta.main) {
  const cwd = import.meta.dirname
  const project = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'))
  if (['file:../kitavilo-ui', 'file:../library'].includes(project.dependencies['kitavilo-ui'])) {
    throw Error('仓库内模板保留本地联调，请在生成的独立项目中更新。')
  }
  const url = await packageUrl(process.argv[2])
  execFileSync(process.execPath, [process.env.npm_execpath, 'install', url, '--no-audit', '--no-fund'],
    { cwd, stdio: 'inherit' })
  console.log('已安装', url)
  if (ensureUiGuidance(cwd)) console.log('已添加 Kitavilo UI 规范入口，请将 AGENTS.md 一起提交。')
}

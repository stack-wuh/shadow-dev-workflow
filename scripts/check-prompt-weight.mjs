#!/usr/bin/env node
// 提示词权重门：约束句弱化词、硬编码路径与技能括号残留的机器拦截（norms/prompt-style.md「权重词分级」「残留判据」的执法层）。
// 扫描目标：skills/**/*.md + rules/*.md + norms/*.md；括号残留只对 skills/**/*.md 检查，rules/norms 的括号不扩面。
// 判定：行内命中弱化词、硬编码路径，或技能文件命中 prompt-style 残留括号正则即 fail，列出 文件:行，非零退出；基线要求 fail=0。
// 白名单：仅 norms/prompt-style.md 内带行内标记 prompt-weight:ignore 的行豁免（权重词定义与正反例）；
//         其他任何文件里的同一标记一律无效，命中弱化词照常判红。
// 用法：node scripts/check-prompt-weight.mjs [--root <dir>]
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const argv = process.argv.slice(2)
const argOf = flag => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : null }
const root = resolve(argOf('--root') || process.cwd())
const WAIVER = 'prompt-weight:ignore'
const WAIVER_FILE = 'norms/prompt-style.md'
const WEAK_G = /建议|推荐|尽量|应当|可以|最好|应该/g
const ABS_G = /(?<![\w])(?:[A-Za-z]:[\\/]|\/(?:Users|home)\/|\\\\wsl\.)/gi
const PAREN_G = /（[^（）]*(必须|禁止|必填|不得|非协商|一律|严禁|一概|仅允许|默认)[^（）]*）/g

// 受管文件清单：skills 递归收录全部 *.md；rules / norms 只认一级 *.md（norms/templates 等子目录不在正文扫描面）。
function listTargets() {
  const files = []
  const skillsDir = join(root, 'skills')
  if (existsSync(skillsDir)) {
    const walk = (abs, rel) => {
      for (const e of readdirSync(abs, { withFileTypes: true })) {
        if (e.isDirectory()) walk(join(abs, e.name), `${rel}/${e.name}`)
        else if (e.isFile() && e.name.endsWith('.md')) files.push(`${rel}/${e.name}`)
      }
    }
    walk(skillsDir, 'skills')
  }
  for (const dir of ['rules', 'norms']) {
    const p = join(root, dir)
    if (!existsSync(p)) continue
    for (const f of readdirSync(p, { withFileTypes: true })) if (f.isFile() && f.name.endsWith('.md')) files.push(`${dir}/${f.name}`)
  }
  return files.sort()
}

const files = listTargets()
if (!files.length) {
  console.error('[fail] 未找到任何受管文件（skills/**/*.md、rules/*.md、norms/*.md）——拒绝空扫描假绿')
  process.exit(1)
}

const waived = []
const fails = []
for (const rel of files) {
  const lines = readFileSync(join(root, rel), 'utf8').replace(/\r\n/g, '\n').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const absHits = [...new Set(line.match(ABS_G) || [])]
    if (absHits.length) {
      fails.push(`[fail] ${rel}:${i + 1}: 写死绝对路径「${absHits.join('、')}」——位置一律运行时取或写占位符`)
    }
    if (rel.startsWith('skills/')) {
      const parenHits = [...new Set(line.match(PAREN_G) || [])]
      if (parenHits.length) fails.push(`[fail] ${rel}:${i + 1}: 残留指令型括号「${parenHits.join('、')}」——按 norms/prompt-style.md 四类规则升格或下沉`)
    }
    const hits = [...new Set(line.match(WEAK_G) || [])]
    if (!hits.length) continue
    if (rel === WAIVER_FILE && line.includes(WAIVER)) {
      waived.push(`${rel}:${i + 1}`)
      continue
    }
    const markerNote = rel !== WAIVER_FILE && line.includes(WAIVER) ? '（prompt-weight:ignore 仅 norms/prompt-style.md 生效，此处不豁免）' : ''
    fails.push(`[fail] ${rel}:${i + 1}: 弱化词「${hits.join('、')}」${markerNote}`)
  }
}

for (const w of waived) console.log(`[ok] 白名单豁免 ${w}（prompt-weight:ignore）`)
for (const f of fails) console.error(f)
const okFiles = files.length - new Set(fails.map(f => f.split(':')[0].replace('[fail] ', ''))).size
console.log(`\n摘要: files=${files.length} ok=${okFiles} waived=${waived.length} warn=0 fail=${fails.length}`)
process.exitCode = fails.length ? 1 : 0

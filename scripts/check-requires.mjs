#!/usr/bin/env node
// 分发一致性门：skills 引用的命令 ⊆ 产物 requiresCommands ⊆ 本仓 CLI 的命令目录。
// 引用扫描严禁跨行：早先用裸 \s+ 会把下一条 `shadow-dev` 的前缀吃进来（实测 `repo inspect\nshadow-dev`），
// 导致部分命令根本没被统计——门会假绿，而假绿的门比没有门更危险。
// 单产物时代：执行层就在本仓（cli.mjs + lib/），命令目录因此恒从仓内解析——
// 不再看 PATH 上的 shadow-dev，也不再受「本机装没装、装的是哪个版本」影响（INV-6）。
// 用法：npm run check:requires（CI 或本机同一条路径）。SHADOW_DEV_CLI 仅作显式覆盖，用于对比外部 CLI。
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const declared = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).requiresCommands || []
const set = new Set(declared)
const refs = new Map()
for (const d of readdirSync(join(root, 'skills'))) {
  const f = join(root, 'skills', d, 'SKILL.md')
  if (!existsSync(f)) continue
  for (const m of readFileSync(f, 'utf8').matchAll(/shadow-dev[^\S\n]+([a-z][\w-]*(?:[^\S\n]+[a-z][\w-]*){0,2})/g)) {
    const words = m[1].replace(/\//g, ' ').split(/\s+/).filter(Boolean)
    const cand = [words.slice(0, 3).join('.'), words.slice(0, 2).join('.'), words[0]]
    const key = cand.find(k => set.has(k)) || words.slice(0, 2).join('.') + ' (未声明)'
    refs.set(key, (refs.get(key) || 0) + 1)
  }
}
const undeclared = [...refs.keys()].filter(k => k.endsWith('(未声明)'))
// strict 保留为 CLI 契约位（CI 传 --strict），但它已不再是「解析不到就算了」的开关：
// 仓内 cli.mjs 缺失或跑不起来，本身就是分发残缺，任何模式下都判红（不半绿）。
const strict = process.argv.includes('--strict') || process.env.SHADOW_REQUIRE_CLI_CATALOG === '1'
let catalog = null, missingInCli = []
// 命令目录来源：仓内 cli.mjs（默认）。node 直 exec .mjs，无需 shell，
// Windows 上不存在 .cmd 解析问题（EINVAL 之说只属于 PATH shim 形态）。
const cli = process.env.SHADOW_DEV_CLI || join(root, 'cli.mjs')
const cliArgs = [cli, 'help', '--full', '--json']
// 命令目录必须从「最后一个 {"ok" 行」取：CLI 的 human 帮助层在非 TTY 下会与 JSON 同流写 stdout，
// 整段 JSON.parse 必然抛错——本门曾在 CI 型环境下恒判 unresolved（假红），本机偶然纯 JSON 时才假绿。
// 同时加超时：无界的 execFileSync 会让整道门挂死（实测挂 3 分钟以上）。
const timeout = Number(process.env.SHADOW_CLI_TIMEOUT_MS || 20000)
try {
  const out = execFileSync(process.execPath, cliArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout })
  const jsonLine = out.split(/\r?\n/).filter(l => l.startsWith('{')).pop()
  if (!jsonLine) throw new Error('命令目录无 JSON 契约行')
  catalog = Object.keys(JSON.parse(jsonLine).data.commands || {})
} catch (e) {
  catalog = null
  console.error(`✗ 仓内命令目录解析失败（${cli}）：${e.message?.slice(0, 120) || e}`)
}
if (catalog) missingInCli = declared.filter(k => !catalog.includes(k))
console.log(`declared=${declared.length} skills-referenced=${refs.size} undeclared=[${undeclared.join(', ')}] cli-catalog=${catalog ? catalog.length : 'unresolved'} catalog=${catalog ? 'resolved' : 'unresolved'} strict=${strict ? 'on' : 'off'} missing-in-cli=[${missingInCli.join(', ')}]`)
if (undeclared.length) console.error('✗ skills 有命令未进 requiresCommands 声明:', undeclared.join(', '))
if (missingInCli.length) console.error('✗ requiresCommands 声明的命令不在仓内 CLI 命令目录里（声明与实现分叉）:', missingInCli.join(', '))
// degraded 恒判红：命令目录来自本仓 cli.mjs，解析不到就是产物残缺，不分 strict 与否。
// 旧的两态（非 strict 允许降级）只在「CLI 是外部安装、本机可能没装」时成立，该前提已随单产物消失。
const degraded = !catalog
if (degraded) console.error('✗ 仓内 CLI 命令目录解析失败——执行层是产物的一部分，缺它即分发残缺（SHADOW_DEV_CLI 可显式覆盖）')
const pass = !undeclared.length && !missingInCli.length && !degraded
// 判红的轮子不许同时打 ✓：半绿消息本身就是假绿的形态
if (pass) console.log('✓ skills ⊆ requiresCommands ⊆ 仓内 CLI 命令目录')
else console.log('✗ 一致性门未通过')
process.exitCode = pass ? 0 : 1

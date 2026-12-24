import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { resolveBash, bashUnavailableMessage } from '../../scripts/resolve-bash.mjs'

const PLUGIN_ROOT = fileURLToPath(new URL('../..', import.meta.url))
// hook wrapper 与安装器都得由可信 bash 执行，WSL 入口桩不算（见 scripts/resolve-bash.mjs）
const BASH = resolveBash()
if (!BASH) throw new Error(bashUnavailableMessage())
const INSTALLER = join(PLUGIN_ROOT, 'scripts', 'install-cli.sh')
const WRAPPER = join(PLUGIN_ROOT, 'hooks', 'bootstrap-cli.sh')
const skip = !BASH && { skip: 'bash unavailable' }

// 安装器与 wrapper 都在 bash 里 `cd ... && pwd`——Windows 上那是 MSYS 形态（/tmp/x），
// 而 node 侧 tmpdir() 给的是 C:\...\Temp\x。两侧比路径必须先归一，否则真 bug 会被路径形态差异淹没。
function posixPath(p) {
  const r = spawnSync(BASH.path, ['-c', 'cd "$1" && pwd', 'sd-pwd', p], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error('bash pwd failed for ' + p + ': ' + (r.stderr || '').trim())
  return r.stdout.trim()
}

// 产物根夹具：单产物布局的最小可执行形态（cli.mjs 自报版本 + 同名 manifest）
function makeRoot(version = '9.9.9', { cli = true, selfVersion } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'sd-root-'))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'shadow-dev-workflow', version }))
  if (cli) {
    const v = selfVersion ?? version
    writeFileSync(
      join(root, 'cli.mjs'),
      `console.log(JSON.stringify({ ok: true, command: 'version', data: { version: '${v}' } }))\n`,
    )
  }
  return { dir: root, posix: posixPath(root) }
}

function makeEnv() {
  const base = mkdtempSync(join(tmpdir(), 'sd-shim-'))
  const bin = join(base, 'bin')
  mkdirSync(bin, { recursive: true })
  return { base, prefix: join(base, 'prefix'), bin }
}

function installer(args, env = {}) {
  return spawnSync(BASH.path, [INSTALLER, ...args], { encoding: 'utf8', env: { ...process.env, ...env } })
}

test('installer: --root 落 TARGET 指针与托管 shim，经 shim 可跑', skip, () => {
  const { prefix, bin } = makeEnv()
  const root = makeRoot()
  const r = installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--json'])
  assert.equal(r.status, 0, r.stderr)
  const out = JSON.parse(r.stdout)
  assert.equal(out.ok, true)
  assert.equal(out.action, 'install')
  assert.equal(out.version, '9.9.9')
  // 单产物布局：指针是产物根绝对路径，不再有版本化目录与 CURRENT/PREVIOUS 双指针
  assert.equal(readFileSync(join(prefix, 'TARGET'), 'utf8').trim(), root.posix)
  assert.equal(existsSync(join(prefix, 'CURRENT')), false, 'CURRENT 属已退役的双指针布局')
  const shim = readFileSync(join(bin, 'shadow-dev'), 'utf8')
  assert.match(shim, /managed-by: shadow-dev-shim/)
  assert.match(shim, /TARGET/, 'shim 只读 TARGET，不再内联版本')
  if (platform() === 'win32') {
    const cmd = readFileSync(join(bin, 'shadow-dev.cmd'), 'utf8')
    assert.ok(cmd.includes('\r\n'), '.cmd shim 必须 CRLF：纯 LF 批处理会被 cmd.exe 误切分')
    assert.ok(!/[^\x00-\x7f]/.test(cmd), '.cmd shim 必须 ASCII-only（codepage 安全）')
    // TARGET 是 POSIX 形态（/d/works/x，由 MSYS 的 pwd 写出），cmd.exe 直接交给 node 会解析成
    // D:\d\works\x 而模块缺失。shim 必须自带形态归一，否则 Windows 上命令行入口全废。
    assert.match(cmd, /set "T=%T:\/=\\%"/, '.cmd shim 必须把 POSIX 路径归一成 Windows 形态')
    assert.match(cmd, /:~1,1%/, '.cmd shim 必须识别盘符位并重拼首段')
  }
  const viaShim = spawnSync(BASH.path, [join(bin, 'shadow-dev'), 'version', '--json'], { encoding: 'utf8' })
  assert.equal(viaShim.status, 0, viaShim.stderr)
  assert.match(viaShim.stdout, /"version":"9\.9\.9"/)
})

test('installer: 同根同指针幂等 action:none，--force 重写 shim', skip, () => {
  const { prefix, bin } = makeEnv()
  const root = makeRoot()
  assert.equal(installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin]).status, 0)
  const again = JSON.parse(installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--json']).stdout)
  assert.equal(again.action, 'none')
  const forced = JSON.parse(installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--force', '--json']).stdout)
  assert.equal(forced.action, 'install')
})

test('installer: 非托管同名 shim 在任何写盘前失败（INV-5）', skip, () => {
  const { prefix, bin } = makeEnv()
  const root = makeRoot()
  const sentinel = '#!/bin/sh\necho sentinel\n'
  writeFileSync(join(bin, 'shadow-dev'), sentinel)
  const r = installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin])
  assert.equal(r.status, 1)
  assert.match(r.stderr + r.stdout, /unmanaged/i)
  assert.equal(readFileSync(join(bin, 'shadow-dev'), 'utf8'), sentinel, '外来 shim 一个字节都不许动')
  assert.equal(existsSync(join(prefix, 'TARGET')), false, '冲突必须在落指针之前失败')
})

test('installer: 认上一代托管标记，v7 旧 shim 就地升级不误判为冲突', skip, () => {
  const { prefix, bin } = makeEnv()
  const root = makeRoot('8.0.0')
  // v1..v7.x 双产物时代安装器写下的标记：迁移路径必须认得，否则自家旧 shim 会把升级锁死
  writeFileSync(join(bin, 'shadow-dev'), '#!/bin/sh\n# managed-by: shadow-dev-cli-installer\nexec node "$HOME/.local/share/shadow-dev-cli/CURRENT/shadow-dev-cli/cli.mjs" "$@"\n')
  const r = installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--json'])
  assert.equal(r.status, 0, r.stderr)
  assert.equal(JSON.parse(r.stdout).action, 'install')
  assert.match(readFileSync(join(bin, 'shadow-dev'), 'utf8'), /managed-by: shadow-dev-shim/, '旧 shim 必须被新一代 shim 覆盖')
})

test('installer: 旧双产物前缀残留时给出显式清理指引，无残留则静默', skip, () => {
  const { base, prefix, bin } = makeEnv()
  const root = makeRoot('9.9.9')
  // v7 及更早的布局：$HOME/.local/share/shadow-dev-cli + CURRENT 指针 + 版本目录，升级后已无引用
  const legacy = join(base, 'legacy-cli')
  mkdirSync(join(legacy, 'CURRENT'), { recursive: true })
  const withLegacy = installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--json'], { SD_LEGACY_PREFIX: legacy })
  assert.equal(withLegacy.status, 0, withLegacy.stderr)
  assert.equal(JSON.parse(withLegacy.stdout).ok, true, '--json 的 stdout 仍须是单行机器协议')
  assert.match(withLegacy.stderr, /上一代双产物前缀/, '必须点明检测到旧前缀')
  assert.match(withLegacy.stderr, new RegExp('rm -rf ' + legacy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '必须给可直接执行的清理命令')
  assert.ok(existsSync(legacy), '提示不等于删除：安装器不得自行删除旧前缀')

  const { prefix: p2, bin: b2 } = makeEnv()
  const clean = installer(['install', '--root', root.dir, '--prefix', p2, '--bin', b2, '--json'], { SD_LEGACY_PREFIX: join(base, 'no-such-prefix') })
  assert.equal(clean.status, 0, clean.stderr)
  assert.doesNotMatch(clean.stderr, /上一代双产物前缀/, '无旧前缀时不得啰嗦')
})

test('installer: 产物自校验失败 exit 3 且指针不动（INV-1 运行期一半）', skip, () => {
  const { prefix, bin } = makeEnv()
  // 缺 cli.mjs：执行层没随产物分发
  const noCli = installer(['install', '--root', makeRoot('9.9.9', { cli: false }).dir, '--prefix', prefix, '--bin', bin])
  assert.equal(noCli.status, 3)
  assert.ok(!existsSync(join(prefix, 'TARGET')), '自校验失败不得落指针')
  // 自报版本与 manifest 分叉：内容包与执行层是两棵树
  const mismatch = installer(['install', '--root', makeRoot('9.9.9', { selfVersion: '0.0.1' }).dir, '--prefix', prefix, '--bin', bin])
  assert.equal(mismatch.status, 3)
  assert.match(mismatch.stderr + mismatch.stdout, /self-report/)
  assert.ok(!existsSync(join(prefix, 'TARGET')))
})

test('installer: --dry-run 不写盘；status 反映指针；unlink 只在有指针时成功', skip, () => {
  const { prefix, bin } = makeEnv()
  const root = makeRoot()
  const dry = JSON.parse(installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin, '--dry-run', '--json']).stdout)
  assert.equal(dry.action, 'dry-run')
  assert.ok(!existsSync(join(prefix, 'TARGET')), 'dry-run 不得落指针')
  assert.equal(installer(['unlink', '--prefix', prefix, '--bin', bin]).status, 1, '无指针时 unlink 失败')
  assert.equal(installer(['install', '--root', root.dir, '--prefix', prefix, '--bin', bin]).status, 0)
  const st = JSON.parse(installer(['status', '--prefix', prefix, '--bin', bin, '--json']).stdout)
  assert.equal(st.target, root.posix)
  const un = JSON.parse(installer(['unlink', '--prefix', prefix, '--bin', bin, '--json']).stdout)
  assert.equal(un.action, 'unlink')
  assert.equal(existsSync(join(prefix, 'TARGET')), false)
})

// ---- SessionStart wrapper（hooks/bootstrap-cli.sh）----

// 记录自身参数并按脚本内容行事的安装器替身
function stubInstaller(root, body) {
  const p = join(root, 'stub-install-cli.sh')
  writeFileSync(p, `#!/bin/sh\necho "$@" >> "$STUB_ARGS"\n${body}`)
  chmodSync(p, 0o755)
  return p
}

// wrapper 夹具：$ROOT 是插件根形态（hooks/ + cli.mjs + package.json）
function makePluginRoot({ cli = true, version = '8.0.0' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'sd-plugin-'))
  mkdirSync(join(root, 'hooks'), { recursive: true })
  writeFileSync(join(root, 'hooks', 'bootstrap-cli.sh'), readFileSync(WRAPPER))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'shadow-dev-workflow', version }))
  if (cli) {
    writeFileSync(join(root, 'cli.mjs'), `console.log(JSON.stringify({ ok: true, command: 'version', data: { version: '${version}' } }))\n`)
  }
  // wrapper 用 `cd "$(dirname "$0")/.." && pwd` 求根，比较基准必须是同一个 bash 形态的字符串
  return { root, posix: posixPath(root), wrapper: join(root, 'hooks', 'bootstrap-cli.sh') }
}

function runWrapper(wrapper, env) {
  return spawnSync(BASH.path, [wrapper], { encoding: 'utf8', env: { ...process.env, ...env } })
}

test('wrapper: 指针已指向本根时零输出秒退，不触安装器（INV-4）', skip, () => {
  const { root, posix, wrapper } = makePluginRoot()
  const { prefix, bin } = makeEnv()
  mkdirSync(prefix, { recursive: true })
  writeFileSync(join(prefix, 'TARGET'), `${posix}\n`)
  writeFileSync(join(bin, 'shadow-dev'), '#!/bin/sh\n# managed-by: shadow-dev-shim\n')
  const stub = stubInstaller(root, 'echo "must not run" >&2\nexit 9\n')
  const argsLog = join(root, 'stub-args.log')
  const r = runWrapper(wrapper, { SD_PREFIX: prefix, SD_BIN: bin, SHADOW_CLI_INSTALLER: stub, STUB_ARGS: argsLog })
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.stdout, '', 'hook stdout 必须为空（宿主按严格 JSON 校验）')
  assert.equal(r.stderr, '', '就位时不得有警告')
  assert.equal(existsSync(argsLog), false, '就位即不触安装器')
})

test('wrapper: 未就位时以 --root 调用安装器并保持静默', skip, () => {
  const { root, posix, wrapper } = makePluginRoot()
  const { prefix, bin } = makeEnv()
  const stub = stubInstaller(root, 'printf \'{"ok":true,"action":"install","version":"8.0.0"}\\n\'\n')
  const argsLog = join(root, 'stub-args.log')
  const r = runWrapper(wrapper, { SD_PREFIX: prefix, SD_BIN: bin, SHADOW_CLI_INSTALLER: stub, STUB_ARGS: argsLog })
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.stdout, '')
  assert.equal(readFileSync(argsLog, 'utf8').trim(), `install --root ${posix} --json`, '自举只传产物根，不再传锁版本参数')
})

test('wrapper: 安装器失败仅 stderr 警告且恒不阻塞会话', skip, () => {
  for (const body of ['printf \'{"ok":false,"error":"artifact","message":"selfcheck failed"}\\n\'\nexit 3\n', 'echo "sh: node: not found" >&2\nexit 127\n']) {
    const { root, wrapper } = makePluginRoot()
    const { prefix, bin } = makeEnv()
    const stub = stubInstaller(root, body)
    const r = runWrapper(wrapper, { SD_PREFIX: prefix, SD_BIN: bin, SHADOW_CLI_INSTALLER: stub, STUB_ARGS: join(root, 'a.log') })
    assert.equal(r.status, 0, '失败也必须 exit 0，不阻塞会话')
    assert.equal(r.stdout, '')
    assert.match(r.stderr, /shadow-dev/, '应有可读警告并给出手动装配命令')
  }
})

test('wrapper: SHADOW_CLI_HOOK_DISABLE=1 完全跳过', skip, () => {
  const { root, wrapper } = makePluginRoot()
  const { prefix, bin } = makeEnv()
  const stub = stubInstaller(root, 'exit 9\n')
  const argsLog = join(root, 'a.log')
  const r = runWrapper(wrapper, { SD_PREFIX: prefix, SD_BIN: bin, SHADOW_CLI_INSTALLER: stub, STUB_ARGS: argsLog, SHADOW_CLI_HOOK_DISABLE: '1' })
  assert.equal(r.status, 0)
  assert.equal(r.stdout, '')
  assert.equal(r.stderr, '')
  assert.equal(existsSync(argsLog), false)
})

test('wrapper: 插件根缺 cli.mjs 时响亮告警但不自举（产物残缺）', skip, () => {
  const { root, wrapper } = makePluginRoot({ cli: false })
  const { prefix, bin } = makeEnv()
  const stub = stubInstaller(root, 'exit 9\n')
  const argsLog = join(root, 'a.log')
  const r = runWrapper(wrapper, { SD_PREFIX: prefix, SD_BIN: bin, SHADOW_CLI_INSTALLER: stub, STUB_ARGS: argsLog })
  assert.equal(r.status, 0, '残缺也恒 exit 0')
  assert.equal(r.stdout, '')
  assert.match(r.stderr, /cli\.mjs/, '必须指名缺的是什么')
  assert.equal(existsSync(argsLog), false, '坏产物不得被装配成 shim')
})

test('hook 装配静态契约：plugin.json 声明 hooks、hooks.json 注册 SessionStart（node 入口）、两脚本在位', skip, () => {
  const manifest = JSON.parse(readFileSync(join(PLUGIN_ROOT, '.claude-plugin', 'plugin.json'), 'utf8'))
  assert.equal(manifest.hooks, 'hooks', 'plugin.json 必须声明 hooks 目录')

  const hooks = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'hooks', 'hooks.json'), 'utf8'))
  const entries = hooks.hooks.SessionStart
  assert.ok(Array.isArray(entries) && entries.length >= 1, '必须注册 SessionStart')
  const hook = entries[0].hooks[0]
  assert.equal(hook.type, 'process', '用 process 类型免 shell，跨平台最稳')
  // node 形态是 2026-10-15 的契约修订：部分宿主（实测 ZCode）直接 spawn 裸 `bash`，Windows 上
  // 先命中 WindowsApps\bash.exe（WSL 入口桩）→ hook 恒失败。node 由入口内部经 resolve-bash.mjs 再调 wrapper。
  assert.equal(hook.command, 'node', 'command 必须是 node（bash 形态在 Windows 宿主会命中 WSL 入口桩）')
  assert.ok(hook.args.some((a) => a.includes('bootstrap.mjs')), 'args 必须指向 bootstrap.mjs')
  assert.equal(typeof hook.timeoutMs, 'number')
  assert.equal(existsSync(join(PLUGIN_ROOT, 'hooks', 'bootstrap.mjs')), true, 'bootstrap.mjs 入口必须存在')
  assert.equal(existsSync(WRAPPER), true, 'bootstrap-cli.sh 由入口经可信 bash 调用，必须存在')
  assert.equal(existsSync(INSTALLER), true, 'install-cli.sh 由 wrapper 调用，必须存在')
})

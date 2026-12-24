#!/usr/bin/env node
// 发布链唯一实现（单产物时代）：版本权威判定 → pack → 资产名契约 → 上传 → 回读。
// 本仓已无 GitHub Actions workflow，发布链不再有 yml 可委派，也不再存在第二份实现——
// 同一套断言只在 scripts/publish.mjs 里写一次（旧形态在 yml 里重抄一遍，改一处漏一处）。
// 用法：node scripts/publish.mjs --tag v8.0.0 [--dry-run] [--json] [--repo owner/name]
// exit：0 成功/干跑 | 1 版本不符或资产名违约 | 2 用法错误（缺 --tag）
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
// 单产物资产名：内容包与执行层同在这一次 tar 里，消费侧（cli.mjs 的 workflow plan --release）
// 靠这条正则找资产，名字写错等于没发布——RELEASE_NOT_FOUND 会伪装成「发版忘了上传」。
const ASSET_RE = /^shadow-dev-workflow-v[0-9][0-9.]*\.tar\.gz$/

export function assertVersion(pkgVersion, tag) {
  if (!tag) throw new Error('EMPTY_TAG: release tag 缺失，版本权威无从判定')
  const v = String(tag).replace(/^v/, '')
  if (v !== pkgVersion) throw new Error(`VERSION_AUTHORITY: package.json ${pkgVersion} != tag ${v}`)
  return v
}

export function assertAssetName(name) {
  if (!ASSET_RE.test(name)) throw new Error(`ASSET_NAME_CONTRACT: ${name} 不匹配 ${ASSET_RE}`)
  return name
}

export function assetName(version) {
  return `shadow-dev-workflow-v${version}.tar.gz`
}

function gh(args) {
  return execFileSync('gh', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function main(argv) {
  const has = (f) => argv.includes(f)
  const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null }
  const json = has('--json')
  const dry = has('--dry-run')
  const tag = val('--tag')
  const repo = val('--repo')
  const done = (code, payload) => {
    if (json) process.stdout.write(JSON.stringify(payload) + '\n')
    else if (payload.ok) process.stdout.write(payload.steps.map((s) => '· ' + s).join('\n') + '\n')
    else process.stderr.write(`${payload.error}\n`)
    process.exitCode = code
  }

  if (!tag) return done(2, { ok: false, error: 'usage: publish.mjs --tag vX.Y.Z [--dry-run] [--json] [--repo owner/name]' })

  const pkgVersion = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
  let version, name
  const steps = []
  try {
    version = assertVersion(pkgVersion, tag)
    steps.push(`version-authority ok ${version}`)
    name = assertAssetName(assetName(version))
    steps.push(`pack ${name}`)
  } catch (e) {
    return done(1, { ok: false, error: e.message })
  }

  const asset = join(root, 'dist', name)
  if (dry) {
    steps.push('asset-contract ok', 'upload skipped (dry-run)', 'read-back skipped (dry-run)')
    return done(0, { ok: true, name, version, tag, dryRun: true, steps })
  }

  try {
    // pack 走既有唯一实现，不在本脚本里重写一份 cp 清单（重抄即第二份实现）
    execFileSync(process.execPath, [join(root, 'scripts', 'pack.mjs'), '--out', join(root, 'dist')], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
    if (!existsSync(asset)) throw new Error(`SMOKE_PACK_FAILED: pack 未产出 ${asset}`)
    steps.push('asset-contract ok')
    const repoArgs = repo ? ['--repo', repo] : []
    gh(['release', 'upload', tag, asset, '--clobber', ...repoArgs])
    steps.push(`upload ok ${name}`)
    const assets = JSON.parse(gh(['release', 'view', tag, '--json', 'assets', ...repoArgs])).assets || []
    if (!assets.some((a) => a.name === name)) throw new Error(`UPLOAD_READBACK: release ${tag} 上找不到 ${name}`)
    steps.push(`read-back ok ${assets.length} assets`)
  } catch (e) {
    return done(1, { ok: false, error: (e.stderr || e.message || String(e)).trim().slice(0, 300), steps })
  }
  return done(0, { ok: true, name, version, tag, steps })
}

// 只在被直接执行时跑 CLI：测试 import 本模块取 assert* 时不得触发 process.exitCode
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))

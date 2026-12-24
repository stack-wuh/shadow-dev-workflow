import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const GATE = join(ROOT, 'scripts', 'check-prompt-weight.mjs')
const WEAK = ['建议', '推荐', '尽量', '应当', '可以', '最好', '应该']
const STRONG = ['必须', '禁止', '不得', '必填', '一律', '严禁', '一概', '仅允许', '默认']
const seg = (...parts) => parts.join('/')

function fixture(files) {
  const root = mkdtempSync(join(tmpdir(), 'prompt-weight-'))
  for (const [rel, content] of Object.entries(files)) {
    const p = join(root, rel)
    mkdirSync(dirname(p), { recursive: true })
    writeFileSync(p, content, 'utf8')
  }
  return root
}

function runGate(root) {
  try {
    return { code: 0, out: execFileSync(process.execPath, [GATE, '--root', root], { encoding: 'utf8', env: { ...process.env, SHADOW_DEV_NO_GIT: '1' } }) }
  } catch (e) {
    return { code: e.status ?? -1, out: `${e.stdout || ''}${e.stderr || ''}` }
  }
}

function runNpm(script, cwd) {
  const r = spawnSync('npm', ['run', script], { cwd, encoding: 'utf8', shell: true })
  return { code: r.status ?? -1, out: `${r.stdout || ''}${r.stderr || ''}` }
}

const SKILLS = readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
  .filter(e => e.isDirectory() && existsSync(join(ROOT, 'skills', e.name, 'SKILL.md')))
  .map(e => e.name)
  .sort()

// INV-5 快照：frontmatter description 的 sha256（本次只硬化正文，name/description 不得改动）
const FRONTMATTER_HASH = {
  'shadow-dev-apply': '79591c82858de874e63c791cb5884c265dd050f548b302cc41f988749f4657c7',
  'shadow-dev-archive': '358b82f05fd2d0c0db03002349d432659bd2569f0db18a82d595fc0ea46ef6ff', // main #97 修正假自动归档描述后同步快照
  'shadow-dev-debug': '5b122f2f4924f0d564e76862aad66e186fe464e0dd231903b1c82a62b856f85c',
  'shadow-dev-design': '4b9e6bcfe038fa1b947a28b55f6179f5b8f7c5b602c05b50672a7a0b5972a908',
  'shadow-dev-drawio': 'ec6fd16f57a88a7eef95a89581b90d1d21990136074ae4d1c10df4209ed6f69a',
  'shadow-dev-hotfix': '8c9c8f6264d66a4d6b09819cd6446a20870018ae2dbab26c04ef0b0b0e33b0ff',
  'shadow-dev-knowledge': '2bc39647e62b055380981fd31db459947695ce65af0ca2139ac77f6679c1619f',
  'shadow-dev-notion': '5863513c44f9f8689f65298389cbd6509ccacaf28691c2e370d2da46d11a8ee4', // 2026-12-23 扩展知识库与原创图标/封面触发面后同步快照
  'shadow-dev-propose': '89ac2ca828f2be7431bfdc18ed00f4b9cab213819715aa1123d604b535869e3a',
  'shadow-dev-publish': '3f678bd4ca32b7f6e3e7a4a6d5254388caa1c37e0faf201c023a23d7ab51d57d',
  'shadow-dev-release': '392c2675baf682979159d026ebdd779d484912d6fc7c73a368d06ab827cf01ef',
  'shadow-dev-review': '562137f4b3dcacb808df68d36c369ca337d04f83ecfe155df6ebfa8e1a2b925a',
  'shadow-dev-tdd': '359fb2131d5c386fa0bd19906827f9a72b8d7357c06aad006b3ccdb1c717a780',
  'shadow-dev-tts': 'b1f5a4acae008004a1122c8fcc19d452652993dcc14342be3c3bcfc1b145d1c7',
  'shadow-dev-video': 'd4439b60f675355ff91fb7b667b01da526b9912a67c66e67aa118321c67c7061',
}

test('INV-1 拒绝路径：任一弱化词命中即判红，并列出 文件:行 与非零退出', () => {
  const lines = WEAK.map((w, i) => `- 规则 ${i + 1}：提交前${w}运行完整测试。`)
  const root = fixture({
    'skills/shadow-dev-demo/SKILL.md': `---\nname: shadow-dev-demo\ndescription: demo\n---\n# demo\n\n${lines.join('\n')}\n`,
  })
  const r = runGate(root)
  assert.equal(r.code, 1, `弱化词命中必须非零退出，实际:\n${r.out}`)
  for (let i = 0; i < WEAK.length; i++) {
    assert.match(r.out, new RegExp(`skills/shadow-dev-demo/SKILL\\.md:${7 + i}:`), `未定位第 ${i + 1} 个弱化词「${WEAK[i]}」`)
  }
  assert.match(r.out, /fail=7/)
})

test('INV-1 通过路径：约束句使用强制级权重词基线 pass', () => {
  const root = fixture({
    'skills/shadow-dev-demo/SKILL.md': '# demo\n\n- 提交前必须运行完整测试。\n- 禁止省略验证步骤。\n- 不得绕过门禁。\n- 必填字段缺失一律判红。\n- 严禁静默降级。\n- 一概拒绝未确认写入。\n- 仅允许白名单文件豁免。\n- 默认走 inline 分支。\n',
  })
  const r = runGate(root)
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /fail=0/)
})

test('INV-1 扫描范围：skills/**/*.md 全量受管（含根级、references 与嵌套），rules/norms 一级 md 受管，knowledge/docs/brief 不扫描', () => {
  const weakLine = '- 提交前建议运行完整测试。\n'
  for (const rel of [
    seg('skills', 'demo', 'SKILL.md'),
    seg('skills', 'demo', 'notes.md'),
    seg('skills', 'standalone.md'),
    seg('skills', 'demo', 'references', 'x.md'),
    seg('skills', 'demo', 'references', 'renderers', 'y.md'),
    seg('rules', 'demo.md'),
    seg('norms', 'demo.md'),
  ]) {
    const r = runGate(fixture({ [rel]: `# demo\n${weakLine}` }))
    assert.equal(r.code, 1, `${rel} 应受管: ${r.out}`)
    assert.match(r.out, new RegExp(`${rel.replace(/\./g, '\\.')}:2:`))
  }
  const unaffected = runGate(fixture({
    [seg('rules', 'clean.md')]: '# clean\n\n- 必须保持整洁。\n',
    [seg('knowledge', 'demo.md')]: `# demo\n${weakLine}`,
    [seg('docs', 'demo.md')]: `# demo\n${weakLine}`,
    [seg('shadow-docs', 'changes', 'demo', 'brief.md')]: `# demo\n${weakLine}\n- 提交前（必须运行完整测试）。\n`,
  }))
  assert.equal(unaffected.code, 0, `非受管文件不得判红: ${unaffected.out}`)
  assert.match(unaffected.out, /fail=0/)
})

test('INV-2 括号门禁：skills/**/*.md 命中指令型括号即判红，普通括号通过，rules/norms 括号不扩面', () => {
  const reject = runGate(fixture({
    [seg('skills', 'demo', 'references', 'x.md')]: '# demo\n\n- 提交前（必须运行完整测试）。\n',
    [seg('skills', 'demo', 'nested', 'deeper', 'y.md')]: '# demo\n\n- 发布前（禁止跳过验证）。\n',
  }))
  assert.equal(reject.code, 1, `skills/**/*.md 的指令型括号必须判红: ${reject.out}`)
  assert.match(reject.out, /skills\/demo\/references\/x\.md:3:/)
  assert.match(reject.out, /skills\/demo\/nested\/deeper\/y\.md:3:/)
  assert.match(reject.out, /fail=2/)
  const marker = runGate(fixture({
    [seg('skills', 'demo', 'references', 'x.md')]: '# demo\n\n- 提交前（必须运行完整测试）。prompt-weight:ignore\n',
  }))
  assert.equal(marker.code, 1, `skills 中的 prompt-weight:ignore 不得豁免括号: ${marker.out}`)
  const pass = runGate(fixture({
    [seg('skills', 'demo', 'references', 'x.md')]: '# demo\n\n- 必须运行完整测试（详见 norms/verification.md）。\n- 默认读取（只读模式）。\n',
  }))
  assert.equal(pass.code, 0, `引用/条件型等普通括号不得误判: ${pass.out}`)
  assert.match(pass.out, /fail=0/)
  const boundary = runGate(fixture({
    [seg('rules', 'demo.md')]: '# demo\n\n- 发布前（禁止跳过验证）。\n',
    [seg('norms', 'demo.md')]: '# demo\n\n- 发布前（必须运行完整测试）。\n',
  }))
  assert.equal(boundary.code, 0, `rules/norms 的括号不在本次扩面范围: ${boundary.out}`)
  assert.match(boundary.out, /fail=0/)
})

test('INV-1 白名单：仅 norms/prompt-style.md 内带 prompt-weight:ignore 的行豁免', () => {
  const waived = runGate(fixture({ 'norms/prompt-style.md': '# 规范\n\n- 反例：提交前建议运行完整测试。prompt-weight:ignore\n' }))
  assert.equal(waived.code, 0, `白名单示例行应豁免: ${waived.out}`)
  assert.match(waived.out, /fail=0/)
  const unmarked = runGate(fixture({ 'norms/prompt-style.md': '# 规范\n\n- 反例：提交前建议运行完整测试。\n' }))
  assert.equal(unmarked.code, 1, `白名单文件内未带标记仍须判红: ${unmarked.out}`)
  assert.match(unmarked.out, /norms\/prompt-style\.md:3:/)
})

test('INV-1 白名单边界：非 norms/prompt-style.md 文件的 prompt-weight:ignore 一律不生效', () => {
  for (const rel of [seg('skills', 'demo', 'SKILL.md'), seg('rules', 'demo.md'), seg('norms', 'other.md')]) {
    const r = runGate(fixture({ [rel]: '# demo\n\n- 提交前建议运行完整测试。prompt-weight:ignore\n' }))
    assert.equal(r.code, 1, `${rel} 的豁免标记不得生效: ${r.out}`)
    assert.match(r.out, new RegExp(`${rel.replace(/\./g, '\\.')}:3:`))
    assert.match(r.out, /prompt-weight:ignore/)
  }
})

test('INV-1 当前仓库基线：npm run check:prompt-weight 退出 0 且 fail=0', () => {
  const r = runNpm('check:prompt-weight', ROOT)
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /fail=0/)
})

test('INV-2 规范自洽：prompt-style 含权重词分级与修订后的 L4，且自身纳入白名单通过机检', () => {
  const text = readFileSync(join(ROOT, 'norms', 'prompt-style.md'), 'utf8')
  assert.match(text, /^## 权重词分级/m)
  assert.match(text, /强制级/)
  assert.match(text, /弱化级/)
  assert.match(text, /白名单/)
  for (const w of STRONG) assert.ok(text.includes(w), `强制级缺词 ${w}`)
  for (const w of WEAK) assert.ok(text.includes(w), `弱化级缺词 ${w}`)
  assert.match(text, /prompt-weight:ignore/)
  assert.match(text, /默认渐进式/)
  assert.match(text, /经用户批准并在 brief 决策登记的全仓加固变更不受此限/)
  const r = runGate(ROOT)
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /fail=0/)
})

test('INV-3 GitHub 硬编码归零：执行纪律与流程步骤 provider 中立，GitLab 占位响亮阻塞且保留 GitHub 专属集成', () => {
  const FORBIDDEN = [
    '一切仓库与 GitHub 写操作',
    '通过 GitHub API 验证',
    'GitHub API 证明 PR merged',
    'type 对应 GitHub issue label',
    'github.com[:/]owner/repo',
    '非 GitHub remote',
    'GitHub Issue 必须先 plan',
  ]
  const hits = []
  for (const d of SKILLS) {
    const text = readFileSync(join(ROOT, 'skills', d, 'SKILL.md'), 'utf8')
    for (const f of FORBIDDEN) if (text.includes(f)) hits.push(`skills/${d}/SKILL.md: ${f}`)
  }
  assert.deepEqual(hits, [], `GitHub 硬编码残留:\n${hits.join('\n')}`)
  for (const d of ['shadow-dev-apply', 'shadow-dev-archive', 'shadow-dev-hotfix', 'shadow-dev-propose', 'shadow-dev-publish', 'shadow-dev-release', 'shadow-dev-review']) {
    const text = readFileSync(join(ROOT, 'skills', d, 'SKILL.md'), 'utf8')
    assert.ok(text.includes('GITLAB_PROVIDER_NOT_IMPLEMENTED'), `${d} 缺 GitLab 占位响亮阻塞说明`)
  }
  const publish = readFileSync(join(ROOT, 'skills', 'shadow-dev-publish', 'SKILL.md'), 'utf8')
  assert.match(publish, /GitHub Release/)
  assert.match(publish, /gh release create/)
  const video = readFileSync(join(ROOT, 'skills', 'shadow-dev-video', 'SKILL.md'), 'utf8')
  assert.match(video, /GitHub Actions/)
  assert.match(video, /gh workflow run/)
})

test('INV-4 机器门并入本地 CI：npm script 与 ci 链均在 npm test 前调用', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.scripts['check:prompt-weight'], 'node scripts/check-prompt-weight.mjs')
  assert.ok(pkg.scripts.test.includes('test/prompt-weight.test.mjs'), 'test 脚本未登记 prompt-weight 套件')
  const ci = pkg.scripts.ci
  assert.ok(ci.includes('npm run check:prompt-weight'), 'ci 链缺 check:prompt-weight')
  assert.ok(ci.indexOf('npm run check:prompt-weight') < ci.indexOf('npm test'), 'check:prompt-weight 必须在 npm test 之前')
})

test('INV-5 既有门不回归：frontmatter name/description 不变、skills 的 shadow-dev 命令均已在 requiresCommands 声明', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  const declared = new Set(pkg.requiresCommands || [])
  assert.equal(SKILLS.length, 15, `技能数应为 15，实际 ${SKILLS.length}`)
  for (const d of SKILLS) {
    const text = readFileSync(join(ROOT, 'skills', d, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n')
    const fm = (/^---\n([\s\S]*?)\n---/.exec(text) || [])[1] || ''
    assert.equal((/^name:\s*(.*)$/m.exec(fm) || [])[1], d, `${d} name 被改动`)
    const desc = (/^description:\s*(.*)$/m.exec(fm) || [])[1] || ''
    assert.equal(createHash('sha256').update(desc).digest('hex'), FRONTMATTER_HASH[d], `${d} description 被改动`)
    for (const ref of text.matchAll(/shadow-dev[^\S\n]+([a-z][\w-]*(?:[^\S\n]+[a-z][\w-]*){0,2})/g)) {
      const words = ref[1].replace(/\//g, ' ').split(/\s+/).filter(Boolean)
      const cand = [words.slice(0, 3).join('.'), words.slice(0, 2).join('.'), words[0]]
      assert.ok(cand.some(k => declared.has(k)), `${d} 引用了未在 requiresCommands 声明的命令: ${ref[0]}`)
    }
  }
})

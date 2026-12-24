---
{
  "schema": "shadow-dev/v1",
  "name": "20261224-chore-redesign-quality-gate",
  "type": "chore",
  "scope": "distribution",
  "status": "committed",
  "baseBranch": "main",
  "branch": "chore/20261224-chore-redesign-quality-gate",
  "files": [
    ".github/workflows/quality-gate.yml",
    "README.md",
    "knowledge/release-artifact-pipeline.md"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 106,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/106",
    "pullRequest": 107,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/107"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "fb87d746fe2555e4a3222c8066ff1e3d4b0a07ca",
    "verifiedAt": "2026-12-24T08:10:25.545Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "375b0fe0fa1b2c48a1ae28169f47523fe39dda70",
    "planHash": "c97a1303aa93ce556831809155bc9ffd69337296591bb74660c438d7abd11db3",
    "updatedAt": null,
    "lastError": null,
    "worktree": "D:\\works\\shadow-dev-workflow\\.worktree\\20261224-chore-redesign-quality-gate",
    "issuePlan": {
      "title": "[chore] 重新设计 quality-gate：单快车道 + 定时全量矩阵",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n现有 `quality-gate.yml` 对每个 PR 和 push main 固定展开 3 OS × 2 Node 共 6 个 `gate` job，每个都重复装 pinned CLI、跑全部静态门与 `npm test`。2026-12-24 的 PR #105 只改 5 个 Markdown 与 1 个技能脚本，CI 却要跑约 5 分钟；期间还因一个在途 brief 未入 INDEX 的旧门规则报红。用户明确要求不再背历史包袱，直接删除并重新设计现有工作流，让日常 PR 快、保留必要的质量守护。\n\n## 引用规范\n- `norms/verification.md`\n  - 当前结论: M 级以可重复机器探针与真实观察点取证；不新建套件断言文件；结果段必须按 `INV-n` 落到「结果」段。\n  - 适用 scope: 本变更验证与 brief 结果对账\n- `norms/code-style.md`\n  - 当前结论: 只改与当前变更直接相关的内容，不做无关重构。\n  - 适用 scope: `.github/workflows/quality-gate.yml`、`README.md`\n- `norms/domain-model.md`\n  - 当前结论: 一个 change 只允许一个主上下文；M 级必须写入「## 领域模型」最小形态。\n  - 适用 scope: 全仓领域建模\n- `knowledge/contract-probe.md`\n  - 当前结论: CI 中 guard 探针与 regression 探针仍必须可反查不变量，绿是合并门槛；不得用放宽门槛换取速度。\n  - 适用 scope: `.github/workflows/quality-gate.yml`、`scripts/check-*.mjs`、`npm test`；本变更只重排执行位置\n\n## 决策\n- **选型:** 方案 A — 直接删除旧 6 路矩阵版 `quality-gate.yml`，重写为一个工作流文件两个 job：PR/push main 走唯一 `verify` 单快车道（ubuntu-latest / Node 22，全部静态门 + Markdown-only 时跳过 `npm test`）；跨平台全矩阵降为每周 schedule 与手动 workflow_dispatch 的 `full` job。README 同步新契约。采用 `observation` 取证。\n- **对比方案:** ① 保留 6 路矩阵只做裁剪优化（未选：每 PR 仍有 6 个 shard，5 分钟级反馈不变）；② 用 workflow 级 `paths-ignore: ['**/*.md']` 整条跳过文档 PR（未选：必需检查会停在 Expected/Waiting，PR 无法合并）；③ 干脆删除 PR CI，只靠本机自证（未选：失去独立 guard 与 regression 门槛，发布链前也无法信赖 PR 结果）。\n- **理由:** 方案 A 把最贵的 `npm test` 从每个 PR 的六份重复收敛为“有非 Markdown 改动才跑的单份”，文档与 brief 改动仍保留全部静态门；跨平台兼容性检查没有被删除，而是移到不阻塞日常合入的低频全量通道。分支保护由旧的六个 `gate (...)` 上下文切换为单个 `verify`，此切换在首个 `verify` 成功后由仓库管理员动作完成，不在工作流文件中硬编码。\n- **边界:** 不改 `scripts/check-*.mjs` 的判定逻辑、不改 `publish-release.yml`、不改 brief 流程、不引入第三方路径过滤 action、不把 `npm test` 从代码改动路径删掉。现有 PR #105 的 INDEX 报红属于另一条在途记录，不在本变更里修。\n\n## 任务\n### Phase 1\n- [x] task-1 — `.github/workflows/quality-gate.yml` — 删除旧 6 路矩阵门，重写为 `verify` 单快车道 + 定时/手动 `full` 矩阵\n- [x] task-2 — `README.md` — 更新机器门表格与流水说明，描述快车道、Markdown 快路径与低频全量矩阵\n- [x] task-3 — 验证收口 — 校验 YAML 可解析、模拟验证 PR/push 的改动分类分支、运行本次触及的现有静态门与 `npm test`，回填结果并跑 `check-brief`\n\n完整 brief：shadow-docs/changes/20261224-chore-redesign-quality-gate/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261224-chore-redesign-quality-gate\",\"type\":\"chore\",\"scope\":\"distribution\",\"status\":\"reviewed\",\"branch\":\"chore/20261224-chore-redesign-quality-gate\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261224-chore-redesign-quality-gate/brief.md\",\"cliVersion\":\"1.10.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": [
        "chore"
      ]
    },
    "release": {
      "files": [
        ".github/workflows/quality-gate.yml",
        "README.md",
        "knowledge/release-artifact-pipeline.md",
        "shadow-docs/changes/20261224-chore-redesign-quality-gate/brief.md"
      ],
      "message": "chore(ci): 重设计 quality-gate 为单快车道与低频全量矩阵",
      "title": "chore(ci): 重设计 quality-gate 为单快车道与低频全量矩阵",
      "body": "## 变更\n- 删除原有 3 OS × Node 20/22 六路重复 `quality-gate` 矩阵，重写为 `verify` 单快车道与 `full` 低频全矩阵。\n- `verify` 始终执行五道静态门；diff 仅含 Markdown 时跳过 `npm test`，任意非 Markdown 路径即运行测试。\n- `full` 仅在每周 `schedule` 与手动 `workflow_dispatch` 触发，保留 3 OS × Node 20/22 全矩阵。\n- 同步 README 门禁说明，并更新知识卡 `knowledge/release-artifact-pipeline.md` 的稳定事实。\n\n## 影响\n- 行为/触发面变化：PR 与 push main 的必需检查从 6 个 `gate` 上下文收敛为单个 `verify`。\n- Markdown-only 改动跳过单测；非 Markdown 改动与定时/手动 `full` 仍保留完整验证。\n- 明确不受影响的范围：`publish-release.yml`、静态门判定逻辑、`npm test` 检查项、跨平台全矩阵覆盖均保留。\n- 合并前需管理员把分支保护必需检查切换到 `verify`；PR #105 的 INDEX 问题不在本变更内修复。\n\n## 验证\n- `check:version`、`check:requires:strict` exit 0；`git diff --check` exit 0。\n- `check:knowledge` ok=11 warn=17 fail=0；`check:brief` briefs=7 ok=5 warn=2 fail=0。\n- `check:prompt-weight` files=31 ok=31 waived=2 warn=0 fail=0；`npm test` 47/47。\n- YAML 解析、结构断言与临时仓库 diff-scope 模拟通过；review 结论 passed。\n- 未覆盖项：新 workflow 未在 GitHub Actions 真实 runner 上实跑；分支保护切换待管理员完成。\n\n## 关联\n- Closes #106\n- brief: shadow-docs/changes/20261224-chore-redesign-quality-gate/brief.md"
    },
    "commit": {
      "files": [
        ".github/workflows/publish-release.yml",
        ".github/workflows/quality-gate.yml",
        "README.md",
        "knowledge/contract-probe.md",
        "knowledge/release-artifact-pipeline.md",
        "scripts/check-release-smoke.mjs",
        "shadow-docs/INDEX.md",
        "test/prompt-weight.test.mjs",
        "test/release-smoke.test.mjs"
      ],
      "message": "chore(ci): 删除全部 GitHub Actions workflow 并适配本地门禁"
    }
  },
  "knowledge": {
    "action": "更新",
    "target": "knowledge/release-artifact-pipeline.md",
    "reason": "CI 分层门改动使 release-artifact-pipeline 的 quality-gate 矩阵覆盖事实发生变化；已原位更新该稳定事实、追加 source 并刷新 verified 与 verified-scope，保留跨平台全矩阵约束，无新卡且路由不变。"
  }
}
---

# 重新设计 quality-gate：单快车道 + 定时全量矩阵

## 动机
现有 `quality-gate.yml` 对每个 PR 和 push main 固定展开 3 OS × 2 Node 共 6 个 `gate` job，每个都重复装 pinned CLI、跑全部静态门与 `npm test`。2026-12-24 的 PR #105 只改 5 个 Markdown 与 1 个技能脚本，CI 却要跑约 5 分钟；期间还因一个在途 brief 未入 INDEX 的旧门规则报红。用户明确要求不再背历史包袱，直接删除并重新设计现有工作流，让日常 PR 快、保留必要的质量守护。

## 复杂度评级
- **评级:** M
- **理由:** 重写一个 GitHub Actions 工作流并同步 README 契约说明，不修改公共 CLI 接口、运行时模块或数据结构；影响面为 CI 反馈速度与文档描述。
- **期望验证深度:** runtime
- **取证策略:** observation

## 领域模型
- **限界上下文:** `distribution` — 负责产物打包、多宿主分发、版本与发布链；`.github/workflows/` 归此上下文。上游 `execution-layer` 仅经 pinned CLI 能力契约消费；本变更不改其命令目录、不改 `scripts/` 与知识卡片。
- **聚合与不变量:**
  - `INV-1 单快车道`: `quality-gate.yml` 的 PR/push main 只运行唯一非矩阵 job `verify`（ubuntu-latest、Node 22），不再展开 3 OS × 2 Node；`verify` 内保留版本同源、能力一致性 strict、知识治理（带 --forbid）、brief 契约、强权重词五道静态门，顺序在 `npm test` 之前。
  - `INV-2 Markdown 快路径`: `verify` 由 diff 判定改动范围：非空且全部路径以 `.md` 结尾时输出 `run_tests=false` 并跳过 `npm test`；存在任意非 Markdown 路径时运行 `npm test`。PR 取 base sha..head sha，push 取 before..head；缺失/全零 before 时保守运行测试。
  - `INV-3 低频全量矩阵`: `full` job 仅在 schedule 与 workflow_dispatch 触发，使用 3 OS × Node 20/22 矩阵，英文 job 名为 `full (os / node version)`，并跑全部静态门与 `npm test`；它不是 PR 分支保护的必需检查。
  - `INV-4 契约与文档同步`: `README.md` 的机器门表格与流水说明描述新触发分层和 Markdown-only 快路径；`publish-release.yml` 不改；现有 `test/prompt-weight.test.mjs` 仍通过（两条工作流的 `check:prompt-weight` 均先于 `npm test`）。

## 引用规范
- `norms/verification.md`
  - 当前结论: M 级以可重复机器探针与真实观察点取证；不新建套件断言文件；结果段必须按 `INV-n` 落到「结果」段。
  - 适用 scope: 本变更验证与 brief 结果对账
- `norms/code-style.md`
  - 当前结论: 只改与当前变更直接相关的内容，不做无关重构。
  - 适用 scope: `.github/workflows/quality-gate.yml`、`README.md`
- `norms/domain-model.md`
  - 当前结论: 一个 change 只允许一个主上下文；M 级必须写入「## 领域模型」最小形态。
  - 适用 scope: 全仓领域建模
- `knowledge/contract-probe.md`
  - 当前结论: CI 中 guard 探针与 regression 探针仍必须可反查不变量，绿是合并门槛；不得用放宽门槛换取速度。
  - 适用 scope: `.github/workflows/quality-gate.yml`、`scripts/check-*.mjs`、`npm test`；本变更只重排执行位置

## 决策
- **选型:** 方案 A — 直接删除旧 6 路矩阵版 `quality-gate.yml`，重写为一个工作流文件两个 job：PR/push main 走唯一 `verify` 单快车道（ubuntu-latest / Node 22，全部静态门 + Markdown-only 时跳过 `npm test`）；跨平台全矩阵降为每周 schedule 与手动 workflow_dispatch 的 `full` job。README 同步新契约。采用 `observation` 取证。
- **对比方案:** ① 保留 6 路矩阵只做裁剪优化（未选：每 PR 仍有 6 个 shard，5 分钟级反馈不变）；② 用 workflow 级 `paths-ignore: ['**/*.md']` 整条跳过文档 PR（未选：必需检查会停在 Expected/Waiting，PR 无法合并）；③ 干脆删除 PR CI，只靠本机自证（未选：失去独立 guard 与 regression 门槛，发布链前也无法信赖 PR 结果）。
- **理由:** 方案 A 把最贵的 `npm test` 从每个 PR 的六份重复收敛为“有非 Markdown 改动才跑的单份”，文档与 brief 改动仍保留全部静态门；跨平台兼容性检查没有被删除，而是移到不阻塞日常合入的低频全量通道。分支保护由旧的六个 `gate (...)` 上下文切换为单个 `verify`，此切换在首个 `verify` 成功后由仓库管理员动作完成，不在工作流文件中硬编码。
- **边界:** 不改 `scripts/check-*.mjs` 的判定逻辑、不改 `publish-release.yml`、不改 brief 流程、不引入第三方路径过滤 action、不把 `npm test` 从代码改动路径删掉。现有 PR #105 的 INDEX 报红属于另一条在途记录，不在本变更里修。

## 任务
### Phase 1
- [x] task-1 — `.github/workflows/quality-gate.yml` — 删除旧 6 路矩阵门，重写为 `verify` 单快车道 + 定时/手动 `full` 矩阵
- [x] task-2 — `README.md` — 更新机器门表格与流水说明，描述快车道、Markdown 快路径与低频全量矩阵
- [x] task-3 — 验证收口 — 校验 YAML 可解析、模拟验证 PR/push 的改动分类分支、运行本次触及的现有静态门与 `npm test`，回填结果并跑 `check-brief`

## 结果
- 实际耗时: 约 15 分钟（2026-12-24 15:56–16:10，工作流重写、验证、知识卡同步与结果回填）
- 验证: 全部检查通过（YAML 与结构断言、diff scope 临时仓库模拟、静态门、`npm test` 47/47）；4/4 不变量有观察点；取证基线 commit `fb87d74`（工作区为未提交改动；最终门禁与 `npm test` 在知识卡同步后复跑全绿）
- 偏差:
  1. 首次全量 `npm test` 第 47 项（`test/prompt-weight.test.mjs:182`）失败：workflow 顶部注释先出现字面量“npm test”，被顺序断言 `indexOf` 误命中；将注释改为“跳过单元测试”后 `npm test` 47/47 全绿。只改注释，无逻辑变化。
  2. 新 workflow 的真实 GitHub Actions 运行只能在提交/推送后观察；本阶段以 YAML 解析、结构断言、临时 Git 仓库执行 diff scope 脚本、全部本地静态门与 `npm test` 验证。
- 观察点:
  - `INV-1` | 观察点：`npx --yes js-yaml .github/workflows/quality-gate.yml` → exit 0；结构断言 `triggerOn=true`、`verifyName="verify"`、`verifyRunner="ubuntu-latest"`、`verifyMatrix=null`；五道静态门（`check:version`、`check:requires:strict`、`check:knowledge -- --forbid`、`check:brief`、`check:prompt-weight`）均 exit 0；`npm test` → `tests 47 / pass 47 / fail 0`，exit 0；取证 commit `fb87d74`。
  - `INV-2` | 观察点：在临时 Git 仓库执行由 js-yaml 从 workflow 解析出的 `scope` 脚本 → `PR md-only: run_tests=false`、`PR code: run_tests=true`、`push md-only: run_tests=false`、`push code: run_tests=true`、`push new branch all-zero-before code: run_tests=true`；`npm test` step 以 `if: steps.scope.outputs.run_tests == 'true'` 受控；取证 commit `fb87d74`。
  - `INV-3` | 观察点：YAML 结构断言 → `jobs` 仅 `verify` 与 `full`，`full.if="${{ github.event_name == 'schedule' || github.event_name == 'workflow_dispatch' }}"`，`full.strategy.matrix.os=["ubuntu-latest","macos-latest","windows-latest"]`、`full.strategy.matrix.node=["20","22"]`、`fail-fast=false`；`full` 的 `npm test` step 不依赖 `scope` 输出；取证 commit `fb87d74`。
  - `INV-4` | 观察点：`git diff --check` exit 0；`git diff -- README.md` → 机器门表格行更新为“非 Markdown 改动才在 `verify` 跑；`full` 仅每周/手动 3 OS × Node 20/22”，说明段更新为“单条 verify 快车道（ubuntu-latest / Node 22）：五道静态门始终执行；改动全部是 Markdown 时跳过 `npm test`，只要出现非 Markdown 文件就跑。3 OS × Node 20/22 的全矩阵降为低频 `full` job，只在每周定时与手动 `workflow_dispatch` 触发，不阻塞 PR”；`git diff --name-only` 仅 `.github/workflows/quality-gate.yml`、`README.md`、`knowledge/release-artifact-pipeline.md`（新 change 目录 untracked），`publish-release.yml` 未改；`npm test` 47/47（含 prompt-weight 两条工作流顺序断言）exit 0；取证 commit `fb87d74`。
  - 收口门：`node scripts/check-brief.mjs` → `摘要: briefs=7 ok=5 warn=2 fail=0`，exit 0；本 brief `[.] shadow-docs/changes/20261224-chore-redesign-quality-gate/brief.md 评级=M status=branched 不变量=0 对账=n/a`（M 级门按设计只检领域模型段）；取证 commit `fb87d74`。
  - Knowledge 同步：`knowledge/release-artifact-pipeline.md` 将「quality-gate.yml 覆盖 push main 与所有 PR，矩阵含 windows」更新为「PR/push main 单 `verify` 快车道 + 每周/手动 `full` 3 OS × Node 20/22 矩阵」；`verified: 2026-12-24`、追加本 brief source、`verified-scope` 追加本轮验证记录；取证 commit `fb87d74`。

## 知识评估
- **预期影响:** 更新
- **候选卡片:** `knowledge/release-artifact-pipeline.md`
- **理由:** 该卡执行约束原称 `quality-gate.yml` 覆盖 push main 与所有 PR 的矩阵含 windows；本次分层后该矩阵只在每周/手动 `full` job 运行，PR/push main 由单 `verify` 快车道执行。稳定事实已变化，原位同步该卡并追加 source/verified；保留全矩阵跨平台覆盖约束，无新卡，menu 路由不变。

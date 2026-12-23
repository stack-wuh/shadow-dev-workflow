---
{
  "schema": "shadow-dev/v1",
  "name": "20261223-fix-brief-gate-grandfather-legacy-briefs",
  "type": "fix",
  "scope": "workflow-governance",
  "status": "published",
  "baseBranch": "main",
  "branch": "fix/20261223-fix-brief-gate-grandfather-legacy-briefs",
  "files": [
    "knowledge/contract-probe.md",
    "scripts/check-brief.mjs",
    "test/brief-gate.test.mjs"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 102,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/102",
    "pullRequest": 103,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/103"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "65234b383e33896bf7ce1cbdfe67de1f6f8158f6",
    "verifiedAt": "2026-12-23T11:47:55.807Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "pr:103",
    "planHash": "f3ed6f3d1c7ed87f4d9ae69eba88045ce756b757ca06a71d110d9b12fa158048",
    "updatedAt": null,
    "lastError": null,
    "worktree": "D:\\works\\shadow-dev-workflow\\.worktree\\20261223-fix-brief-gate-grandfather-legacy-briefs",
    "issuePlan": {
      "title": "[fix] brief 契约门补录 CLI 历史 brief 豁免",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n`shadow-dev-cli` 的 worktree change `20261223-feature-worktree-setup-hook` 自身已通过 brief 契约检查，但整仓 `node scripts/check-brief.mjs --root D:\\works\\shadow-dev-cli\\.worktree\\20261223-feature-worktree-setup-hook` 仍因两份历史 brief 退出 1：\n\n- `20261010-feature-brief-scope-amend`：`MISSING_DOMAIN_MODEL`、`ASSERT_FIRST_NEEDS_L`。\n- `20261010-fix-worktree-uncommitted-brief`：`EMPTY_INV_LIST`、`MISSING_EVIDENCE_STRATEGY`。\n\n这两份 brief 均早于门实现：其引入提交分别是 `f8294eb`（2026-10-10 15:40:37 +0800）和 `155609b`（2026-10-11 17:45:09 +0800），而 `scripts/check-brief.mjs` 由提交 `2822036`（2026-10-12 12:39:39 +0800）引入。门自身注释声明“只作用于新立项与其后在途 brief”，并明确追溯判红旧 brief 会逼执行者改旧文档换绿灯。此次阻塞的直接原因是 `scripts/check-brief.mjs:11-16` 的 `GRANDFATHERED` 名单只列了两份 workflow 历史 brief，漏列了这两份 CLI 的 pre-gate brief。\n\n**非目标：** 不修改 `shadow-dev-cli` 的两份历史 brief，不改当前 worktree brief，不放宽任何未列入名单的 brief 校验；不改 CLI 代码、测试或 `requiresCommands`；不提交、不推送、不进入 release。\n\n## 引用规范\n- `knowledge/contract-probe.md`（verified-depth: runtime）\n  - 当前结论: guard 探针必须绿；豁免名单只减不增且每次运行点名；不追溯 archive 与门生效前历史 brief。\n  - 适用 scope: `scripts/check-brief.mjs` 与 `test/brief-gate.test.mjs`；本 change 需按决策将“豁免”的边界精确为允许有历史证据的 pre-gate 漏列补录，并同步修订卡片。\n- `norms/verification.md`\n  - 当前结论: brief 契约门是放行判据之一；L 级 brief 必须有不变量、取证策略与逐条观察点；guard 探针必须绿。\n  - 适用 scope: 本 change 的 L 级 brief、门测试与真实 CLI 根取证。\n- `norms/code-style.md`\n  - 当前结论: 最小改动、只处理当前问题；不顺手清理无关代码或与本次无关的历史重复内容。\n  - 适用 scope: 只改豁免名单、对应测试与必要的知识卡两处句子。\n\n## 决策\n- **选型:** 方案 A — 在 `scripts/check-brief.mjs` 的 `GRANDFATHERED` 中补录 `20261010-feature-brief-scope-amend` 与 `20261010-fix-worktree-uncommitted-brief`；在 `test/brief-gate.test.mjs` 增加“历史名称被点名豁免且退出 0、非名单坏 brief 仍判红”的回归断言；在 `knowledge/contract-probe.md` 将豁免规则精确为“不得为新 brief 增量；有历史证据的 pre-gate 漏列补录除外”。\n- **对比方案:** 方案 B（仅两行名单热修，不改测试与知识卡）未选：虽然更短，但门行为没有断言保护，且 active Knowledge 的字面冲突仍在；方案 C（回填历史 brief 使其过门，或归档旧 brief）未选：前者篡改历史审计，后者受 `archive` 的 `review.verifiedCommit === HEAD` 与已合并 PR 前置约束，需额外重审历史变更。\n- **理由:** 门的不追溯契约与两份 brief 的引入时间证明这是初始白名单漏列，而非新豁免；补录不改任何历史 brief、不放宽未列入名称的校验，且通过回归断言与真实 CLI 根运行同时验证。知识卡同步修订可避免“只减不增”与仓库现实长期冲突。本 change 不涉及 CLI 命令或能力声明，`requiresCommands` 不变。\n\n## 任务\n### Phase 1 — 断言优先\n\n- [x] task-1 — `test/brief-gate.test.mjs` — 先写两条回归断言：对以本 change 的两个历史 brief 名构造的旧格式不合规夹具，门退出 0 且输出 `GRANDFATHERED`；同时断言未豁免的坏夹具仍退出 1。运行 `node --test test/brief-gate.test.mjs`，记录新增断言先红的命令与原因。\n\n### Phase 2 — 门补录与转绿\n\n- [x] task-2 — `scripts/check-brief.mjs` — 在 `GRANDFATHERED` 补录两个 pre-gate 名称；将名单注释明确为「只减不增；仅允许对门生效前漏列的旧 brief 做有历史证据的补录」。不改其它校验、匹配逻辑或输出格式。运行 `node --test test/brief-gate.test.mjs` 全绿。\n\n### Phase 3 — 知识卡与真实根取证\n\n- [x] task-3 — `knowledge/contract-probe.md` — 仅修订两处「豁免名单只减不增」为「不得为新 brief 增量；有历史证据的 pre-gate 漏列补录除外」，并在 `source` 加入 `changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md`；不清理其它历史重复段落，不改其它结论。\n- [x] task-4 — `shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md` — 在「## 结果」按 `INV-1` 至 `INV-4` 逐行写观察点、真实输出与取证 commit；运行 `node --test test/brief-gate.test.mjs`、`npm run check:brief`（workflow 仓根）与 `node scripts/check-brief.mjs --root D:\\works\\shadow-dev-cli\\.worktree\\20261223-feature-worktree-setup-hook` 并记录。\n\n完整 brief：shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261223-fix-brief-gate-grandfather-legacy-briefs\",\"type\":\"fix\",\"scope\":\"workflow-governance\",\"status\":\"reviewed\",\"branch\":\"fix/20261223-fix-brief-gate-grandfather-legacy-briefs\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md\",\"cliVersion\":\"1.10.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": [
        "fix"
      ]
    },
    "release": {
      "files": [
        "knowledge/contract-probe.md",
        "scripts/check-brief.mjs",
        "shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md",
        "test/brief-gate.test.mjs"
      ],
      "message": "fix: 补录两份历史 brief 的契约门豁免",
      "title": "fix: 补录两份历史 brief 的契约门豁免",
      "body": "## 变更\n- 将以下两份 pre-gate 历史 brief 补录到 `GRANDFATHERED`：\n- `20261010-feature-brief-scope-amend`\n- `20261010-fix-worktree-uncommitted-brief`\n- 注释明确仅允许补录门生效前已存在、有引入提交证据的历史 brief。\n- 新增回归断言，覆盖已豁免与未列入名单两类边界。\n- 更新 `knowledge/contract-probe.md` 的豁免边界，并追加本次来源。\n\n## 影响\n- 行为/触发面变化：两份 pre-gate 历史 brief 由判红改为输出 `GRANDFATHERED` 警告，其余判定不变。\n- 明确不受影响的范围：新 brief 与未列入名单的旧格式 brief 仍按现行规则判红。\n\n## 验证\n- `node --test test/brief-gate.test.mjs` → 11/11 通过。\n- `node scripts/check-brief.mjs`（workflow 根）→ `briefs=7 ok=5 warn=2 fail=0`。\n- `node scripts/check-brief.mjs`（真实 CLI 根）→ `briefs=4 ok=2 warn=2 fail=0`。\n- `npm run check:knowledge` → `ok=11 warn=16 fail=0`；`npm test` → 47/47。\n- 未覆盖项：PR 合并后的远端 CI 复验；全量 `npm test` 来自 apply 台账。\n\n## 关联\n- Closes #102\n- brief: shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md"
    }
  },
  "knowledge": {
    "action": "更新",
    "target": "knowledge/contract-probe.md",
    "reason": "四项任务完成；GRANDFATHERED 补录两份 pre-gate 历史 brief，门测试先红后绿 11/11；contract-probe 豁免边界同步且 check:knowledge exit 0；workflow 根与真实 CLI 根 check-brief 均 exit 0 fail=0，真实根两份历史 brief 以 GRANDFATHERED 点名；无越界或未登记公开名词。"
  }
}
---

# brief 契约门补录 CLI 历史 brief 豁免

## 动机

`shadow-dev-cli` 的 worktree change `20261223-feature-worktree-setup-hook` 自身已通过 brief 契约检查，但整仓 `node scripts/check-brief.mjs --root D:\works\shadow-dev-cli\.worktree\20261223-feature-worktree-setup-hook` 仍因两份历史 brief 退出 1：

- `20261010-feature-brief-scope-amend`：`MISSING_DOMAIN_MODEL`、`ASSERT_FIRST_NEEDS_L`。
- `20261010-fix-worktree-uncommitted-brief`：`EMPTY_INV_LIST`、`MISSING_EVIDENCE_STRATEGY`。

这两份 brief 均早于门实现：其引入提交分别是 `f8294eb`（2026-10-10 15:40:37 +0800）和 `155609b`（2026-10-11 17:45:09 +0800），而 `scripts/check-brief.mjs` 由提交 `2822036`（2026-10-12 12:39:39 +0800）引入。门自身注释声明“只作用于新立项与其后在途 brief”，并明确追溯判红旧 brief 会逼执行者改旧文档换绿灯。此次阻塞的直接原因是 `scripts/check-brief.mjs:11-16` 的 `GRANDFATHERED` 名单只列了两份 workflow 历史 brief，漏列了这两份 CLI 的 pre-gate brief。

**非目标：** 不修改 `shadow-dev-cli` 的两份历史 brief，不改当前 worktree brief，不放宽任何未列入名单的 brief 校验；不改 CLI 代码、测试或 `requiresCommands`；不提交、不推送、不进入 release。

## 复杂度评级

- **评级:** L
- **理由:** 契约变更＝改变 guard 门对历史 brief 的判定行为（把两份具体名称纳入既有显式豁免）；触及面＝门脚本、门自身的断言套件与 active Knowledge 的执行约束；可发现性＝若误改名单会隐藏未来坏 brief，必须由拒绝路径断言与真实 CLI 根运行共同钉住。另因变更包含 `test/brief-gate.test.mjs`，按门规则必须评级 L。
- **期望验证深度:** unit（断言先红后绿 + 门测试全套）＋ runtime（在真实 CLI worktree 根运行门）。
- **取证策略:** assert-first

## 领域模型

- **限界上下文:** `workflow-governance` — 开发流程治理：规范、技能、知识路由、brief 生命周期与质量门禁语义。上游 `execution-layer`，下游各项目 `shadow-docs/`。**反腐边界**：只修门对历史 brief 的显式豁免名册、对应断言与知识卡边界，不修改 CLI 执行层或任何历史 brief 内容。
- **统一语言增量:** 「pre-gate 漏列补录」——仅针对引入 commit 早于门实现 commit、且当时已存在但漏入 `GRANDFATHERED` 的 brief 进行补录；不等于给未来 brief 新开豁免通道。
- **聚合与不变量:**
  - `INV-1 brief-contract gate / pre-gate 补录`：`GRANDFATHERED` 包含 `20261010-feature-brief-scope-amend` 与 `20261010-fix-worktree-uncommitted-brief`；门对这两份名称的旧格式不合规夹具输出 `GRANDFATHERED` 警告并以 0 退出。
  - `INV-2 brief-contract gate / 严格边界`：未列入名单的不合规 brief 仍按原有错误码判红并退出 1；原有用例保持绿，不引入通用跳过或弱化其它校验。
  - `INV-3 contract-probe / 知识口径`：`knowledge/contract-probe.md` 中两处「豁免名单只减不增」修订为「不得为新 brief 增量；有历史证据的 pre-gate 漏列补录除外」，并加入本次 brief 的 source；卡片保持 active，其余结论不变。
  - `INV-4 verification / 真实根`：在 workflow 仓更新门后，`node scripts/check-brief.mjs --root D:\works\shadow-dev-cli\.worktree\20261223-feature-worktree-setup-hook` 退出 0、`fail=0`，两份历史 brief 以 `[!] GRANDFATHERED` 点名；本仓自身门禁与测试不回归。
- **领域事件:** 补录合入并验证后，CLI 根不再因两份 pre-gate brief 判红，而是显式输出豁免警告；CLI 变更可据此重新进入 review。

## 引用规范

- `knowledge/contract-probe.md`（verified-depth: runtime）
  - 当前结论: guard 探针必须绿；豁免名单只减不增且每次运行点名；不追溯 archive 与门生效前历史 brief。
  - 适用 scope: `scripts/check-brief.mjs` 与 `test/brief-gate.test.mjs`；本 change 需按决策将“豁免”的边界精确为允许有历史证据的 pre-gate 漏列补录，并同步修订卡片。
- `norms/verification.md`
  - 当前结论: brief 契约门是放行判据之一；L 级 brief 必须有不变量、取证策略与逐条观察点；guard 探针必须绿。
  - 适用 scope: 本 change 的 L 级 brief、门测试与真实 CLI 根取证。
- `norms/code-style.md`
  - 当前结论: 最小改动、只处理当前问题；不顺手清理无关代码或与本次无关的历史重复内容。
  - 适用 scope: 只改豁免名单、对应测试与必要的知识卡两处句子。

## 决策

- **选型:** 方案 A — 在 `scripts/check-brief.mjs` 的 `GRANDFATHERED` 中补录 `20261010-feature-brief-scope-amend` 与 `20261010-fix-worktree-uncommitted-brief`；在 `test/brief-gate.test.mjs` 增加“历史名称被点名豁免且退出 0、非名单坏 brief 仍判红”的回归断言；在 `knowledge/contract-probe.md` 将豁免规则精确为“不得为新 brief 增量；有历史证据的 pre-gate 漏列补录除外”。
- **对比方案:** 方案 B（仅两行名单热修，不改测试与知识卡）未选：虽然更短，但门行为没有断言保护，且 active Knowledge 的字面冲突仍在；方案 C（回填历史 brief 使其过门，或归档旧 brief）未选：前者篡改历史审计，后者受 `archive` 的 `review.verifiedCommit === HEAD` 与已合并 PR 前置约束，需额外重审历史变更。
- **理由:** 门的不追溯契约与两份 brief 的引入时间证明这是初始白名单漏列，而非新豁免；补录不改任何历史 brief、不放宽未列入名称的校验，且通过回归断言与真实 CLI 根运行同时验证。知识卡同步修订可避免“只减不增”与仓库现实长期冲突。本 change 不涉及 CLI 命令或能力声明，`requiresCommands` 不变。

## 任务

### Phase 1 — 断言优先

- [x] task-1 — `test/brief-gate.test.mjs` — 先写两条回归断言：对以本 change 的两个历史 brief 名构造的旧格式不合规夹具，门退出 0 且输出 `GRANDFATHERED`；同时断言未豁免的坏夹具仍退出 1。运行 `node --test test/brief-gate.test.mjs`，记录新增断言先红的命令与原因。

### Phase 2 — 门补录与转绿

- [x] task-2 — `scripts/check-brief.mjs` — 在 `GRANDFATHERED` 补录两个 pre-gate 名称；将名单注释明确为「只减不增；仅允许对门生效前漏列的旧 brief 做有历史证据的补录」。不改其它校验、匹配逻辑或输出格式。运行 `node --test test/brief-gate.test.mjs` 全绿。

### Phase 3 — 知识卡与真实根取证

- [x] task-3 — `knowledge/contract-probe.md` — 仅修订两处「豁免名单只减不增」为「不得为新 brief 增量；有历史证据的 pre-gate 漏列补录除外」，并在 `source` 加入 `changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md`；不清理其它历史重复段落，不改其它结论。
- [x] task-4 — `shadow-docs/changes/20261223-fix-brief-gate-grandfather-legacy-briefs/brief.md` — 在「## 结果」按 `INV-1` 至 `INV-4` 逐行写观察点、真实输出与取证 commit；运行 `node --test test/brief-gate.test.mjs`、`npm run check:brief`（workflow 仓根）与 `node scripts/check-brief.mjs --root D:\works\shadow-dev-cli\.worktree\20261223-feature-worktree-setup-hook` 并记录。

## 结果

- 实际耗时: 5 分钟
- 验证:

| 不变量 | 观察点 |
|---|---|
| INV-1 | 观察点：`node --test test/brief-gate.test.mjs` → 新增用例“INV-1 pre-gate 补录：两个历史 brief 被显式豁免并点名”通过（tests 11 / pass 11 / fail 0，duration_ms 1460.504）；补录前同用例先红：`MISSING_DOMAIN_MODEL`、`ASSERT_FIRST_NEEDS_L`、`1 !== 0`；取证 commit 65234b3。 |
| INV-2 | 观察点：`node --test test/brief-gate.test.mjs` → 新增用例“INV-2 严格边界：未列入豁免名单的不合规 brief 仍判红”通过（未豁免旧格式夹具仍 exit=1，含 `MISSING_DOMAIN_MODEL`、`ASSERT_FIRST_NEEDS_L`，无 `GRANDFATHERED`）；真实 CLI 根退出 0 且仅名单内两份输出 `[!] GRANDFATHERED`（warn=2、fail=0）；取证 commit 65234b3。 |
| INV-3 | 观察点：`npm run check:knowledge` → exit=0，`knowledge/contract-probe.md: domain「workflow-governance」∈ 地图值域`，摘要 `ok=11 warn=16 fail=0`；`git diff -- knowledge/contract-probe.md` → 仅 source 新增本次 brief 与两处豁免边界句修订；取证 commit 65234b3。 |
| INV-4 | 观察点：`node scripts/check-brief.mjs --root D:\works\shadow-dev-cli\.worktree\20261223-feature-worktree-setup-hook`（工作目录为当前 workflow worktree）→ exit=0，`briefs=4 ok=2 warn=2 fail=0`，两份 pre-gate brief 均以 `[!] GRANDFATHERED` 点名；workflow 根 `check-brief` → exit=0，`briefs=7 ok=5 warn=2 fail=0`；`npm test` → tests 47 / pass 47 / fail 0，duration_ms 7921.4495；取证 commit 65234b3。 |

## 知识评估

- **预期影响:** 更新
- **候选卡片:** `knowledge/contract-probe.md`（既有 active 卡，verified-depth: runtime）
- **理由:** 本次是门对「pre-gate 漏列补录」的例外澄清，更新既有卡最准确；不新增竞争卡片，不改其它规范。更新后的知识结论与测试证据由 review 终判。

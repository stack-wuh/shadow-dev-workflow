---
{
  "schema": "shadow-dev/v1",
  "name": "20261224-chore-rollout-prompt-style",
  "type": "chore",
  "scope": "workflow-governance",
  "status": "published",
  "baseBranch": "main",
  "branch": "chore/20261224-chore-rollout-prompt-style",
  "files": [
    "norms/prompt-style.md",
    "scripts/check-prompt-weight.mjs",
    "skills/shadow-dev-drawio/references/component-distribution.md",
    "skills/shadow-dev-drawio/references/data-field-source.md",
    "skills/shadow-dev-drawio/references/flowchart.md",
    "skills/shadow-dev-drawio/references/page-flow.md",
    "skills/shadow-dev-drawio/references/renderers/ascii.md",
    "skills/shadow-dev-drawio/references/renderers/drawio.md",
    "skills/shadow-dev-drawio/references/state-machine.md",
    "skills/shadow-dev-notion/references/chrome-upload-playbook.md",
    "skills/shadow-dev-notion/references/visual-system.md",
    "skills/shadow-dev-release/SKILL.md",
    "skills/shadow-dev-tdd/SKILL.md",
    "skills/shadow-dev-tdd/implementer-prompt.md",
    "skills/shadow-dev-tdd/task-reviewer-prompt.md",
    "skills/shadow-dev-video/SKILL.md",
    "skills/shadow-dev-video/ai-director.md",
    "skills/shadow-dev-video/references/v12-evidence.md",
    "skills/shadow-dev-video/remotion-capabilities.md",
    "test/prompt-weight.test.mjs"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 108,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/108",
    "pullRequest": 109,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/109"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "fe34afe25bf87c71b3c61e2b0d6a2ac48dcbcf5b",
    "verifiedAt": "2026-12-24T09:27:24.840Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "pr:109",
    "planHash": "6896a09dafd5c26b0338e78754b6df8ae379c7b38c27596cb69ec13c8089065d",
    "updatedAt": null,
    "lastError": null,
    "worktree": "D:\\works\\shadow-dev-workflow\\.worktree\\20261224-chore-rollout-prompt-style",
    "issuePlan": {
      "title": "[chore] 全技能树 prompt-style 机检与存量清理",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n`norms/prompt-style.md` 已规定弱化词、绝对路径、四类括号与残留正则，但现行 `check-prompt-weight` 门只扫 `skills/*/SKILL.md` 与 `rules/*.md`、`norms/*.md` 的弱化词/绝对路径；技能树中的 references 和子目录 Markdown 未受管，导致 prompt-style 的括号规则无法在全技能树落地。当前 `skills/**/*.md` 仍有 16 处弱化词、1 处绝对路径、21 处四类括号残留，分布在 17 个技能文件，需要一次性清理并由机检门防回潮。经用户确认，本变更不修改 propose/apply/review 技能，也不扩大 rules/norms 的括号检查范围。\n\n## 引用规范\n- `norms/prompt-style.md`（scope: `skills/`、`rules/`、`norms/`）— 当前结论：弱化词、绝对路径、四类括号与残留正则是硬约束；本次是用户批准的全技能树加固，需在决策中登记。\n- `norms/code-style.md`（scope: 本仓）— 当前结论：渐进治理，仅直接相关的改动不预先抽象；本变更按此原则复用现有门禁，不新建平行脚本。\n- `norms/verification.md`（scope: 本仓）— 当前结论：L 级按 `assert-first` 先红后绿，并按不变量逐条留观察点；结果段用于对账。\n- `knowledge/contract-probe.md`（scope: 本仓）— 当前结论：优先把断言挂在现有套件/固定 fixture，守卫与回归探测必须可重复；本变更扩展现有 `test/prompt-weight.test.mjs`。\n\n## 决策\n- **选型:** 方案 1（已获用户批准）：扩展现有 `scripts/check-prompt-weight.mjs` 递归扫描 `skills/**/*.md`，对 skills 文件增加 prompt-style 括号残留机检；同步更新测试、规范措辞，并清理全部 17 个技能文件的存量命中。\n- **对比方案:** 方案 2：另建 `check-prompt-style` 门，需新增脚本、测试与 CI 接线，并同步维护两套扫描；方案 3：只清理存量、不把括号纳入门禁，规则无法防回潮。\n- **理由:** 方案 1 复用现有弱化词/绝对路径/白名单/CI 接线，新增的只有技能树扫描面与括号检查，最少实现、最低维护；不修改 propose/apply/review，不扩大 rules/norms 的括号检查；用户于 2026-12-24 明确选择方案 1。\n- **全技能树加固授权:** 用户于 2026-12-24 选择全量落地并确认方案 1，授权对本仓全部 `skills/**/*.md` 做本次加固；作为 `norms/prompt-style.md` 渐进治理范围的已登记例外。\n\n## 任务\n### Phase 1 — 测试先行\n\n- [x] task-1 — `test/prompt-weight.test.mjs` — 修改旧「references 不受扫描」断言为受管；新增扫描面用例（根级技能 md、references 子目录、嵌套目录命中；docs/brief 不命中）、括号拒绝/通过用例（含 rules/norms 边界）、15 个技能 description 哈希保护；先运行 `node --test test/prompt-weight.test.mjs` 确认红。\n\n### Phase 2 — 门禁与规范\n\n- [x] task-2 — `scripts/check-prompt-weight.mjs` — `listTargets()` 递归收集 `skills/**/*.md` 并保持 rules/norms 的现有扫描；对 skills 路径增加 prompt-style 括号残留检查；保持白名单与输出语义；运行 `node --check`、定向测试转绿。\n- [x] task-3 — `norms/prompt-style.md` — 更新适用范围为 `skills/**/*.md` 全树，并写明弱化词/绝对路径覆盖全部受管路径、括号机检仅覆盖 skills、rules/norms 的括号暂不扩面；不改四类括号与残留正则本身的语义。\n\n### Phase 3 — 技能树存量清理\n\n- [x] task-4 — `skills/shadow-dev-drawio/references/component-distribution.md`、`data-field-source.md`、`flowchart.md`、`page-flow.md`、`renderers/ascii.md`、`renderers/drawio.md`、`state-machine.md` — 清理该组 7 文件中的弱化词 1、绝对路径 1、括号残留 19（13 处括号 + 1 弱化词 + 1 绝对路径）；绝对路径改为规范允许的占位形式，保持示例用途。\n- [x] task-5 — `skills/shadow-dev-notion/references/chrome-upload-playbook.md`、`visual-system.md`、`skills/shadow-dev-release/SKILL.md`、`skills/shadow-dev-tdd/SKILL.md`、`implementer-prompt.md`、`task-reviewer-prompt.md` — 清理该组 6 文件的弱化词 11、括号残留 4；保留验收与流程约束强度。\n- [x] task-6 — `skills/shadow-dev-video/SKILL.md`、`ai-director.md`、`references/v12-evidence.md`、`remotion-capabilities.md` — 清理该组 4 文件的弱化词 4、括号残留 4；保留默认值与安全约束。\n\n### Phase 4 — 收口\n\n- [x] task-7 — 全量验收与证据回写 — 运行 `npm run check:prompt-weight`、`node --test test/prompt-weight.test.mjs`、`npm test`、`node scripts/check-brief.mjs`、`node scripts/check-knowledge.mjs`；记录四个 `INV` 的观察点与命令输出到 `## 结果`，确认只改声明内文件后退出 apply。\n\n完整 brief：shadow-docs/changes/20261224-chore-rollout-prompt-style/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261224-chore-rollout-prompt-style\",\"type\":\"chore\",\"scope\":\"workflow-governance\",\"status\":\"reviewed\",\"branch\":\"chore/20261224-chore-rollout-prompt-style\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261224-chore-rollout-prompt-style/brief.md\",\"cliVersion\":\"1.10.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": [
        "chore"
      ]
    },
    "release": {
      "files": [
        "norms/prompt-style.md",
        "scripts/check-prompt-weight.mjs",
        "shadow-docs/changes/20261224-chore-rollout-prompt-style/",
        "skills/shadow-dev-drawio/references/component-distribution.md",
        "skills/shadow-dev-drawio/references/data-field-source.md",
        "skills/shadow-dev-drawio/references/flowchart.md",
        "skills/shadow-dev-drawio/references/page-flow.md",
        "skills/shadow-dev-drawio/references/renderers/ascii.md",
        "skills/shadow-dev-drawio/references/renderers/drawio.md",
        "skills/shadow-dev-drawio/references/state-machine.md",
        "skills/shadow-dev-notion/references/chrome-upload-playbook.md",
        "skills/shadow-dev-notion/references/visual-system.md",
        "skills/shadow-dev-release/SKILL.md",
        "skills/shadow-dev-tdd/SKILL.md",
        "skills/shadow-dev-tdd/implementer-prompt.md",
        "skills/shadow-dev-tdd/task-reviewer-prompt.md",
        "skills/shadow-dev-video/SKILL.md",
        "skills/shadow-dev-video/ai-director.md",
        "skills/shadow-dev-video/references/v12-evidence.md",
        "skills/shadow-dev-video/remotion-capabilities.md",
        "test/prompt-weight.test.mjs"
      ],
      "message": "chore: 全技能树 prompt-style 机检与清理",
      "title": "chore: 全技能树 prompt-style 机检与清理",
      "body": "## 变更\n- 新增：`check-prompt-weight` 递归扫描 `skills/**/*.md` 全树，新增指令型括号残留机检。\n- 存量：清理 17 个技能文件中 16 处弱化词、1 处绝对路径与 21 处残留括号。\n- 同步：更新 `norms/prompt-style.md`、测试断言与 brief 证据台账。\n\n## 影响\n- 行为变化：受管技能 Markdown 命中弱化词、绝对路径或指令型括号时，门禁非零退出。\n- 不影响：propose/apply/review 技能未改；rules/norms 的括号判据不扩面；命令名、参数、默认值、frontmatter 保持。\n\n## 验证\n- `npm run check:prompt-weight` → exit 0，`files=50 ok=50 waived=2 warn=0 fail=0`。\n- `node --test test/prompt-weight.test.mjs` → exit 0，`tests=11 pass=11 fail=0`。\n- `npm test` → exit 0，`tests=48 pass=48 fail=0`。\n- `node scripts/check-brief.mjs` → exit 0，`briefs=9 ok=7 warn=2 fail=0`。\n- `check-knowledge` 未重跑；main `fe34afe` 既有台账缺条目，不归因本次变更。\n\n## 关联\n- Closes #108\n- brief: shadow-docs/changes/20261224-chore-rollout-prompt-style/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "阻塞项已补齐：brief 补录 assert-first 先红记录，INV-2 口径更正为 skills 21→0、rules/norms 16 项不参与，task-reviewer-prompt.md:129 缩进修正；复跑 check:prompt-weight、定向测试、npm test、check-brief 均通过；未产生新的长期知识，Knowledge 无需变更。"
  }
}
---

# 全技能树 prompt-style 机检与存量清理

## 动机

`norms/prompt-style.md` 已规定弱化词、绝对路径、四类括号与残留正则，但现行 `check-prompt-weight` 门只扫 `skills/*/SKILL.md` 与 `rules/*.md`、`norms/*.md` 的弱化词/绝对路径；技能树中的 references 和子目录 Markdown 未受管，导致 prompt-style 的括号规则无法在全技能树落地。当前 `skills/**/*.md` 仍有 16 处弱化词、1 处绝对路径、21 处四类括号残留，分布在 17 个技能文件，需要一次性清理并由机检门防回潮。经用户确认，本变更不修改 propose/apply/review 技能，也不扩大 rules/norms 的括号检查范围。

## 复杂度评级

- **评级:** L
- **理由:** 改动跨 17 个技能 Markdown、1 个规范、1 个机检脚本与既有断言测试；机检契约变化涉及全部技能 Markdown，影响面与回归风险达到 L 级。
- **期望验证深度:** unit
- **取证策略:** assert-first

## 领域模型

- **限界上下文:** workflow-governance
- **统一语言增量:** 无新增公开术语；沿用 prompt-style 的「受管技能 Markdown」「弱化词」「残留括号」「白名单」与 [[contract-probe.md]] 的「守卫断言」「回归断言」。
- **聚合与不变量:**
  - `INV-1` 技能树扫描面：`check-prompt-weight` 递归纳入 `skills/**/*.md` 的全部 Markdown（根级文件、references 及嵌套子目录），不重复纳入；`rules/*.md`、`norms/*.md` 的弱化词/绝对路径检查保持，`shadow-docs/**` 与 brief 不被新规则扫描。
  - `INV-2` 括号门禁：对 `skills/**/*.md` 执行 prompt-style 的残留括号正则，命中即判 fail 并以非零退出；清理后整个技能树命中数为 0。括号新规则只作用于 skills 路径，不改变 rules/norms 的括号判定；白名单仅在 prompt-style 规范示例行，不能新增豁免。
  - `INV-3` 技能文档语义与元数据保持：17 个技能文件的 16 处弱化词、1 处绝对路径、21 处括号按四类规则改写；不改命令名/参数/默认值/步骤/示例语义，不改技能 frontmatter 与 description；propose/apply/review 三个技能的正文不改。
  - `INV-4` 既有门禁不弱化：`npm test` 既有断言全部通过，15 个技能 description 哈希、弱化词拒绝用例、白名单用例保持；新门禁对根级、references、嵌套文件与括号拒绝/通过用例都有可复现断言。
- **领域事件:** 无新增领域事件；`check:prompt-weight` 的通过/拒绝结果与退出码语义保持不变。

## 引用规范

- `norms/prompt-style.md`（scope: `skills/`、`rules/`、`norms/`）— 当前结论：弱化词、绝对路径、四类括号与残留正则是硬约束；本次是用户批准的全技能树加固，需在决策中登记。
- `norms/code-style.md`（scope: 本仓）— 当前结论：渐进治理，仅直接相关的改动不预先抽象；本变更按此原则复用现有门禁，不新建平行脚本。
- `norms/verification.md`（scope: 本仓）— 当前结论：L 级按 `assert-first` 先红后绿，并按不变量逐条留观察点；结果段用于对账。
- `knowledge/contract-probe.md`（scope: 本仓）— 当前结论：优先把断言挂在现有套件/固定 fixture，守卫与回归探测必须可重复；本变更扩展现有 `test/prompt-weight.test.mjs`。

## 决策

- **选型:** 方案 1（已获用户批准）：扩展现有 `scripts/check-prompt-weight.mjs` 递归扫描 `skills/**/*.md`，对 skills 文件增加 prompt-style 括号残留机检；同步更新测试、规范措辞，并清理全部 17 个技能文件的存量命中。
- **对比方案:** 方案 2：另建 `check-prompt-style` 门，需新增脚本、测试与 CI 接线，并同步维护两套扫描；方案 3：只清理存量、不把括号纳入门禁，规则无法防回潮。
- **理由:** 方案 1 复用现有弱化词/绝对路径/白名单/CI 接线，新增的只有技能树扫描面与括号检查，最少实现、最低维护；不修改 propose/apply/review，不扩大 rules/norms 的括号检查；用户于 2026-12-24 明确选择方案 1。
- **全技能树加固授权:** 用户于 2026-12-24 选择全量落地并确认方案 1，授权对本仓全部 `skills/**/*.md` 做本次加固；作为 `norms/prompt-style.md` 渐进治理范围的已登记例外。

## 任务

### Phase 1 — 测试先行

- [x] task-1 — `test/prompt-weight.test.mjs` — 修改旧「references 不受扫描」断言为受管；新增扫描面用例（根级技能 md、references 子目录、嵌套目录命中；docs/brief 不命中）、括号拒绝/通过用例（含 rules/norms 边界）、15 个技能 description 哈希保护；先运行 `node --test test/prompt-weight.test.mjs` 确认红。

### Phase 2 — 门禁与规范

- [x] task-2 — `scripts/check-prompt-weight.mjs` — `listTargets()` 递归收集 `skills/**/*.md` 并保持 rules/norms 的现有扫描；对 skills 路径增加 prompt-style 括号残留检查；保持白名单与输出语义；运行 `node --check`、定向测试转绿。
- [x] task-3 — `norms/prompt-style.md` — 更新适用范围为 `skills/**/*.md` 全树，并写明弱化词/绝对路径覆盖全部受管路径、括号机检仅覆盖 skills、rules/norms 的括号暂不扩面；不改四类括号与残留正则本身的语义。

### Phase 3 — 技能树存量清理

- [x] task-4 — `skills/shadow-dev-drawio/references/component-distribution.md`、`data-field-source.md`、`flowchart.md`、`page-flow.md`、`renderers/ascii.md`、`renderers/drawio.md`、`state-machine.md` — 清理该组 7 文件中的弱化词 1、绝对路径 1、括号残留 19（13 处括号 + 1 弱化词 + 1 绝对路径）；绝对路径改为规范允许的占位形式，保持示例用途。
- [x] task-5 — `skills/shadow-dev-notion/references/chrome-upload-playbook.md`、`visual-system.md`、`skills/shadow-dev-release/SKILL.md`、`skills/shadow-dev-tdd/SKILL.md`、`implementer-prompt.md`、`task-reviewer-prompt.md` — 清理该组 6 文件的弱化词 11、括号残留 4；保留验收与流程约束强度。
- [x] task-6 — `skills/shadow-dev-video/SKILL.md`、`ai-director.md`、`references/v12-evidence.md`、`remotion-capabilities.md` — 清理该组 4 文件的弱化词 4、括号残留 4；保留默认值与安全约束。

### Phase 4 — 收口

- [x] task-7 — 全量验收与证据回写 — 运行 `npm run check:prompt-weight`、`node --test test/prompt-weight.test.mjs`、`npm test`、`node scripts/check-brief.mjs`、`node scripts/check-knowledge.mjs`；记录四个 `INV` 的观察点与命令输出到 `## 结果`，确认只改声明内文件后退出 apply。

## 结果

- **实际耗时:** 首轮约 9 分钟（2026-12-24 17:07–17:16 +08:00）；阻塞修复与复验约 1 分钟（2026-12-24 17:25–17:26 +08:00）
- **先红记录（`assert-first`）:** 修改测试后、实现门禁改造前运行 `node --test test/prompt-weight.test.mjs` → exit 1；`tests=11 pass=9 fail=2`；失败原因为旧门只扫描 `skills/*/SKILL.md`，漏扫 `skills/demo/notes.md` 与嵌套 `references` 的指令型括号。
- **验证（阻塞修复后复跑）:**
  - `npm run check:prompt-weight` → exit 0；`files=50 ok=50 waived=2 warn=0 fail=0`
  - `node --test test/prompt-weight.test.mjs` → exit 0；`tests=11 pass=11 fail=0`
  - `npm test` → exit 0；`tests=48 pass=48 fail=0`
  - `node scripts/check-brief.mjs` → exit 0；`briefs=9 ok=7 warn=2 fail=0`
  - `node scripts/check-knowledge.mjs` → exit 1；`ok=11 warn=17 fail=1`，失败项为既有 `台账缺条目 20261224-feature-notion-visual-system`，在未改动的 main `fe34afe` 上同样复现

- **观察点台账**（取证 commit `fe34afe`）:

| 不变量 | 观察点 |
|---|---|
| INV-1 | 观察点：`npm run check:prompt-weight` 输出 `files=50 ok=50 waived=2 warn=0 fail=0`；`node --test test/prompt-weight.test.mjs` 的 `INV-1 扫描范围：skills/**/*.md 全量受管（含根级、references 与嵌套），rules/norms 一级 md 受管，knowledge/docs/brief 不扫描` 通过（11/11，0 fail）。 |
| INV-2 | 观察点：`npm run check:prompt-weight` 的括号残留 fail 为 0（清理前 skills 21 项命中、清理后 0 项；rules/norms 另有 16 项不参与本次括号判据，未改动）；同测试文件中的 `INV-2 括号门禁：skills/**/*.md 命中指令型括号即判红，普通括号通过，rules/norms 括号不扩面` 通过。 |
| INV-3 | 观察点：`git status --short` 仅显示声明的 20 个修改文件和未跟踪的本 brief 目录；`node --test test/prompt-weight.test.mjs` 中 `INV-5 既有门不回归：frontmatter name/description 不变、skills 的 shadow-dev 命令均已在 requiresCommands 声明` 通过；所有改写保留原命令、默认值与约束强度。 |
| INV-4 | 观察点：`npm test` 输出 `tests 48 / pass 48 / fail 0`；`node --test test/prompt-weight.test.mjs` 输出 `tests 11 / pass 11 / fail 0`；15 个 frontmatter 哈希与白名单、弱化词拒绝等既有断言保持通过。 |

## 知识评估

- **预期影响:** 无 Knowledge 变更
- **候选卡片:** 无
- **理由:** 本次把已有 `norms/prompt-style.md` 规则落到现有门禁与测试，未产生新的跨项目经验或架构决策；规范边界与验收由本 brief、既有门禁测试和 `norms/prompt-style.md` 固化，无需单独知识卡。

---
{
  "schema": "shadow-dev/v1",
  "name": "20261222-chore-remove-dead-archive-workflow",
  "type": "chore",
  "scope": "distribution",
  "status": "committed",
  "baseBranch": "main",
  "branch": "chore/20261222-chore-remove-dead-archive-workflow",
  "files": [
    ".github/workflows/archive-on-issue-close.yml",
    "CLAUDE.md",
    "README.md",
    "docs/cli-guide.md",
    "skills/shadow-dev-archive/SKILL.md",
    "skills/shadow-dev-hotfix/SKILL.md",
    "skills/shadow-dev-release/SKILL.md"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 96,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/96",
    "pullRequest": 97,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/97"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "3405f956bdff325b9239a382c62e6dd2df0eadc8",
    "verifiedAt": "2026-12-22T12:51:40.047Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "cbfa7f8d501cd3a145e63f14d073e60d4a8b782a",
    "planHash": "a5e252dc870e56ed3781805065f1687149c038e8fe0a047bab2e95c2944d11cc",
    "updatedAt": null,
    "lastError": null,
    "issuePlan": {
      "title": "[chore] 删除死代码 archive-on-issue-close 工作流并修正全仓假「自动归档」描述",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n`.github/workflows/archive-on-issue-close.yml` 名为「On Issue Close」却无 `on: issues` 触发器，`gh api .../runs` 返回 total_count=0——从未运行，是零运行死代码。而 README（L17/L74）、docs/cli-guide、shadow-dev-archive/hotfix/release 技能、CLAUDE.md:48 共 7 文件 9 处把它当作活的「issue-close/Actions 自动归档」通道描述，构成文档-实现矛盾。active 知识卡 `knowledge/release-artifact-pipeline.md` L34 明确「归档不是独立阶段——release 在 PR merged 后末段执行 archive plan/execute」，与「无自动归档」一致。本变更删除死代码并把假描述改为真实机制，使文档向 active 卡对齐。2026-10 归档 brief（`20261012-build-gate-reproducibility/brief.md:201`）已判定其空跑并列为后继 change，本 change 即该后继。（CLAUDE.md 系 apply 阶段 grep 复核补入，经用户 m02100 授权纳入本 change。）\n\n## 引用规范\n- `knowledge/release-artifact-pipeline.md`\n  - 当前结论: 归档不是独立阶段，release 在 PR merged 后末段执行 archive plan/execute；卡片不提任何 issue-close 自动归档通道。\n  - 适用 scope: `.github/workflows/`, `skills/`\n- `norms/domain-model.md`\n  - 当前结论: 单次变更归属变化走 propose 修订 brief，不得在 apply 中途改登记。\n  - 适用 scope: 全仓\n\n## 决策\n- **选型:** 全量清理（方案 A 扩展）——删 workflow + 改 7 文件 9 处引用（含 apply 补入的 CLAUDE.md:48 与 README:17）。\n- **对比方案:** ① 仅删 workflow + 改 `shadow-dev-archive` 一处（未选：留下 5 处指向已删文件的悬空引用，比现状更糟）；② 半自动 B 只体检不直推 main（未选：squash-merge 的 verifiedCommit 失配需人重跑 review 拍 knowledge，bot 无法安全代劳，自动化价值不抵越权直推 main 与并发 INDEX 冲突代价）。\n- **理由:** 归档天然是「人刚合完 PR、上下文在手」时 CLI 一步完成（本会话 batch2 实证）；active 卡与「零运行」两条更高优先级真相都指向无自动归档，删+清使文档向卡对齐。\n\n## 任务\n### Phase 1\n- [x] task-1 — `.github/workflows/archive-on-issue-close.yml` — 删除该零运行死代码文件\n- [x] task-2 — `skills/shadow-dev-archive/SKILL.md` — 删 L44-46「GitHub Actions 自动归档」节；改 L7 删「GitHub Actions 自动归档失败」「也可由 Actions 在 issue close 时自动触发」；改 L3 description 去「Actions 失败」表述，统一为「release 末段自动归档 / 人工补跑」\n- [x] task-3 — `skills/shadow-dev-hotfix/SKILL.md:97` — 改「无 issue 时 Actions 不触发自动归档」为真实表述（归档由 release 末段 CLI 完成，与本仓 Actions 无关）\n- [x] task-4 — `skills/shadow-dev-release/SKILL.md:69` — 改「Actions 自动归档失败」为「release 末段归档漏跑」\n- [x] task-5 — `README.md` L17/L74 — 同上措辞修正（L17 目录注释「Actions 失败」、L74「Actions 自动归档失败」）\n- [x] task-6 — `docs/cli-guide.md:141` — 同上措辞修正\n- [x] task-7 — `CLAUDE.md:48` — 改「Actions 失败」为「release 末段归档失败」（apply 阶段 grep 复核补入，经用户授权纳入本 change）\n- [x] task-8 — 全仓 grep 复核肯定式假引用=0 + `npm run ci` 六门绿（确认无测试/清单硬编码 workflow 数量）\n\n完整 brief：shadow-docs/changes/20261222-chore-remove-dead-archive-workflow/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261222-chore-remove-dead-archive-workflow\",\"type\":\"chore\",\"scope\":\"distribution\",\"status\":\"reviewed\",\"branch\":\"chore/20261222-chore-remove-dead-archive-workflow\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261222-chore-remove-dead-archive-workflow/brief.md\",\"cliVersion\":\"1.9.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": []
    },
    "release": {
      "files": [
        ".github/workflows/archive-on-issue-close.yml",
        "CLAUDE.md",
        "README.md",
        "docs/cli-guide.md",
        "shadow-docs/changes/20261222-chore-remove-dead-archive-workflow/brief.md",
        "skills/shadow-dev-archive/SKILL.md",
        "skills/shadow-dev-hotfix/SKILL.md",
        "skills/shadow-dev-release/SKILL.md"
      ],
      "message": "chore(distribution): 删除 archive-on-issue-close 死工作流并修正假自动归档描述",
      "title": "chore(distribution): 删除 archive-on-issue-close 死工作流并修正假自动归档描述",
      "body": "## 变更\n- 删除零运行死代码 `.github/workflows/archive-on-issue-close.yml`（无 `on: issues` 触发器，从未运行）\n- 修正 7 个在用文件 9 处假「issue-close/Actions 自动归档」描述，改为真实机制（release 末段本地 CLI 归档）\n- 涉及：CLAUDE.md:48、README.md:17/74、docs/cli-guide.md:141、shadow-dev-archive/hotfix/release 三技能\n- 删除 shadow-dev-archive 技能悬空的「§3 GitHub Actions 自动归档」小节\n\n## 影响\n- 行为/触发面变化：无运行时行为变化——该 workflow 从未触发；仅文档向 active 卡 `release-artifact-pipeline.md:34` 对齐\n- 明确不受影响的范围：quality-gate.yml / publish-release.yml 两条流水不动；CLI `archive.*` 命令语义不变；历史 change brief 不回改\n\n## 验证\n- `npm run ci` 六门全绿（version/requires:strict/knowledge/brief/smoke/npm test，取证 commit 3405f95）\n- `Test-Path` 已删 workflow → False；肯定式假引用 grep 7 个在用文件命中=0\n- 未覆盖项：GitHub 侧 quality-gate 六门真跑待本 PR 触发，run 链接见 PR checks\n\n## 关联\n- Closes #96\n- brief: shadow-docs/changes/20261222-chore-remove-dead-archive-workflow/brief.md"
    },
    "commit": {
      "files": [
        "shadow-docs/INDEX.md"
      ],
      "message": "chore(distribution): 补登 INDEX 台账条目 20261222-chore-remove-dead-archive-workflow"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "active 卡 knowledge/release-artifact-pipeline.md L34 已载明「归档非独立阶段、release 末段执行 archive plan/execute」，本 change 把落后于该卡的 7 处文档措辞 + 零运行 workflow 对齐到卡片既有真相，未新增/修改/废弃任何卡片，无新长期事实（grep 同义变体属 process lesson 走 memory，非知识卡），故 Knowledge 无需变更。放行判据：INV-1/INV-2 观察点闭合且复算一致（Test-Path False、假引用 grep=0、check-brief exit=0），assert-first 先红再绿台账齐全，diff 仅 8 增/102 删无无关改动。"
  }
}
---

# 删除死代码 archive-on-issue-close 工作流并修正全仓假「自动归档」描述

## 动机
`.github/workflows/archive-on-issue-close.yml` 名为「On Issue Close」却无 `on: issues` 触发器，`gh api .../runs` 返回 total_count=0——从未运行，是零运行死代码。而 README（L17/L74）、docs/cli-guide、shadow-dev-archive/hotfix/release 技能、CLAUDE.md:48 共 7 文件 9 处把它当作活的「issue-close/Actions 自动归档」通道描述，构成文档-实现矛盾。active 知识卡 `knowledge/release-artifact-pipeline.md` L34 明确「归档不是独立阶段——release 在 PR merged 后末段执行 archive plan/execute」，与「无自动归档」一致。本变更删除死代码并把假描述改为真实机制，使文档向 active 卡对齐。2026-10 归档 brief（`20261012-build-gate-reproducibility/brief.md:201`）已判定其空跑并列为后继 change，本 change 即该后继。（CLAUDE.md 系 apply 阶段 grep 复核补入，经用户 m02100 授权纳入本 change。）

## 复杂度评级
- **评级:** L
- **理由:** 触及 7 个在用文件（≥4 触发 L 级），但全为文档文本 + 1 个零运行 workflow 删除，无代码/契约/数据结构/版本变更，实际风险≈M；按「有争议上调一级」取 L。
- **期望验证深度:** unit（可重复机器探针：grep 残留=0 + npm run ci 六门绿 + gh 复核文件已删）
- **取证策略:** assert-first（不变量「在用文档无一处引用已删自动归档通道」可用 grep 构造断言）

## 领域模型

- **限界上下文:** `distribution`（`.github/workflows/` 归属，见 `shadow-docs/domain.md:11`）为主；耦合 `workflow-governance`（`skills/` 归属，见 `domain.md:10`）。二者被同一事实「归档无 Actions 自动通道」绑定，原子落地不拆。上游 `execution-layer`（CLI 提供 `archive.*`），下游各项目 `shadow-docs/`。反腐边界：本仓不定义归档命令语义，只经 CLI 消费。
- **统一语言增量:** 无（删除「issue-close 自动归档」这一虚假术语，不新增公开名词）
- **聚合与不变量:**
  - `INV-1 归档入口唯一性`: 归档唯一入口＝release 末段本地 `shadow-dev archive` CLI 或 `shadow-dev-archive` 人工补跑；不存在 issue-close/Actions 自动归档通道。观察点：`.github/workflows/archive-on-issue-close.yml` 不存在，且 grep 肯定式假引用 `Actions 失败|Actions 自动归档|issue close 时 webhook|archive-on-issue-close` 在 7 个在用文件（CLAUDE.md/README/docs-cli-guide/三技能）命中=0；保留「release 末段自动归档」（CLI 真自动跑）与「无 Actions 自动触发通道」（否定式澄清）等真实表述。
  - `INV-2 机器门不受删文件影响`: 删除该 workflow 不破坏 pack/冒烟/知识门对 `.github/workflows/` 的既有断言。观察点：`npm run ci` 六门全绿。
- **领域事件:** workflow 删除提交 → quality-gate 在 PR 上跑六门；文档修正 → 后续使用者不再被误导去等一个不存在的自动归档。

## 引用规范
- `knowledge/release-artifact-pipeline.md`
  - 当前结论: 归档不是独立阶段，release 在 PR merged 后末段执行 archive plan/execute；卡片不提任何 issue-close 自动归档通道。
  - 适用 scope: `.github/workflows/`, `skills/`
- `norms/domain-model.md`
  - 当前结论: 单次变更归属变化走 propose 修订 brief，不得在 apply 中途改登记。
  - 适用 scope: 全仓

## 决策
- **选型:** 全量清理（方案 A 扩展）——删 workflow + 改 7 文件 9 处引用（含 apply 补入的 CLAUDE.md:48 与 README:17）。
- **对比方案:** ① 仅删 workflow + 改 `shadow-dev-archive` 一处（未选：留下 5 处指向已删文件的悬空引用，比现状更糟）；② 半自动 B 只体检不直推 main（未选：squash-merge 的 verifiedCommit 失配需人重跑 review 拍 knowledge，bot 无法安全代劳，自动化价值不抵越权直推 main 与并发 INDEX 冲突代价）。
- **理由:** 归档天然是「人刚合完 PR、上下文在手」时 CLI 一步完成（本会话 batch2 实证）；active 卡与「零运行」两条更高优先级真相都指向无自动归档，删+清使文档向卡对齐。

## 任务
### Phase 1
- [x] task-1 — `.github/workflows/archive-on-issue-close.yml` — 删除该零运行死代码文件
- [x] task-2 — `skills/shadow-dev-archive/SKILL.md` — 删 L44-46「GitHub Actions 自动归档」节；改 L7 删「GitHub Actions 自动归档失败」「也可由 Actions 在 issue close 时自动触发」；改 L3 description 去「Actions 失败」表述，统一为「release 末段自动归档 / 人工补跑」
- [x] task-3 — `skills/shadow-dev-hotfix/SKILL.md:97` — 改「无 issue 时 Actions 不触发自动归档」为真实表述（归档由 release 末段 CLI 完成，与本仓 Actions 无关）
- [x] task-4 — `skills/shadow-dev-release/SKILL.md:69` — 改「Actions 自动归档失败」为「release 末段归档漏跑」
- [x] task-5 — `README.md` L17/L74 — 同上措辞修正（L17 目录注释「Actions 失败」、L74「Actions 自动归档失败」）
- [x] task-6 — `docs/cli-guide.md:141` — 同上措辞修正
- [x] task-7 — `CLAUDE.md:48` — 改「Actions 失败」为「release 末段归档失败」（apply 阶段 grep 复核补入，经用户授权纳入本 change）
- [x] task-8 — 全仓 grep 复核肯定式假引用=0 + `npm run ci` 六门绿（确认无测试/清单硬编码 workflow 数量）

## 结果
- 实际耗时: 本会话内连续完成（propose→apply），约 15 分钟
- 验证（取证 commit 3405f95，工作树改动待 release 提交）：
  - INV-1 观察点（assert-first 先红再绿）：**先红**——改动前肯定式假引用 grep `Actions 失败|Actions 自动归档|issue close 时 webhook|archive-on-issue-close` 在 7 个在用文件命中 9（apply 复核补入 CLAUDE.md:48、README:17 两处），workflow 文件 `Test-Path` → True（红灯原因：文档-实现矛盾 + 零运行死代码）。**再绿**——`.github/workflows/archive-on-issue-close.yml` 已删——`Test-Path` → False，`.github/workflows/` 仅剩 `publish-release.yml` / `quality-gate.yml`；肯定式假引用 grep `Actions 失败|Actions 自动归档|issue close 时 webhook|archive-on-issue-close` 在 7 个在用文件（CLAUDE.md / README / docs/cli-guide / archive·hotfix·release 三技能）命中=0。仅 2 个历史 change brief（`20261010-build-quality-gate`、`20261010-refactor-domain-driven-workflow`）保留其当时状态记述，属其他 change 的历史记录、按边界不回改。
  - INV-2 观察点：`npm run ci` 六门全绿——check:version（三处 manifest 同源 7.4.0）/ check:requires:strict（skills⊆requiresCommands⊆CLI 目录，undeclared=[] missing-in-cli=[]）/ check:knowledge（ok=11 fail=0，零死链）/ check:brief（本 brief 对账闭合）/ check:smoke / npm test。删除 workflow 未破坏任何门对 `.github/workflows/` 的既有断言。

## 知识评估
- **预期影响:** 更新（`knowledge/release-artifact-pipeline.md` 无需改；本 change 消除与之矛盾的过期文档，不新增卡）
- **候选卡片:** 无
- **理由:** 真相早已在 active 卡 L34，本 change 属「文档落后于卡片」的文档侧修正，不产生新 Knowledge。

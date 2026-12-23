---
{
  "schema": "shadow-dev/v1",
  "name": "20261223-chore-update-notion-skill",
  "type": "chore",
  "scope": "workflow-governance",
  "status": "archived",
  "baseBranch": "main",
  "branch": "chore/20261223-chore-update-notion-skill",
  "files": [
    "CLAUDE.md",
    "skills/shadow-dev-notion/SKILL.md",
    "test/prompt-weight.test.mjs"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 100,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/100",
    "pullRequest": 101,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/101"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "ebd298835f208dcbd33641fccd5c59816e610d1b",
    "verifiedAt": "2026-12-23T09:59:56.000Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "merged-pr:101",
    "planHash": "e47eaa34c4089d765bccd151e84de2c537f0f66d088b19a22f9e333f31eb36c4",
    "updatedAt": null,
    "lastError": null,
    "issuePlan": {
      "title": "[chore] 更新 Notion 技能：知识库页面视觉与提示词精简",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n（brief 缺少该节）\n\n## 引用规范\n- `norms/prompt-style.md` — 约束句使用强权重词，本机绝对路径与固定图标示例不进入技能正文。适用 scope：`skills/shadow-dev-notion/SKILL.md`。\n- `norms/pr-message.md` — 提交信息与 PR 正文遵循统一结构。适用 scope：本次发布。\n\n## 决策\n- **选型:** 更新 `skills/shadow-dev-notion/SKILL.md`，补充 Notion 知识库页面原创图标、封面安全区、浏览器上传与图册验收流程；删除固定图标示例，按提示词风格规范精简正文；同步更新 `CLAUDE.md` 路由触发词与 `test/prompt-weight.test.mjs` 的 frontmatter description 哈希。\n- **非目标:** 不改动业务代码、运行时命令或版本号，不修改知识卡片。\n\n## 任务\n- [x] task-1 — 更新 `skills/shadow-dev-notion/SKILL.md`，补齐知识库图标/封面/图册验收流程并清理固定图标与弱化提示词\n- [x] task-2 — 更新 `CLAUDE.md` 的 `shadow-dev-notion` 路由描述与触发词\n- [x] task-3 — 同步 `test/prompt-weight.test.mjs` 描述哈希并复跑 `npm run ci`、`npm test`\n\n完整 brief：shadow-docs/changes/20261223-chore-update-notion-skill/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261223-chore-update-notion-skill\",\"type\":\"chore\",\"scope\":\"workflow-governance\",\"status\":\"reviewed\",\"branch\":\"chore/20261223-chore-update-notion-skill\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261223-chore-update-notion-skill/brief.md\",\"cliVersion\":\"1.10.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": [
        "chore"
      ]
    },
    "release": {
      "files": [
        "CLAUDE.md",
        "shadow-docs/changes/20261223-chore-update-notion-skill/brief.md",
        "skills/shadow-dev-notion/SKILL.md",
        "test/prompt-weight.test.mjs"
      ],
      "message": "chore(workflow): 更新 Notion 技能与提示词规范",
      "title": "chore(workflow): 更新 Notion 技能与提示词规范",
      "body": "## 变更\n- 更新 `skills/shadow-dev-notion/SKILL.md`：补齐知识库原创图标、封面安全区、浏览器上传与图册验收流程，并移除固定图标和弱化表达\n- 更新 `CLAUDE.md` 的 Notion 路由触发词，并同步 `test/prompt-weight.test.mjs` 的描述哈希快照\n- 新增变更记录 `shadow-docs/changes/20261223-chore-update-notion-skill/brief.md`\n\n## 影响\n- 行为/触发面变化：`shadow-dev-notion` 触发词覆盖 Notion 知识库、图标、封面与图册；技能正文更精简\n- 明确不受影响的范围：不改业务代码、运行时命令、版本号与知识卡片\n\n## 验证\n- `npm run ci` 退出码 0：`check:brief` ok=5 warn=2 fail=0、`check:prompt-weight` files=31 ok=31 fail=0、`npm test` tests 45 pass 45 fail 0\n- 未覆盖项：GitHub Actions 远端执行结果以本 PR 检查为准\n\n## 关联\n- Closes #100\n- brief: shadow-docs/changes/20261223-chore-update-notion-skill/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "技能文档、路由描述与提示词快照同步，机器门与既有测试全部通过，无新增知识卡片"
  }
}
---

# 更新 Notion 技能：知识库页面视觉与提示词精简

## 复杂度评级

- **评级:** L
- **理由:** 变更触及既有测试套件 `test/prompt-weight.test.mjs` 的 frontmatter 描述哈希快照，按 `check-brief` 的套件断言规则升为 L 级并采用 assert-first；不改变运行时代码、公共接口或数据结构。
- **期望验证深度:** 文档检查 + 提示词权重机器门 + 既有测试集
- **取证策略:** assert-first

## 领域模型

- **限界上下文:** `workflow-governance`（技能、提示词门禁、测试断言）。
- **统一语言增量:** 描述哈希快照指 `test/prompt-weight.test.mjs` 中与技能 frontmatter description 对齐的 SHA-256 断言。
- **聚合与不变量:**
  - `INV-1 技能描述快照一致`：`skills/shadow-dev-notion/SKILL.md` 的 frontmatter description 哈希与 `test/prompt-weight.test.mjs` 快照一致，且 `npm run check:prompt-weight` 与 `npm test` 通过。
  - `INV-2 技能正文规范`：`skills/shadow-dev-notion/SKILL.md` 正文弱化词扫描零命中，不含本机绝对路径与固定图标示例，并声明原创图标、封面安全区、上传与图册验收流程。
  - `INV-3 机器门不回归`：`npm run ci` 全部机器门通过，测试 45/45。
- **领域事件:** 技能更新 → 门禁与测试通过 → 发布 PR。

## 引用规范

- `norms/prompt-style.md` — 约束句使用强权重词，本机绝对路径与固定图标示例不进入技能正文。适用 scope：`skills/shadow-dev-notion/SKILL.md`。
- `norms/pr-message.md` — 提交信息与 PR 正文遵循统一结构。适用 scope：本次发布。

## 决策

- **选型:** 更新 `skills/shadow-dev-notion/SKILL.md`，补充 Notion 知识库页面原创图标、封面安全区、浏览器上传与图册验收流程；删除固定图标示例，按提示词风格规范精简正文；同步更新 `CLAUDE.md` 路由触发词与 `test/prompt-weight.test.mjs` 的 frontmatter description 哈希。
- **非目标:** 不改动业务代码、运行时命令或版本号，不修改知识卡片。

## 任务

- [x] task-1 — 更新 `skills/shadow-dev-notion/SKILL.md`，补齐知识库图标/封面/图册验收流程并清理固定图标与弱化提示词
- [x] task-2 — 更新 `CLAUDE.md` 的 `shadow-dev-notion` 路由描述与触发词
- [x] task-3 — 同步 `test/prompt-weight.test.mjs` 描述哈希并复跑 `npm run ci`、`npm test`

## 结果

- INV-1 技能描述快照一致：观察点：`npm run check:prompt-weight`（files=31 ok=31 fail=0）与 `npm test`（45 pass / 0 fail），哈希断言通过。
- INV-2 技能正文规范：观察点：`npm run check:prompt-weight` 对技能零命中；静态检索确认无固定图标、无绝对路径，并包含图标、封面安全区、上传与图册验收步骤。
- INV-3 机器门不回归：观察点：`npm run ci` 退出码 0，包含版本、能力、知识、brief、smoke、prompt-weight 与测试全门。
- 变更文件: `CLAUDE.md`、`skills/shadow-dev-notion/SKILL.md`、`test/prompt-weight.test.mjs`。

## 知识评估

- **预期影响:** 无需变更
- **理由:** 属技能文档与提示词维护，未形成新的独立知识卡片。

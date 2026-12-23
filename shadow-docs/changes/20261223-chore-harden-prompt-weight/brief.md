---
{
  "schema": "shadow-dev/v1",
  "name": "20261223-chore-harden-prompt-weight",
  "type": "chore",
  "scope": "workflow-governance",
  "status": "published",
  "baseBranch": "main",
  "branch": "chore/20261223-chore-harden-prompt-weight",
  "files": [
    ".github/workflows/publish-release.yml",
    ".github/workflows/quality-gate.yml",
    "norms/api-design.md",
    "norms/code-style-backend.md",
    "norms/code-style-database.md",
    "norms/code-style-frontend.md",
    "norms/code-style-packages.md",
    "norms/code-style.md",
    "norms/domain-model.md",
    "norms/interaction.md",
    "norms/knowledge-cards.md",
    "norms/pr-message.md",
    "norms/prompt-style.md",
    "norms/signals.md",
    "norms/ui-patterns.md",
    "norms/verification.md",
    "package.json",
    "rules/behavior.md",
    "rules/iron-laws.md",
    "scripts/check-prompt-weight.mjs",
    "skills/shadow-dev-apply/SKILL.md",
    "skills/shadow-dev-archive/SKILL.md",
    "skills/shadow-dev-debug/SKILL.md",
    "skills/shadow-dev-design/SKILL.md",
    "skills/shadow-dev-drawio/SKILL.md",
    "skills/shadow-dev-hotfix/SKILL.md",
    "skills/shadow-dev-knowledge/SKILL.md",
    "skills/shadow-dev-propose/SKILL.md",
    "skills/shadow-dev-publish/SKILL.md",
    "skills/shadow-dev-release/SKILL.md",
    "skills/shadow-dev-review/SKILL.md",
    "skills/shadow-dev-tdd/SKILL.md",
    "skills/shadow-dev-tts/SKILL.md",
    "skills/shadow-dev-video/SKILL.md",
    "test/prompt-weight.test.mjs"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 98,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/98",
    "pullRequest": 99,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/99"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "3405f956bdff325b9239a382c62e6dd2df0eadc8",
    "verifiedAt": "2026-12-23T02:55:35.690Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "pr:99",
    "planHash": "2e844f0dd1234905d10889c8ed706e51ace4ee7968fc3cec3f48002c70080f42",
    "updatedAt": null,
    "lastError": null,
    "worktree": "D:\\works\\_worktrees\\shadow-dev-workflow\\20261223-chore-harden-prompt-weight",
    "issuePlan": {
      "title": "[chore] 全仓加固提示词权重词并接入机器门禁",
      "titleRaw": "全仓加固提示词权重词并接入机器门禁",
      "supplement": "",
      "body": "## 动机\n用户反馈：shadow-dev-workflow 的提示词「写得不够精致」，强权重词（必须/禁止/不得/一律/默认/严禁等）稀少，执行者容易跑偏；同时提示词把 GitHub 写成唯一前提（`gh`、`github.com`、「GitHub API 证明 PR merged」等），在 GitLab 仓库使用时多处直接卡住。经方案讨论确认：① 全仓统一加固 14 个 `skills/*/SKILL.md`、2 个 `rules/*.md`、14 个 `norms/*.md` 的强权重词；② `norms/prompt-style.md` 增「权重词分级」规范，并修订 L4「渐进式治理」条款为经批准的全仓加固例外；③ 新增机器门 `scripts/check-prompt-weight.mjs` 扫描弱化词回潮并并入 CI；④ 将执行纪律中的 GitHub 硬编码改为 provider 中立表述（写操作经 shadow-dev CLI 按 provider 路由；GitLab 命中占位阻塞 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时原样报告阻塞，禁止回落 `gh` 或手工 API），保留 GitHub 专属集成（publish 的 GitHub Release/Actions、blog、video 的 GitHub Actions）。CLI 侧 provider 路由骨架由兄弟 change `20261223-feature-provider-routing`（shadow-dev-cli 仓）承担；本 change 为纯内容包/规范/CI 改动，不改运行时代码。\n\n## 引用规范\n- `norms/prompt-style.md` — 当前结论：括号四类判定（指令型升格/引用证据型保留/枚举条件型保留/情景说明型压缩下沉），含权重词（必须|禁止|必填|不得|非协商|建议|推荐|应当）的括号指令型必须升格；L4 现行「渐进式治理：只修正当前变更触及的文件，不以本规范为全仓一次性改造入口」本次按用户批准修订为全仓加固例外。适用 scope：skills/rules/norms 提示词。\n- `norms/domain-model.md` — 当前结论：L 级 brief 必填「领域模型」段：限界上下文（地图登记名）/统一语言/聚合与不变量（`- \\`INV-n 名称\\`：断言`）/领域事件，INV 非空且为可观察断言。适用 scope：本 change brief 与实现。\n- `norms/verification.md` — 当前结论：L 级必须声明 `assert-first | observation` 取证策略；assert-first 断言须指名 INV 并落既有套件（确需新建须 brief 写明原因）；L 不接受 CI 绿灯单独当观察点，放行三判据：观察点闭合 + guard 探针绿 + regression 探针绿。适用 scope：本 change 验证。\n\n## 决策\n- **选型：** 全仓统一加固：新增强权重词分级规范 + 机器门 + 30 个治理文件一次性改写；GitHub 硬编码按 provider 中立改写并保留真实 GitHub 专属集成。\n- **对比方案：**\n  - 仅加固主流程技能（未选）：非流程工具技能也会漂移，且全仓门会出现大量例外；\n  - 最小改动只修 GitHub 牵连处（未选）：不能解决提示词语气弱化的根因；\n  - 只做口头约束不设机器门（未选）：无法机器验证，必回潮。\n- **理由：** 用户明确选「全仓统一加固」；强权重词分级 + 弱化词机检把「提示词精致度」从主观感觉变成可重复断言；对代码块、引用证据、真实 GitHub 专属集成保持原样，避免破坏语义；全仓改造在 brief 决策登记，符合修订后的 prompt-style.md L4。\n- **强权重词分级（写入 prompt-style.md）：**\n  - 强制级（约束句使用）：必须、禁止、不得、必填、一律、严禁、一概、仅允许、默认。\n  - 弱化级（约束句禁用）：建议、推荐、尽量、应当、可以、最好、应该；违规句改强权重词，纯描述句（非约束）可改为不含弱化词的描述（如「可」「支持」「需要」）。\n  - 白名单：只在 `norms/prompt-style.md` 的示例/反例段落豁免（带显式豁免标记，如行内 `prompt-weight:ignore`），其余文件不得豁免；门禁识别该标记。\n- **provider 中立改写边界：** 改写范围 = `skills/*/SKILL.md` 中的执行纪律与流程步骤；publish 的 GitHub Release 命令、video 的 GitHub Actions、blog 等真实 GitHub 专属能力保留；`knowledge/*.md`、README/docs、`shadow-docs/domain.md` 不在本次改动范围。\n- **非目标：** 不改 `knowledge/*.md` 事实卡片与 `shadow-docs/domain.md`；不实现 GitLab API；不修改任何业务仓库；不改 `scripts/check-brief.mjs` 既有契约；不改 `cliVersion` 与包版本号（发版另行处理）。\n\n## 任务\n### Phase 1 — 基线与规范\n\n- [x] task-1 — `norms/prompt-style.md` — 增「权重词分级」节（强制级/弱化级/白名单规则）+ 修订 L4 全仓加固例外条款\n- [x] task-2 — `scripts/check-prompt-weight.mjs` — 新建扫描门：目标 14 skills/*/SKILL.md + rules/*.md + norms/*.md；约束句弱化词命中即 fail 并列出文件:行；支持白名单豁免标记且只认 norms/prompt-style.md 内标记；退出码 fail>0 即非零\n- [x] task-3 — `test/prompt-weight.test.mjs` — 新建门自身断言：命中弱化词 fail、强权重词 pass、白名单豁免 pass、非白名单文件豁免标记不生效、当前仓库 `npm run check:prompt-weight` exit 0\n- [x] task-4 — `norms/*.md`（prompt-style 外 13 个）— 弱化词改写为强权重词或纯描述，不改变语义与链接\n\n### Phase 2 — 全仓提示词改写\n\n- [x] task-5 — `rules/behavior.md`、`rules/iron-laws.md` — 约束句强化，确保弱化词零命中\n- [x] task-6 — `skills/*/SKILL.md`（14 个）— 约束句弱化词→强权重词；不改变语义、不删除任何 `shadow-dev` 命令声明、不动 frontmatter 与真实证据引用\n- [x] task-7 — `skills/*/SKILL.md`（14 个）— GitHub 硬编码改 provider 中立：执行纪律、issue label、repo 推导、PR merged 验证、占位错误 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 响亮阻塞；保留 GitHub 专属集成\n\n### Phase 3 — 接入门禁与验证\n\n- [x] task-8 — `package.json`、`.github/workflows/quality-gate.yml`、`.github/workflows/publish-release.yml` — 新增 `check:prompt-weight` 并入 `ci`；两条流水在 `npm test` 前调用\n- [x] task-9 — 验证与对账 — 运行 `npm run check:prompt-weight`、`npm run ci`；grep 归零核验；逐条对账 INV-1..INV-5 写入结果段\n\n完整 brief：shadow-docs/changes/20261223-chore-harden-prompt-weight/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261223-chore-harden-prompt-weight\",\"type\":\"chore\",\"scope\":\"workflow-governance\",\"status\":\"branched\",\"branch\":\"chore/20261223-chore-harden-prompt-weight\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261223-chore-harden-prompt-weight/brief.md\",\"cliVersion\":\"1.9.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": []
    },
    "release": {
      "files": [
        ".github/workflows/publish-release.yml",
        ".github/workflows/quality-gate.yml",
        "norms/api-design.md",
        "norms/code-style-backend.md",
        "norms/code-style-database.md",
        "norms/code-style-frontend.md",
        "norms/code-style-packages.md",
        "norms/code-style.md",
        "norms/domain-model.md",
        "norms/interaction.md",
        "norms/knowledge-cards.md",
        "norms/pr-message.md",
        "norms/prompt-style.md",
        "norms/signals.md",
        "norms/ui-patterns.md",
        "norms/verification.md",
        "package.json",
        "rules/behavior.md",
        "rules/iron-laws.md",
        "scripts/check-prompt-weight.mjs",
        "shadow-docs/changes/20261223-chore-harden-prompt-weight/brief.md",
        "skills/shadow-dev-apply/SKILL.md",
        "skills/shadow-dev-archive/SKILL.md",
        "skills/shadow-dev-debug/SKILL.md",
        "skills/shadow-dev-design/SKILL.md",
        "skills/shadow-dev-drawio/SKILL.md",
        "skills/shadow-dev-hotfix/SKILL.md",
        "skills/shadow-dev-knowledge/SKILL.md",
        "skills/shadow-dev-propose/SKILL.md",
        "skills/shadow-dev-publish/SKILL.md",
        "skills/shadow-dev-release/SKILL.md",
        "skills/shadow-dev-review/SKILL.md",
        "skills/shadow-dev-tdd/SKILL.md",
        "skills/shadow-dev-tts/SKILL.md",
        "skills/shadow-dev-video/SKILL.md",
        "test/prompt-weight.test.mjs"
      ],
      "message": "chore(workflow): 全仓加固提示词权重词并接入机器门禁",
      "title": "chore(workflow): 全仓加固提示词权重词并接入机器门禁",
      "body": "## 变更\n- 30 个受管提示词文件（14 技能、2 rules、14 norms）约束句弱化词强化为强制级权重词，语义不变\n- `norms/prompt-style.md` 新增权重词分级与白名单规则，并修订 L4 全仓加固例外\n- 新增 `scripts/check-prompt-weight.mjs` 扫描门与 `test/prompt-weight.test.mjs` 断言\n- 接入 `package.json` ci 链及 `.github/workflows/quality-gate.yml`、`publish-release.yml`\n- 技能纪律 provider 中立化：GitLab origin 命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 原样阻塞，不回落 gh\n\n## 影响\n- 行为变化：仅提示词约束权重升格与 CI 新增门禁；无运行时代码、CLI 行为、版本号或依赖变化\n- GitHub 专属集成保留：publish 的 GitHub Release、video 的 GitHub Actions、blog 与 knowledge 未改\n- 明确不受影响：`knowledge/*.md`、`shadow-docs/domain.md`、业务仓库、既有 brief 契约\n\n## 验证\n- `npm run check:prompt-weight` exit 0：files=30 ok=30 waived=2 fail=0\n- `npm test`：45 pass / 0 fail（含新增 7 类弱化词、豁免与命令声明断言）\n- `npm run ci` exit 0：check:version 7.4.0；check:requires:strict declared=29 missing=[]\n- check:knowledge ok=12/warn=16/fail=0；check:brief briefs=6 ok=4/warn=2/fail=0\n- check:smoke checks=4/fail=0/deferred=0；check:prompt-weight fail=0；tests 45 pass\n- 未覆盖：GitHub 侧 CI 实跑待 PR 触发；GitLab 真实链路本次仅占位阻塞，未实现\n\n## 关联\n- Closes #98\n- brief: shadow-docs/changes/20261223-chore-harden-prompt-weight/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "本次为规范与技能提示词加固：norms/prompt-style.md 与 30 个受管提示词文件在本次已更新，无 knowledge 卡片变更"
  }
}
---

# 20261223-chore-harden-prompt-weight

## 动机

用户反馈：shadow-dev-workflow 的提示词「写得不够精致」，强权重词（必须/禁止/不得/一律/默认/严禁等）稀少，执行者容易跑偏；同时提示词把 GitHub 写成唯一前提（`gh`、`github.com`、「GitHub API 证明 PR merged」等），在 GitLab 仓库使用时多处直接卡住。经方案讨论确认：① 全仓统一加固 14 个 `skills/*/SKILL.md`、2 个 `rules/*.md`、14 个 `norms/*.md` 的强权重词；② `norms/prompt-style.md` 增「权重词分级」规范，并修订 L4「渐进式治理」条款为经批准的全仓加固例外；③ 新增机器门 `scripts/check-prompt-weight.mjs` 扫描弱化词回潮并并入 CI；④ 将执行纪律中的 GitHub 硬编码改为 provider 中立表述（写操作经 shadow-dev CLI 按 provider 路由；GitLab 命中占位阻塞 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时原样报告阻塞，禁止回落 `gh` 或手工 API），保留 GitHub 专属集成（publish 的 GitHub Release/Actions、blog、video 的 GitHub Actions）。CLI 侧 provider 路由骨架由兄弟 change `20261223-feature-provider-routing`（shadow-dev-cli 仓）承担；本 change 为纯内容包/规范/CI 改动，不改运行时代码。

## 复杂度评级

- **评级:** L
- **理由:** 触及 30 个治理文件（14 skills + 2 rules + 14 norms）的约束语言统一改写、新增机器门及测试、改 CI 流水；约束语言标准（强权重词分级）成为全仓写作契约；提示词质量回退只能靠机检兜底，需可重复断言。
- **期望验证深度:** unit（可重复机器探针：新门绿、既有门齐绿、弱化词与硬编码 grep 归零）
- **取证策略:** assert-first（新增断言落 `test/prompt-weight.test.mjs`；新建原因：`package.json` 的 `test` 脚本按文件名显式枚举既有套件，prompt-weight 门的通过/拒绝/豁免行为无归属既有套件，需独立文件并登记进 test 脚本；属 L 级批准的新建套件）

## 领域模型

- **限界上下文:** `workflow-governance`（skills/、norms/、rules/、knowledge/、menu.md、scripts/ 治理脚本）与 `distribution`（pack.mjs、CI 流水 yml）。上游 `execution-layer` = shadow-dev-cli（提供 `shadow-dev` 命令与 provider 路由/错误码）；下游各接入项目的 `shadow-docs/`。**反腐边界：** 本仓不实现任何平台 API 调用，只消费 CLI 行为与错误码；GitHub 专属发布/博客/视频集成不纳入 provider 中立化改造范围。

- **统一语言增量:**
  - **强权重词**：在约束句中承载义务/禁令/默认值/授权范围的词（必须、禁止、不得、必填、一律、严禁、一概、仅允许、默认）。
  - **弱化词**：不承载约束力或模糊义务强度的词（建议、推荐、尽量、应当、可以、最好、应该）；约束句中禁止使用，改为强权重词或改写为非约束的纯描述句。
  - **权重词白名单**：规范自身用于说明的反例示例，带显式豁免标记，只允许出现在 `norms/prompt-style.md` 的示例段。
  - **provider 路由**：CLI 按仓库 origin remote 判定平台并委派对应实现；GitLab 占位实现命中即抛 `GITLAB_PROVIDER_NOT_IMPLEMENTED`。
  - **provider 中立表述**：提示词不得把 GitHub 写成唯一前提；远端写操作统一表述为「经 shadow-dev CLI 按 provider 路由执行」，仅依赖 GitHub 的步骤需显式标注为 GitHub provider 专属。

- **聚合与不变量:**
  - `INV-1 强权重词门禁`：`scripts/check-prompt-weight.mjs` 扫描 14 个 `skills/*/SKILL.md` + `rules/*.md` + `norms/*.md`，约束句中命中弱化词（建议|推荐|尽量|应当|可以|最好|应该）即判 fail（白名单标记豁免）；基线扫描 fail=0 且 `npm run check:prompt-weight` 退出 0。
  - `INV-2 规范自洽`：`norms/prompt-style.md` 含「权重词分级」节（强制级/弱化级/白名单）且 L4 已修订为「默认渐进式；经用户批准并在 brief 决策登记的全仓加固变更不受此限」；规范自身过门（含白名单）。
  - `INV-3 GitHub 硬编码归零`：技能正文中「一切仓库与 GitHub 写操作」「GitHub API 证明 PR merged」「type 对应 GitHub issue label」「从 origin remote 推导（github.com[:/]owner/repo）且非 GitHub remote 必须 --repository」等把 GitHub 当唯一前提的表述归零，统一改为 provider 中立 + `GITLAB_PROVIDER_NOT_IMPLEMENTED` 响亮阻塞说明；保留真实的 GitHub 专属集成（publish 的 GitHub Release/Actions、blog、video 的 GitHub Actions）与 `shadow-dev` 既有命令声明。
  - `INV-4 机器门并入 CI`：`package.json` 新增 `check:prompt-weight` 并加入 `ci` 脚本；`.github/workflows/quality-gate.yml` 与 `publish-release.yml` 的执行步骤调用新门，失败即阻塞（门禁步骤在 `npm test` 之前）；本机运行 `npm run check:prompt-weight` 退出 0。
  - `INV-5 既有门不回归`：`npm run ci` 全绿（check:version / check:requires:strict / check:knowledge / check:brief / check:smoke / test / 新门）；改写不删除任何 skills 声明的 `shadow-dev` 命令、frontmatter 的 name/description 不变、知识路由与死链不破坏。
- **领域事件:** 提示词改写落地 → 新门在 PR/publish 流水判红拦截弱化词回潮；CLI provider 路由上线后，GitLab 仓执行流程命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` → 流程技能要求原样报告阻塞而非降级 `gh`。

## 引用规范

- `norms/prompt-style.md` — 当前结论：括号四类判定（指令型升格/引用证据型保留/枚举条件型保留/情景说明型压缩下沉），含权重词（必须|禁止|必填|不得|非协商|建议|推荐|应当）的括号指令型必须升格；L4 现行「渐进式治理：只修正当前变更触及的文件，不以本规范为全仓一次性改造入口」本次按用户批准修订为全仓加固例外。适用 scope：skills/rules/norms 提示词。
- `norms/domain-model.md` — 当前结论：L 级 brief 必填「领域模型」段：限界上下文（地图登记名）/统一语言/聚合与不变量（`- \`INV-n 名称\`：断言`）/领域事件，INV 非空且为可观察断言。适用 scope：本 change brief 与实现。
- `norms/verification.md` — 当前结论：L 级必须声明 `assert-first | observation` 取证策略；assert-first 断言须指名 INV 并落既有套件（确需新建须 brief 写明原因）；L 不接受 CI 绿灯单独当观察点，放行三判据：观察点闭合 + guard 探针绿 + regression 探针绿。适用 scope：本 change 验证。

## 决策

- **选型：** 全仓统一加固：新增强权重词分级规范 + 机器门 + 30 个治理文件一次性改写；GitHub 硬编码按 provider 中立改写并保留真实 GitHub 专属集成。
- **对比方案：**
  - 仅加固主流程技能（未选）：非流程工具技能也会漂移，且全仓门会出现大量例外；
  - 最小改动只修 GitHub 牵连处（未选）：不能解决提示词语气弱化的根因；
  - 只做口头约束不设机器门（未选）：无法机器验证，必回潮。
- **理由：** 用户明确选「全仓统一加固」；强权重词分级 + 弱化词机检把「提示词精致度」从主观感觉变成可重复断言；对代码块、引用证据、真实 GitHub 专属集成保持原样，避免破坏语义；全仓改造在 brief 决策登记，符合修订后的 prompt-style.md L4。
- **强权重词分级（写入 prompt-style.md）：**
  - 强制级（约束句使用）：必须、禁止、不得、必填、一律、严禁、一概、仅允许、默认。
  - 弱化级（约束句禁用）：建议、推荐、尽量、应当、可以、最好、应该；违规句改强权重词，纯描述句（非约束）可改为不含弱化词的描述（如「可」「支持」「需要」）。
  - 白名单：只在 `norms/prompt-style.md` 的示例/反例段落豁免（带显式豁免标记，如行内 `prompt-weight:ignore`），其余文件不得豁免；门禁识别该标记。
- **provider 中立改写边界：** 改写范围 = `skills/*/SKILL.md` 中的执行纪律与流程步骤；publish 的 GitHub Release 命令、video 的 GitHub Actions、blog 等真实 GitHub 专属能力保留；`knowledge/*.md`、README/docs、`shadow-docs/domain.md` 不在本次改动范围。
- **非目标：** 不改 `knowledge/*.md` 事实卡片与 `shadow-docs/domain.md`；不实现 GitLab API；不修改任何业务仓库；不改 `scripts/check-brief.mjs` 既有契约；不改 `cliVersion` 与包版本号（发版另行处理）。

## 任务

### Phase 1 — 基线与规范

- [x] task-1 — `norms/prompt-style.md` — 增「权重词分级」节（强制级/弱化级/白名单规则）+ 修订 L4 全仓加固例外条款
- [x] task-2 — `scripts/check-prompt-weight.mjs` — 新建扫描门：目标 14 skills/*/SKILL.md + rules/*.md + norms/*.md；约束句弱化词命中即 fail 并列出文件:行；支持白名单豁免标记且只认 norms/prompt-style.md 内标记；退出码 fail>0 即非零
- [x] task-3 — `test/prompt-weight.test.mjs` — 新建门自身断言：命中弱化词 fail、强权重词 pass、白名单豁免 pass、非白名单文件豁免标记不生效、当前仓库 `npm run check:prompt-weight` exit 0
- [x] task-4 — `norms/*.md`（prompt-style 外 13 个）— 弱化词改写为强权重词或纯描述，不改变语义与链接

### Phase 2 — 全仓提示词改写

- [x] task-5 — `rules/behavior.md`、`rules/iron-laws.md` — 约束句强化，确保弱化词零命中
- [x] task-6 — `skills/*/SKILL.md`（14 个）— 约束句弱化词→强权重词；不改变语义、不删除任何 `shadow-dev` 命令声明、不动 frontmatter 与真实证据引用
- [x] task-7 — `skills/*/SKILL.md`（14 个）— GitHub 硬编码改 provider 中立：执行纪律、issue label、repo 推导、PR merged 验证、占位错误 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 响亮阻塞；保留 GitHub 专属集成

### Phase 3 — 接入门禁与验证

- [x] task-8 — `package.json`、`.github/workflows/quality-gate.yml`、`.github/workflows/publish-release.yml` — 新增 `check:prompt-weight` 并入 `ci`；两条流水在 `npm test` 前调用
- [x] task-9 — 验证与对账 — 运行 `npm run check:prompt-weight`、`npm run ci`；grep 归零核验；逐条对账 INV-1..INV-5 写入结果段

## 结果

- 实际耗时: 约 12 分钟
- 验证: 全部命令均在 worktree `D:/works/_worktrees/shadow-dev-workflow/20261223-chore-harden-prompt-weight` 内执行，取证基线为 `git rev-parse --short HEAD` = `3405f95`（本 change 改动尚在工作树，未提交）。
- INV-1 强权重词门禁：观察点：`npm run check:prompt-weight`（取证 commit `3405f95`）→ 实际输出摘要 `[ok] 白名单豁免 norms/prompt-style.md:14`、`norms/prompt-style.md:60`、`摘要: files=30 ok=30 waived=2 warn=0 fail=0`，退出码 0；先写的 `test/prompt-weight.test.mjs` 用 7 个弱化词逐行命中断言 `文件:行` 与非零退出、强权重词 pass、仅 prompt-style 标记豁免、非白名单标记无效（`npm test` 45/45 通过）。
- INV-2 规范自洽：观察点：`npm run check:prompt-weight`（取证 commit `3405f95`）→ 规范自身过门且仅两处显式白名单 `norms/prompt-style.md:14`、`:60` 豁免，`fail=0`；`test/prompt-weight.test.mjs` 断言 `## 权重词分级`、强制级/弱化级/白名单、`prompt-weight:ignore` 与 L4 原文「默认渐进式」「经用户批准并在 brief 决策登记的全仓加固变更不受此限」均命中，测试通过。
- INV-3 GitHub 硬编码归零：观察点：`Select-String -Path <30 个受管文件> -Pattern 'GitHub API|GitHub issue|origin.*github|github\.com|非 GitHub|--repository|GitHub 写|一切仓库与 GitHub|gh pr|gh issue'`（取证 commit `3405f95`）→ 原有硬编码表述零命中（仅余 propose 的 provider 路由 `--repository` 用法说明、publish/video 的 GitHub 专属命令与事实引用）；`test/prompt-weight.test.mjs` 的 INV-3 用例断言 7 条禁用短语零命中、7 个技能含 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 响亮阻塞说明，并保留 publish `GitHub Release`/`gh release create` 与 video `GitHub Actions`/`gh workflow run`，测试通过。
- INV-4 机器门并入 CI：观察点：`node -e "const p=require('./package.json'); ..."` + `npm test`（取证 commit `3405f95`）→ `check:prompt-weight=node scripts/check-prompt-weight.mjs`、`test` 已含 `test/prompt-weight.test.mjs`、`ci` 链中 `check:prompt-weight` 位于 `npm test` 前；`.github/workflows/quality-gate.yml` 新增同名步骤在 `npm test` 前，`publish-release.yml` 在 `npm test` 前执行 `npm run check:prompt-weight`；`npm test` 退出码 0（45 pass / 0 fail），`npm run ci` 退出码 0。
- INV-5 既有门不回归：观察点：`npm run ci` 与逐门摘要（取证 commit `3405f95`）→ 退出码 0；`check:version`「三处 manifest 版本同源: 7.4.0」；`check:requires:strict` `declared=29 skills-referenced=23 undeclared=[] cli-catalog=49 catalog=resolved strict=on missing-in-cli=[]`；`check:knowledge -- --forbid ...`（独立复跑）`摘要: ok=12 warn=16 fail=0`（`npm run ci` 内同门 `摘要: ok=11 warn=16 fail=0`）；`check:brief` `摘要: briefs=6 ok=4 warn=2 fail=0`；`check:smoke` `摘要: smoke checks=4 fail=0 deferred=0 materialized=1`、`OK materialized root=... skills=14`；`check:prompt-weight` `fail=0`；`npm test` 45 pass / 0 fail；frontmatter name/description 哈希与 skills 命令声明断言通过。

## 知识评估

- 预期影响: 更新 — `norms/prompt-style.md` 新增权重词分级与全仓加固例外（长期写作规范）；不新增 knowledge 卡片。

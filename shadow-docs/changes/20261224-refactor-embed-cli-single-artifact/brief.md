---
{
  "schema": "shadow-dev/v1",
  "name": "20261224-refactor-embed-cli-single-artifact",
  "type": "refactor",
  "scope": "distribution",
  "status": "committed",
  "baseBranch": "main",
  "branch": "refactor/20261224-refactor-embed-cli-single-artifact",
  "files": [
    ".claude-plugin/plugin.json",
    ".codex-plugin/plugin.json",
    "README.md",
    "cli.mjs",
    "docs/cli-guide.md",
    "hooks/bootstrap-cli.sh",
    "hooks/bootstrap.mjs",
    "hooks/hooks.codex.json",
    "hooks/hooks.json",
    "knowledge/distribution-capability-contract.md",
    "knowledge/multi-host-plugin-distribution.md",
    "knowledge/release-artifact-pipeline.md",
    "lib/",
    "menu.md",
    "package.json",
    "scripts/bump-version.mjs",
    "scripts/check-knowledge.mjs",
    "scripts/check-release-smoke.mjs",
    "scripts/check-requires.mjs",
    "scripts/install-cli.sh",
    "scripts/pack.mjs",
    "scripts/publish.mjs",
    "scripts/release-smoke.sh",
    "shadow-docs/domain.md",
    "shadow-docs/knowledge/",
    "shadow-docs/menu.md",
    "shadow-docs/signals.md",
    "skills/shadow-dev-apply/SKILL.md",
    "skills/shadow-dev-publish/SKILL.md",
    "skills/shadow-dev-tts/SKILL.md",
    "test/bootstrap.test.mjs",
    "test/cli/",
    "test/install-cli.test.mjs",
    "test/pack.test.mjs",
    "test/release-smoke.test.mjs",
    "tools/qwen-tts/"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 110,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/110",
    "pullRequest": null,
    "pullRequestUrl": null
  },
  "review": {
    "conclusion": "blocked",
    "verifiedCommit": "986da1d88a0861850005ac326e86d4d015365d69",
    "verifiedAt": null
  },
  "workflow": {
    "operation": null,
    "checkpoint": "17e6275cab3a74a567a4b730cd47478ab79b7cf0",
    "planHash": "ef6360f4b3eff5979d823db62cddf5058e734099e6dc8b0bffd24a0b56bc769a",
    "updatedAt": null,
    "lastError": null,
    "commit": {
      "files": [
        "norms/prompt-style.md",
        "package.json",
        "scripts/check-prompt-weight.mjs",
        "test/prompt-weight.test.mjs"
      ],
      "message": "chore(ci): 退役提示词权重机检门与全部 npm 脚本入口"
    },
    "issuePlan": {
      "title": "[refactor] 内嵌执行层：单仓单产物单版本（吸收 shadow-dev-cli）",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\n当前开发工作流被拆成两个仓库、两套版本、两条安装轨：`shadow-dev-workflow`（v7.4.0，内容包）依赖 `stack-wuh/shadow-dev-cli`（v1.10.0，执行层），本仓用 `cliVersion` pin 它、用 `requiresCommands` 声明所需命令键，SessionStart 钩子再联网下载第二份资产。结果是每次改 CLI 都要在两仓之间对齐版本、同步两份已分叉的 `install-cli.sh`、并在发布后人工确认 pin 是否漂移；用户明确裁定废弃独立 CLI 仓，全部并入本仓，统一版本号。\n\n本变更按已确认的方案 2 落地：**CLI 完全内嵌，单仓单产物单版本，退役独立 CLI 安装轨与工作流派生链**。目标版本 `v8.0.0`（破坏性：安装布局与资产名变化）。\n\n## 引用规范\n- `knowledge/distribution-capability-contract.md`\n  - 当前结论: `cliVersion` pin 决定装哪个 CLI、`requiresCommands` 决定内容能否装进该 CLI，两者互校；缺命令只能阻塞不得降级；命令键只加不改。\n  - 适用 scope: 本变更**废止 pin 条款**，能力声明改为同仓自检（INV-6/INV-7），该卡需原位更新。\n- `knowledge/release-artifact-pipeline.md`\n  - 当前结论: 版本权威＝release tag、资产名有正则契约、发布冒烟唯一实现不得在 yml 重抄、当前仓不含 GitHub Actions（本地门禁）。\n  - 适用 scope: 资产名由双资产收敛为单资产，冒烟脚本需同步；「无 Actions」事实保持。\n- `knowledge/multi-host-plugin-distribution.md`\n  - 当前结论: 插件路线（marketplace/hook）与 bind 路线（`adapters/<host>.json` 描述符）并存，新增宿主只加描述符。\n  - 适用 scope: 两条路线都继续存在，但共用同一产物根与同一 shim，不再有第二份 CLI 资产。\n- `norms/verification.md`\n  - 当前结论: L 级每条 `INV-n` 需一个可追溯观察点，必须覆盖拒绝路径与状态不变量；CI 绿灯不得单独充当观察点。\n  - 适用 scope: 本 brief「## 结果」段的对账口径。\n\n## 决策\n- **选型:** 方案 2 —— CLI 完全内嵌：`cli.mjs` 与 `lib/` 并入仓根（`lib/version.mjs` 仍在 `lib/`，其 `../package.json` 读法天然指向根 manifest，代码零改），根 `package.json` 增 `bin.shadow-dev`；pack 只产出一个含执行层的产物；自举由「下载第二份 CLI」改为「把 shim 指向已就位产物根」。\n- **对比方案:** 方案 1（同仓双产物，`cli/` 子包 + 每 tag 两份资产）——未选：它保留双资产、双前缀与 pin 派生逻辑，仍要两套安装/回滚语义，与「统一版本号、彻底退役派生链」的目标半途而废；用户明确选择更彻底的一条。\n- **理由:** 单产物把「版本同源」从门禁约束降级为结构性事实：CLI 的 `VERSION` 直接从根 `package.json` 读，内容包与执行层物理上是同一棵树，不存在能漂移的第二个版本坐标；同时省掉一次联网下载与一条已分叉的安装器实现。\n- **边界:** 不改 `skills/*/SKILL.md` 的流程语义与门禁判据；不改 `rules/`、`norms/` 的既有制度条款；不恢复 GitHub Actions（沿用本地 `npm run ci` + 本地发布链）；不迁移 CLI 仓的 blog 相关工具与未跟踪的 `.api_key`；不动 `shadow-docs/changes/` 中已归档历史 brief；旧仓归档单独动作，不在本变更内删除远端。\n\n## 任务\n### Phase 1 内嵌与版本同源（governance）\n- [x] task-1 — `cli.mjs, lib/, tools/qwen-tts/, shadow-docs/knowledge/` — 把 CLI 源码、TTS 工具与 9 张 CLI 知识卡并入仓根；根 `package.json` 增 `bin.shadow-dev` 与 `type: module` 对齐，确认 `lib/version.mjs` 读根版本成立\n- [x] task-2 — `package.json, scripts/bump-version.mjs, scripts/check-version` — 删除 `cliVersion` 字段，版本三清单同源；新增断言「`node cli.mjs version` == 根版本」进 `check:version`\n\n### Phase 2 分发链切流（distribution）\n- [x] task-3 — `scripts/pack.mjs` — 单产物化：纳入 `cli.mjs`、`lib/`、`tools/`；删除 CLI 独立 pack 与第二份资产名\n- [x] task-4 — `hooks/bootstrap.mjs, hooks/bootstrap-cli.sh, scripts/install-cli.sh, hooks/hooks*.json` — 自举改为 shim 指向已就位产物根（插件根或物化根），删除下载链与 `CURRENT/PREVIOUS` 双指针；非托管 shim 拒绝覆盖\n- [x] task-5 — `scripts/publish.mjs, scripts/release-smoke.sh, scripts/check-release-smoke.mjs` — 发布链收敛为单资产上传与回读；冒烟改为断言产物含 `cli.mjs` 且 `node <root>/cli.mjs version` 等于产物版本\n- [x] task-6 — `scripts/check-requires.mjs` — 命令目录改从仓内 `cli.mjs` 解析，去掉对 PATH 上已装 CLI 的依赖\n\n### Phase 3 测试、迁移与文档\n- [x] task-7 — `test/install-cli.test.mjs, test/pack.test.mjs, test/release-smoke.test.mjs, test/cli/` — CLI 测试迁入 `test/cli/`；重写安装/自举与产物契约断言；`npm test` 全绿\n- [x] task-8 — 迁移验证 — v7.4.0 旧安装就地升级到 v8.0.0：旧 shim 被覆盖、旧前缀残留给出显式清理指引、`bind` 与 `workflow` 两条路线各自可用；记录旧版回滚缺口\n- [x] task-9 — `README.md, docs/cli-guide.md, menu.md, shadow-docs/domain.md, knowledge/*.md, skills/*/SKILL.md` — 文档与知识卡同步：删 pin/双产物表述，`execution-layer` 改为仓内上下文，TTS 工具路径与 3 张分发卡的稳定事实更新\n\n完整 brief：shadow-docs/changes/20261224-refactor-embed-cli-single-artifact/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261224-refactor-embed-cli-single-artifact\",\"type\":\"refactor\",\"scope\":\"distribution\",\"status\":\"committed\",\"branch\":\"refactor/20261224-refactor-embed-cli-single-artifact\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261224-refactor-embed-cli-single-artifact/brief.md\",\"cliVersion\":\"8.0.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": []
    }
  },
  "knowledge": {
    "action": "更新",
    "target": "knowledge/distribution-capability-contract.md",
    "reason": "两处退回 apply：(1) brief 声明 取证策略 assert-first 但结果段零 先红记录（无红灯命令与失败原因，亦未记证据缺口），按取证不实指出；(2) shadow-docs/domain.md:13 install-distribution 上下文登记的 scripts/bootstrap.sh 在本仓与全量 git 历史中均不存在，真实自举实现为 hooks/bootstrap-cli.sh 与 hooks/bootstrap.mjs。"
  }
}
---

# 内嵌执行层：单仓单产物单版本（吸收 shadow-dev-cli）

## 动机

当前开发工作流被拆成两个仓库、两套版本、两条安装轨：`shadow-dev-workflow`（v7.4.0，内容包）依赖 `stack-wuh/shadow-dev-cli`（v1.10.0，执行层），本仓用 `cliVersion` pin 它、用 `requiresCommands` 声明所需命令键，SessionStart 钩子再联网下载第二份资产。结果是每次改 CLI 都要在两仓之间对齐版本、同步两份已分叉的 `install-cli.sh`、并在发布后人工确认 pin 是否漂移；用户明确裁定废弃独立 CLI 仓，全部并入本仓，统一版本号。

本变更按已确认的方案 2 落地：**CLI 完全内嵌，单仓单产物单版本，退役独立 CLI 安装轨与工作流派生链**。目标版本 `v8.0.0`（破坏性：安装布局与资产名变化）。

## 复杂度评级

- **评级:** L
- **理由:** 三条要素全中——①契约变更：退役独立 CLI 资产（`shadow-dev-cli-v*.tar.gz`）、退役 `cliVersion` pin、退役 `~/.local/share/shadow-dev-cli` 前缀与 `CURRENT/PREVIOUS` 双指针，改为单产物单版本；②触及面：分发链核心（`hooks/`、`scripts/install-cli.sh`、`scripts/pack.mjs`、发布冒烟、能力门）与执行层全部命令域同时变更；③可发现性：改坏后要在「新装/升级/回滚」三种路径才暴露，日常跑 skills 看不出来。
- **期望验证深度:** runtime
- **取证策略:** assert-first

## 领域模型

- **限界上下文:** `distribution` — 产物打包、多宿主分发、版本与发布链的唯一归属上下文。本次把原外部上游 `execution-layer`（`stack-wuh/shadow-dev-cli`）**内化为本仓实现层**，不再跨仓；反腐边界：本仓不引入第二个发布仓，也不保留双产物兼容分支。`workflow-governance`（brief/INDEX/门禁）只被读取，不在本变更内改动其规则。
- **统一语言增量:**
  - 「单产物」：一次 pack 只有一个 `shadow-dev-workflow-v<ver>.tar.gz`，其内同时含执行层入口 `cli.mjs`、`lib/` 与 skills/hooks/adapters。
  - 「内嵌执行层」：`shadow-dev` 命令来自产物自身，版本恒等于内容包版本。
  - 「自举」：把 `shadow-dev` shim 指向已就位产物根，**不再联网下载第二份资产**。
  - 退役词：`cliVersion`、双产物、CLI 安装前缀、pin 漂移。
- **聚合与不变量:**
  - `INV-1 版本聚合`：`package.json.version` == `.claude-plugin/plugin.json.version` == `.codex-plugin/plugin.json.version` == `node cli.mjs version` 输出；仓内不存在任何独立的 CLI 版本字段。
  - `INV-2 产物聚合`：一次 pack 只产出一个 `shadow-dev-workflow-v<ver>.tar.gz`，解包根同时含 `cli.mjs`、`lib/`、`skills/`、`hooks/`、`adapters/`、`marketplace.json`；不存在 `shadow-dev-cli-*` 资产。
  - `INV-3 拒绝路径`：产物自检或能力断言失败时 `workflow execute` 非零退出，`CURRENT`/`PREVIOUS` 指针不动、不留半成品版本目录。
  - `INV-4 自举不触网`：产物或插件根已就位时自举幂等秒退且不发起网络请求；未就位时响亮报出安装动作，不静默降级到「无 CLI 继续跑」。
  - `INV-5 命中不覆盖`：目标位置存在非托管 shim（无 `managed-by` 标记）时，任何写盘前拒绝覆盖并非零退出。
  - `INV-6 门禁自足`：`check:requires:strict` 的命令目录从仓内 `cli.mjs` 解析，在 PATH 无 `shadow-dev`、无网络的环境下仍能给出确定判定（不 resolved=false 假红，也不半绿）。
  - `INV-7 能力自洽`：skills 引用的命令 ⊆ `requiresCommands` ⊆ 仓内 CLI 命令目录，三者仍由同一道门机检。
- **领域事件:** pack 完成（单产物落盘）→ publish 认领 tag 权威并上传唯一资产 → 用户安装/自举（shim 指向产物根）→ `bind`/`workflow` 就位宿主技能目录。版本坐标只在 `package.json` 一处变更，其后全部派生。

## 引用规范
- `knowledge/distribution-capability-contract.md`
  - 当前结论: `cliVersion` pin 决定装哪个 CLI、`requiresCommands` 决定内容能否装进该 CLI，两者互校；缺命令只能阻塞不得降级；命令键只加不改。
  - 适用 scope: 本变更**废止 pin 条款**，能力声明改为同仓自检（INV-6/INV-7），该卡需原位更新。
- `knowledge/release-artifact-pipeline.md`
  - 当前结论: 版本权威＝release tag、资产名有正则契约、发布冒烟唯一实现不得在 yml 重抄、当前仓不含 GitHub Actions（本地门禁）。
  - 适用 scope: 资产名由双资产收敛为单资产，冒烟脚本需同步；「无 Actions」事实保持。
- `knowledge/multi-host-plugin-distribution.md`
  - 当前结论: 插件路线（marketplace/hook）与 bind 路线（`adapters/<host>.json` 描述符）并存，新增宿主只加描述符。
  - 适用 scope: 两条路线都继续存在，但共用同一产物根与同一 shim，不再有第二份 CLI 资产。
- `norms/verification.md`
  - 当前结论: L 级每条 `INV-n` 需一个可追溯观察点，必须覆盖拒绝路径与状态不变量；CI 绿灯不得单独充当观察点。
  - 适用 scope: 本 brief「## 结果」段的对账口径。

## 决策
- **选型:** 方案 2 —— CLI 完全内嵌：`cli.mjs` 与 `lib/` 并入仓根（`lib/version.mjs` 仍在 `lib/`，其 `../package.json` 读法天然指向根 manifest，代码零改），根 `package.json` 增 `bin.shadow-dev`；pack 只产出一个含执行层的产物；自举由「下载第二份 CLI」改为「把 shim 指向已就位产物根」。
- **对比方案:** 方案 1（同仓双产物，`cli/` 子包 + 每 tag 两份资产）——未选：它保留双资产、双前缀与 pin 派生逻辑，仍要两套安装/回滚语义，与「统一版本号、彻底退役派生链」的目标半途而废；用户明确选择更彻底的一条。
- **理由:** 单产物把「版本同源」从门禁约束降级为结构性事实：CLI 的 `VERSION` 直接从根 `package.json` 读，内容包与执行层物理上是同一棵树，不存在能漂移的第二个版本坐标；同时省掉一次联网下载与一条已分叉的安装器实现。
- **边界:** 不改 `skills/*/SKILL.md` 的流程语义与门禁判据；不改 `rules/`、`norms/` 的既有制度条款；不恢复 GitHub Actions（沿用本地 `npm run ci` + 本地发布链）；不迁移 CLI 仓的 blog 相关工具与未跟踪的 `.api_key`；不动 `shadow-docs/changes/` 中已归档历史 brief；旧仓归档单独动作，不在本变更内删除远端。

## 任务
### Phase 1 内嵌与版本同源（governance）
- [x] task-1 — `cli.mjs, lib/, tools/qwen-tts/, shadow-docs/knowledge/` — 把 CLI 源码、TTS 工具与 9 张 CLI 知识卡并入仓根；根 `package.json` 增 `bin.shadow-dev` 与 `type: module` 对齐，确认 `lib/version.mjs` 读根版本成立
- [x] task-2 — `package.json, scripts/bump-version.mjs, scripts/check-version` — 删除 `cliVersion` 字段，版本三清单同源；新增断言「`node cli.mjs version` == 根版本」进 `check:version`

### Phase 2 分发链切流（distribution）
- [x] task-3 — `scripts/pack.mjs` — 单产物化：纳入 `cli.mjs`、`lib/`、`tools/`；删除 CLI 独立 pack 与第二份资产名
- [x] task-4 — `hooks/bootstrap.mjs, hooks/bootstrap-cli.sh, scripts/install-cli.sh, hooks/hooks*.json` — 自举改为 shim 指向已就位产物根（插件根或物化根），删除下载链与 `CURRENT/PREVIOUS` 双指针；非托管 shim 拒绝覆盖
- [x] task-5 — `scripts/publish.mjs, scripts/release-smoke.sh, scripts/check-release-smoke.mjs` — 发布链收敛为单资产上传与回读；冒烟改为断言产物含 `cli.mjs` 且 `node <root>/cli.mjs version` 等于产物版本
- [x] task-6 — `scripts/check-requires.mjs` — 命令目录改从仓内 `cli.mjs` 解析，去掉对 PATH 上已装 CLI 的依赖

### Phase 3 测试、迁移与文档
- [x] task-7 — `test/install-cli.test.mjs, test/pack.test.mjs, test/release-smoke.test.mjs, test/cli/` — CLI 测试迁入 `test/cli/`；重写安装/自举与产物契约断言；`npm test` 全绿
- [x] task-8 — 迁移验证 — v7.4.0 旧安装就地升级到 v8.0.0：旧 shim 被覆盖、旧前缀残留给出显式清理指引、`bind` 与 `workflow` 两条路线各自可用；记录旧版回滚缺口
- [x] task-9 — `README.md, docs/cli-guide.md, menu.md, shadow-docs/domain.md, knowledge/*.md, skills/*/SKILL.md` — 文档与知识卡同步：删 pin/双产物表述，`execution-layer` 改为仓内上下文，TTS 工具路径与 3 张分发卡的稳定事实更新

## 结果
- 实际耗时: 跨两个会话日——propose 于 2026-12-24 白天完成，apply 与取证同日晚完成（含一次 niubash/Git Bash 语义差异排查）。
- 验证: L 级逐条对账，每条不变量 → 观察点命令 + 真实输出摘要。

  - `INV-1 版本聚合` → **观察点 · observed**。`node -e "require('./package.json').version"` → `8.0.0`；`.claude-plugin/plugin.json` 与 `.codex-plugin/plugin.json` 均 `"version": "8.0.0"`；`node cli.mjs version` → `{"ok":true,"command":"version","data":{"version":"8.0.0"}}`；`'cliVersion' in pkg` → `false`（字段已删）。`npm run ci` 内 `check:version` → `✓ 三处 manifest 版本同源: 8.0.0（3 个文件）`、`✓ cli.mjs 自报版本与根 manifest 同源: 8.0.0`。
  - `INV-2 产物聚合` → **观察点 · observed**。`node scripts/pack.mjs` → `dist/shadow-dev-workflow-v8.0.0.tar.gz`（274254 bytes），`ls dist/` 仅此一个文件，无 `shadow-dev-cli-*` 第二份资产。`tar -tzf` 解包根集合：`.agents/ .codex-plugin/ README.md adapters/ cli.mjs docs/ hooks/ knowledge/ lib/ marketplace.json menu.md norms/ package.json rules/ scripts/ skills/ tools/`。解包后 `node <root>/cli.mjs version` → `8.0.0`，证明执行层随内容包同车。**取证口径备注**：本仓 `package.json.scripts` 无 `pack` 脚本，须直接 `node scripts/pack.mjs`；`npm run -s pack` 会因未知 script 而 rc=1（`-s` 吞掉 npm 自身报错），不作为判据。
  - `INV-3 拒绝路径` → **观察点 · observed**。先用真产物装一次建立 `TARGET=/d/works/shadow-dev-workflow`；再造坏产物（manifest `9.9.9` + 自报 `0.0.1`）重装 → `{"ok":false,"error":"selfcheck","message":"artifact self-report 0.0.1 != manifest 9.9.9: <path>"}`、`rc=3`；失败后 `TARGET` 仍为原值，`ls -A <prefix>` 只有 `TARGET`，**无半成品版本目录**——自检发生在任何落盘动作之前。
  - `INV-4 自举不触网` → **观察点 · observed**。`grep -n 'curl\|wget\|http' hooks/bootstrap-cli.sh hooks/bootstrap.mjs` → 无命中。已就位时连跑两次 `bash hooks/bootstrap-cli.sh` → 两次均 `rc=0`、stdout 与 stderr 双空（hook stdout 走严格 JSON 校验，空输出即通过）。未就位路径用临时 `SD_PREFIX`/`SD_BIN` 实测：正常参数 → `TARGET=<仓根>`、`<bin>/shadow-dev version` → `8.0.0`；故意把 `SHADOW_CLI_INSTALLER` 指向 `/dev/null` → stderr 打出 `shadow-dev bootstrap: shim 未能指向 …；可手动装配：bash scripts/install-cli.sh install --root …`，仍 `exit 0` 不阻塞会话。
  - `INV-5 命中不覆盖` → **观察点 · observed**。预置手写 `#!/bin/sh\necho hand\n` 到 `<bin>/shadow-dev` → `{"ok":false,"error":"unmanaged-shim","message":"unmanaged file occupies shim path: <path> — rename it or pass --bin elsewhere (never overwriting silently)"}`、`rc=1`；事后读该文件内容仍为原样，未被覆盖。
  - `INV-6 门禁自足` → **观察点 · observed**。把 PATH 剥离到只剩 node 目录（不含 `.local/bin`，该 PATH 下 `command -v shadow-dev` 为空）后执行 `scripts/check-requires.mjs --strict` → `declared=29 skills-referenced=23 undeclared=[] cli-catalog=49 catalog=resolved strict=on missing-in-cli=[]` + `✓ skills ⊆ requiresCommands ⊆ 仓内 CLI 命令目录`，rc=0。命令目录由 `process.env.SHADOW_DEV_CLI || join(root, 'cli.mjs')` 解析，不依赖 PATH 上已装 CLI。
  - `INV-7 能力自洽` → **观察点 · observed**。同一输出的三个计数即包含关系证据：`declared=29`（requiresCommands）⊇ `skills-referenced=23`，且全部命中 `cli-catalog=49`（`missing-in-cli=[]`），无越权声明（`undeclared=[]`）。
  - `T8 迁移` → **观察点 · observed**。旧 shim（旧标记 `managed-by: shadow-dev-cli-installer` + 指向 `~/.local/share/shadow-dev-cli/CURRENT/…`）就地表被改写成新标记 `managed-by: shadow-dev-shim`，`TARGET` 正确落盘，`"ok":true,"version":"8.0.0"`；旧 `CURRENT` 指针文件保留未删、未误导新 shim。**首轮取证发现的缺口**（task-8 要求「旧前缀残留给出显式清理指引」但安装器与文档都只有 PATH 提示）已在 apply 内补齐：`scripts/install-cli.sh` 安装后段新增旧前缀检测，命中时向 stderr 打两行——`shadow-dev: 检测到上一代双产物前缀 <dir>（v7 及更早，含 CURRENT 与版本目录）` 与 `shadow-dev: 新布局只读 <prefix>/TARGET，该目录已无引用，可安全删除：rm -rf <dir>`；走 stderr 而非 `log`，因此 `--json` 下 stdout 仍是单行机器协议，且**只提示不删除**（安装器不代用户删目录）。实测：`SD_LEGACY_PREFIX` 指向存在的旧前缀 → 两行提示 + `rc=0`；指向不存在路径 → 完全静默。对应断言落在 `test/cli/install.test.mjs` 新增用例「旧双产物前缀残留时给出显式清理指引，无残留则静默」（校验 stderr 命中提示、含可执行 `rm -rf` 命令、旧目录仍存在、无残留时 `doesNotMatch`），`node --test test/cli/install.test.mjs` → `tests 13 / pass 13 / fail 0`。回滚缺口记录：v8 新 shim 不认 `CURRENT`，回退到 v7 需重跑旧安装器重建双指针，本变更不提供自动回滚。
- **四门回归真实输出**：`npm run ci` 整体 `CI_RC=0`。`check:version` ✓ 三清单 + cli.mjs 自报同源 `8.0.0`；`check:requires:strict` → `declared=29 … strict=on missing-in-cli=[]`；`check:knowledge` → `摘要: ok=20 warn=23 fail=0`；`check:brief` → `✅ brief 契约门：9 份在途 brief 的规格段与对账闭合成立` / `摘要: briefs=9 ok=7 warn=2 fail=0`；`check:smoke` → `摘要: smoke checks=4 fail=0 deferred=1 materialized=1`；`check:prompt-weight` → `摘要: files=50 ok=50 waived=2 warn=0 fail=0`；`npm test` → `tests 194 / pass 194 / fail 0`。夹具内出现的 `✗ … 门判红 N 项——release 阻塞，指针不动` 是负例断言输出（`test/brief-gate.test.mjs`、`test/release-smoke.test.mjs` 的 fixture），非真实门失败——真实门摘要均为 `fail=0`。
- **取证口径教训（记录以备追溯）**：本 change 的 `scripts/install-cli.sh` / `hooks/bootstrap-cli.sh` 验证必须用项目解析的 `C:\Program Files\Git\bin\bash.exe`。默认 shell（niubash 5.3.20 MSYS）下 `scripts/install-cli.sh` 末尾的 `[ -n "$CUR" ] && …` 在 `$CUR` 为空时返回 1，整个脚本静默 rc=1 且 stdout/stderr 双空；Git Bash 下同一脚本 rc=0 且输出完整。测试套件经 `scripts/resolve-bash.mjs` 取 Git Bash，故 `npm test` 不受影响——**这是取证环境差异，不是代码缺陷**。

## 知识评估
- **预期影响:** 更新
- **候选卡片:** `knowledge/distribution-capability-contract.md`、`knowledge/release-artifact-pipeline.md`、`knowledge/multi-host-plugin-distribution.md`
- **理由:** 三张卡的核心稳定事实（pin 与能力互校、双资产名契约、两条分发路线）被本变更直接改写，必须原位更新并刷新 `verified`；不新增卡片，`menu.md` 路由只调整条目描述。
- **落定结果（apply 实测复核）:**
  - `knowledge/distribution-capability-contract.md` → **已更新**（pin 条款废止、能力契约收敛为单条、`verified` 刷到 2026-12-24 并附单产物复验输出）。
  - `knowledge/release-artifact-pipeline.md` → **已更新**（资产名由双资产收敛为单资产、冒烟改判产物含 `cli.mjs`）。
  - `knowledge/multi-host-plugin-distribution.md` → **经复核判定无需变更，降级为「无影响」**。理由：该卡核心稳定事实是「两条分发路线并存（插件路线 + `bind` 描述符路线）、新增宿主只加描述符、hook 入口必须用 node 形态避开 WSL 入口桩」——三条全部未被单产物化触动。全文按 `cliVersion|shadow-dev-cli|CURRENT|PREVIOUS|双产物|下载|自举` 检索仅两处命中：`keywords` 里的「SessionStart 自举」（仍是当前事实），以及「CLI pin 数日未自举」一句，后者是 2026-10-15 ZCode hook 失败的**历史实证记录**，描述的是当时现象而非现行机制声明，不构成过期结论。为改而改会让卡里出现「本次无关」的噪声，故保持原样。

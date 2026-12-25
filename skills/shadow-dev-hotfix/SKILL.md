---
name: shadow-dev-hotfix
description: 紧急修复快车道 — 线上/阻塞问题的最小修复直达 PR。省掉知识路由、方案比较、issue 与人工多维审查，只保留复现确认、两段式确认与 PR 合入。触发词：hotfix、线上急修、紧急修复、快修、快速上线。
---
# Shadow Dev Hotfix — 紧急修复快车道

只用于线上故障或阻塞级问题。省时间不省安全：复现确认、planHash 两段式确认、PR/MR 合入三个铁门禁一个不得减少。复现确认＝取到「哪条不变量被破坏」的可复现观察，手段按复杂度分级（`norms/verification.md`「不变量与观察点」+「契约探针三则」），与测试无关。

**执行纪律：** AI 只负责推导、决策与审查 CLI 返回的结果。一切仓库与托管平台（GitHub / GitLab）写操作一律经 `shadow-dev` CLI 按 provider 路由完成；仓库、PR/MR 等一律由 CLI 路由解析；禁止原始 `git`/`gh`/`glab` 写命令，禁止脚本旁路。写操作命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时必须原样报告该错误码并响亮阻塞，禁止回落 `gh`、手工 API 或其他绕行。运行测试与检查属于收集验证证据，允许直接执行，但结论必须引用真实输出。

**进场：** 任何操作前，先输出：`▶ [进场] shadow-dev-hotfix · 紧急修复快车道`

## 准入判定

三条必须同时满足才允许走本通道，否则必须退回 `shadow-dev-propose`（不是所有急都叫 hotfix）：

1. 线上故障或阻塞级 Bug，正常流程时延不可接受；
2. 修复面小：预期 ≤5 个文件，单个修复任务 30 分钟内可完成；
3. 有一句话根因假设（没有就先用 propose 的调查流程，快不代替根因）。

## 流程

### 1. 单轮对齐

一轮问清四件事，各一句话：**现象、影响面、根因假设、验证方式**。不查知识库菜单、不做多方案比较——方案恒为「最小修复」。用户答不清任一项必须退回 propose。

### 2. mini-brief + 分支

```bash
shadow-dev change create --name <YYYYMMDD-fix-slug> --type fix --scope <scope> --base-branch main --files <预期路径> --body-file <mini 正文> --confirm
shadow-dev change approve --name <name> --confirm
shadow-dev branch plan --name <name>
shadow-dev branch execute --name <name> --confirm
```

mini 正文结构（复杂度评级按 norm 三要素判定——文案/配置/展示层默认 S（期望验证深度 code-read/field）、触及行为局部 M、命中契约/共享路径/宿主核心 L；无 issue，PR 即追踪载体）：

```markdown
# <一句话标题>

## 现象与影响
<现象、影响面、发现渠道>

## 复杂度评级
- **评级:** <S/M/L，按 norm 三要素>
- **理由:** <一句话>
- **期望验证深度:** <code-read|field|unit|runtime>

## 根因与修复
<根因一句话假设，现场验证可修正；最小修复方案>

## 引用规范
- shadow-docs/knowledge/bug-investigation.md
  - 当前结论: 复现→追踪→根因→最小修复→回归由单一上下文完成
  - 适用 scope: cross-project

## 任务
### Phase 1
- [ ] 取不变量被破坏的观察 — 复现步骤与观察记录 — L 用真实命令复现并记录观察点；S/M 以可重复手段复现（观察/查询/手动步骤）。**不为快修新建测试文件**；既有探针覆盖到就复用，红必须归因
- [ ] 修复并回归 — `<目标文件>` — 最小修复；按评级强度回归验证（L 用同一观察点复验并留真实输出，S/M 复现手段复验）

## 结果
- 实际耗时: —
- 验证: —

## 知识评估
- **预期影响:** 无需变更（仅当修复揭示长期事实才升级为新增/更新）
- **候选卡片:** 无
- **理由:** 一次性修复过程不入 Knowledge
```

### 3. 修复（复现确认铁律，强度按分级）

**复现确认非协商**：修复前必须以可重复手段复现问题、说清被破坏的是哪条不变量、确认根因不失准——**L** 级用真实命令复现并留可追溯观察点（既有探针覆盖到就复用，不为快修临时造测试）；**M** 级冒烟 + 被触及不变量的观察点复现复验；**S** 级（文案/配置/展示层）以人工复现步骤或观察记录复现并复验，**不强制创建测试文件**（`norms/verification.md` 分级制，2026-10-09 用户裁决取消先红仪式）。同一个 Bug 的复现、根因确认、修复、回归在同一上下文完成（`shadow-docs/knowledge/bug-investigation.md`）。快车道不豁免进度可见性：开工报数（任务 M 项，有测试则另报测试 N 项）、逐完成一行 `▶ [verify|task] …`、卡点先报 `⏸`（`norms/verification.md`「进度可见性」）。只允许修改 brief 声明的文件；发现波及面超出准入判定时必须停下，退回 propose 重新立项。

### 4. 收尾门禁（压缩串行）

```bash
shadow-dev task set --name <name> --task task-1 --state done --confirm   # 逐项真实勾选
shadow-dev review execute --name <name> --conclusion passed --knowledge 无需变更 --reason "<一句话理由>" --confirm
```

人工多维审查压缩为：只允许看本次 diff 与验证输出。机械门禁不得减少——任务未全勾 `review execute` 返回 `TASKS_NOT_COMPLETE`。

### 5. 发布

```bash
shadow-dev release plan --name <name> --files <逗号分隔路径> --message "fix(<scope>): <一句话>" --title "fix(<scope>): <一句话>" --body-file <PR 正文文件>
```

用户确认执行方案时若已一并授权发布（如「全程自动到 PR」），`release execute` 不再二次询问；否则按惯例向用户提问确认（宿主有结构化提问能力就用，没有就直接文字询问）：

```bash
shadow-dev release execute --name <name> --confirm
```

复合命令一次完成 commit → push → PR/MR（直达 main，幂等可断点续跑）。归档在 PR/MR merged 后由 release 末段本地 CLI 自动完成（快车道同样先 `review execute` 写入 passed 结论）；归档无 issue-close/Actions 自动触发通道，漏归档用 `shadow-dev-archive` 幂等补跑。正式对外发版按需走 `shadow-dev-publish`——发版与 change 解耦，快修不单独决定版本号。

## 不可省清单

- 复现确认先于修复——验证强度与评级匹配非协商（`norms/verification.md` 分级制：先取到不变量被破坏的可复现观察；取消先红仪式见 2026-10-09 裁决）
- 全部写操作必须 plan/execute 两段式 + `--confirm`
- 显式文件清单，禁止 `git add .`
- main 只接受 PR/MR 合入

## 省掉清单

- 知识库 menu 路由查询（仅内嵌引用 bug-investigation 一张卡）
- 多轮需求澄清与多方案比较（单轮、单方案）
- 托管平台 issue（PR/MR 即载体）
- 人工九维审查（机械门禁 + diff/验证输出核对替代）
- 信号提案（除非修复命中 `norms/signals.md` 的明确信号）

**离场：** 完成时输出：`✅ [离场] shadow-dev-hotfix · PR: <url> · 下一步: release 末段归档（漏归档时用 shadow-dev-archive 补跑）`

---
name: shadow-dev-propose
description: 新需求对齐 + 领域建模 + 方案设计 — 从模糊需求到可执行 brief。触发词：新需求、提案、设计一下、讨论方案。
---
# Shadow Dev Propose — 需求对齐与方案设计

必须先聊清需求，再做方案设计。

**执行纪律：** AI 只负责推导、决策与审查 CLI 返回的结果。一切仓库与托管平台（GitHub / GitLab）写操作一律经 `shadow-dev` CLI 按 provider 路由完成；仓库、Issue/PR/MR 等一律由 CLI 路由解析；禁止原始 `git`/`gh`/`glab` 写命令，禁止脚本旁路。写操作命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时必须原样报告该错误码并响亮阻塞，禁止回落 `gh`、手工 API 或其他绕行。

**进场：** 任何操作前，先输出：`▶ [进场] shadow-dev-propose · 需求对齐与方案设计`

## 流程

### 1. 查询 active Knowledge

调用 `shadow-dev-knowledge`：从通用和项目 menu 路由，只读取任务域、关键词和 scope 命中的 active 卡片。

结果进入方案输入。若 source 缺失、无菜单路由、scope 不明确或卡片冲突，必须先阻塞并处理，禁止把不可靠内容当作规范。

项目存在 `shadow-docs/domain.md` 时一并读取上下文地图，确定任务所属限界上下文与上下游；没有该文件且项目明显含多个上下文时，把「建上下文地图」作为独立变更提示用户，禁止在本 change 顺手补。

### 2. 澄清需求（探索阶段）

- 每轮只允许问一个问题。
- 必须明确目的、边界、成功标准和非目标。
- 存量修改必须先检索定位，读取对应实现并把关键代码片段展示出来，与需求一起参与讨论；不得只列文件名等确认后才读。展示必须聚焦本次改动相关的现状实现，禁止整仓倾倒。
- 需求清晰后方可进入方案讨论。

### 3. 领域对齐

按 `norms/domain-model.md` 回答四个问题，答案写进 brief 的「## 领域模型」段：

1. 本变更属于哪个**限界上下文**？若踩进第二个上下文，必须拆 change 另立。
2. **统一语言**有无增量？新出现的公开名词（命令键、字段、卡片标题）在该上下文内的唯一含义是什么。
3. 哪个**聚合**的哪条**不变量**被这次改动威胁？它现在靠什么观察点守住？该不变量是否**可构造输入、可用断言机检**（纯函数语义 / 命令退出码 / 状态文件 / 产物结构 / 拒绝路径）——是且观察点取证更贵，就把 `取证策略` 提案为 `assert-first`，否则 `observation`。
4. 是否要求别的上下文跟着变？那是**跨上下文依赖**，写进 brief 的前置/后继，禁止顺手改。

必填按评级：**L** 四项齐全且不变量清单非空、每条带 `INV-n` 行键、并在「复杂度评级」节声明 `取证策略`（`rules/iron-laws.md` §7：缺段、清单为空、缺编号或缺策略即被 `scripts/check-brief.mjs` 判红）；**M** 至少一行归属上下文 + 被触及的既有不变量；**S** 免填。

### 4. 比较方案

提出 2–3 个方案，按下列固定结构逐个呈现，再横向对比并给出首选方案与关键权衡。方案讨论必须结合探索阶段展示的现状实现代码，指明改哪段、为何这样改，让对比落在真实代码上。

每个方案的结构：

```markdown
#### 方案 <序号>：<一句话名称>
- **做法:** <核心思路与关键步骤>
- **现状代码改动点:** <改哪段（文件/函数/行）· 为何这样改>（引用探索阶段展示的实现）
- **优势:** <收益>
- **代价:** <成本 / 风险 / 局限>
- **Knowledge 遵循:** <如何遵循或不适用已命中的 active Knowledge；不适用项必须给理由>
```

横向对比与收敛的结构：

```markdown
### 方案对比
| 维度 | 方案 1 | 方案 2 | 方案 3 |
| --- | --- | --- | --- |
| 做法 | … | … | … |
| 改动面 | … | … | … |
| 优势 | … | … | … |
| 代价/风险 | … | … | … |
| Knowledge 遵循 | … | … | … |

- **首选:** <方案序号>
- **关键权衡:** <为什么选它、放弃其它方案的原因>
```

对比结论写入 brief「## 决策」（选型 / 对比方案 / 理由）。

### 5. 收敛为 brief

用户确认方案后，必须生成正文，再通过 deterministic CLI 创建并批准变更（AI 只需准备 `--body-file` 正文文件）：

```bash
shadow-dev change create --name <name> --type <feature|fix|build|chore|docs|refactor|style|test> --scope <scope> --base-branch <branch> --files <逗号分隔路径> --body-file <正文文件> --confirm
shadow-dev change approve --name <name> --confirm
```

正文结构：

```markdown
# <变更标题>

## 动机
<为什么现在做>

## 复杂度评级
- **评级:** S / M / L（按 norms/verification.md 三要素：契约变更 / 触及面 / 可发现性）
- **理由:** <对照三要素的具体判断>
- **期望验证深度:** code-read | unit | runtime | field（`unit`＝可重复机器探针通过，不特指测试框架；完成证据仍是「不变量 × 观察点」，探针绿只算门槛）
- **取证策略:** assert-first | observation——L 级必填；assert-first 的四条触发判据见 `norms/verification.md`「取证层」

## 领域模型

- **限界上下文:** <名称> — <一句话职责>。上游/下游 <关系>；反腐边界 <本上下文不做什么>。
- **统一语言增量:** <新术语及其唯一含义>（无则写「无」）
- **聚合与不变量:**
  - `INV-1 <聚合根>`：<必须成立的断言>；<必须成立的断言>
  - `INV-2 <聚合根>`：<拒绝路径断言>（非零退出码、指针不动、无半成品残留）
- **领域事件:** <状态改变时刻及其流程后果>

## 引用规范
- <卡片路径>
  - 当前结论: <结论>
  - 适用 scope: <scope>

## 决策
- **选型:** <方案>
- **对比方案:** <未选方案和原因>
- **理由:** <关键权衡和规范遵循>

## 任务
### Phase 1
- [ ] task 1 — `文件路径` — <动作>

## 结果
- 实际耗时: —
- 验证: —（L 级逐条对账，每条一行：`| INV-n | 观察点：<命令> → <输出摘要> |`，或 `| INV-n | 证据缺口：<原因>；补充观察点 CI run <id> job=<name> |`）

## 知识评估
- **预期影响:** 新增 / 更新 / 废弃 / 无需变更
- **候选卡片:** <路径或无>
- **理由:** <为什么>
```

propose 只允许做知识影响预评估，禁止创建或改写 Knowledge。发现代码事实与 active Knowledge 已知冲突时，必须在 brief 中记录待确认点。

**命名：** `YYYYMMDD-{type}-{kebab-slug}`。type 对应托管平台 issue label（GitHub / GitLab 同名映射），可选值：`feature`、`fix`、`build`、`chore`、`docs`、`refactor`、`style`、`test`。每个 task 必须控制在 30 分钟内；有依赖的必须分 Phase。

### 6. 展示结果

展示动机、复杂度评级（含理由与期望验证深度）、领域模型（含不变量清单）、决策、任务阶段和知识影响预评估，提示下一步使用 `shadow-dev-apply`。评级随 propose 确认一并由用户批准；知识评估引用卡片更新时须写明 `verified-depth`。评级为 **L** 时同步提示并行选项：与其他变更并行或需要独立工作区时，apply 阶段用 `shadow-dev worktree plan/execute` 创建专属 workspace，避免共享 checkout 的分支腾挪。**注意执行顺序**：worktree 从基线派生新工作树，此时尚未提交的 brief 不在其中（会 `BRIEF_NOT_FOUND`），因此新立项变更要先在共享 checkout 建分支并提交 brief，或本轮走 inline 分支并在 brief「决策」中写明隔离手段（如中途不执行 `bind execute`）。所需能力由产物 `package.json.requiresCommands` 声明、CLI 在物化前断言；能力缺失时 apply 响亮阻塞，不静默降级。

Issue 必须先 plan、确认后 execute，禁止原始 `gh`/`glab` 写命令。plan 把标题、正文、labels 和 planHash 持久化到 brief，execute 只需 `--name --confirm`。仓库由 `shadow-dev` CLI 按 provider 路由从 `origin` remote 解析；多仓库场景用 `change create --repository <owner/repo>` 显式指定。命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时必须原样报告该错误码并响亮阻塞，禁止回落 `gh`、手工 API 或其他绕行。issue labels 从 change type 映射（GitHub / GitLab 同名 label）：feature→`feature`、fix→`fix`、build→`build`、chore→`chore`、docs→`docs`、refactor→`refactor`、style→`style`、test→`test`。

```bash
shadow-dev issue plan --name <name> --title "<issue 标题>" --body "<简述，指向 brief>" --labels <type>
shadow-dev issue execute --name <name> --confirm
```

---

**离场：** 完成时输出：`✅ [离场] shadow-dev-propose · 下一步: shadow-dev-apply`

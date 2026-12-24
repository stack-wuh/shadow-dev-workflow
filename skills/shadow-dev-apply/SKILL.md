---
name: shadow-dev-apply
description: 开始执行 — 按 brief 的 Phase 执行任务，加载 active Knowledge 与领域不变量，以观察点执行分级验证与依赖调度。触发词：开始执行、apply、实现、写代码。
---
# Shadow Dev Apply — 执行

**执行纪律：** AI 只负责推导、决策与审查 CLI 返回的结果。一切仓库与托管平台（GitHub / GitLab）写操作一律经 `shadow-dev` CLI 按 provider 路由完成；仓库、PR/MR 等一律由 CLI 路由解析；禁止原始 `git`/`gh`/`glab` 写命令，禁止脚本旁路。写操作命中 `GITLAB_PROVIDER_NOT_IMPLEMENTED` 时必须原样报告该错误码并响亮阻塞，禁止回落 `gh`、手工 API 或其他绕行。运行项目测试、lint 与诊断脚本属于收集验证证据，允许直接执行，但结论必须引用真实输出。

**CLI 前置：** `shadow-dev` 不在 PATH，或返回 `UNKNOWN_COMMAND` / `ARTIFACT_INCOMPATIBLE`，即**响亮阻塞**——报告「`shadow-dev` 未就位或与产物 `requiresCommands` 不符」，给出修复动作（`bash scripts/install-cli.sh install --root <产物根>` 把 shim 指回产物，或 `shadow-dev workflow plan` + `execute` 物化最新产物）后停止。禁止静默降级到次优命令路径（如「worktree 不可用就改走 branch」），更禁止回退原始 `git`/`gh`/`glab`、手工 API 或其他绕行。

**进场：** 任何操作前，先输出：`▶ [进场] shadow-dev-apply · 按 brief 执行`

## 流程

### 1. 确认变更和约束

必须确定 change 名称，读取 brief 引用的 active Knowledge，将其执行约束加入任务上下文。

**L 级另须载入 brief 的「## 领域模型」段**：限界上下文、统一语言增量与不变量清单进入任务上下文，不变量就是本阶段要逐条取证的验收对象（`norms/domain-model.md`、`rules/iron-laws.md` §7）。缺该段或清单为空 → 退回 propose 补齐后再开工，不得边写边补。

若卡片已 deprecated、source 不存在或 scope 与任务不匹配，必须停止并返回 propose/review 修正引用。

### 2. 检查冲突

```bash
shadow-dev conflict inspect --name <name>
```

必须同时检查：

- 其他 active change 是否修改相同文件。
- 当前代码事实是否与 active Knowledge 冲突。

代码与 Knowledge 冲突时暂停相关 task，在同一调查上下文中确认代码是有意变更、回归还是卡片过期。不得为配合实现静默改写 Knowledge。

### 3. 创建功能分支（L 级先评估并行 workspace）

```bash
shadow-dev repo inspect
shadow-dev worktree inspect --name <name>   # 能力以产物 requiresCommands 声明为准
shadow-dev branch plan --name <name>
shadow-dev branch execute --name <name> --confirm
```

`worktree inspect` 的 `recommendation` 决定路径——该域不可用即按「CLI 前置」阻塞，禁止改走 branch 蒙混：**create**（L 级且无自己的 workspace）→ `worktree plan --name <name> --path <dir>` + `worktree execute --name <name> --path <dir> --confirm` 建独立 workspace（替代 branch 流程，回写 `branch` 与 `workflow.worktree`），此后本变更全部命令在 `cd <dir>` 内执行；**reuse** → 直接 `cd` 到 `workflow.worktree` 记录的目录继续；**inline**（S/M 级）→ 照常 branch 切分支。分支类型使用 feat、fix、refactor、docs 或 chore。

### 4. 分析依赖

必须按 brief Phase 和 task 构建执行表。

若项目存在 `shadow-docs/signals.md`：必须按任务域与 scope 匹配信号设定探索优先级——正信号排前，weight ≥ 4 且深度为 runtime 的负信号视为已排除路径；扇宽按 brief 复杂度评级（S 直走 / M 排序 / L 先张满扇形只剪已证死路）。探索中命中或证伪信号时必须记录，供 review 写回。Bug 调查必须保持主代理或一个持续上下文，禁止把关联代码拆给多个子代理。仅允许无共享状态、不会影响根因判断的任务并行。

### 5. 验证门禁

必须按 brief 复杂度评级执行验证（`norms/verification.md` 三层职责）。验收对象是不变量，证据是观察点；探针分两类且**门槛不同**：guard 探针（指名 `INV-n` 的 `scripts/check-*.mjs`）必须绿；regression 探针（既有套件）在该仓 CI 实测耗时 ≤ 60s 时必须绿。绿是门槛，不是完成证据：

1. **L**：brief「## 领域模型」段的**每条 `INV-n` 一个可追溯观察点**——真实命令 + 真实输出，必须覆盖拒绝路径与状态不变量（指针不动、无半成品残留、旧路径不可回退），并在「## 结果」段按 `| INV-n | 观察点：… |` 逐行落表——行内必须含「观察点」或「证据缺口」字样（`scripts/check-brief.mjs` 的对账判定按这两个词匹配，缺词判红）；本机确实取不到证据时写明证据缺口与**补充**观察点（CI run 链接＋job 名）。CI 绿灯链接不得单独充当观察点。
2. **M**：冒烟命令 + 每条被触及不变量一个观察点 + 走查；不新建测试文件，触及既有探针断言时同步更新（属维护）。
3. **S**：执行结构、引用、路由和残留扫描（探针可选）。

**取证策略决定实现顺序。** brief 声明 `取证策略: assert-first`（仅 L 级、propose 批准）时，对该策略覆盖的不变量先写失败断言、看到红再写实现，断言留在既有套件并指名 `INV-n`；声明 `observation` 时**不新增测试文件**，长期机检写成 `scripts/` 下的可重复命令（guard 探针）并在 brief 指名它钉哪条。S/M 级新建套件断言文件由 `scripts/check-brief.mjs` 直接判红（INV-4）。既有探针照常跑一遍：绿不加分，红必须归因（真实回归 / 环境噪声如本机 139、禁网、runner 挂死），未归因＝未验证；归因成噪声**不解除门槛**——跑不了就记证据缺口。**夹具必须与真实产物同构**：本仓实测过 YAML 夹具配 JSON 门，9 条断言全绿而门在真实 brief 上静默半读。

**进度报告（`norms/verification.md`「进度可见性」）：** 开工前报数——探针与命令总数 N（逐项列名）、任务总数 M、不变量总数 I。此后每完成一个单元立即输出一行进度线：检查项 `▶ [verify] n/N <检查项> pass|fail`、不变量 `▶ [inv] i/I INV-n observed|pending`（行键与 `scripts/check-brief.mjs` 输出同构）、任务 `▶ [task] m/M <task-id> done`。单步挂起（进程空转、外部命令超时、同一失败重复）先输出 `⏸ [verify|inv|task] <名称> 卡住：<现象与排查方向>` 再处理——用户靠进度线判断是否卡死，静默长跑视为违规。收口汇总行 `✅ N/N 全绿 · I/I 不变量有观察点`，数目与开工报数一致。

**证据台账（交接契约）：** 「## 结果」段是 apply 交给 review 的唯一交接物，离场前必须落盘。每条观察点行包含：真实命令 + 输出摘要 + 取证 commit（`git rev-parse --short HEAD`）；runtime 观察点另附**入口配方**（入口选择器/路径、操作步骤、环境坑——如后台 tab 节流卡过渡、Teleport 节点在 body 下）。review 直接消费台账：引用已绿证据、按配方抽查，不重新摸索入口（`norms/verification.md`「证据绑定 commit」）。**台账与偏差排版：** 验证 / 观察点台账一条不变量一行（独立表格行或有序列表项），同一 INV 多个观察点同样一项一行，**禁止**用 `||`、分号或空格把多条 INV / 多个观察点连排进同一行或同一段；执行期偏差一项一行有序列表（1. 2. …），每项＝偏差现象＋处置或授权来源，**禁止**①②③ 在同一段连排；仅单项时可与字段名同行。

### 6. 按 Phase 执行

- 仅允许无依赖且无共享调查上下文的 task 并行。
- 有依赖、单 task 或同一 Bug 调查必须由主代理串行执行。
- 只允许修改 brief 声明的文件。
- Knowledge 最终写入发生在 ship；apply 只记录发现的知识影响。

### 7. 更新进度

```bash
shadow-dev task set --name <name> --task <task-id> --state done --confirm
```

每个 task 完成后必须更新，禁止直接改 brief 的受管状态。`task-id` 的格式固定为 `task-N`（N 为正文任务清单中复选框的 1-based 序号），必须先用 `shadow-dev task list --name <name>` 确认。

**离场门禁：** 离场前运行 `node scripts/check-brief.mjs`，确认本 brief 对账闭合（每条 `INV-n` 行含「观察点」或「证据缺口」）；未闭合先补台账，不得离场。门禁通过后输出离场日志并进入 `shadow-dev-review`。

**离场：** 完成时输出：`✅ [离场] shadow-dev-apply · task N/N 完成 · 对账闭合 · 下一步: shadow-dev-review`

---
{
  "schema": "shadow-dev/v1",
  "name": "20261222-refactor-prompt-parentheses-slimming",
  "type": "refactor",
  "scope": "skills/, norms/, menu.md, rules/, knowledge/, shadow-docs/domain.md",
  "status": "published",
  "baseBranch": "main",
  "branch": "refactor/20261222-refactor-prompt-parentheses-slimming",
  "files": [
    "knowledge/contract-probe.md",
    "menu.md",
    "norms/prompt-style.md",
    "rules/iron-laws.md",
    "shadow-docs/domain.md",
    "skills/shadow-dev-apply/SKILL.md",
    "skills/shadow-dev-propose/SKILL.md",
    "skills/shadow-dev-tdd/SKILL.md",
    "skills/shadow-dev-video/SKILL.md",
    "skills/shadow-dev-video/references/v12-evidence.md"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 93,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/93",
    "pullRequest": 94,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/94"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "fce2f6a9501ac119037620df2e52a130d661ee9b",
    "verifiedAt": "2026-12-22T09:48:41.058Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "pr:94",
    "planHash": "4c014857e1a7bb5c30d8682fe5c74d7f817f3b620b982b390b96b38c49ad15bc",
    "updatedAt": null,
    "lastError": null,
    "issuePlan": {
      "title": "[refactor] 提示词括号精简：四类判定规则成文与四技能试点改写",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\nskills 14 个 SKILL.md 共 427 处全角括号，其中大量指令语义被括号降格（如「（非协商）」「（L 级必填）」），与信号机制「指令内容应带权重」相悖；同时括号里混有引用证据、枚举条件与情景说明，四类不区分就一刀切会误删溯源信息、把正文语义句子化反而变长。本变更把四类判定与改写动作沉淀为规范，并在最密的四个技能试点执行。\n\n## 引用规范\n- norms/signals.md\n  - 当前结论: 信号是可加权、可衰减、可证伪的指令式微知识；三护栏——信号排序分支不消灭验证义务\n  - 适用 scope: norms/, skills/\n- norms/code-style.md\n  - 当前结论: 渐进式治理——修改旧文本只修正与当前改动直接相关的问题，不以一次变更为全仓改造入口\n  - 适用 scope: 全仓（本变更据此只试点四技能）\n- knowledge/distribution-capability-contract.md\n  - 当前结论: 能力缺失必须响亮阻塞，禁止静默降级\n  - 适用 scope: video 下沉 references 的前置核实（宿主加载能力未证实则不下沉）\n- shadow-docs/domain.md\n  - 当前结论: workflow-governance 上下文主目录含 skills/、norms/、menu.md\n  - 适用 scope: 本变更归属登记\n\n## 决策\n- **选型:** 方案 1——四类判定规则沉淀 `norms/prompt-style.md`，试点 propose/apply/tdd/video 四技能按「升格/保留/压缩」改写；video 证据类按宿主核实结果可选下沉 references。\n- **对比方案:** 方案 2（仅指令型换关键字）不满足「延伸解释类也要精简」的需求本意，弃；方案 3（解释证据全下沉 references）三宿主加载能力未核实、有静默丢约束风险，弃整体铺开，仅保留为 video 的条件性增强。\n- **理由:** 只换表达形式、不搬内容位置，是唯一不引入新失效模式的改法；规则成文后其余 10 技能可分批复用；唯一的内容位置移动（video 下沉）以宿主核实为门槛，符合分发契约「不静默降级」。\n\n## 任务\n### Phase 1\n- [ ] task 1 — `knowledge/multi-host-plugin-distribution.md`, `adapters/` — 核实 claude-code/codex/zcode 三宿主对技能 references/ 的加载能力，结论写回本 brief 决策注记（决定 task 7 是否下沉）\n- [ ] task 2 — `norms/prompt-style.md` — 撰写四类括号判定规则：每类定义、正则判据、改写动作（升格/保留/压缩）、正反示例\n- [ ] task 3 — `menu.md` — 路由表追加「提示词写作」行（关键词：提示词 括号 权重 关键字 SKILL 精简）\n### Phase 2\n- [ ] task 4 — `skills/shadow-dev-propose/SKILL.md` — 按规则改写 20 处括号\n- [ ] task 5 — `skills/shadow-dev-apply/SKILL.md` — 按规则改写 37 处括号\n- [ ] task 6 — `skills/shadow-dev-tdd/SKILL.md` — 按规则改写 58 处括号\n- [ ] task 7 — `skills/shadow-dev-video/SKILL.md` — 按规则改写 127 处括号（task 1 通过则证据类下沉 `references/`，否则压缩为一行证据指针）\n### Phase 3\n- [ ] task 8 — 全仓 — 验证对账：`npm run ci` 六门全绿；试点四文件权重词括号残留正则 = 0；四文件总字符数净降并记录前后值；逐文件抽查改写映射\n\n完整 brief：shadow-docs/changes/20261222-refactor-prompt-parentheses-slimming/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261222-refactor-prompt-parentheses-slimming\",\"type\":\"refactor\",\"scope\":\"skills/, norms/, menu.md\",\"status\":\"proposed\",\"branch\":null,\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261222-refactor-prompt-parentheses-slimming/brief.md\",\"cliVersion\":\"1.9.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": []
    },
    "release": {
      "files": [
        "knowledge/contract-probe.md",
        "menu.md",
        "norms/prompt-style.md",
        "rules/iron-laws.md",
        "shadow-docs/changes/20261222-refactor-prompt-parentheses-slimming/brief.md",
        "shadow-docs/domain.md",
        "skills/shadow-dev-apply/SKILL.md",
        "skills/shadow-dev-propose/SKILL.md",
        "skills/shadow-dev-tdd/SKILL.md",
        "skills/shadow-dev-video/SKILL.md",
        "skills/shadow-dev-video/references/v12-evidence.md"
      ],
      "message": "docs: 提示词括号四类判定规范成文与四技能试点精简",
      "title": "docs: 提示词括号四类判定规范成文与四技能试点精简",
      "body": "## 变更\n- 新增 `norms/prompt-style.md`：括号四类判定（指令型/引用证据型/枚举条件型/情景说明型）与「序号与类别标记」节（并列类别禁用带圈序号）\n- 四技能试点改写：propose 20 处、apply 37 处、tdd 58 处、video 127 处括号，四文件净降 149 字符；video 8 条实测证据下沉 `references/v12-evidence.md`\n- 序号扩面（用户拍板并入）：`rules/iron-laws.md`、`shadow-docs/domain.md`、`knowledge/contract-probe.md` 并列类别序号清除\n- `menu.md` 新增「提示词写作」路由行（关键词含序号）\n\n## 影响\n- 行为/触发面变化：无代码行为变化；技能提示词仅表达重排，指令语义注入权重上升\n- 明确不受影响的范围：`scripts/`、CI 门、`package.json` 与宿主清单未动；历史 brief 不回改；真流程与自指引用序号保留\n\n## 验证\n- 命令与结果：`npm run ci` 六门全绿（node --test 35 pass / 0 fail）；权重词括号残留正则四文件全部 0；`npm run check:knowledge` fail=0；`npm run check:brief` fail=0；扩面三文件并列类别序号 grep 0 命中\n- 未覆盖项：其余 10 技能未全量改写（渐进治理，后续分批）\n\n## 关联\n- Closes #93\n- brief: shadow-docs/changes/20261222-refactor-prompt-parentheses-slimming/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "规则沉淀在 norms 层（norms/prompt-style.md）并已入 menu 路由，非 knowledge 卡；task 1 宿主加载结论是对既有 knowledge/multi-host-plugin-distribution.md 的实证复用，无新增稳定事实"
  }
}
---

# 提示词括号精简：四类判定规则成文与四技能试点改写

## 动机
skills 14 个 SKILL.md 共 427 处全角括号，其中大量指令语义被括号降格（如「（非协商）」「（L 级必填）」），与信号机制「指令内容应带权重」相悖；同时括号里混有引用证据、枚举条件与情景说明，四类不区分就一刀切会误删溯源信息、把正文语义句子化反而变长。本变更把四类判定与改写动作沉淀为规范，并在最密的四个技能试点执行。

## 复杂度评级
- **评级:** M（同仓 6 文件，纯文案改写 + 一个新规范，不动 CLI 契约与六门逻辑）
- **理由:** 契约不变——机器门解析 frontmatter 与 brief 结构，不解析 SKILL.md 正文括号；触及面限四技能正文 + norms 新增 + menu 一行；可发现性高——六门与正则探针能直接暴露误改。
- **期望验证深度:** unit（可重复机器探针：`npm run ci` + 残留正则 + 字符数净降，探针绿是门槛，完成证据仍是「不变量 × 观察点」）
- **取证策略:** observation（改写对象是文本语义，非可断言的纯函数行为；残留检查脚本化但判类本身靠 review）

## 领域模型

- **限界上下文:** workflow-governance — 开发流程治理（规范、技能、知识路由）。上游 `execution-layer`，下游各项目 `shadow-docs/`；本变更留在上下文内，不动 CLI 契约。
- **统一语言增量:** 「四类括号判定」（指令型 / 引用证据型 / 枚举条件型 / 情景说明型）与「权重关键字句」（以必须/禁止/推荐开头的祈使句）两词在本上下文唯一含义由 `norms/prompt-style.md` 定义。
- **聚合与不变量:**
  - `INV-1 SKILL.md 正文`: 改写不弱化、不丢失任何约束——每个被删改的括号片段可回溯到四类之一及其动作（升格/保留/压缩）；断言：试点文件内「含权重词（必须|禁止|必填|不得|非协商|建议|推荐）的括号」正则残留 = 0；`npm run ci` 六门全绿。
  - `INV-2 norms/prompt-style.md 规则集`: 判定规则必须可操作——每类给出判据（正则线索 + 语义定义）与改写动作，且含正反示例；断言：规则文件四类齐全，`menu.md` 路由行指向它，`npm run check:knowledge` 无死链。
- **领域事件:** prompt-style 生效 → 其余 10 个技能与后续新增技能的提示词受该规范约束；video 的证据下沉决策由宿主核实结果触发（可构造输入、可断言的部分：残留正则与六门；判类质量靠 review 观察点）。

## 引用规范
- norms/signals.md
  - 当前结论: 信号是可加权、可衰减、可证伪的指令式微知识；三护栏——信号排序分支不消灭验证义务
  - 适用 scope: norms/, skills/
- norms/code-style.md
  - 当前结论: 渐进式治理——修改旧文本只修正与当前改动直接相关的问题，不以一次变更为全仓改造入口
  - 适用 scope: 全仓（本变更据此只试点四技能）
- knowledge/distribution-capability-contract.md
  - 当前结论: 能力缺失必须响亮阻塞，禁止静默降级
  - 适用 scope: video 下沉 references 的前置核实（宿主加载能力未证实则不下沉）
- shadow-docs/domain.md
  - 当前结论: workflow-governance 上下文主目录含 skills/、norms/、menu.md
  - 适用 scope: 本变更归属登记

## 决策
- **选型:** 方案 1——四类判定规则沉淀 `norms/prompt-style.md`，试点 propose/apply/tdd/video 四技能按「升格/保留/压缩」改写；video 证据类按宿主核实结果可选下沉 references。
- **对比方案:** 方案 2（仅指令型换关键字）不满足「延伸解释类也要精简」的需求本意，弃；方案 3（解释证据全下沉 references）三宿主加载能力未核实、有静默丢约束风险，弃整体铺开，仅保留为 video 的条件性增强。
- **理由:** 只换表达形式、不搬内容位置，是唯一不引入新失效模式的改法；规则成文后其余 10 技能可分批复用；唯一的内容位置移动（video 下沉）以宿主核实为门槛，符合分发契约「不静默降级」。
- **task 1 核实结论（apply 期回填）:** 四宿主技能级 `references/` 均可按需加载——插件路线整包进宿主 cache（Codex runtime 实测逐文件哈希一致），bind 路线复制整个 `skills/` 目录树（DSH 宿主 skill_resources 给出 base directory + 按需加载语义，本会话实证）；先例 `shadow-dev-drawio` 已四宿主分发 references。唯一约束：下沉文件必须自包含，跨包引用（`norms/`、`knowledge/`）在 bind 路线脱产物根（knowledge/multi-host-plugin-distribution.md「两条分发路线的引用完整性不同」），此类引用保留正文一行指针。→ task 7 按「证据类下沉」执行。

## 任务
### Phase 1
- [x] task 1 — `knowledge/multi-host-plugin-distribution.md`, `adapters/` — 核实 claude-code/codex/zcode 三宿主对技能 references/ 的加载能力，结论写回本 brief 决策注记（决定 task 7 是否下沉）
- [x] task 2 — `norms/prompt-style.md` — 撰写四类括号判定规则：每类定义、正则判据、改写动作（升格/保留/压缩）、正反示例
- [x] task 3 — `menu.md` — 路由表追加「提示词写作」行（关键词：提示词 括号 权重 关键字 SKILL 精简）
### Phase 2
- [x] task 4 — `skills/shadow-dev-propose/SKILL.md` — 按规则改写 20 处括号
- [x] task 5 — `skills/shadow-dev-apply/SKILL.md` — 按规则改写 37 处括号
- [x] task 6 — `skills/shadow-dev-tdd/SKILL.md` — 按规则改写 58 处括号
- [x] task 7 — `skills/shadow-dev-video/SKILL.md` — 按规则改写 127 处括号（task 1 通过则证据类下沉 `references/`，否则压缩为一行证据指针）
### Phase 3
- [x] task 8 — 全仓 — 验证对账：`npm run ci` 六门全绿；试点四文件权重词括号残留正则 = 0；四文件总字符数净降并记录前后值；逐文件抽查改写映射

## 结果
- 实际耗时: 约 35 分钟（apply 期，含前置冲突检查与四文件逐处判类改写）
- 验证:
  1. INV-1 观察点：`npm run ci` 六门全绿——`node --test` 35 pass / 0 fail / 0 cancelled，duration 6646ms；输出中 6 行「✗ 发布冒烟契约门判红」为夹具用例的预期红（该用例本身 ✔），非门失败。取证 commit fce2f6a（分支基点；序号扩面仅动文档文本，受影响的 `check:knowledge` 与 `check:brief` 两门已于扩面后复跑绿，见第 4、5 条）。
  2. INV-1 观察点：权重词括号残留正则 `（[^（）]*(必须|禁止|必填|不得|非协商|建议|推荐|应当)[^（）]*）` 逐文件 inline 执行，四试点文件全部 residual: 0——propose / apply / tdd / video 各 0。
  3. INV-1 观察点：四文件字符数净降——改写前合计 28818，改写后合计 28669，净降 149 字符（propose 4588→4558、apply 4525→4500、tdd 10119→10079、video 9586→9532）；video 另将 8 条实测证据下沉 `references/v12-evidence.md`，正文只留规则与指针。
  4. INV-2 观察点：`norms/prompt-style.md` 四类齐全（指令型→升格、引用证据型→保留、枚举/条件型→保留、情景说明型→压缩或下沉），每类含定义 / 判据 / 动作，示例节含四类各一条正反例；`menu.md` 路由行「提示词写作」指向该文件；`npm run check:knowledge` fail=0（warn 均为既有归档 source 注记）。
  5. INV-2 观察点（序号扩面）：`norms/prompt-style.md` 新增「序号与类别标记」节（并列类别禁用带圈序号；带圈序号仅限真流程与自指引用）；`rules/iron-laws.md`、`shadow-docs/domain.md`、`knowledge/contract-probe.md` 三处并列类别序号清零，`menu.md` 路由行补「序号」关键词；保留项：contract-probe「转义纪律」真流程序号、`skills/shadow-dev-apply/SKILL.md` 与 `norms/verification.md` 的自指引用。
- 执行期偏差:
  1. `skills/shadow-dev-apply/SKILL.md` 开工前已有一行未提交改动（「台账与偏差排版」段）——按用户「继续」并入本 change 提交。
  2. task 4 的 apply_patch 首个 hunk 因上下文不匹配整批被拒（未落任何改动）——拆成 3 处 apply_patch + 1 处 edit 定点重试，结果等价。
  3. `norms/prompt-style.md` 两处 edit 首次 old_string 不匹配（示例行、反例行）——grep 定位实际文本后重试，其中反例行保留原样（引用证据型 / 枚举条件型引用示例，非残留）。
  4. 用户审查反馈：带圈序号是标记不是流程序号，页面数字过密时难定位——`norms/prompt-style.md` 与 brief「结果」段全部类引用改用代号（类名本身），共 16 处。
  5. 用户审查反馈第二轮：全仓盘点 50 处带圈序号，其中 3 处活规范文档并列类别标记——经用户拍板并入本 change；`change amend` 登记扩面（新增 `rules/iron-laws.md`、`shadow-docs/domain.md`、`knowledge/contract-probe.md`，并补登 task 7 漏登记的 `skills/shadow-dev-video/references/v12-evidence.md`）。conflict inspect 报与 3 个未归档 committed/published brief 名义重叠（其内容已进 main，本分支为 main 之上增量改写，非真冲突）。

## 知识评估
- **预期影响:** 新增
- **候选卡片:** `norms/prompt-style.md`（新规范，非知识卡）；无新增知识卡
- **理由:** 判定规则属跨项目硬规范（norms 层），非项目经验（knowledge 层）；若试点顺利，其余 10 技能分批改写时再评估是否入 `shadow-docs/signals.md` 加正信号。

---
{
  "schema": "shadow-dev/v1",
  "name": "20261222-refactor-prompt-slimming-batch2",
  "type": "refactor",
  "scope": "skills/",
  "status": "archived",
  "baseBranch": "main",
  "branch": "refactor/20261222-refactor-prompt-slimming-batch2",
  "files": [
    "skills/shadow-dev-archive/SKILL.md",
    "skills/shadow-dev-debug/SKILL.md",
    "skills/shadow-dev-design/SKILL.md",
    "skills/shadow-dev-drawio/SKILL.md",
    "skills/shadow-dev-hotfix/SKILL.md",
    "skills/shadow-dev-knowledge/SKILL.md",
    "skills/shadow-dev-publish/SKILL.md",
    "skills/shadow-dev-release/SKILL.md",
    "skills/shadow-dev-review/SKILL.md",
    "skills/shadow-dev-tts/SKILL.md"
  ],
  "github": {
    "repository": null,
    "issue": null,
    "issueUrl": null,
    "pullRequest": 95,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/95"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "882e310d4e32bef6192f57d2dfc638e78ae453d2",
    "verifiedAt": "2026-12-22T12:02:08.017Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "merged-pr:95",
    "planHash": "2fbd68fb2675e2990bc5efd4c835565fe52f5cdc3345857d34f31fbedb6f186c",
    "updatedAt": null,
    "lastError": null,
    "release": {
      "files": [
        "shadow-docs/INDEX.md",
        "shadow-docs/changes/20261222-refactor-prompt-slimming-batch2/brief.md",
        "skills/shadow-dev-archive/SKILL.md",
        "skills/shadow-dev-debug/SKILL.md",
        "skills/shadow-dev-design/SKILL.md",
        "skills/shadow-dev-drawio/SKILL.md",
        "skills/shadow-dev-hotfix/SKILL.md",
        "skills/shadow-dev-knowledge/SKILL.md",
        "skills/shadow-dev-publish/SKILL.md",
        "skills/shadow-dev-release/SKILL.md",
        "skills/shadow-dev-review/SKILL.md",
        "skills/shadow-dev-tts/SKILL.md"
      ],
      "message": "docs: 提示词括号精简批次2——剩余十技能全量覆盖",
      "title": "docs: 提示词括号精简批次2——剩余十技能全量覆盖",
      "body": "## 变更\n- 剩余 10 个 SKILL.md 按 `norms/prompt-style.md` 四类判定就地改写括号：design 63→59、hotfix 27→27、publish 20→20、review 16→15、release 11→8、archive 10→5、tts 15→9、debug 13→9、drawio 9→8、knowledge 2→1\n- 权重词被括号降格处全部升格进主句（指令型）；引用证据型（含路径/日期/错误码锚点）与枚举条件型原样保留；情景说明型压缩为指针或删除\n- `shadow-docs/INDEX.md` 登记本变更台账行\n\n## 影响\n- 无代码行为变化：技能提示词仅表达重排，指令语义注入权重上升；机器门解析 frontmatter 与 brief 结构，不解析 SKILL.md 正文括号\n- 明确不受影响：`scripts/`、CI 门、`package.json` 与宿主清单未动；历史 brief 不回改；批次1 四技能不回改\n\n## 验证\n- `npm run ci` 六门全绿：check:version 同源 7.4.0 / check:requires:strict strict=on / check:knowledge fail=0 / check:brief fail=0 / check:smoke fail=0 deferred=0 / `node --test` pass 35 fail 0\n- 残留权重词括号正则 `（[^（）]*(必须|禁止|必填|不得|非协商|建议|推荐|应当)[^（）]*）` 逐文件 inline 执行，10 文件全部 = 0，全角括号开闭配平\n- 字符数净降：基线合计 29812 → 改写后 29697，净降 115\n- 被改标题字面「归档（恢复入口）」等全仓锚点引用 grep 命中 = 0\n\n## 关联\n- Closes #93 之后的收尾批次（批次1 = PR #94，已 merged 归档）\n- brief: shadow-docs/changes/20261222-refactor-prompt-slimming-batch2/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": null
  }
}
---

# 提示词括号精简批次2：剩余十技能全量覆盖

## 动机

批次1（20261222-refactor-prompt-parentheses-slimming，已归档）把四类括号判定沉淀为 `norms/prompt-style.md` 并试点最密的四技能（propose/apply/tdd/video 共 242 处）。剩余 10 个 SKILL.md 盘点共 185 处全角括号（design 63、hotfix 26、publish 20、review 16、tts 15、debug 13、release 11、archive 10、drawio 9、knowledge 2），其中权重词被括号降格 24 处；带圈序号实测 0 处。本批次按既有规则全量覆盖剩余技能，完成「skills 目录括号治理」的收尾，不留分批尾巴。

## 复杂度评级
- **评级:** M（同仓 10 文件，纯文案改写，不动 CLI 契约、六门逻辑与 frontmatter 结构；规则已在批次1 沉淀为 `norms/prompt-style.md`，本批为复用）
- **理由:** 契约不变——机器门解析 frontmatter 与 brief 结构，不解析 SKILL.md 正文括号；触及面限 10 个技能正文；可发现性高——残留正则与六门能直接暴露误改。
- **期望验证深度:** unit（可重复机器探针：`npm run ci` + 残留正则 + 字符数净降；探针绿是门槛，完成证据仍是「不变量 × 观察点」）
- **取证策略:** observation（改写对象是文本语义，非可断言的纯函数行为；残留检查脚本化但判类质量靠 review 观察点）

## 领域模型
- **限界上下文:** workflow-governance — 开发流程治理（规范、技能、知识路由）。上游 `execution-layer`，下游各项目 `shadow-docs/`；本变更留在上下文内，不动 CLI 契约。
- **统一语言增量:** 沿用批次1 `norms/prompt-style.md` 定义的「四类括号判定」（指令型 / 引用证据型 / 枚举条件型 / 情景说明型）与「权重关键字句」，本变更无新增术语。
- **聚合与不变量:**
  - `INV-1 SKILL.md 正文`: 改写不弱化、不丢失任何约束——每个被删改的括号片段可回溯到四类之一及其动作（升格/保留/压缩）；断言：10 文件「含权重词的括号」正则残留 = 0、全角括号开闭配平、`npm run ci` 六门全绿。
  - `INV-2 净降与语义`: 改写以精简为目标——断言：10 文件总字符数相对基线净降；被改标题字面串无外部锚点引用失配（grep 0 命中）。
- **领域事件:** 批次2 完成 → skills 目录 14 个 SKILL.md 括号治理全量收口（批次1 四 + 批次2 十），prompt-style 规范在全仓技能正文生效；无新增下游事件。

## 引用规范

- norms/prompt-style.md
  - 当前结论: 括号四类判定（指令型升格/引用证据型保留/枚举条件型压缩/情景说明型压缩）；并列类别禁用带圈序号
  - 适用 scope: skills/, norms/
- norms/signals.md
  - 当前结论: 信号是可加权、可衰减、可证伪的指令式微知识；三护栏——信号排序分支不消灭验证义务
  - 适用 scope: norms/, skills/
- shadow-docs/changes/archive/20261222-refactor-prompt-parentheses-slimming/brief.md
  - 当前结论: 批次1 试点映射与净降基线（四文件 -149 字符）
  - 适用 scope: 本变更直接前置

## 决策

- **选型:** 单 change 覆盖 10 技能，按文件不重叠拆 4 个并行子智能体改写；带圈序号 0 命中故无序号扩面任务。
- **对比方案:** 再拆两批（按密度分）——被弃，剩余总量仅 185 处且规则已稳定，分批只增加流程开销；整仓一次做完含 references/——被弃，R1 最小改动，references 属证据文档非指令正文，触碰无收益。
- **理由:** 批次1 已验证「只换表达形式不搬内容位置」无新失效模式；本批为规则复用而非再设计，判据与批次1 一致可直接对账。

## 任务

### Phase 1

- [x] task 1 — `skills/shadow-dev-design/SKILL.md`, `skills/shadow-dev-hotfix/SKILL.md`, `skills/shadow-dev-publish/SKILL.md` — 按四类判定改写括号（63+26+20 处），权重词括号清零
- [x] task 2 — `skills/shadow-dev-review/SKILL.md`, `skills/shadow-dev-release/SKILL.md`, `skills/shadow-dev-archive/SKILL.md` — 按四类判定改写括号（16+11+10 处），权重词括号清零
- [x] task 3 — `skills/shadow-dev-tts/SKILL.md`, `skills/shadow-dev-debug/SKILL.md` — 按四类判定改写括号（15+13 处），权重词括号清零
- [x] task 4 — `skills/shadow-dev-drawio/SKILL.md`, `skills/shadow-dev-knowledge/SKILL.md` — 按四类判定改写括号（9+2 处），权重词括号清零

### Phase 2

- [x] task 5 — 全仓 — 验证对账：`npm run ci` 六门全绿；10 文件权重词括号残留正则 = 0；10 文件总字符数净降并记录前后值；brief 目录进 git 前跑 `index rebuild plan/execute` 登记台账（批次1 教训）

## 结果
- 实际耗时: 约 20 分钟（apply 期，含 4 子智能体并行改写与本人补做）
- 验证:
  1. INV-1 观察点：`npm run ci` 六门全绿——check:version 三处 manifest 同源 7.4.0；check:requires:strict declared=29/cli-catalog=49 strict=on；check:knowledge ok=11 warn=16 fail=0；check:brief briefs=6 fail=0；check:smoke checks=4 fail=0 deferred=0；`node --test` pass 35 / fail 0（输出中「✗ 契约门判红」为 brief-gate/release-smoke 夹具用例的预期红，该用例本身 ✔，非门失败）。取证 commit 见本 change 首个内容 commit。
  2. INV-1 观察点：残留权重词括号正则 `（[^（）]*(必须|禁止|必填|不得|非协商|建议|推荐|应当)[^（）]*）` 逐文件 inline 执行，10 文件全部 = 0——design/hotfix/publish/review/release/archive/tts/debug/drawio/knowledge 各 0；全角括号开闭配平（每文件 open=close）。
  3. INV-2 观察点：字符数净降——基线合计 29812，改写后合计 29697，净降 115（design 5026→4977、hotfix 3602→3603、publish 4597→4600、review 3568→3567、release 3641→3629、archive 2034→2013、tts 1839→1808、debug 2143→2139、drawio 1403→1403、knowledge 1959→1958）；hotfix/publish 因权重词「非协商」升格进主句小幅增字，属预期，聚合仍净降。
  4. INV-2 观察点：被改标题字面「归档（恢复入口）」「自动归档（GitHub Actions）」「自检验证（审计优先）」全仓锚点引用 grep 命中 = 0，无失配。
- 执行期偏差:
  1. 子智能体 agent-d 启动即撞 QUOTA(429)，其 drawio/knowledge 两文件由主智能体本人补做（drawio 9→8、knowledge 2→1，残留正则均 0）。
  2. hotfix 基线括号数实测 27（盘点粗记 26），以实测为准；净降统计已按实测基线。

## 知识评估
- **预期影响:** 无需变更
- **候选卡片:** 无新增知识卡；沿用批次1 `norms/prompt-style.md`
- **理由:** 本批为既有规范的一次性文档执行，无跨会话复用的新结论；agent-b 提的「引用证据型括号内含权重词→就地解括（括号转冒号/分号，锚点与权重词留正文）」处置口径，已由 `norms/prompt-style.md` 引用证据型「原样保留、就地解括」规则覆盖，不另立卡。

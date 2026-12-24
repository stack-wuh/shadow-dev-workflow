---
{
  "schema": "shadow-dev/v1",
  "name": "20261224-feature-notion-visual-system",
  "type": "feature",
  "scope": "workflow-governance",
  "status": "published",
  "baseBranch": "main",
  "branch": "feature/20261224-feature-notion-visual-system",
  "files": [
    "shadow-docs/signals.md",
    "skills/shadow-dev-notion/SKILL.md",
    "skills/shadow-dev-notion/references/chrome-upload-playbook.md",
    "skills/shadow-dev-notion/references/visual-system.md",
    "skills/shadow-dev-notion/scripts/render-visuals.js"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 104,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/104",
    "pullRequest": 105,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/105"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "fb87d746fe2555e4a3222c8066ff1e3d4b0a07ca",
    "verifiedAt": "2026-12-24T07:44:41.517Z"
  },
  "workflow": {
    "operation": null,
    "checkpoint": "pr:105",
    "planHash": "db4e979a8a95252c05c2c499a7cb558504cafbb040f61eb61b67a872fb6df25d",
    "updatedAt": null,
    "lastError": null,
    "issuePlan": {
      "title": "[feature] 完善 shadow-dev-notion 的视觉规范与页内生成流程",
      "titleRaw": null,
      "supplement": "",
      "body": "## 动机\nNotion 发布入库完成后，页级图标与封面容易被当成可后置省略的步骤；2026-12-24 的真实归档中，用户两次指出新建页面缺少图标与封面。同时，旧流程依赖 Windows 系统剪贴板、真实键盘/鼠标焦点和 CDP 模拟 `Ctrl+V`，在 `PAGE_HIDDEN` 标签页下会触发 `PAGE_HIDDEN` / `FOREGROUND_DENIED`，甚至误把页级图标改成随机 Emoji。本变更把已实测有效的做法固化为 `shadow-dev-notion` 技能资产：每个新建页必须有图标与封面，使用固定视觉系统与页内 Canvas 生成器，经合成 `ClipboardEvent` 上传，并把视觉审美判断交回用户肉眼，助手只做必要的附件落盘与正文无污染回读。\n\n## 引用规范\n- `norms/prompt-style.md`\n  - 当前结论: 受管规范文件的约束句必须使用强制级权重词；含权重词的全角括号必须升格为正文；弱化级词与写死绝对路径由 `scripts/check-prompt-weight.mjs` 扫描并判红，适用扫描面为 `skills/*/SKILL.md`、`rules/*.md`、`norms/*.md`。\n  - 适用 scope: `skills/shadow-dev-notion/SKILL.md`\n- `norms/code-style.md`\n  - 当前结论: 新增代码遵守统一规范；只改与当前变更直接相关的问题；禁止为未来场景提前增加抽象，禁止顺手重写无关代码与注释。\n  - 适用 scope: 全仓，包含新增的 `skills/shadow-dev-notion/scripts/render-visuals.js`\n- `norms/verification.md`\n  - 当前结论: S/M 级不新建套件断言文件；M 级以本次触及的既有不变量和可重复机器探针为验收对象；观察点必须以真实命令与输出按 `INV-n` 落到「结果」段；探针绿是门槛，不是完成证据。\n  - 适用 scope: 全仓验证与 brief 结果对账\n- `knowledge/contract-probe.md`\n  - 当前结论: guard 探针、regression 探针与观察点分层，S/M 级新建套件断言文件一律判红；本变更有 `check-prompt-weight`、`check-knowledge` 等既有门可守，不增加新的 CI 探针或测试文件。\n  - 适用 scope: `norms/verification.md`、`scripts/`、`test/`、`.github/workflows/`；本变更仅消费既有门\n- `norms/domain-model.md`\n  - 当前结论: 一个 change 只允许一个主上下文；M 级必须保留「## 领域模型」的最小形态（限界上下文 + 被触及的既有不变量）。\n  - 适用 scope: 全仓领域建模\n\n## 决策\n- **选型:** 方案 A——在一个 skill 内固化四件资产：`SKILL.md` 的强制完成判据与最小验收规则、`references/visual-system.md` 的固定视觉系统、`scripts/render-visuals.js` 的页内 Canvas 生成器、`references/chrome-upload-playbook.md` 的合成 `ClipboardEvent` 上传手册；采用 `observation` 取证。\n- **对比方案:** ① 只写原则，继续手工临时设计并用系统剪贴板/键盘上传（未选：跨机器不可复现，`PAGE_HIDDEN` 与随机 Emoji 误操作会复发）；② 用 Node/本地工具生成 PNG 后经真实浏览器文件上传（未选：依赖临时文件和页面焦点，后台标签页拿不到焦点时不可用，且增加本机路径与外部依赖）；③ 把视觉系统做成跨项目知识卡或共享模块（未选：该能力只服务 Notion 发布，放到 `knowledge/` 或共享层会扩大契约与路由维护面）。\n- **理由:** 方案 A 把 2026-12-24 的真实 Notion 发布路径（页内 Canvas → `DataTransfer` / 合成 `ClipboardEvent` → Upload 弹窗）固化为固定规则，同时解决“漏做图标/封面”的完成判据与“依赖焦点/剪贴板”的可靠性问题；除 review 写回的 `shadow-docs/signals.md`（SGN-012）外，改动局限在一个技能目录，不需要新测试套件或新知识卡。验证只用已有 `check-prompt-weight`、`check-knowledge` 门和一次 Node 模拟 Canvas 冒烟。隔离方式采用共享 checkout 内联特性分支（通过 `shadow-dev branch plan/execute` 切换），不另建 worktree，不在 main 直接提交。\n- **补建说明:** 本次 change 是对共享工作区中已经编辑的 4 个技能文件补建可追溯 brief；批准后通过 `branch execute` 切到特性分支再完成验证、review 与 release，不改历史 change。\n\n## 任务\n### Phase 1\n- [x] task-1 — `skills/shadow-dev-notion/SKILL.md` — 固化每个新建页必须有页级图标与封面的完成判据；补齐补视觉步骤、固定视觉卡 + 生成器 + 页内合成粘贴上传、用户肉眼验收和最小验收纪律；按 `norms/prompt-style.md` 升格权重词\n- [x] task-2 — `skills/shadow-dev-notion/references/visual-system.md` — 新增固定视觉系统：五类视觉卡、主题色板、主图形、512×512 图标与 1500×600 封面、安全区、内置点阵字形与跨机一致性约束\n- [x] task-3 — `skills/shadow-dev-notion/scripts/render-visuals.js` — 新增页内自包含生成器：按视觉卡在 Canvas 生成 icon/cover PNG `File`，并提供 `prepare`、`paste`、`dialogInfo`、`hover`、`waitFor` 等辅助\n- [x] task-4 — `skills/shadow-dev-notion/references/chrome-upload-playbook.md` — 新增页内合成 `ClipboardEvent` 上传图标/封面手册、`PAGE_HIDDEN` 下的最短顺序与失败处理\n- [x] task-5 — 验证收口 — 在特性分支运行语法检查、`node scripts/check-prompt-weight.mjs`、Node 模拟 Canvas 冒烟、`node scripts/check-knowledge.mjs`，回填「结果」段并跑 `node scripts/check-brief.mjs`\n\n完整 brief：shadow-docs/changes/20261224-feature-notion-visual-system/brief.md\n\n<!-- shadow-dev:issue-metadata {\"name\":\"20261224-feature-notion-visual-system\",\"type\":\"feature\",\"scope\":\"workflow-governance\",\"status\":\"reviewed\",\"branch\":\"feature/20261224-feature-notion-visual-system\",\"baseBranch\":\"main\",\"briefPath\":\"shadow-docs/changes/20261224-feature-notion-visual-system/brief.md\",\"cliVersion\":\"1.10.0\",\"prUrl\":null,\"issueNumber\":null} -->\n",
      "labels": []
    },
    "release": {
      "files": [
        "shadow-docs/changes/20261224-feature-notion-visual-system/brief.md",
        "shadow-docs/signals.md",
        "skills/shadow-dev-notion/SKILL.md",
        "skills/shadow-dev-notion/references/chrome-upload-playbook.md",
        "skills/shadow-dev-notion/references/visual-system.md",
        "skills/shadow-dev-notion/scripts/render-visuals.js"
      ],
      "message": "feat: 完善 Notion 技能视觉规范与页内上传流程",
      "title": "feat: 完善 Notion 技能视觉规范与页内上传流程",
      "body": "## 变更\n- 新增 Notion 页内 Canvas 视觉生成器：`skills/shadow-dev-notion/scripts/render-visuals.js`。\n- 新增固定视觉系统与合成粘贴上传手册，均位于 `skills/shadow-dev-notion/references/`。\n- `skills/shadow-dev-notion/SKILL.md` 规定每个新建页必须有页级图标与封面。\n- 新增信号 SGN-012，记录后台标签页禁用系统剪贴板与 CDP 模拟粘贴的实测路径。\n- 补录 `shadow-docs/changes/20261224-feature-notion-visual-system/brief.md`。\n\n## 影响\n- 行为/触发面变化：Notion 新建页交付前必须补齐页级图标与封面；上传默认走页内合成 `ClipboardEvent`。\n- 明确不受影响的范围：CLI 命令、发布链、其他技能、知识卡片与 `menu.md` 路由不变。\n\n## 验证\n- 语法：`node --check skills/shadow-dev-notion/scripts/render-visuals.js` exit 0。\n- 提示词门：`node scripts/check-prompt-weight.mjs` → files=31 ok=31 waived=2 warn=0 fail=0。\n- 模拟 Canvas 冒烟：5 个 kind 均产出 512×512 图标与 1500×600 封面，非内置字形被拒绝。\n- 知识与 brief 门：`check-knowledge` ok=11 warn=17 fail=0；`check-brief` briefs=7 ok=5 warn=2 fail=0。\n- 未覆盖项：Node 冒烟不等于真实 Notion 视觉审美；5 个页面的真实浏览器效果已单独截图验收，本 PR 未重复跑端到端。\n\n## 关联\n- Closes #104\n- brief: shadow-docs/changes/20261224-feature-notion-visual-system/brief.md"
    }
  },
  "knowledge": {
    "action": "无需变更",
    "target": null,
    "reason": "本次改动把 Notion 图标/封面规则与页内合成粘贴流程固化在 shadow-dev-notion 技能及其 references/scripts 内，未产生需要升级到 knowledge/ 卡片或 menu.md 路由的新跨项目事实；knowledge/contract-probe.md 的验证分层未变"
  }
}
---

# 完善 shadow-dev-notion 的视觉规范与页内生成流程

## 动机
Notion 发布入库完成后，页级图标与封面容易被当成可后置省略的步骤；2026-12-24 的真实归档中，用户两次指出新建页面缺少图标与封面。同时，旧流程依赖 Windows 系统剪贴板、真实键盘/鼠标焦点和 CDP 模拟 `Ctrl+V`，在 `PAGE_HIDDEN` 标签页下会触发 `PAGE_HIDDEN` / `FOREGROUND_DENIED`，甚至误把页级图标改成随机 Emoji。本变更把已实测有效的做法固化为 `shadow-dev-notion` 技能资产：每个新建页必须有图标与封面，使用固定视觉系统与页内 Canvas 生成器，经合成 `ClipboardEvent` 上传，并把视觉审美判断交回用户肉眼，助手只做必要的附件落盘与正文无污染回读。

## 复杂度评级
- **评级:** M
- **理由:** 改动全部位于 `shadow-dev-notion` 单个技能的 4 个资产文件（`SKILL.md`、两个 references、一个自包含脚本），属于插件资产与独立脚本的局部行为调整；不改变 CLI 命令、协议、共享模块接口、验证制度或发布链契约，不新增测试套件断言文件。风险局部，可通过静态检查和一次 Node 模拟 Canvas 冒烟取证。
- **期望验证深度:** unit（可重复语法检查、`check-prompt-weight.mjs`、Node 模拟 Canvas 的 `prepare` 冒烟、技能元数据与引用检查）
- **取证策略:** observation

## 领域模型

- **限界上下文:** `workflow-governance` — 负责开发流程治理（规范、技能、知识路由、brief 生命周期与质量门禁语义）；上游 `execution-layer`（只经能力契约消费 CLI，本变更不修改其命令语义），下游各项目 `shadow-docs/` 与各宿主分发副本。反腐边界：只修改技能资产与技能内的页内脚本，不改 CLI、不改 `norms/`、`knowledge/`、`menu.md` 或发布链。
- **聚合与不变量:**
  - `INV-1 shadow-dev-notion 完成判据`：新建 Notion 页面交付前必须有页级图标和页级封面，缺一不得交付；`skills/shadow-dev-notion/SKILL.md` 必须保留该强制规则，并保留对 `references/visual-system.md`、`scripts/render-visuals.js`、`references/chrome-upload-playbook.md` 的相对引用且目标存在。
  - `INV-2 页内生成器契约`：`skills/shadow-dev-notion/scripts/render-visuals.js` 语法有效；在 Node 模拟 Canvas 下对 5 个固定 `kind` 调用 `prepare` 全部成功，返回 icon `512×512` 与 cover `1500×600`；表外非内置字形（如中文）被拒绝；生成器不依赖系统字体、临时图片或本机路径。
  - `INV-3 提示词规范`：修改后的 `skills/shadow-dev-notion/SKILL.md` 必须通过 `node scripts/check-prompt-weight.mjs`（全仓 `fail=0`），不引入写死绝对路径或弱化级约束词，权重词只升格不加新义务。
  - `INV-4 技能元数据与引用`：`skills/shadow-dev-notion/SKILL.md` 的 frontmatter `name` / `description` 保持合法，新增 references 与脚本的相对路径引用均存在；`node scripts/check-knowledge.mjs` 退出码为 0，且本变更不修改 `knowledge/` 卡片或 `menu.md`。

## 引用规范
- `norms/prompt-style.md`
  - 当前结论: 受管规范文件的约束句必须使用强制级权重词；含权重词的全角括号必须升格为正文；弱化级词与写死绝对路径由 `scripts/check-prompt-weight.mjs` 扫描并判红，适用扫描面为 `skills/*/SKILL.md`、`rules/*.md`、`norms/*.md`。
  - 适用 scope: `skills/shadow-dev-notion/SKILL.md`
- `norms/code-style.md`
  - 当前结论: 新增代码遵守统一规范；只改与当前变更直接相关的问题；禁止为未来场景提前增加抽象，禁止顺手重写无关代码与注释。
  - 适用 scope: 全仓，包含新增的 `skills/shadow-dev-notion/scripts/render-visuals.js`
- `norms/verification.md`
  - 当前结论: S/M 级不新建套件断言文件；M 级以本次触及的既有不变量和可重复机器探针为验收对象；观察点必须以真实命令与输出按 `INV-n` 落到「结果」段；探针绿是门槛，不是完成证据。
  - 适用 scope: 全仓验证与 brief 结果对账
- `knowledge/contract-probe.md`
  - 当前结论: guard 探针、regression 探针与观察点分层，S/M 级新建套件断言文件一律判红；本变更有 `check-prompt-weight`、`check-knowledge` 等既有门可守，不增加新的 CI 探针或测试文件。
  - 适用 scope: `norms/verification.md`、`scripts/`、`test/`、`.github/workflows/`；本变更仅消费既有门
- `norms/domain-model.md`
  - 当前结论: 一个 change 只允许一个主上下文；M 级必须保留「## 领域模型」的最小形态（限界上下文 + 被触及的既有不变量）。
  - 适用 scope: 全仓领域建模

## 决策
- **选型:** 方案 A——在一个 skill 内固化四件资产：`SKILL.md` 的强制完成判据与最小验收规则、`references/visual-system.md` 的固定视觉系统、`scripts/render-visuals.js` 的页内 Canvas 生成器、`references/chrome-upload-playbook.md` 的合成 `ClipboardEvent` 上传手册；采用 `observation` 取证。
- **对比方案:** ① 只写原则，继续手工临时设计并用系统剪贴板/键盘上传（未选：跨机器不可复现，`PAGE_HIDDEN` 与随机 Emoji 误操作会复发）；② 用 Node/本地工具生成 PNG 后经真实浏览器文件上传（未选：依赖临时文件和页面焦点，后台标签页拿不到焦点时不可用，且增加本机路径与外部依赖）；③ 把视觉系统做成跨项目知识卡或共享模块（未选：该能力只服务 Notion 发布，放到 `knowledge/` 或共享层会扩大契约与路由维护面）。
- **理由:** 方案 A 把 2026-12-24 的真实 Notion 发布路径（页内 Canvas → `DataTransfer` / 合成 `ClipboardEvent` → Upload 弹窗）固化为固定规则，同时解决“漏做图标/封面”的完成判据与“依赖焦点/剪贴板”的可靠性问题；除 review 写回的 `shadow-docs/signals.md`（SGN-012）外，改动局限在一个技能目录，不需要新测试套件或新知识卡。验证只用已有 `check-prompt-weight`、`check-knowledge` 门和一次 Node 模拟 Canvas 冒烟。隔离方式采用共享 checkout 内联特性分支（通过 `shadow-dev branch plan/execute` 切换），不另建 worktree，不在 main 直接提交。
- **补建说明:** 本次 change 是对共享工作区中已经编辑的 4 个技能文件补建可追溯 brief；批准后通过 `branch execute` 切到特性分支再完成验证、review 与 release，不改历史 change。

## 任务
### Phase 1
- [x] task-1 — `skills/shadow-dev-notion/SKILL.md` — 固化每个新建页必须有页级图标与封面的完成判据；补齐补视觉步骤、固定视觉卡 + 生成器 + 页内合成粘贴上传、用户肉眼验收和最小验收纪律；按 `norms/prompt-style.md` 升格权重词
- [x] task-2 — `skills/shadow-dev-notion/references/visual-system.md` — 新增固定视觉系统：五类视觉卡、主题色板、主图形、512×512 图标与 1500×600 封面、安全区、内置点阵字形与跨机一致性约束
- [x] task-3 — `skills/shadow-dev-notion/scripts/render-visuals.js` — 新增页内自包含生成器：按视觉卡在 Canvas 生成 icon/cover PNG `File`，并提供 `prepare`、`paste`、`dialogInfo`、`hover`、`waitFor` 等辅助
- [x] task-4 — `skills/shadow-dev-notion/references/chrome-upload-playbook.md` — 新增页内合成 `ClipboardEvent` 上传图标/封面手册、`PAGE_HIDDEN` 下的最短顺序与失败处理
- [x] task-5 — 验证收口 — 在特性分支运行语法检查、`node scripts/check-prompt-weight.mjs`、Node 模拟 Canvas 冒烟、`node scripts/check-knowledge.mjs`，回填「结果」段并跑 `node scripts/check-brief.mjs`

## 结果
- 实际耗时: 约 25 分钟（2026-12-24 15:15–15:41，技能补齐、复测与 brief 补建）
- 验证: 5/5 检查全绿；4/4 不变量有观察点；取证基线 commit `fb87d74`（工作区为未提交改动，验证后未再改源码）
- 偏差:
  1. 补建 change：4 个技能文件在切换分支前已在共享工作区完成，随后按用户授权补建 brief 并切到 `feature/20261224-feature-notion-visual-system` 验证；验证后未修改技能源码。
  2. Node 模拟 Canvas 冒烟只证明页内生成器的接口、尺寸和拒绝路径；真实 Notion 页面效果已于 2026-12-24 单独交付并截图验收，不归本 brief 的改动文件。
- 观察点:
  - `INV-1` | 观察点：`test -f skills/shadow-dev-notion/references/visual-system.md skills/shadow-dev-notion/scripts/render-visuals.js skills/shadow-dev-notion/references/chrome-upload-playbook.md` → 三个 `exists ...`；`grep -nE '每个新建|references/visual-system\.md|scripts/render-visuals\.js|references/chrome-upload-playbook\.md' skills/shadow-dev-notion/SKILL.md` → L10「**每个新建 Notion 页面都必须有页级图标 + 页级封面，缺一即未完成。**」并列出三处引用，L26「必须在交付前完成，不得后置省略」；`node scripts/check-prompt-weight.mjs` → `摘要: files=31 ok=31 waived=2 warn=0 fail=0` exit 0；取证 commit `fb87d74`。
  - `INV-2` | 观察点：`node --check skills/shadow-dev-notion/scripts/render-visuals.js` → exit 0；Node ESM 内联 mock（`document.createElement('canvas')` + 2D context Proxy）调用 `await api.prepare({kind})` 遍历全部 kind → `{"version":"1.0.0","kinds":5,...,"nonAsciiRejected":true}`，5 个 kind 均返回 icon 512×512/bytes>0、cover 1500×600/bytes>0，非内置字形「中文」被 `unsupported glyph` 拒绝，exit 0；取证 commit `fb87d74`。
  - `INV-3` | 观察点：`node scripts/check-prompt-weight.mjs` → `摘要: files=31 ok=31 waived=2 warn=0 fail=0` exit 0；绝对路径扫描 `grep -nE '[A-Za-z]:[\\/]|/Users/|AppData'` 四个改动文件 → `no absolute host paths found`；取证 commit `fb87d74`。
  - `INV-4` | 观察点：`node scripts/check-knowledge.mjs` → `摘要: ok=11 warn=17 fail=0` exit 0；`shadow-docs/changes/20261224-feature-notion-visual-system/brief.md` frontmatter `name=20261224-feature-notion-visual-system`、`scope=workflow-governance`；`git status --short` 仅显示 `M skills/shadow-dev-notion/SKILL.md`、新 change 目录、`?? skills/shadow-dev-notion/references/`、`?? skills/shadow-dev-notion/scripts/`，无 `knowledge/` 或 `menu.md` 改动；三处引用存在性同 INV-1；取证 commit `fb87d74`。
  - 收口门：`node scripts/check-brief.mjs` → `摘要: briefs=7 ok=5 warn=2 fail=0` exit 0；本 brief `[.] shadow-docs/changes/20261224-feature-notion-visual-system/brief.md 评级=M status=branched 不变量=0 对账=n/a`；取证 commit `fb87d74`。

## 知识评估
- **预期影响:** 无需变更
- **候选卡片:** 无
- **理由:** 本次将 Notion 发布流程的视觉规则、页内生成器和上传经验固定在 `shadow-dev-notion` 技能自身（属于 `workflow-governance` 下的技能资产），没有新增或改变 `knowledge/` 中跨项目的领域结论，也没有触碰 `menu.md` 路由。`knowledge/contract-probe.md` 只作为验证分层规范引用，不修改卡片。

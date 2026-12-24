---
title: 产物能力声明与分发一致性门
domain: distribution
keywords: [分发, pin, cliVersion, requiresCommands, 能力声明, 一致性门, check:requires, ARTIFACT_INCOMPATIBLE, missingCommands, 静默降级, 响亮阻塞, 版本错位, 单产物, 内嵌执行层]
scope: [cross-project]
status: active
source:
  - shadow-docs/changes/archive/20261009-build-artifact-capability-gate/brief.md
  - shadow-docs/changes/20261010-build-quality-gate/brief.md
  - shadow-docs/changes/archive/20261012-refactor-flow-order-publish-stage/brief.md
  - shadow-docs/changes/20261224-refactor-embed-cli-single-artifact/brief.md
verified: 2026-12-24
verified-depth: runtime
verified-scope: 单产物内化后复验（Git Bash，2026-12-24）：`node scripts/check-requires.mjs --strict` → `declared=29 skills-referenced=23 undeclared=[] cli-catalog=49 catalog=resolved strict=on missing-in-cli=[]`，命令目录从仓内 `cli.mjs` 解析（PATH 无 `shadow-dev` 仍可判定）；`package.json` 已无 `cliVersion`，`node cli.mjs version` 与根 manifest 同源 8.0.0
---

# 产物能力声明与分发一致性门

## 当前结论

**现状（v8.0.0 起）：执行层已内化为本仓实现层，单仓单产物单版本。**「装哪个 CLI」这个问题被结构性消灭——内容与执行层物理上是同一棵树，`node cli.mjs version` 直接读根 `package.json`，`package.json.cliVersion` 字段已删除。凡是需要版本的地方只有一个坐标：根 `package.json.version`。

能力契约因此只剩一件事：**这份内容能不能装进这个 CLI** —— 由内容包自声明所需命令键（`requiresCommands`）、CLI 在**任何落盘动作之前**拿自身命令目录断言决定；缺失即响亮失败（`ARTIFACT_INCOMPATIBLE`），指针与既有安装态不变。未声明视为兼容，旧包零破坏。

历史教训保留为不变量，而非现行机制：命令键是唯一会随两侧自然同步的货币，手工维护的版本 pin 一旦漏维护，就把错位伪装成正常使用（实证：README 写 v1.1.0、pin 写 v1.4.0、skills 已指挥 v1.5.0 才发布的 worktree 域，三处同时漂）。**根治手段不是把 pin 维护得更勤，而是取消第二个版本坐标**——这正是内化执行层的理由。若将来重新引入外部执行层，必须同时重新引入「pin + 机检」这一对，不得只取其一。

## 执行约束

- 能力声明与命令面**必须互相校验**：任何触及命令面的改动都要跑一致性门（本项目 `npm run check:requires`：`skills 引用 ⊆ requiresCommands ⊆ 仓内 CLI 命令目录`），两级差集非空即判红。禁止只靠人记忆同步。单产物时代这道门**不再依赖 PATH 上装了哪个 CLI**，命令目录直接来自仓内 `cli.mjs`。
- **禁止复活第二个版本坐标**：不得重新引入 `cliVersion` 一类字段或第二份 CLI 资产；兼容判定只允许用能力名（命令键），不得退化成版本号比较。
- 声明集必须**恰好覆盖内容包真正会跑的命令**：内容里出现即要声明，包括恢复动作（如「升级 CLI」用的 `workflow plan/execute`）——它们是同一份指令要执行的命令。
- 内容层遇到命令缺失**只能阻塞，不能降级**：禁止「worktree 不可用就改走 branch」这类静默兜底，它把版本错位转成更难发现的长期偏差。
- 同一条纪律套在**自己的机器门**上：命令目录解析不到即判红，**任何模式下都不许半绿**。单产物改造前非 strict 形态在 CLI 缺失时 rc=0 并打印「CLI 目录未参与断言」——那是把版本错位伪装成门在跑；现在 `degraded` 恒判红，`--strict` 只作为 CI 契约位保留。非交互环境里 human 帮助层会与 JSON 同流写 stdout，命令目录必须取**最后一个** `{"ok"` 契约行并带超时，否则门要么假红要么假绿（旧解析法在非 TTY 下恒 unresolved）。
- 观测面恒不抛：`workflow status` 回 `artifactVersion / cliVersion / missingCommands`。字段名保留不改义，但单产物时代 `cliVersion` 恒等于仓内 `VERSION`、与 `artifactVersion` 同一坐标，「内容比工具新」在正常安装下不可能成立——它只在手工把旧产物装到新 CLI 下（或反之）时出现。
- 演进顺序：单产物内不存在「生产方/消费方」两段发布，命令键与声明、技能文本必须**在同一提交内**落地。若将来重新引入外部执行层，则恢复「消费方先行兼容、生产方随后声明」的顺序，反序会留下无人兜底的窗口。
- **技能文本里的命令键，必须在该 PR 合入时就已由仓内 CLI 提供**——`check-requires` 扫的是 `skills/**/SKILL.md` 正文里的 `shadow-dev <词>` 形态，未声明即 `undeclared` 判红，声明了但 `lib/commands.mjs` 没有即 `missing-in-cli` 判红。推论：能力尚未就位时，文档与技能**不得提前写出该命令**（含 README、docs、宿主清单文本），改用「委托清单 + 响亮阻塞」表述；命令引用、声明与实现三者在同一提交内落地。实证：20261012 流程重排中 publish 技能曾写 `shadow-dev change list`（未进声明集）当场判红，改为不带 `shadow-dev` 前缀的描述后转绿。
- **命令键不得改义，只能加键**：一个键一旦被历史 brief、文档或 workflow 引用，重新定义它等于静默打断所有既有读法（实证：`release.*` 已是 commit+push+PR、`publish.*` 已是推分支建 PR，故「正式发版」只能另起命令域，阶段名与本仓文档需显式与 CLI `publish.*` 消歧）。
- 宿主差异只进描述符（`adapters/<host>.json`），插件/hook 轨与 bind 轨可并存（见 [多宿主插件分发](multi-host-plugin-distribution.md)），但两条轨都不得自行安装或选择 CLI 版本以外的东西。

## 适用边界

适用于「执行层与内容包同仓」的单产物分发（v8.0.0 起为本仓现状），以及任何仍保留外部执行层的多宿主分发（后者必须同时保留 pin + 机检这一对）。不适用：单一可执行体自更新；无安装态的纯文档产物。

## 验证方式

1. `npm run check:requires` → `undeclared=[] missing-in-cli=[]` 且退出码 0。
2. **门负例**：把声明里任意一键删掉后重跑，必须退出码 1 并点名该键（证明门真的在判，不是摆设）。
3. `workflow plan --from <本仓>` → `ok:true` 且 `missingCommands=[]`；构造声明了不存在命令键的 fixture → `workflow execute`/`link` 报 `ARTIFACT_INCOMPATIBLE` 且 `CURRENT`/`PREVIOUS`/`LINK` 不变。
4. 缺省兼容：无 `requiresCommands` 的历史包仍能物化切指针。
5. 发布冒烟：release 资产上传后在隔离 prefix 用真实 CLI 走 `workflow plan --release → workflow execute → bind plan`，断言物化内容（见 `release-artifact-pipeline.md`）。
6. 半绿已消灭：`SHADOW_DEV_CLI=<坏路径> npm run check:requires`（**不带** `:strict`）同样退出码 1 且自曝「执行层是产物的一部分，缺它即分发残缺」——旧形态下这条会 rc=0 半绿。
7. 版本同源：`node cli.mjs version` 与根 `package.json.version` 一致；`package.json` 里不存在 `cliVersion` 字段。

## 关联知识

- [多宿主插件分发契约](multi-host-plugin-distribution.md)
- [Bug 调查保持单一上下文](bug-investigation.md)
- [shim 装配与 workflow 产物物化（单产物）](../shadow-docs/knowledge/install-distribution.md)（断言落点与指针语义）

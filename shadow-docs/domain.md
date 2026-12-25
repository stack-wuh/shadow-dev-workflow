# shadow-dev-workflow 上下文地图

> 本仓限界上下文与统一语言的登记处（判据与格式见 `norms/domain-model.md`）。
> **domain 值域**＝本页「限界上下文 ∪ 横切实践 ∪ 外部上游」登记的名称；知识卡 `domain` 取值必须落在其中，由 `scripts/check-knowledge.mjs` 机器判定。新上下文先登记再建卡。

## 限界上下文

| 上下文 | 职责 | 上游 / 下游 | 主目录与 scope | 关键术语 |
|---|---|---|---|---|
| `workflow-governance` | 开发流程治理：规范、技能、知识路由、brief 生命周期与质量门禁语义 | ← `execution-layer`；→ 各项目 `shadow-docs/` | `skills/`, `norms/`, `rules/`, `shadow-docs/knowledge/`, `menu.md`, `scripts/check-knowledge.mjs`, `shadow-docs/changes/` | 限界上下文 / 统一语言 / 聚合 / 领域不变量 / INV 行键 / 对账表 / 观察点 / 复杂度评级 / 取证策略 / 断言优先 / 分级验证 / 门槛层 / guard 探针 / regression 探针 / 三条放行判据 / 信号 / 阶段顺序 / publish 发版阶段 / 发版载体 / 攒版 |
| `distribution` | 产物打包、多宿主分发、版本与发布链 | ← `execution-layer`；→ claude-code / codex / zcode 三宿主 | `scripts/pack.mjs`, `scripts/bump-version.mjs`, `scripts/check-requires.mjs`, `scripts/install-cli.sh`, `adapters/`, `hooks/`, `.claude-plugin/`, `.codex-plugin/`, `.agents/`, `marketplace.json`, `package.json`, `.github/workflows/` | 能力契约 / requiresCommands / ARTIFACT_INCOMPATIBLE / pin / 资产契约 / 版本权威 / 离线冒烟 / 字段契约 / 发布冒烟 / 半绿 / 发版命令键（待 `execution-layer` 提供） |
| `cli-infrastructure` | CLI 进程内基础设施：brief frontmatter、plan/execute 凭证、双通道输出、worktree 与 workspace 归属 | ← 无（仓内实现）；→ `distribution` 提供命令面 | `cli.mjs`, `lib/`, `test/cli/` | frontmatter 行尾 / planHash / 凭证漂移 / stdout-stderr 双通道 / 零 dirty / 最终态提交 / 专属 workspace / 归属树 |
| `install-distribution` | 安装器、指针文件与产物兼容判定 | ← `distribution`；→ 用户 `~/.local` | `scripts/install-cli.sh`, `hooks/bootstrap-cli.sh`, `hooks/bootstrap.mjs`, `lib/domains/workflow.mjs`, `lib/domains/bind.mjs` | 安装 / shim / 指针文件 / 双轨 / 回滚 / sidecar / 能力契约 / ARTIFACT_INCOMPATIBLE |
| `github-integration` | GitHub 侧写操作与正文渲染 | ← `workflow-governance`；→ GitHub API | `lib/issue-render.mjs`, `lib/domains/issue.mjs` | issue 正文双通道 / 渲染器 / 机器通道 / 最小投影 / bodySha256 |

## 横切实践

跨上下文的**方法**而非业务边界：允许登记为 `domain` 值，但不得当限界上下文扩写，也不参与上下游关系。

| 名称 | 说明 | 关联卡片 |
|---|---|---|
| `debugging` | 缺陷调查方法（根因分析优先、单一持续上下文） | `shadow-docs/knowledge/bug-investigation.md` |
| `media-tts` | 媒体产出的配音管线实践（与业务上下文无关，只在产出音频时消费） | `shadow-docs/knowledge/qwen-tts-voiceover.md` |

## 外部上游（本仓不定义其语义，只经能力契约消费）

| 名称 | 仓库 | 反腐边界 |
|---|---|---|
| `execution-layer` | `stack-wuh/shadow-dev-cli` | **已内化**：CLI 源码并入本仓，单一产物单版本；本名保留为历史归属键（存量卡片 `domain` 仍取此值）。原「不装 CLI、不 pin 之外的安装轨」约束作废 |

## 术语表增量

- 概念定义的唯一来源是 `norms/domain-model.md`，本页只登记归属，不复制定义。
- **domain 值域**：本页三张表登记的名称集合（卡片字段合法取值）。
- **归属一致性**：地图登记的上下文与其「主目录与 scope」必须与实际布局对应；改名或搬迁上下文时先改本页。
- **`publish` 的三个读音（易混，此处唯一登记）**：本仓 **publish 阶段**＝正式对外发版（打 release tag、创建 GitHub Release、触发 `publish-release.yml`），入口技能 `shadow-dev-publish`，与单个 change 解耦、可攒版；命令键 **`release.*`**＝commit + push + PR；命令键 **`publish.*`**（属 `execution-layer`）＝推分支 + 创建/复用 PR。三者互不指代：本仓技能正文发 PR 一律写 `release.*`，发版动作写「CLI 的发版命令域」，**不得把 publish 阶段与 CLI `publish.*` 混用**。
- **发版命令域的语义归属**：打 release tag 与创建 GitHub Release 的动作面语义归 `execution-layer` 定义，本仓只消费并在 `requiresCommands` 声明；能力未就位时 publish 阶段响亮阻塞，**禁止降级为手工 `git tag` / `gh release create`**（依 `shadow-docs/knowledge/distribution-capability-contract.md`「内容层遇到命令缺失只能阻塞，不能降级」）。

## 维护规则

- 新增/改名上下文：先改本页 → 再动卡片 `domain` 与 `menu.md` 路由 → 最后跑 `npm run check:knowledge`；两侧不一致以本页为准并判红。
- 单次变更的归属变化必须走 propose 修订 brief，不得在 apply 中途改登记（`rules/iron-laws.md` §7 同族纪律）。
- 本页只放长期事实；过程与一次性验证留在 brief。

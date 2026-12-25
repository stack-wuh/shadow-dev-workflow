# Shadow 的开发工作流

> 自包含技能包，以 active Knowledge 驱动开发决策。项目技术栈和约束见项目 CLAUDE.md。

## 分层规则

- `skills/`：定义 propose、apply、review、release、publish 和 Knowledge 查询流程；archive 为归档恢复入口。
- `norms/`：跨项目硬规则与工程规范。
- `shadow-docs/knowledge/`：全部 active 知识卡——跨项目经验与协作知识，以及本项目独有的执行真相。
- 项目 `shadow-docs/domain.md`：限界上下文地图与统一语言（格式见 `norms/domain-model.md`）。
- `menu.md` 与项目 `shadow-docs/menu.md`：任务到规范和 active Knowledge 的路由。
- `brief.md` 与 INDEX：变更记录和历史索引，不覆盖 active Knowledge。

## 规则体系

| 位置 | 内容 |
|------|------|
| `rules/behavior.md` | 行为准则 |
| `rules/iron-laws.md` | 验证、调试、分支、deterministic CLI 和领域模型铁律 |
| `norms/knowledge-cards.md` | Knowledge 卡片格式、生命周期和冲突处理 |
| `norms/*.md` | UI、API、交互、代码风格、领域模型、验证规范与 PR/commit message 结构（`norms/pr-message.md`，模板在 `norms/templates/pr-body.md`） |
| `shadow-docs/knowledge/*.md` | 全部 active 知识卡：跨项目经验 + 本项目执行真相 |

项目外 memory 不是工作流执行真相源。

## 冲突优先级

1. 当前代码与可重复验证结果。
2. active Knowledge。
3. 已完成 brief。
4. 历史索引与迁移记录。

冲突时先确认代码是有意变更、回归还是卡片过期，不静默覆盖。

## Skill 触发

| 场景 | Skill |
|------|-------|
| 新需求、提案、方案设计 | `shadow-dev-propose` |
| 布局/交互设计稿、视觉提案、改版打磨 | `shadow-dev-design`（propose 设计伴侣） |
| 画图、出图、流程图、状态机、模块依赖、页面流程、ER 图、时序图、字段来源图、组件分布图、ASCII 图、drawio | `shadow-dev-drawio`（通用画图入口：按「图型 + 渲染方式 + 视觉风格」路由 `references/`，支持 drawio/ASCII，风格可扩展） |
| 开始执行、实现 | `shadow-dev-apply` |
| 执行实现计划、并行调度、TDD 执行 | `shadow-dev-tdd`（独立 plan 场景，与 apply 并列不互替） |
| 修 Bug、排查、根因定位 | `shadow-dev-debug`（调查态，与 hotfix 互补） |
| 审查、验收 | `shadow-dev-review` |
| 提交、PR、merged 后归档 | `shadow-dev-release` |
| 归档恢复入口（漏归档、release 末段归档失败、hotfix 补跑） | `shadow-dev-archive` |
| 正式发版（bump、tag、Release、发布链审查） | `shadow-dev-publish` |
| Knowledge 查询 | `shadow-dev-knowledge`（propose 自动调用） |
| 线上急修、紧急修复、hotfix | `shadow-dev-hotfix`（快车道，准入判定见其 SKILL.md） |
| 配音、旁白、TTS 语音合成、产出音频 | `shadow-dev-tts`（文案 → 旁白 WAV，Token Plan/百炼双通道自动识别） |
| 做视频、宣传片、剧本、分镜、AI 导演、生图、首帧、角色一致性、出片 | `shadow-dev-video`（wuh.site.video 工作室：资产层 → 强 schema 分镜 → 生图子管线 → CI 渲染出片 → 终混） |
| 发 Notion、文章发布、发布博客、md 转 Notion、Notion 草稿、排版迁移、Notion 知识库、Notion 图标、Notion 封面、知识库图册 | `shadow-dev-notion`（Markdown → Notion 草稿页与知识库：wuh.site 风格 + 落点 + 代码块拆块 + 四库入库 + MCP 坑位 + 原创图标/封面上传与图册验收，完成判据为回读与真实截图） |

## 机器门（scripts/ 是执法层）

规范文本里的「不可议」必须由非零退出的脚本兜住，AI 的本机口头自证不可替代 CI。六门一体入口 `npm run ci`：

| 门 | 命令 | 要点 |
|----|------|------|
| 版本同源 | `npm run check:version` | `package.json` == `.claude-plugin` == `.codex-plugin` == release tag 去 `v` |
| 能力一致性 | `npm run check:requires:strict` | CI 必须 strict：解析不到 CLI 命令目录即判红，禁止「未参与断言」半绿 |
| 发布冒烟契约 | `npm run check:smoke` | yml 读的 payload 字段、物化 ROOT 派生、skills 期望值不得写死；离线 `--from` 本地资产复现冒烟（Windows 遇 execution-layer 的 tar 路径缺陷时显式 deferred） |
| brief 契约 | `npm run check:brief` | 领域模型段存在性、`INV-n` 编号与去重、结果段对账闭合、取证策略取值、S/M 级新建套件断言判红 |
| 知识治理 | `npm run check:knowledge` | 卡片字段/status/source（含归档兜底）/menu 路由/死链/废弃残留/孤儿规范/技能 frontmatter |
| 产物与安装器 | `npm test` | pack 内容契约与离线安装器断言，矩阵覆盖 windows |

CI 两条流水：`quality-gate.yml`（push main + 全部 PR）、`publish-release.yml`（`release.published` → 版本权威判定 → 六门 → pack → 资产名契约断言 → 上传 → 隔离 prefix 发布冒烟）。**版本权威＝release tag**，不做 CI 事后回写修正。

## Deterministic CLI

brief JSON frontmatter 是变更状态唯一真相。brief、INDEX、Git 与 GitHub 写操作统一通过 `shadow-dev`，写操作必须确认并校验 planHash。禁止原始 Git/GitHub 写命令、全量暂存、`--no-verify` 和自动冲突解决。

change 命名统一为 `YYYYMMDD-{type}-{slug}`，其中 type 对应 GitHub issue label：`feature`、`fix`、`build`、`chore`、`docs`、`refactor`、`style`、`test`。

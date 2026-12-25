# Shadow Dev Workflow v6

自包含的 Knowledge 驱动开发工作流。

## 架构

```text
skills/
├── shadow-dev-propose/     # 需求对齐、方案设计、知识影响预评估
├── shadow-dev-design/      # UI 设计大师：高保真视觉提案与布局交互打磨
├── shadow-dev-drawio/      # 通用画图入口：图型 + 渲染方式（drawio/ascii）+ 视觉风格，三轴分别扩展 references/
├── shadow-dev-apply/       # 加载 active Knowledge，执行与验证
├── shadow-dev-tdd/         # 实现计划执行调度：波次并行 + 审查重叠 + 分级审查（可选，独立 plan 场景）
├── shadow-dev-debug/       # Bug 根因调查：复现固定、假设验证、同源扫描（调查态技能）
├── shadow-dev-review/      # 质量门禁和最终知识评估
├── shadow-dev-release/     # Knowledge 闭环 + 提交 + PR + merged 后归档
├── shadow-dev-archive/     # 归档恢复入口（漏归档 / release 末段归档失败时幂等补跑）
├── shadow-dev-publish/     # 正式发版：bump + tag + Release + 审查发布链
├── shadow-dev-knowledge/   # 精确查询 active Knowledge
└── shadow-dev-hotfix/      # 紧急修复快车道：最小修复直达 PR

norms/                      # 跨项目硬规则与工程规范
├── knowledge-cards.md
├── ui-patterns.md
├── api-design.md
├── interaction.md
├── code-style.md
├── domain-model.md
└── verification.md

menu.md                     # 任务到规范和 Knowledge 的路由
shadow-docs/knowledge/      # 全部知识卡：跨项目经验 + 本项目执行真相
rules/                      # 行为准则与铁律
cli.mjs + lib/              # 执行层本体内化在本仓（brief/INDEX/Git/GitHub 写操作、workflow/bind 域）
hooks/                      # SessionStart 自举（node）：shim 就位 + 本机插件自同步
scripts/install-cli.sh      # shim 装配器（写 ~/.local/share/shadow-dev-shim/TARGET + ~/.local/bin/shadow-dev）
```

项目使用：

```text
shadow-docs/
├── INDEX.md
├── menu.md
├── knowledge/              # 全部 active 知识卡（跨项目经验 + 本项目执行真相）
└── changes/
    ├── <name>/brief.md
    └── archive/<name>/brief.md
```

## 知识职责

| 位置 | 职责 |
|------|------|
| `norms/` | 跨项目硬规则与工程规范 |
| `shadow-docs/knowledge/` | 全部 active 知识卡：跨项目经验与协作知识 + 本项目执行真相 |
| `menu.md` | 精确路由，不全文读取所有卡片 |
| change brief / INDEX | 变更过程与历史追溯，不覆盖 active Knowledge |

项目外 memory 不作为执行依据。代码与 Knowledge 冲突时，先用可重复验证确认代码是有意变更、回归还是卡片过期。

## 工作流

```text
propose → apply → review → release → publish
```

- **propose：** 按 menu 读取和引用 active Knowledge，做领域对齐（限界上下文 / 不变量），记录预期知识影响。
- **apply：** 按引用约束执行，以 brief 的 `INV-n` 不变量为验收对象逐条留观察点；L 级在 propose 批准取证策略（`observation` 默认，`assert-first`＝先写失败断言，只在四条触发判据成立时）；冲突时暂停并查明原因。
- **review：** 验证实现、约束、模型一致性和卡片检查方法，按**三条放行判据**收口——观察点闭合 ∧ `guard` 探针绿 ∧ `regression` 探针绿（该仓 CI 实测耗时 ≤ 60s 时适用），给出最终知识动作。
- **release：** 新增、原位更新、废弃卡片或记录无需变更，提交并发布 PR；PR merged 后在本阶段末段把 brief 移入 `archive/` 并重建 INDEX——所有代码问题提交完即收口。
- **publish：** 正式对外发版，**与单个 change 解耦**：只在要求发布可安装产物时运行，一次可攒多个已合并 change。bump 三份 manifest → 提交合并 → 打 tag 创建 Release → 按需执行发布冒烟（本仓不再包含 GitHub Actions workflow）。发版自身也建一个 `chore` change 作载体，结论回填后归档。

漏归档、release 末段归档失败或 hotfix 事后补归档，用 `shadow-dev-archive` 作为幂等恢复入口。

## brief

一个变更一个 `brief.md`，记录动机、引用规范、决策、任务、结果和知识评估。Knowledge 记录“现在应怎么做”，brief 记录“这次发生了什么”。

## 历史迁移说明

早期流程曾使用 OpenSpec 多制品结构；该信息仅供历史追溯，不是当前入口或兼容层。当前只执行 shadow-dev v6。

## Deterministic CLI

执行层（brief、INDEX、Git 与 GitHub 写操作的确定性实现）**已内化在本仓**：`cli.mjs` + `lib/`，与 `skills/`、`norms/`、`shadow-docs/knowledge/` 同一个 `package.json`、同一个版本号。**单仓单产物单版本**——不存在需要 pin 的外部 CLI 版本，因此也没有「装哪个版本」的错位可能。

- 安装＝把本仓的 shim 装到 PATH 上。`scripts/install-cli.sh` 只做两件事：写指针文件 `~/.local/share/shadow-dev-shim/TARGET`（内容是本仓根绝对路径），在 `~/.local/bin/shadow-dev` 生成托管 shim（运行时读 `TARGET` 再 `exec node "$t/cli.mjs"`）。Windows 的 Git Bash 下另生成 `shadow-dev.cmd`。
- 自校验：安装器跑 `node "$ROOT/cli.mjs" version --json`，其 `data.version` 必须等于 `$ROOT/package.json.version`，否则 `exit 3` 并自曝 `selfcheck`——保证 shim 指向的树真的是可运行的同一份产物。
- **SessionStart hook 幂等秒退**：`$PREFIX/TARGET` 已等于本仓根且 `$BIN/shadow-dev` 在位时零输出退出；否则调一次安装器。hook 恒不阻塞会话，失败仅 stderr 警告。
- `requiresCommands` 仍是能力契约：内容声明所需命令键，CLI 在物化/落盘前断言（缺失即 `ARTIFACT_INCOMPATIBLE`，指针不动）。一致性门 `npm run check:requires` 判 `skills 引用 ⊆ requiresCommands ⊆ 仓内 CLI 命令目录`，命令目录直接来自仓内 `cli.mjs`——**不依赖 PATH 上装了哪个 CLI**。
- `SHADOW_CLI_HOOK_DISABLE=1` 跳过自举。

手动管理（`scripts/install-cli.sh` 随产物分发）：

```bash
bash scripts/install-cli.sh install                # 把 shim 指向本仓（同 hook 行为）
bash scripts/install-cli.sh status                 # 查看 TARGET 指针与 bin 目录
bash scripts/install-cli.sh install --dry-run      # 只打印将执行的动作
bash scripts/install-cli.sh unlink                 # 移除托管的 shim 与指针
```

排障：

- `shadow-dev: command not found`：确认 `~/.local/bin` 在 PATH（`export PATH="$HOME/.local/bin:$PATH"`）。
- `unmanaged-shim`（退出码 1）：`~/.local/bin/shadow-dev` 已存在但不是本安装器写的（缺 `managed-by:` 托管标记）。安装器拒绝覆盖——先手工移走，或 `--bin` 指到别处。上一代双产物时代的旧标记会被识别，从 v7 升级不会踩这条。
- 换检出目录后指针失效：重跑 `install`（`TARGET` 记的是绝对路径）。多仓并行开发时不要共用同一 `PREFIX`。
- 版本永远只有一个来源：`node cli.mjs version` 与根 `package.json.version`。改版本走 `node scripts/bump-version.mjs <ver>`，三份 manifest 一次同步。

示例：

```bash
shadow-dev --help
shadow-dev repo inspect --json
shadow-dev branch plan --name <name> --json
shadow-dev branch execute --name <name> --confirm --json
```

brief、INDEX、Git 和 GitHub 写操作由 CLI 统一管理。写操作需要 `--confirm`；plan/execute 重新验证 planHash；commit 只接受明确文件列表；archive 仅在 GitHub API 证明 PR merged 后执行。完整命令参考与典型工作流见 [docs/cli-guide.md](docs/cli-guide.md)。

## 安装

原生宿主是 **Claude Code**（本插件为其开发），Codex 以 `.codex-plugin/` 清单 + `hooks/hooks.codex.json` 原生消费，zcode 等兼容宿主可直接消费同一产物，**DSH（DeepSeek AgentKit）**以原生 `SKILL.md` 发现直接消费（见下「DSH 宿主」）。安装入口正从「插件引导 CLI」反转为「CLI 驱动分发」：

当前形态（v6.5.0）：作为 Claude Code 插件安装，SessionStart hook 自动就位锁版本 CLI，无需手动初始化。

### DSH 宿主

DSH（DeepSeek AgentKit）由 `@deepseek-ai/dsh-skill-filesystem` 扫描用户技能根 `~/.dsh/skills`（rank 400，`user-dsh`），原生解析 `SKILL.md` 的 `name`/`description` frontmatter，技能即被发现，无需清单或插件形态。描述符为 `adapters/dsh.json`：

```bash
shadow-dev workflow plan && shadow-dev workflow execute --plan-hash <哈希> --confirm   # 物化产物
shadow-dev bind plan --host dsh && shadow-dev bind execute --host dsh --plan-hash <哈希> --confirm
```

- `tier: native`；`skillsDir: ~/.dsh/skills`，`skillLayout` 与其余宿主一致（`{skillsDir}/{skill}/SKILL.md`）。
- **无 hook 轨**（`hooks.supported: false`）：DSH 没有与 Claude Code/Codex 等价的 SessionStart hook 契约，要自动执行 `hooks/bootstrap.mjs` 需另写 Cordis 插件，不属本插件范围。shim 自举在 DSH 上走手动：

  ```bash
  bash scripts/install-cli.sh install     # 把 shim 指向本仓（与 hook 行为一致）
  ```

- 与所有 bind 宿主相同：bind 只复制 `skills/`，技能正文对 `norms/` 与 `menu.md` 的引用会脱离产物根目录。DSH 场景下 `~/.dsh/skills` 是唯一发现根，需要在同机保留物化产物（`~/.local/share/shadow-dev-workflow/`）供引用解析。

### Codex 宿主

同一份产物，两条路线：

**插件路线（推荐，跨文件引用完整）** —— `.codex-plugin/plugin.json` 声明 `skills` 与 `hooks/hooks.codex.json`，`.agents/plugins/marketplace.json` 是 Codex 侧的 marketplace 目录：

```bash
codex plugin marketplace add stack-wuh/shadow-dev-workflow      # 本机开发：codex plugin marketplace add D:/works/shadow-dev-workflow
codex plugin add shadow-dev-workflow@shadow-dev-workflow-local   # 装完重启桌面应用
```

- 整包（`norms/`、`menu.md`、`shadow-docs/knowledge/`）随插件进 `~/.codex/plugins/cache/`，技能里的跨文件引用保持有效；
- 插件钩子属**非托管钩子**，装完需在 CLI 里 `/hooks` 审查并信任才会执行，未信任时静默跳过（不报错、不阻塞会话）；
- 带 lifecycle hooks 的插件不进公共 plugin directory，本地/GitHub marketplace 安装不受影响。

**bind 路线** —— `shadow-dev workflow link`/`install` 就位产物后 `shadow-dev bind plan --host codex` + `bind execute`，描述符为 `adapters/codex.json`（`skillsDir: ~/.codex/skills`）。注意 bind 只复制 `skills/`，技能正文对 `norms/` 与 `menu.md` 的引用会脱离产物根目录，需要插件路线才等价。

Windows 自举：hook 入口是 node（`hooks/bootstrap.mjs`，三宿主统一），不再依赖 PATH 上的裸 `bash`——Windows 上 `bash` 常先命中 `System32\bash.exe` / `WindowsApps\bash.exe` 这两个 WSL 入口桩（未启用子系统时只打印安装提示、不执行脚本，hook 静默失败）。可信 bash 由 `scripts/resolve-bash.mjs` 统一解析（先认 `%ProgramFiles%\Git\bin\bash.exe` 等 Git 安装位，明确去桩）；可用 `SHADOW_DEV_BASH` 显式指定（指向无效路径即按不可用告警，不静默改用别的解释器），`SHADOW_CLI_HOOK_DISABLE=1` 关闭 CLI 自举。

workflow/bind 域（本仓 CLI 内实现，已实测）：

```bash
shadow-dev workflow plan && shadow-dev workflow execute --plan-hash <哈希> --confirm   # 物化本仓 release tarball 到 ~/.local/share/shadow-dev-workflow/
shadow-dev bind plan --host auto && shadow-dev bind execute --host <名> --plan-hash <哈希> --confirm   # 按 adapters/<host>.json 把 skills 绑入宿主发现目录
```

产物与 adapters 契约：

## 发版（publish 阶段）

发版是独立入口，与单个 change 解耦——可攒多个已合并 change 一次发布，且每次发版自身建一个 `chore` 载体 change（`YYYYMMDD-chore-release-vX.Y.Z`）承接 bump、tag、run 结论与冒烟证据，merged 后随 release 末段归档。

版本权威是 **GitHub Release tag**：tag 名去 `v` 必须与 `package.json.version` 及 `.claude-plugin`、`.codex-plugin` 三处同源，不一致时 `npm run check:version` 直接判红。

```bash
node scripts/bump-version.mjs 6.10.0    # 一次同步三处 manifest（也可 --check 只判定）
npm run ci                              # 版本 + requires:strict + 知识治理 + brief 契约 + 发布冒烟契约 + 测试，六门一体
git tag v6.10.0 && git push origin v6.10.0
gh release create v6.10.0 --generate-notes
```

打 tag 与创建 Release 目前仍由人执行：本仓 CLI 命令目录不含发版命令键，本仓按「能力缺失只能阻塞、不降级」的契约把这两步留在 `shadow-dev-publish` 的委托清单里。单产物内化后这条更硬——命令目录由本仓 `lib/commands.mjs` 决定，缺键就是本仓未实现，不能推给「等外部仓发布」；补齐时在本仓加命令键、加 `requiresCommands` 声明、改技能文本，三者同一提交。

仓库当前不包含 GitHub Actions workflow：`publish-release.yml` 与 `quality-gate.yml` 均已删除，发版不再由远端自动接手。需要时在本地执行 `npm run ci`、`node scripts/pack.mjs`，再用 `scripts/release-smoke.sh` 对产物做隔离 prefix 冒烟后手动上传资产；资产名仍须匹配 CLI 的 tarball 命名约定（名字写错等于没发布）。

## 机器门（本地 npm script）

仓库当前不包含 GitHub Actions workflow；以下机器门按需在本地通过 `npm run ci` 或单命令执行。

| 门 | 命令 | 判什么 |
|----|------|--------|
| 版本同源 | `npm run check:version` | `package.json` 与两份宿主清单版本一致 |
| 能力一致性 | `npm run check:requires` / `:strict` | `skills 引用 ⊆ requiresCommands ⊆ 仓内 CLI 命令目录`；命令目录解析不到即判红（任何模式），禁止「未参与断言」的半绿 |
| 发布冒烟契约 | `npm run check:smoke` | 校验 `scripts/release-smoke.sh` 的字段契约、物化 ROOT 派生、skills 期望值与 7 条断言；workflow 不存在时输出 `SMOKE_WORKFLOW_ABSENT` 警告并跳过委派对账，离线 `--from` 本地资产复现冒烟（Windows 遇 execution-layer 的 tar 路径缺陷时显式 deferred） |
| brief 契约 | `npm run check:brief` | 领域模型段存在性、`INV-n` 编号与去重、结果段对账闭合、取证策略取值、S/M 级新建套件断言判红；`archive/` 与豁免名单不追溯判红，但每次点名 |
| 知识治理 | `npm run check:knowledge` | 卡片字段与 status、source 存在性（含归档兜底）、active 卡 menu 路由、引用死链、废弃 token 残留（`--forbid`）、孤儿规范、技能 `name/description` 一致性 |
| 产物与安装器 | `npm test` | pack 产物内容契约、三清单版本机检、hook wrapper 装配、离线安装 |

机器门不再由 PR 自动触发；需要时本地执行 `npm run ci`。它们存在的原因很实在：这些门此前只能靠执行者本机口头自证，而半绿的门比没有门更危险。

但**门是探针，不是验收**：完成证据永远是 brief 里「不变量 × 观察点」的对账表；探针绿不加分，探针红必须归因（真实回归 / 环境噪声），未归因即未验证。分工见 `shadow-docs/knowledge/contract-probe.md`。2026-10-11 用户裁定彻底去 TDD 后，「套件必须全绿」类门槛已从规范清除，旧措辞进入 CI 禁项集合，一出现即判红。

- release 产物 `shadow-dev-workflow-v<ver>.tar.gz` 由 `scripts/pack.mjs` 打包（发版链见上文「发版」），解包为 `shadow-dev-workflow/`，只含运行必需集（marketplace.json / package.json / README / menu.md / skills / hooks / rules / knowledge / norms / docs / scripts）。
- `adapters/<host>.json`（schema `shadow-dev-adapter/v1`）声明宿主的 skills 发现目录、复制策略、托管标记与 hook 支持位；**新增宿主 = 新增描述符，CLI 零改动**。

## 依赖

- Node.js 20+
- Git
- bash + curl（安装器拉取 release 产物）
- GitHub token（Issue、PR、发布和归档校验）
- Codex CLI（可选，插件路线需 `codex plugin marketplace add`；实测 0.160.1）

## License

MIT

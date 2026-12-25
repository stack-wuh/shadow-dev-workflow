# shadow-dev CLI 使用指南

`shadow-dev` 是 shadow-dev-workflow 的确定性执行层：brief、INDEX、Git 和 GitHub 的全部写操作都由它完成，技能（skills）只负责编排与判断，不直接执行写命令。执行层**已内化在本仓**（`cli.mjs` + `lib/`），与 `skills/`、`norms/`、`shadow-docs/knowledge/` 同仓同版本——单仓单产物单版本，没有需要 pin 的外部 CLI。命令面以**仓内 `lib/commands.mjs`** 为准：产物用 `requiresCommands` 声明所需命令键，CLI 落盘前断言，两者由 `npm run check:requires` 互校。本文档是完整命令参考，命令清单始终以 `shadow-dev help --full --json` 的实际输出为准。

## 安装（SessionStart 自动自举）

插件通过 SessionStart hook 自动确保锁版本 CLI 就位，无需手动初始化：

- **布局**：指针文件 `~/.local/share/shadow-dev-shim/TARGET`（内容＝产物根绝对路径；可用 `SD_PREFIX` 改指针目录、`SD_BIN` 改 shim 目录）+ 托管 shim `~/.local/bin/shadow-dev`（运行时读 `TARGET` 再 `exec node "$t/cli.mjs"`；shim 文件本身不随版本变动）。
- **TARGET 的路径形态**：由 MSYS 系 bash 的 `pwd` 写出，即 POSIX 形态（`/d/works/x`）。bash shim 直接可用，但 `.cmd` shim 由 cmd.exe 交给 node 时，node 会把 `/d/...` 当盘符相对路径解析成 `D:\d\...` 而报 `Cannot find module`。因此 v3 的 `.cmd` 自带形态归一（首段单字母且非 UNC 时按盘符重拼）；改 shim 模板时必须保留这一步，别假设 TARGET 一定是 Windows 形态。
- **入口形态**：hook 命令为 `node hooks/bootstrap.mjs`（三宿主统一）；由它经 `scripts/resolve-bash.mjs`（可信 bash 解析，排除 Windows 的 WSL 入口桩）调用 `hooks/bootstrap-cli.sh` → `scripts/install-cli.sh` 完成装配——直接 spawn 裸 `bash` 的形态在部分宿主（实测 ZCode）会命中 `WindowsApps\bash.exe` 桩而静默失败。
- **幂等**：`TARGET` 已指向本仓根且 shim 在位时 hook **零输出秒退**，不触安装器、不触网。
- **自校验**：安装器跑 `node "$ROOT/cli.mjs" version --json`，`data.version` 必须等于 `$ROOT/package.json.version`，否则 `exit 3 selfcheck` 且 `TARGET`/shim 都不动。
- **失败语义**：hook 恒不阻塞会话——失败仅 stderr 警告，此时 skills 中 `shadow-dev` 命令不可用。
- **插件自同步（ZCode 插件形态）**：本机安装版本与目录型 marketplace 源仓版本不一致且源仓在 `main` 时，hook 自动 `zcode plugins marketplace update` + `plugins update`，重启 ZCode 后生效；`SHADOW_PLUGIN_SYNC_DISABLE=1` 可关闭。

手动管理（`scripts/install-cli.sh` 随产物分发，供 hook 与人工共用）：

```bash
bash scripts/install-cli.sh install                       # 把 shim 指向本仓（同 hook 行为）
bash scripts/install-cli.sh install --root <产物根>        # 指向物化产物或其它的含 cli.mjs 的根
bash scripts/install-cli.sh install --dry-run             # 只打印将执行的动作
bash scripts/install-cli.sh status                        # 查看 TARGET 指针与 bin 目录
bash scripts/install-cli.sh unlink                        # 移除托管的 shim 与指针
```

排障：

| 症状 | 处置 |
|------|------|
| `shadow-dev: command not found` | 把 `~/.local/bin` 加入 PATH：`export PATH="$HOME/.local/bin:$PATH"` |
| hook 日志出现「未能就位」 | 手动跑上面 install 命令；失败原因会带 `artifact`/`selfcheck` 码 |
| 换了检出目录导致指针失效 | 重跑 `install`（`TARGET` 存的是绝对路径）；多仓并行开发不要共用同一 `PREFIX` |
| `unmanaged-shim`（退出码 1） | 目标 shim 已存在且缺 `managed-by:` 托管标记；手工移走或 `--bin` 换目录。v7 旧标记会被识别，升级不会踩 |
| `Cannot find module 'D:\d\...'`（命令行入口） | 已装的是 v2 shim，它把 POSIX 形态的 `TARGET` 直接交给 node。重跑 `install` 即可：shim 标记带版本号，v2 会被判定需重写 |
| 怀疑版本异常 | `bash scripts/install-cli.sh status` 看 TARGET；`node cli.mjs version` 应等于根 `package.json.version`（版本只有一个来源） |

## 输出协议

所有命令输出单行 JSON：

```json
{"ok":true,"command":"branch.execute","data":{"branch":"feat/sample"}}
{"ok":false,"error":{"code":"PLAN_HASH_REQUIRED","message":"PLAN_HASH_REQUIRED"}}
```

退出码：

| 退出码 | 含义 | 典型错误码 |
|--------|------|-----------|
| 0 | 成功 | — |
| 1 | 输入或校验错误 | `PLAN_HASH_INVALID`、`BRIEF_NOT_FOUND`、`NAME_REQUIRED`、`COMMIT_INPUT_REQUIRED`、`TASKS_NOT_COMPLETE`、`REVIEW_NOT_PASSED`、`PR_NOT_MERGED`、`SYNC_NOT_FAST_FORWARD` |
| 2 | 缺少确认 | `CONFIRMATION_REQUIRED`、`PLAN_HASH_REQUIRED` |
| 3 | 外部错误（网络/GitHub） | `GITHUB_TOKEN_REQUIRED`、`GITHUB_API_ERROR`、`API_TIMEOUT`、`GIT_PUSH_FAILED`、`PR_CREATE_FAILED` |
| 4 | 不支持的操作 | `UNSUPPORTED_OPERATION`（如 `git add .`、`--all`、路径越界） |

## plan/execute 协议

所有变异（写）操作分两步：`plan` 生成快照和哈希，`execute` 校验后落地。

6.2.0 起，`plan` 会把 `planHash` 自动写入 brief 的 `workflow.planHash`，`execute` 自行从 brief 读取校验——**调用方不再需要读取、搬运或回传哈希**。显式传入 `--plan-hash` 仍然支持，作为附加校验。

- plan 后任何相关状态变化（brief、文件、HEAD）都会使哈希失效，execute 返回 `PLAN_HASH_INVALID`，此时重新 plan 即可。
- 尚未执行过 plan 就 execute 返回 `PLAN_HASH_REQUIRED`（退出码 2）。
- `release` 域更进一步：plan 还会把执行参数（files/message/title/body）持久化到 brief 的 `workflow.release`，execute 只需 `--name --confirm`。

所有写操作都需要 `--confirm`，缺省返回 `CONFIRMATION_REQUIRED`。

## 命令参考

### 仓库与检查（只读）

| 命令 | 说明 |
|------|------|
| `repo inspect` | 当前仓库状态：root、branch、head、clean、changedFiles |
| `pr inspect --name <n>` | 读取 brief 记录的 PR（GET /pulls/{n}） |
| `conflict inspect --name <n>` | 报告与该 change 文件列表重叠的其他活动 change |
| `task list --name <n>` | 列出 brief 正文的 checkbox 任务（task-1、task-2…） |
| `worktree inspect --name <n>` | 列出 git worktree（分支/脏净/归属），按 brief 复杂度评级给 `recommendation`（create/reuse/inline）；能力由产物 `requiresCommands` 声明保证 |

### 并行工作区（worktree）

| 命令 | 说明 |
|------|------|
| `worktree plan --name <n> --path <dir>` | 预览为变更创建独立 worktree（brief 无分支则随 add 派生 `<type>/<name>`） |
| `worktree execute --name <n> --path <dir> --confirm` | 创建或挂载并回写 `branch` + `workflow.worktree`；不切换当前工作区 |
| `worktree remove plan --name <n>` / `worktree remove execute --name <n> --confirm` | 回收 brief 记录的 workspace；脏工作区 `WORKTREE_DIRTY` 拒绝，不隐式删除 |

L 级变更或多变更并行时用 worktree 替代分支腾挪：apply §3 会先 `worktree inspect` 再决策；归档前回收（见 shadow-dev-release §5 归档前置）。

### Change 管理

| 命令 | 说明 |
|------|------|
| `change create --name <n> --type <feat\|fix\|…> --scope <s> --files <逗号分隔> --base-branch <branch> --body-file <文件> --repository <owner/repo> --confirm` | 创建 brief 脚手架（status=draft），`--body-file` 导入正文（缺省用骨架），重复创建报 `CHANGE_EXISTS` |
| `change approve --name <n> --confirm` | draft → proposed |

### Issue / 分支 / 同步（apply 阶段）

| 命令 | 说明 |
|------|------|
| `issue plan --name <n> --title <t> --body <b> --labels <逗号分隔>` | 预览 issue 载荷；标题、正文、labels 与 planHash 持久化到 brief |
| `issue execute --name <n> --confirm` | 创建 GitHub issue（参数从 brief 恢复，无需重复传入），`github.repository` 自动从 `origin` remote 推导并写回 brief |
| `branch plan --name <n>` | 预览分支名 `{type}/{name}` |
| `branch execute --name <n> --confirm` | 创建并切换分支，写回 `brief.branch` |
| `sync plan [--name <n>] [--base-branch <b>]` | fetch origin 并检查可快进；基线取 `--base-branch` > `brief.baseBranch` > 当前分支；非 shadow-docs 脏文件报 `DIRTY_WORKTREE` |
| `sync execute [--name <n>] [--plan-hash <h>] --confirm` | `git merge --ff-only` 快进**当前分支**到上游；brief 不在盘时 `--plan-hash` 为唯一凭证 |

### 任务与审查（review 阶段）

| 命令 | 说明 |
|------|------|
| `task set --name <n> --task task-1 --state done --confirm` | 勾选任务；draft 状态自动转 implementing |
| `review plan --name <n>` | 返回 verifiedCommit 与 brief 上下文 |
| `review execute --name <n> --conclusion <passed\|blocked> --knowledge <新增\|更新\|废弃\|无需变更> --target <卡片路径> --reason <理由> --confirm` | 机械门禁：存在未完成任务时拒绝并返回 `TASKS_NOT_COMPLETE`；通过后写入 review 结论与知识结论 |

`--knowledge` 把七维检查第 7 项的最终结论写入 brief 的 `knowledge` 字段，`release` 直接消费，不再重复评估。结论为"无需变更"时 `--target` 可省略。

### 提交与发布（release 阶段）

| 命令 | 说明 |
|------|------|
| `commit plan --name <n> --files <逗号分隔> --message <m>` | 预览提交 |
| `commit execute --name <n> --files <f> --message <m> --confirm` | 精确 `git add -- <files>` + commit；拒绝 `.`、`-A`、越界路径（退出码 4） |
| `publish plan --name <n> --title <t> --body-file <f>` | 预览 push + PR 载荷；`--title` 与 `--body`/`--body-file` 必填，缺省即 `PR_PARAMS_REQUIRED` |
| `publish execute --name <n> --title <t> --body <b> --confirm` | push 后查询/创建 PR；已存在的 open PR 会被复用 |
| `release plan --name <n> --files <f> --message <m> --title <t> --body-file <f>` | 一次返回 commit + PR 的完整计划；`--title` 与 `--body`/`--body-file` 必填，缺省即 `PR_PARAMS_REQUIRED`；planHash 与执行参数写入 brief |
| `release execute --name <n> --confirm` | 一次完成 commit → push → PR；幂等，可断点续跑 |

**命名消歧**：本表的 `publish` 命令键（＝推分支 + 创建/复用 PR）与本仓的 **publish 阶段**（正式发版：bump + tag + Release）**无关**。发 PR 用 `release.*` 或 `publish.*` 命令键；发版走 `shadow-dev-publish` 技能。归属登记见 `shadow-docs/domain.md` 术语表。

**release 断点续跑语义**：

- `GIT_PUSH_FAILED` / `PR_CREATE_FAILED` / `API_TIMEOUT`：修复网络或凭证后，重新 `release plan` 再 `release execute`。已完成的 commit 自动跳过，已有 open PR 自动复用。
- PR 查询使用 `owner:branch` 规范格式，重跑不会产生重复 PR。

### 归档（release 末段自动，本表为恢复入口）

| 命令 | 说明 |
|------|------|
| `reconcile plan --name <n>` / `reconcile execute --name <n> --confirm` | 状态推导：任务全部完成 → implemented；HEAD 与 verifiedCommit 不一致 → review 重置为 pending |
| `archive plan --name <n>` / `archive execute --name <n> --confirm` | 校验 review passed 且 GitHub API 证明 PR merged 后，brief 移入 `shadow-docs/changes/archive/` 并重建 INDEX |
| `index rebuild plan` / `index rebuild execute --plan-hash <hash> --confirm` | 重建 `shadow-docs/INDEX.md`（无 brief 上下文，仍需显式传哈希） |

归档是 `shadow-dev-release` 在 PR merged 后的末段动作，正常流程不需要单独调用；漏归档、release 末段归档失败与 hotfix 事后补归档时才作为恢复入口使用。发版（打 tag、创建 Release）属 `shadow-dev-publish` 阶段，与单个 change 解耦，可攒多个已合并 change 一次发布。

## 典型工作流

从需求到归档的完整命令序列：

```bash
# propose：建 change、开 issue
shadow-dev change create --name 20260906-feat-export --type feat --scope cli \
  --files src/export.ts --body-file brief-body.md --confirm
shadow-dev change approve --name 20260906-feat-export --confirm
shadow-dev issue plan --name 20260906-feat-export --title "导出功能" --body "详见 brief" --labels feat
shadow-dev issue execute --name 20260906-feat-export --confirm

# apply：建分支、执行任务
shadow-dev branch plan --name 20260906-feat-export
shadow-dev branch execute --name 20260906-feat-export --confirm
shadow-dev task set --name 20260906-feat-export --task task-1 --state done --confirm
shadow-dev sync plan --name 20260906-feat-export
shadow-dev sync execute --name 20260906-feat-export --confirm

# review：门禁 + 知识结论
shadow-dev review plan --name 20260906-feat-export
shadow-dev review execute --name 20260906-feat-export \
  --conclusion passed --knowledge 无需变更 --reason "未产生长期有效事实" --confirm

# release：计划 → 确认 → 一键发布（commit + push + PR）
shadow-dev release plan --name 20260906-feat-export \
  --files src/export.ts,shadow-docs/changes/20260906-feat-export/brief.md \
  --message "feat(cli): 导出功能" --title "feat(cli): 导出功能" --body-file .tmp/pr-body.md
# （--title 与 --body/--body-file 必填：缺省时 CLI 直接 PR_PARAMS_REQUIRED 拒绝，不再回落变更名或代写一行 Closes）
# （向用户确认后）
shadow-dev release execute --name 20260906-feat-export --confirm

# release 末段：PR merged 后同步基线并归档（正常流程到此收口）
git switch main
shadow-dev sync plan
shadow-dev sync execute --plan-hash <hash> --confirm
shadow-dev archive plan --name 20260906-feat-export
shadow-dev archive execute --name 20260906-feat-export --confirm

# publish 阶段（按需，与单个 change 解耦）：bump → 合并 → 打 tag 创建 Release → 审查发布链
node scripts/bump-version.mjs 6.10.0 && npm run ci
```

## 环境变量

| 变量 | 默认 | 说明 |
|------|------|------|
| `GITHUB_TOKEN` / `GH_TOKEN` | 必填（GitHub 操作） | GitHub API 令牌 |
| `SHADOW_GITHUB_API_URL` | `https://api.github.com` | API 基址，测试与代理用 |
| `SHADOW_API_TIMEOUT_MS` | `15000` | GitHub API 超时（毫秒） |

## 硬性约束

- 禁止绕过 CLI 执行原始 Git/GitHub 写命令、`git add .`、`git add -A` 和 `--no-verify`。
- commit 只接受明确文件列表；路径越界（`../`、绝对路径）返回退出码 4。
- 网络步骤失败立即停止并报告错误码，不换方式重试；修复后按断点续跑语义重新 plan + execute。
- archive 仅在 GitHub API 证明 PR merged 后执行。

## 本地开发

CLI 的实现、命令面与契约测试都在**本仓**：`cli.mjs`、`lib/`、`test/cli/`（含安装器测试 `install.test.mjs`、`cli.test.mjs`）。hook 自举与 shim 装配器的契约测试同样在本仓 `test/bootstrap.test.mjs`：

```bash
npm test                       # 9 个套件：bootstrap / brief-gate / pack / prompt-weight / release-smoke / cli 四件（无网络依赖）
bash scripts/install-cli.sh install --dry-run   # 只看装配动作；去掉 --dry-run 即真实装配（同 hook）
```

改了命令面（`lib/commands.mjs`）必须同批跑 `npm run check:requires`：它判 `skills 引用 ⊆ requiresCommands ⊆ 仓内 CLI 命令目录`，命令目录直接取自 `cli.mjs help --full --json`。

`.shadow-dev/config.json` **已实现**（双层：项目级自 cwd 向上第一个命中 + 用户级 `~/.shadow-dev/config.json`；优先级 flag > env > 项目 config > 用户 config > 默认；键 `lang`/`quiet`/`json`/`github.*`/`blog.*` 逐键校验，损坏报 `CONFIG_INVALID`）。token 只走环境变量；项目级稳定事实仍以 `shadow-docs/` 为准。

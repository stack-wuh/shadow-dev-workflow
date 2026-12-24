---
title: shim 装配与 workflow 产物物化（单产物）
domain: install-distribution
keywords: [安装, installer, shim, 指针文件, TARGET, managed-by, 托管标记, 回滚, 插件钩子, tarball, Git Bash, PowerShell, workflow 域, bind, adapters, sidecar, 自举, bootstrap, requiresCommands, 能力契约, missingCommands, ARTIFACT_INCOMPATIBLE, 单产物, 非托管覆盖, 在线升级]
scope: [scripts/install-cli.sh, hooks/bootstrap-cli.sh, hooks/bootstrap.mjs, lib/domains/workflow.mjs, lib/domains/bind.mjs, lib/commands.mjs, lib/version.mjs, scripts/pack.mjs, test/cli/install.test.mjs, test/cli/cli.test.mjs, test/pack.test.mjs]
status: active
source:
  - shadow-docs/changes/20261224-refactor-embed-cli-single-artifact/brief.md
verified: 2026-12-24
verified-depth: runtime
verified-scope: 本机（Git Bash，2026-12-24）：`node scripts/check-requires.mjs --strict` → `declared=29 skills-referenced=23 undeclared=[] cli-catalog=49 catalog=resolved strict=on missing-in-cli=[]`，命令目录从仓内 `cli.mjs` 解析，PATH 无 `shadow-dev` 也判得出来；`node cli.mjs version` 与 `package.json.version` 同源（8.0.0），`package.json` 已无 `cliVersion`；`node --test test/cli/cli.test.mjs` 131/131 绿（含 install/cli 两域用例迁入后）；`node --test test/pack.test.mjs`、`test/bootstrap.test.mjs` 绿
---

# shim 装配与 workflow 产物物化（单产物）

## 当前结论

内嵌执行层之后只有**一个产物**：`shadow-dev-workflow-v<ver>.tar.gz`，其解包根同时含 `cli.mjs`、`lib/`、`tools/`、`skills/`、`hooks/`、`adapters/`。因此安装面拆成两个互不依赖的动作，**不再有「装哪个 CLI 版本」这一步**：

1. **shim 装配（`scripts/install-cli.sh`）** 只做一件事：把 `$BIN/shadow-dev` 指向某个**已就位产物根**（插件根、`workflow execute` 物化根或本机 checkout）。它不下载、不解析版本号，也不写版本目录。指针是一条绝对路径文件 `$PREFIX/TARGET`（默认前缀 `~/.local/share/shadow-dev-shim`），shim 运行时读 TARGET 再 `exec node "$t/cli.mjs" "$@"`——更新只换 TARGET 内容，shim 文件本体不变。命令面为 `install|update|status|unlink`，选项 `--root --prefix --bin --force --dry-run --json`，退出码 `0` 成功/已最新、`1` 参数或冲突、`3` 产物自校验失败。
2. **产物物化（CLI `workflow` 域，`lib/domains/workflow.mjs`）** 才是带版本的安装轨：release tarball → 解到 `$PREFIX/shadow-dev-workflow-<ver>/` → `CURRENT` 指针切换、`PREVIOUS` 供 `workflow rollback` 对调；link 直通轨把本机目录写进 `LINK`，解析序 `LINK → CURRENT`。前缀默认 `~/.local/share/shadow-dev-workflow`（`SHADOW_WORKFLOW_PREFIX` 可覆盖）。

`hooks/bootstrap-cli.sh` 是会话自举：插件根含 `cli.mjs` 时把 shim 指过去，已指向则零输出秒退、**全程不触网**（INV-4）；插件根缺 `cli.mjs` 只 stderr 告警并 `exit 0`，绝不阻塞会话。`bind` 域按产物内 `adapters/<host>.json` 描述符把 skills 复制进宿主发现目录并以 sidecar（`.shadow-dev-workflow.json`）记托管清单——**新增宿主 = 产物加一个描述符，CLI 零改动**。两个域都是无 brief 域，`--plan-hash` 是 execute 的唯一凭证。

产物能力契约仍是物化前的硬门：产物 `package.json` 可声明 `requiresCommands`，CLI 拿自身命令目录（`lib/commands.mjs` 的 `COMMANDS`，命令面单一事实源）断言，能力不齐即 `ARTIFACT_INCOMPATIBLE` 且指针不动。**但断言两侧现在同源同版本**：声明集与命令目录来自同一棵树，`cliVersion` 这个可漂移的坐标已不存在。

## 执行约束

- **两个安装器不许混指**：`install-cli.sh` 管 shim（`TARGET` + `$BIN/shadow-dev`），`workflow` 域管版本目录（`CURRENT`/`PREVIOUS`/`LINK`）。shim 侧**没有** CURRENT/PREVIOUS/LINK，物化侧**不写** TARGET——改一处不要顺手改另一处的指针语义。
- 指针落盘前置校验不可绕过：物化轨能力断言与解包冒烟不过则 `CURRENT` 不动、不留半成品版本目录；shim 轨 `node <root>/cli.mjs version --json` 自检不过（跑不起来或自报版本 ≠ 产物 manifest）则 `TARGET` 与 shim 都不写（产物/自校验走退出码 3，参数/冲突走 1）。
- **非托管同名 shim 一律拒绝覆盖**（INV-5）：`shim_guard` 在任何写盘前检查 `$BIN/shadow-dev` 与 `.cmd`，只认托管标记 `managed-by: shadow-dev-shim`；旧世代安装器写的 `managed-by: shadow-dev-cli-installer` 也算托管（否则 v7 用户升级会被自家 shim 判成外来文件而死锁）——两者之外的任何同名文件直接 `1 unmanaged-shim` 退出，禁止静默覆盖。
- **JSON 通道必须转义路径**：Windows 下 `--root`/`TARGET` 是 `D:\a\b` 形态，裸写进 JSON 会让 `\t`/`\b`/`\U` 变成非法转义（消费者 `JSON.parse` 直接 SyntaxError）——不是显示问题，是契约违约（`esc()` 用 `sed 's/\\/\\\\/g'`）。
- Windows 的 `.cmd` shim 必须 **CRLF + 纯 ASCII**（含注释行）：LF-only 批处理会被 `cmd.exe` 误切分，非 ASCII 字节随宿主代码页变字符甚至切分语句（曾用 em dash 被判红）。
- `workflow status` 恒不抛，仍回 `artifactVersion`/`cliVersion`/`missingCommands` 三元组供引导页与巡检读一个信号——**但 `cliVersion` 现在等于仓内 `lib/version.mjs` 的 `VERSION`，与 `artifactVersion` 同一坐标**，字段名保留只为不打断既有读法（命令键/字段只加不改义）。
- 能力断言必须早于任何写盘：`workflow execute` 在 `requireArtifact`/`verOf` 之后、`rmSync`/`mkdirSync`/`cpSync` 之前断言；`workflow link` 在写 `LINK` 之前断言。拒绝路径必须满足「`CURRENT`/`PREVIOUS`/`LINK` 字节不变 + 不产生半成品版本目录」。
- `bind` 绝不改 `SKILL.md` 字节：托管凭 sidecar，非托管同名目录在 plan 标记 blocked、execute 拒绝（exit 1），unbind 按 sidecar 逆操作；`readdirSync` 产出的 entries/sidecar keys 必须排序，保证 planHash 与 sidecar 字节确定。
- 大小写不敏感文件系统（macOS/Windows 默认）上，指针文件与入口软链命名不得仅大小写不同——`CURRENT` 指针文件与 `current` 软链同路径互删（已删软链，统一运行时解析 resolvedRoot）。
- **release 不作为 brief task**：review execute 的机械门禁要求全部任务勾选，而发布天然在 review 之后——把发布写成 task 会造成死锁（20260925-feature-pack-release 教训）。
- 凡需打包/解包 tar **必须经 `bash -c 'tar ...'` 执行**（与安装器本体同一解析路径），Windows 上的路径参数先 `cygpath -u` 归 POSIX：node 直接 spawn `tar` 的结果随 PATH 命中对象漂移——Windows runner 绑 System32 bsdtar 读不了 `toUnix()` 产出的 MSYS 路径（历史：安装器用例 windows CI 恒红），Git Bash msys tar 抢跑时反过来把 `C:\` 形态误读为"远程主机:路径"（2026-10-08 本机复现：workflow 域两处解包炸而 CI bsdtar 掩盖）。约束覆盖测试文件与 `lib/domains/workflow.mjs` 的 `untar()` 生产链路两处。
- **不保留在线升级链**：单产物时代安装器的 `update` 只是 `install` 的别名（同一条指针装配），不再有「查 latest release → 下载 → 校验 → 切 CURRENT」的 shim 侧代码；升级语义上移到 `workflow plan/execute`。

## 适用边界

适用于 `scripts/install-cli.sh` 与 `hooks/bootstrap-cli.sh` 的 shim/指针行为、`lib/domains/workflow.mjs` 的物化与回滚行为、以及 `scripts/pack.mjs` 的产物清单（FILES = `cli.mjs, marketplace.json, package.json, README.md, menu.md`；DIRS = `.agents, .codex-plugin, skills, adapters, hooks, rules, knowledge, norms, docs, scripts, lib, tools`）。不适用于 CLI 运行时输出面（见 cli-output-contract）。**不再存在** `shadow-dev-cli-v<ver>.tar.gz` 资产与 `~/.local/share/shadow-dev-cli/` 前缀。

## 验证方式

1. `npm run check:requires:strict` → `declared=29 skills-referenced=23 undeclared=[] cli-catalog=49 catalog=resolved strict=on missing-in-cli=[]`；把仓内 `cli.mjs` 换成坏文件应 rc=1（不 resolved=false 假绿）。
2. `node --test test/cli/install.test.mjs` 全绿（shim 装配、幂等/`--force`、非托管保护、坏产物、`status`/`unlink`、`--dry-run`、参数拒绝）。
3. `node --test test/cli/cli.test.mjs` 的 `workflow` 段全绿（物化布局与指针、link 轨优先与回退、能力拒绝路径含指针字节/残留断言、status 三元组投影）。
4. `node --test test/pack.test.mjs` 全绿（产物含 `cli.mjs`、`lib/`、`tools/`，且不含 `test/`、`shadow-docs/changes/`）。
5. 手工复验（隔离 `SD_PREFIX`/`SD_BIN`）：`bash scripts/install-cli.sh install --root <本仓> --json` → `{"ok":true,"action":"install",...}` 且 `$BIN/shadow-dev version --json` 通；重跑得 `action":"none"`；把 `$BIN/shadow-dev` 换成无标记文件后重跑得 `1 unmanaged-shim` 且文件未变。

## 关联知识

- [CLI 双通道输出契约](cli-output-contract.md)
- [分发依赖单向与产物能力契约](../../knowledge/distribution-capability-contract.md)
- [发布链版本权威与产物资产契约](../../knowledge/release-artifact-pipeline.md)

## 来历（非本仓路径，仅作溯源）

原本源清单（CLI 仓 `stack-wuh/shadow-dev-cli`）：

- changes/20260917-feature-install-cli-script/brief.md
- changes/20260917-fix-installer-url-taint/brief.md
- changes/20260917-feature-install-link-mode/brief.md
- changes/20260918-fix-installer-ci-cmd-assert/brief.md
- changes/20260918-fix-cross-platform-ci/brief.md
- changes/archive/20260925-feature-workflow-domain/brief.md
- changes/20261008-fix-ci-bind-tar-harness/brief.md
- changes/20261008-feature-artifact-capability-contract/brief.md
- shadow-dev-workflow 仓 changes/archive/20260925-feature-pack-release/brief.md（跨仓产物契约）
- shadow-dev-workflow 仓 changes/archive/20260925-fix-pack-adapters/brief.md（跨仓产物契约）

该仓已内化为本仓 CLI 源码，卡片随之迁入 `shadow-docs/knowledge/`；上方 `source` 指向本仓内化 change。

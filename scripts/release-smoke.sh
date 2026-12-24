#!/usr/bin/env bash
# 发布冒烟的唯一实现（single implementation）。
# CI（release.published 的冒烟步骤）与本机门（scripts/check-release-smoke.mjs 的离线腿）都调本文件——
# 断言只允许写在这里，任何位置再抄一遍都是本仓已付出两次发版代价禁止的形态（INV-1/INV-3）。
# 用法：bash scripts/release-smoke.sh (--release <tag> | --from <tarball>) [--work <dir>]
# 七条断言（INV-2，删任一条会被门判红）：
#   1 plan 返回 version  2 execute 返回 version  3 CURRENT 指针 == 物化版本
#   4 产物含 norms/verification.md  5 skills 数 == 仓内实测 EXPECTED
#   6 产物含 cli.mjs（单产物：执行层随内容包一起物化，缺它则安装后无命令可用）
#   7 node <root>/cli.mjs version 自报版本 == 物化版本（INV-1 的运行期一半）
set -euo pipefail

MODE=""; REL=""; FROM=""; WORK=""
while [ $# -gt 0 ]; do
  case "$1" in
    --release) MODE=release; REL="$2"; shift 2 ;;
    --from) MODE=from; FROM="$2"; shift 2 ;;
    --work) WORK="$2"; shift 2 ;;
    *) echo "x unknown argument: $1" >&2; exit 2 ;;
  esac
done
[ -n "$MODE" ] || { echo "x 必须指定 --release <tag> 或 --from <tarball>" >&2; exit 2; }
command -v shadow-dev >/dev/null 2>&1 || { echo "x shadow-dev 不在 PATH，冒烟无从执行" >&2; exit 3; }

if [ -z "$WORK" ]; then WORK=$(mktemp -d); fi
rm -rf "$WORK"; mkdir -p "$WORK/prefix" "$WORK/home"
export SHADOW_WORKFLOW_PREFIX="$WORK/prefix"
export SHADOW_WORKFLOW_HOME="$WORK/home"

# JSON 取值：只允许读被 pin 命令真实返回的键（字段契约见 check-release-smoke.mjs 的 ALLOW 表）
jq() { node -pe "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))$2" "$1"; }

if [ "$MODE" = release ]; then
  shadow-dev workflow plan --release "$REL" --json | grep '^{"ok"' | tail -1 > "$WORK/plan.json"
else
  shadow-dev workflow plan --from "$FROM" --json | grep '^{"ok"' | tail -1 > "$WORK/plan.json"
fi
PLAN_VER=$(jq "$WORK/plan.json" .data.version)
MISS=$(jq "$WORK/plan.json" .data.missingCommands)
[ -n "$PLAN_VER" ] || { echo "x plan 未返回 version" >&2; exit 1; }
echo "OK plan version=$PLAN_VER missing=$MISS"
HASH=$(jq "$WORK/plan.json" .planHash)

if [ "$MODE" = release ]; then
  shadow-dev workflow execute --release "$REL" --plan-hash "$HASH" --confirm --json | grep '^{"ok"' | tail -1 > "$WORK/exec.json"
else
  shadow-dev workflow execute --from "$FROM" --plan-hash "$HASH" --confirm --json | grep '^{"ok"' | tail -1 > "$WORK/exec.json"
fi
VER=$(jq "$WORK/exec.json" .data.version)
# 断言 2：字段是 execute 的 version，不是 status 的 current——v7.0.0 的链红正是借错了字段
[ -n "$VER" ] || { echo "x execute 未返回 data.version（该命令只返回 action|version|prefix|previous）" >&2; exit 1; }
echo "OK execute version=$VER"

ROOT="$WORK/prefix/shadow-dev-workflow-$VER"
# 断言 6：执行层必须随产物落盘——单产物契约的前提，缺它则该版本装完等于没有 CLI
test -f "$ROOT/cli.mjs" || { echo "x 物化产物缺 cli.mjs（执行层未随内容包分发）: $ROOT" >&2; exit 1; }
# 断言 7：产物自报版本必须等于它被物化的目录版本，否则内容与执行层是两棵树
SELF_VER=$(node "$ROOT/cli.mjs" version --json 2>/dev/null | grep '^{"ok"' | tail -1 | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{console.log(JSON.parse(s).data.version)}catch{console.log('')}})")
[ -n "$SELF_VER" ] || { echo "x 产物 cli.mjs 未返回 version --json: $ROOT/cli.mjs" >&2; exit 1; }
[ "$SELF_VER" = "$VER" ] || { echo "x 产物自报版本=$SELF_VER 物化版本=$VER（内容包与执行层分叉）" >&2; exit 1; }
echo "OK artifact cli.mjs self-version=$SELF_VER"

shadow-dev workflow status --prefix "$SHADOW_WORKFLOW_PREFIX" --json | grep '^{"ok"' | tail -1 > "$WORK/status.json"
PTR=$(jq "$WORK/status.json" .data.current)
# 断言 3：指针与物化版本同源
[ "$PTR" = "$VER" ] || { echo "x CURRENT 指针=$PTR 但物化版本=$VER" >&2; exit 1; }
# 断言 4：规范文件在位
test -f "$ROOT/norms/verification.md" || { echo "x 物化产物缺 norms/verification.md: $ROOT" >&2; exit 1; }
# 断言 5：技能数与仓内实测一致，期望值不得写死（v7.0.1 的链红是这里的变量被写成反引号形态）
N=$(find "$ROOT/skills" -name SKILL.md | wc -l | tr -d ' ')
EXPECTED=$(find skills -name SKILL.md | wc -l | tr -d ' ')
[ "$N" = "$EXPECTED" ] || { echo "x materialized skills count=$N expected $EXPECTED" >&2; exit 1; }
echo "OK materialized root=$ROOT skills=$N"

shadow-dev bind plan --host codex --prefix "$SHADOW_WORKFLOW_PREFIX" --json | grep '^{"ok"' | tail -1 > "$WORK/bind.json"
BIND_VER=$(jq "$WORK/bind.json" .data.version)
[ "$BIND_VER" = "$VER" ] || { echo "x bind plan 宿主可见版本=$BIND_VER 物化版本=$VER" >&2; exit 1; }
echo "OK bind plan host-version=$BIND_VER"

#!/usr/bin/env bash
# bootstrap-cli.sh — SessionStart 自举：把 `shadow-dev` shim 指向本插件根。
#
# 单产物时代不再有第二份 CLI 资产可下载：插件根本身就含 cli.mjs + lib/（pack 与 marketplace 安装同构），
# 所以「自举」退化成一次指针检查——已指向本根则零输出秒退、绝不触网（INV-4）。
# 成功恒零输出（hook stdout 走严格 JSON 校验，空输出即通过）；失败仅 stderr 警告，恒 exit 0 不阻塞会话。
# SHADOW_CLI_HOOK_DISABLE=1 完全跳过（保护手动 --root 装配）。
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

[ "${SHADOW_CLI_HOOK_DISABLE:-}" = "1" ] && exit 0

# 插件根必须自洽：缺 cli.mjs 说明这份内容包是坏的（或被裁剪），响亮告警而不是假装自举成功
if [ ! -f "$ROOT/cli.mjs" ]; then
  echo "shadow-dev bootstrap: 插件根缺少 cli.mjs（$ROOT），执行层不可用；请重装插件" >&2
  exit 0
fi

# 已就位（指针与 shim 都指向本根）则不触安装器
PREFIX="${SD_PREFIX:-$HOME/.local/share/shadow-dev-shim}"
BIN="${SD_BIN:-$HOME/.local/bin}"
if [ "$(cat "$PREFIX/TARGET" 2>/dev/null)" = "$ROOT" ] && [ -f "$BIN/shadow-dev" ]; then
  exit 0
fi

OUT="$(bash "${SHADOW_CLI_INSTALLER:-$ROOT/scripts/install-cli.sh}" install --root "$ROOT" --json 2>/dev/null)"
case "$OUT" in
*'"ok":true'*) exit 0 ;;
*)
  echo "shadow-dev bootstrap: shim 未能指向 $ROOT；可手动装配：bash scripts/install-cli.sh install --root $ROOT" >&2
  ;;
esac
exit 0

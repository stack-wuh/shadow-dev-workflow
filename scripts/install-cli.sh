#!/usr/bin/env bash
# install-cli.sh — 单产物时代的 shim 装配器。
#
# 内嵌执行层之后不再有「第二份 CLI 资产」可下载：`shadow-dev` 命令恒来自某个已就位产物根
# （插件根、`workflow execute` 物化根或本机 checkout）。本脚本只做一件事——把 `$BIN/shadow-dev`
# 指向那个根，并保证幂等、不触网、绝不覆盖非托管同名文件。
#
# 接缝契约：
#   commands: install | status | unlink
#   options : --root DIR（含 cli.mjs 的产物根）  --prefix DIR  --bin DIR
#             --force  --dry-run  --json（单行机器输出）
#   exit    : 0 成功/已最新 | 1 参数或冲突 | 3 产物自校验失败
#   布局    : $PREFIX/TARGET 为产物根绝对路径；$BIN/shadow-dev(.cmd) 读 TARGET → 执行 cli.mjs
#   信任边界: 只信本机文件；自校验失败（cli.mjs 跑不起来或版本对不上）则 TARGET 与 shim 都不动
set -euo pipefail

MARK="managed-by: shadow-dev-shim"
# shim 版本：v2 的 .cmd 把 TARGET 原样交给 node，遇到 POSIX 形态（/d/x）必然跑不起来；
# v3 在 .cmd 内做形态兼容。写进标记里，才能让已装 v2 的机器在下次自举时被识别成「需重写」。
SHIM_VER="v3"
# 旧版本（v1..v7.x 的双产物时代）由旧安装器写下的托管标记：迁移路径必须认它，否则从 v7 升级会被
# 自家 shim 判定成「非托管冲突」而死锁（INV-5 只针对真正的外来文件，不针对上一代托管文件）。
LEGACY_MARK="managed-by: shadow-dev-cli-installer"

CMD="install"; ROOT=""; FORCE=0; DRY=0; JSON=0
PREFIX="${SD_PREFIX:-$HOME/.local/share/shadow-dev-shim}"
BIN="${SD_BIN:-$HOME/.local/bin}"

# JSON 通道必须转义路径：Windows 下 --root/TARGET 是 `D:\a\b` 形态，裸写进 JSON 会让
# `\t`/`\b`/`\U` 变成非法转义（实测消费者 JSON.parse 直接 SyntaxError）——不是显示问题，是契约违约。
esc() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'; }
json() { if [ "$JSON" -eq 1 ]; then printf '%s\n' "$1"; fi; }
log()  { if [ "$JSON" -ne 1 ]; then printf '%s\n' "$1"; fi; }
die() { # die <exit> <error> <message>
  json "{\"ok\":false,\"error\":\"$(esc "$2")\",\"message\":\"$(esc "$3")\"}"
  printf '%s: %s\n' "$2" "$3" >&2 || true
  exit "$1"
}

while [ $# -gt 0 ]; do
  case "$1" in
    install|update) CMD=install; shift ;;
    status) CMD=status; shift ;;
    unlink) CMD=unlink; shift ;;
    --root) [ $# -ge 2 ] || die 1 usage "--root needs DIR"; ROOT="$2"; shift 2 ;;
    --prefix) [ $# -ge 2 ] || die 1 usage "--prefix needs DIR"; PREFIX="$2"; shift 2 ;;
    --bin) [ $# -ge 2 ] || die 1 usage "--bin needs DIR"; BIN="$2"; shift 2 ;;
    --force) FORCE=1; shift ;;
    --dry-run) DRY=1; shift ;;
    --json) JSON=1; shift ;;
    *) die 1 usage "unknown argument: $1" ;;
  esac
done

command -v node >/dev/null || die 1 missing-node "node is required (>=20)"
TARGET_FILE="$PREFIX/TARGET"
CUR="$(cat "$TARGET_FILE" 2>/dev/null || true)"

# ---- 离线命令先行：status/unlink 不解析产物、不写产物 ----
if [ "$CMD" = status ]; then
  json "{\"ok\":true,\"action\":\"status\",\"target\":\"$(esc "${CUR:-}")\",\"bin\":\"$(esc "$BIN")\"}"
  log "target=${CUR:-<none>} bin=$BIN"
  exit 0
fi
if [ "$CMD" = unlink ]; then
  [ -n "$CUR" ] || die 1 not-linked "no TARGET pointer present"
  rm -f "$TARGET_FILE"
  json "{\"ok\":true,\"action\":\"unlink\",\"target\":\"$(esc "$CUR")\"}"
  log "unlinked: $CUR"
  exit 0
fi

[ -n "$ROOT" ] || die 1 usage "install needs --root DIR (the artifact root containing cli.mjs)"
[ -f "$ROOT/cli.mjs" ] && [ -f "$ROOT/package.json" ] || die 3 artifact "--root lacks cli.mjs/package.json: $ROOT"
ROOT="$(cd "$ROOT" && pwd)"
verof() { node -pe "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).version" "$1/package.json"; }
VER="$(verof "$ROOT")" || die 3 artifact "cannot read version from $ROOT/package.json"

# ---- 幂等：目标与指针一致且 shim 在位、未被 --force 时秒退（自举每次会话都跑这里）----
shim_ok() {
  [ -f "$BIN/shadow-dev" ] || return 1
  # 认标记里的 shim 版本：v2 的 .cmd 直接拼 TARGET，POSIX 指针在 cmd.exe 里跑不起来，
  # 已在 v3 修掉；不按版本判就会把坏 shim 当成「已就位」永远秒退。
  grep -q "$MARK $SHIM_VER" "$BIN/shadow-dev" 2>/dev/null || return 1
  [ "$CUR" = "$ROOT" ] || return 1
  case "$(uname -s 2>/dev/null)" in
    MINGW*|MSYS*|CYGWIN*) [ -f "$BIN/shadow-dev.cmd" ] || return 1 ;;
  esac
  return 0
}
if [ "$CUR" = "$ROOT" ] && [ "$FORCE" -eq 0 ] && shim_ok; then
  json "{\"ok\":true,\"action\":\"none\",\"version\":\"$VER\",\"target\":\"$(esc "$ROOT")\"}"
  exit 0
fi

# ---- 冲突保护：非托管同名 shim 在任何写盘前失败退出（INV-5）----
shim_guard() {
  for f in "$BIN/shadow-dev" "$BIN/shadow-dev.cmd"; do
    [ -e "$f" ] || continue
    grep -q -e "$MARK" -e "$LEGACY_MARK" "$f" 2>/dev/null || die 1 unmanaged-shim "unmanaged file occupies shim path: $f — rename it or pass --bin elsewhere (never overwriting silently)"
  done
}
shim_guard

# ---- 自校验：产物必须自己跑得起来，且自报版本等于产物 manifest（INV-1 的运行期一半）----
SELF="$(node "$ROOT/cli.mjs" version --json 2>/dev/null | grep '^{"ok"' | tail -1 || true)"
[ -n "$SELF" ] || die 3 selfcheck "artifact cli.mjs failed 'version --json' smoke test: $ROOT"
SELF_VER="$(printf '%s' "$SELF" | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).data.version" 2>/dev/null || true)"
[ "$SELF_VER" = "$VER" ] || die 3 selfcheck "artifact self-report $SELF_VER != manifest $VER: $ROOT"

if [ "$DRY" -eq 1 ]; then
  json "{\"ok\":true,\"action\":\"dry-run\",\"version\":\"$VER\",\"target\":\"$(esc "$ROOT")\",\"bin\":\"$(esc "$BIN")\"}"
  log "dry-run: would point $BIN/shadow-dev at $ROOT ($VER)"
  exit 0
fi

# ---- 落指针与 shim：先写 TARGET（shim 只读它，更新不再动 shim 文件语义）----
mkdir -p "$PREFIX" "$BIN"
printf '%s\n' "$ROOT" > "$TARGET_FILE"
{
  echo '#!/bin/sh'
  echo "# $MARK $SHIM_VER — generated file, regenerate via install-cli.sh, do not edit"
  echo "target_file='$PREFIX/TARGET'"
  echo "t=\$(cat \"\$target_file\" 2>/dev/null)"
  echo "if [ -z \"\$t\" ]; then echo 'shadow-dev: not installed — run install-cli.sh install --root <artifact root>' >&2; exit 1; fi"
  echo "exec node \"\$t/cli.mjs\" \"\$@\""
} > "$BIN/shadow-dev"
chmod +x "$BIN/shadow-dev"
case "$(uname -s 2>/dev/null)" in
  MINGW*|MSYS*|CYGWIN*)
    WINTARGET="$PREFIX"
    command -v cygpath >/dev/null && WINTARGET="$(cygpath -w "$PREFIX")"
    # .cmd 必须 CRLF + 纯 ASCII：LF-only 批处理会被 cmd.exe 误切分（既有实证）
    {
      echo '@echo off'
      # 注释里也不许出现非 ASCII 字符（曾用破折号 em dash，被 ASCII-only 用例判红）：
      # 批处理按宿主代码页解码，非 ASCII 字节在不同 codepage 下会变成别的字符甚至切分语句。
      echo "rem $MARK $SHIM_VER - generated file, regenerate via install-cli.sh, do not edit"
      echo "set \"TARGET_FILE=$WINTARGET\\TARGET\""
      echo 'set /p T=<"%TARGET_FILE%"'
      echo 'if "%T%"=="" (echo shadow-dev: not installed 1>&2 & exit /b 1)'
      # TARGET 由 MSYS 系 bash 的 `pwd` 写出，是 POSIX 形态（/d/work/x）。cmd.exe 不认它，
      # node 更会把它当「盘符相对路径」解析成 D:\d\work\x 而模块缺失——这正是 v2 shim 的真实故障。
      # 归一一次：反斜杠化后，形如 \d\work\x（首段单字母、非 UNC）就把首段当盘符重拼成 d:\work\x；
      # 已是 D:\... 或 UNC（\\server\share）则原样透传。
      echo 'set "T=%T:/=\%"'
      echo 'if "%T:~1,1%"==":" goto sdRun'
      echo 'if "%T:~0,2%"=="\\" goto sdRun'
      echo 'if not "%T:~0,1%"=="\" goto sdRun'
      echo 'set "T=%T:~1,1%:%T:~2%"'
      echo ':sdRun'
      echo 'node "%T%\cli.mjs" %*'
    } | awk '{ printf "%s\r\n", $0 }' > "$BIN/shadow-dev.cmd"
  ;;
esac

# ---- 安装后冒烟 ----
"$BIN/shadow-dev" version --json 2>/dev/null | grep -q '"ok":true' || die 3 selfcheck "generated shim failed smoke test"
case ":$PATH:" in *":$BIN:"*) ;; *) log "warn: $BIN is not on PATH — add it (unix: export PATH=\"$BIN:\$PATH\"; windows setx PATH \"%PATH%;%USERPROFILE%\\.local\\bin\")" ;; esac

# ---- 迁移提示：上一代双产物前缀已无引用，给出显式清理指引（缺了这条，v7 升级者会永久留一份死前缀）----
LEGACY_PREFIX="${SD_LEGACY_PREFIX:-$HOME/.local/share/shadow-dev-cli}"
if [ -d "$LEGACY_PREFIX" ] && [ "$LEGACY_PREFIX" != "$PREFIX" ]; then
  # 走 stderr 且不受 --json 抑制：机器通道只认 stdout 单行，提示必须仍对人不丢
  printf 'shadow-dev: 检测到上一代双产物前缀 %s（v7 及更早，含 CURRENT 与版本目录）\n' "$LEGACY_PREFIX" >&2
  printf 'shadow-dev: 新布局只读 %s/TARGET，该目录已无引用，可安全删除：rm -rf %s\n' "$PREFIX" "$LEGACY_PREFIX" >&2
fi

PREV_JSON="null"; [ -n "$CUR" ] && PREV_JSON="\"$(esc "$CUR")\""
json "{\"ok\":true,\"action\":\"install\",\"version\":\"$VER\",\"target\":\"$(esc "$ROOT")\",\"previous\":$PREV_JSON,\"shim\":\"$(esc "$BIN/shadow-dev")\"}"
log "shadow-dev -> $ROOT ($VER); was: ${CUR:-none}"

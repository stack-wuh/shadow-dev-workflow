---
{
  "schema": "shadow-dev/v1",
  "name": "20261225-docs-sync-pdca-protocol",
  "type": "docs",
  "scope": "rules",
  "status": "published",
  "baseBranch": "main",
  "branch": "docs/20261225-docs-sync-pdca-protocol",
  "files": [
    "rules/behavior.md"
  ],
  "github": {
    "repository": "stack-wuh/shadow-dev-workflow",
    "issue": 111,
    "issueUrl": "https://github.com/stack-wuh/shadow-dev-workflow/issues/111",
    "pullRequest": 112,
    "pullRequestUrl": "https://github.com/stack-wuh/shadow-dev-workflow/pull/112"
  },
  "review": {
    "conclusion": "passed",
    "verifiedCommit": "658899f8ac96fa905fb73ac6b43c99ec4ab80566",
    "verifiedAt": "2026-12-25T03:59:47.134Z"
  },
  "knowledge": null
}
---

# 同步 PDCA 执行协议到行为准则

## 复杂度评级
- **评级:** S
- **理由:** 仅替换 `rules/behavior.md` 单个规范文档正文，不涉及代码、公共接口或数据结构。
- **期望验证深度:** 文本自查
- **取证策略:** observation

## 引用规范
- `norms/prompt-style.md`
  - 当前结论: `rules/*.md` 约束句必须使用强制级权重词；弱化级词一律禁用；含强制级词的指令型全角括号必须去括号升格。
  - 适用 scope: `rules/behavior.md` 正文

## 任务
- [x] task-1 — `rules/behavior.md` — 用 `coo-ai-kits` 的 PDCA 执行协议（含无进展即失败并计入重试上限的新口径）替换原行为准则正文

## 结果
- `rules/behavior.md` 已替换为 PDCA 执行协议正文（PD1–PD9）；人工自查弱化级词 0 命中、含强制级词的全角括号 0 命中；验证命令与输出见交付记录。

---
{
  "schema": "shadow-dev/v1",
  "name": "20261225-docs-refine-prompt-style",
  "type": "docs",
  "scope": "norms",
  "status": "committed",
  "baseBranch": "main",
  "branch": null,
  "files": [
    "norms/prompt-style.md"
  ],
  "github": {
    "repository": null,
    "issue": null,
    "issueUrl": null,
    "pullRequest": null,
    "pullRequestUrl": null
  },
  "review": {
    "conclusion": "pending",
    "verifiedCommit": null,
    "verifiedAt": null
  },
  "workflow": {
    "operation": null,
    "checkpoint": "bd4e5a4eb9cf29c499dbe1c3f12543001ce853e0",
    "planHash": "94bdb6d774777acbaf1a69ded3fb3d7a1810bb8b0f6e60e7056ff3ada70fe22b",
    "updatedAt": null,
    "lastError": null,
    "commit": {
      "files": [
        "norms/prompt-style.md"
      ],
      "message": "docs(norms): 重写提示词使用规范"
    }
  }
}
---

# 重写提示词使用规范

## 复杂度评级
- **评级:** S
- **理由:** 仅改写 `norms/prompt-style.md` 单个规范文档，不涉及代码、公共接口或数据结构。
- **期望验证深度:** 文本自查
- **取证策略:** observation

## 任务
- [x] task-1 — `norms/prompt-style.md` — 以既有规范为基准重写权重词、全角括号、位置与路径、引用、序号/类别标记及人工检查流程

## 结果
- 重写完成并自查通过：弱化词仅定义/示例行带 `prompt-weight:ignore`；路径与裸引用检查无命中；`git diff --check` 通过。
- 未提交前工作区仅修改 `norms/prompt-style.md`。

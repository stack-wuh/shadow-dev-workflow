# 项目菜单

> 本仓独有的执行真相路由（卡片在 `shadow-docs/knowledge/`）。跨项目的规范与经验仍在仓根 `menu.md`。
> AI 在 propose 阶段按任务域、关键词和 scope 精确路由；两侧菜单共同构成 active 卡的覆盖判据（`scripts/check-knowledge.mjs`）。

## 路由规则

| 技术域 | 关键词 | 应查阅 |
|--------|--------|--------|
| brief 读写与行尾 | brief frontmatter CRLF 行尾 autocrlf 换行 写回 读不出 BRIEF_FRONTMATTER_REQUIRED | `shadow-docs/knowledge/brief-frontmatter-crlf.md` |
| plan/execute 凭证 | planHash plan execute 凭证 哈希漂移 norm changedFiles porcelain trim 重跑 | `shadow-docs/knowledge/plan-credential-chain.md` |
| CLI 输出面 | stdout stderr JSON 契约 i18n nextStep help 人用提示 TTY provider 路由 GITLAB_PROVIDER_NOT_IMPLEMENTED | `shadow-docs/knowledge/cli-output-contract.md` |
| 安装与分发 | 安装 installer shim 指针文件 LINK CURRENT 双轨 回滚 插件钩子 tarball bootstrap requiresCommands ARTIFACT_INCOMPATIBLE 版本错位 | `shadow-docs/knowledge/install-distribution.md` |
| issue 正文结构 | issue 正文 渲染器 issue-render issuePlan metadata 机器通道 bodySha256 sections 最小投影 | `shadow-docs/knowledge/issue-body-contract.md` |
| worktree 与 workspace 归属 | worktree workspace 专属工作区 brief 迁移 relocate 未跟踪 状态分裂 归属树 WORKTREE_DIRTY BRIEF_NOT_FOUND | `shadow-docs/knowledge/worktree-brief-relocation.md` |
| worktree 固定根与 setup | worktree .worktree 固定根 change 工作树 task 工作树 wt- tdd/ 依赖准备 worktree.setup WORKTREE_TARGET_INVALID WORKTREE_SETUP_FAILED | `shadow-docs/knowledge/worktree-root-and-setup.md` |
| brief 最终态提交 | 零 dirty brief 最终态 补提交 briefCommit pushed 空提交 GIT_PUSH_FAILED archive push | `shadow-docs/knowledge/brief-state-commit.md` |
| 视频配音 TTS | TTS 语音合成 配音 音频 音色 qwen-audio-3.0-tts-plus Token Plan sk-sp- 百炼 DashScope final.wav WAV 头 采样率 分段拼接 InvalidApiKey | `shadow-docs/knowledge/qwen-tts-voiceover.md` |

# 开发菜单

> AI 在 propose 阶段根据任务域、关键词和 scope 精确路由规范与 active Knowledge。

## 路由规则

| 技术域 | 关键词 | 应查阅 |
|--------|--------|--------|
| Knowledge 治理 | knowledge 知识库 沉淀 卡片 路由 过期 冲突 verified 深度 | norms/knowledge-cards.md |
| 领域建模 | 规格驱动 SDD 领域驱动 DDD 限界上下文 统一语言 聚合 不变量 INV 行键 对账表 观察点 上下文地图 领域模型 规格来源 | norms/domain-model.md, shadow-docs/knowledge/domain-driven-shadow-dev.md |
| 验证策略 | 复杂度评级 S/M/L 验证深度 评级矩阵 不变量观察点 验证强度 契约探针 probe guard regression 分层门槛 门槛 放行判据 取证策略 断言优先 assert-first 归因 假绿 半读 夹具同构 完成证据 | norms/verification.md, shadow-docs/knowledge/contract-probe.md |
| 信号机制 | 信号 signals 探索 优先级 权重 衰减 负信号 | norms/signals.md |
| 提示词写作 | 提示词 括号 序号 权重 关键字 SKILL 精简 降格 下沉 references | norms/prompt-style.md |
| UI 变更 | 页面 组件 布局 样式 配色 字体 按钮 卡片 弹窗 导航 列表 | norms/ui-patterns.md, norms/interaction.md, 项目相关 active Knowledge |
| API 变更 | 接口 端点 API 路由 REST 查询 请求体 响应体 | norms/api-design.md, 项目相关 active Knowledge |
| 前后端对接 | 对接 联调 数据获取 fetch | UI 变更 + API 变更 |
| 代码变更 | 代码 风格 重构 命名 类型 import 依赖 包边界 | norms/code-style.md, 按 scope 追加 norms/code-style-frontend.md、norms/code-style-backend.md 或 norms/code-style-packages.md |
| 数据库变更 | 数据库 MongoDB Mongoose Schema Model 字段 索引 迁移 回填 同步 seed | norms/code-style-database.md, 项目数据模型 active Knowledge |
| 性能优化 | 首屏 加载 缓存 LCP CLS SSR ISR | norms/code-style.md, 项目性能 active Knowledge |
| 发布与质量门 | 发布 release tag 版本权威 资产名 tarball pack 上传 发布冒烟 quality-gate publish-release CI strict 半绿 假绿 机器门 死链 孤儿规范 | shadow-docs/knowledge/release-artifact-pipeline.md |
| 流程阶段与发版 | 阶段顺序 五段 propose apply review release publish archive 归档 发版 攒版 发版载体 打 tag 正式发版 交付发布 | shadow-docs/knowledge/release-artifact-pipeline.md, norms/domain-model.md |
| 插件多宿主分发 | Codex Claude Code zcode 宿主 插件清单 marketplace hooks adapters 打包 分发 技能加载 命令 not found | shadow-docs/knowledge/multi-host-plugin-distribution.md |
| 分发一致性与能力声明 | pin cliVersion requiresCommands 能力声明 一致性门 check:requires ARTIFACT_INCOMPATIBLE missingCommands 静默降级 响亮阻塞 版本错位 命令 not found 单产物 内嵌执行层 cli.mjs 命令目录 半绿 | shadow-docs/knowledge/distribution-capability-contract.md |
| Bug 修复 | 报错 崩溃 异常 不对 显示不正常 | norms/verification.md, shadow-docs/knowledge/bug-investigation.md, 项目相关 active Knowledge |
| 交互/动画 | 动效 过渡 动画 手势 滚动 | norms/interaction.md, 项目动效 active Knowledge |
| 无障碍 | a11y aria 对比度 屏幕阅读 焦点 键盘 | norms/interaction.md, norms/ui-patterns.md |

## 查阅流程

1. 提取任务域、关键词、模块和变更 scope。
2. 按本表得到通用规范和通用 Knowledge。
3. 追加项目 `shadow-docs/menu.md` 的命中路由。
4. 只读取 `domain + keywords + scope` 命中且 `status: active` 的卡片，不扫描全文读取全部 Knowledge。
5. deprecated 卡片仅在追溯替代关系时读取。
6. 将适用卡片路径、当前结论和 scope 记录到 brief 的「引用规范」。
7. 每条约束必须遵循，或在「决策」中说明为什么不适用。
8. 项目存在 `shadow-docs/domain.md` 时先读上下文地图，确定任务所属限界上下文再路由；L 级变更必须在 brief 写「## 领域模型」段且不变量带 `INV-n` 行键（`norms/domain-model.md`），并由 `scripts/check-brief.mjs` 机器判定——缺段、缺编号、对账未闭合即阻塞 release。

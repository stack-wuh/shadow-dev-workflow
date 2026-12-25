# Knowledge 约束卡片规范

> Knowledge 是当前有效的执行真相，不是变更历史。

## 作用域

- `norms/`：跨项目硬规则与工程规范。
- `shadow-docs/knowledge/`：全部 active 知识卡——跨项目经验与协作知识，以及项目独有的执行真相。单一目录，按 `domain` 字段区分归属，不再按物理目录分工。
- 项目 `shadow-docs/domain.md`：上下文地图，卡片 `domain` 字段的**值域来源**（判据见 `norms/domain-model.md`）
- `brief.md`：记录单次变更发生了什么，不承担当前规范职责。

## 卡片格式

```markdown
---
title: <稳定领域事实名称>
domain: <限界上下文，须能在项目 shadow-docs/domain.md 找到>
keywords: [<业务词>, <技术词>, <常见现象>]
scope: [<目录、包、路由或业务域>]
status: active
source:
  - changes/<name>/brief.md
verified: YYYY-MM-DD
verified-depth: unit            # code-read | unit | runtime | field（unit＝机器探针通过，见 shadow-docs/knowledge/contract-probe.md）
verified-scope: <本次验证观察到的具体现象与证据形态>
---

# <稳定领域事实名称>

## 当前结论
<现在成立的事实>

## 执行约束
- <修改相关功能时必须遵守的规则>

## 适用边界
<适用与不适用的场景>

## 验证方式
<可重复检查方法，不保存一次性输出>

## 关联知识
- [<相关卡片>](other-topic.md)
```

`domain` 是**路由键不是标签**：取值必须来自项目上下文地图 `shadow-docs/domain.md` 的登记名；新上下文必须先登记再建卡；禁止同义词、中英别名与临时自造值。

`source` 与归档兜底：卡片按知识库根写 `changes/<name>/brief.md`，而归档流程会把该 brief 搬进 `changes/archive/<name>/`——校验一律**向归档兜底解析**（本仓由 `scripts/check-knowledge.mjs` 执行），禁止为了让门变绿而改写卡片中的来源路径。

`status` 只允许 `active` 或 `deprecated`。`source` 使用相对于知识库根目录的 brief 路径；`verified` 只在通过代码或可重复检查确认结论仍有效时更新。

## 验证深度分级（verified-depth，20260925-feature-validation-strategy-signals 起）

`verified` 的日期只回答「何时确认」，`verified-depth` 必须同时回答「确认到什么程度」：

| 深度 | 含义 | 证据要求 |
|------|------|----------|
| `code-read` | 仅代码/文档阅读推演，未运行 | 无（结论须标注推演性质） |
| `unit` | 可重复机器探针通过（既有套件、`scripts/check-*.mjs`、产物扫描皆算，不特指测试框架） | 同一条命令可重复执行且非零退出即判红 |
| `runtime` | 应用实际运行并观察到目标行为 | 可追溯观察点（截图 / 日志 / CDP 输出路径） |
| `field` | 真实业务场景使用验证过 | 使用场景描述 |

写入门禁：

- `verified-depth: runtime` 的声明必须附可追溯观察点；**模糊表述一律不合格**（反例：「帧渲染出内容」——无法区分静态 HTML 可见与 SDK 跑通，20260924 插件帧三层损坏即由此类失真声明漏检）。
- 深度只升不虚报：实际只做到 `unit` 就不得写 `runtime`；多轮验证取最高深度，日期与 scope 更新为最近一次。
- 存量卡片不回溯迁移（视为 `code-read` 处理），下次因相关变更触碰该卡时必须补齐两字段。

## 写入门禁

- 一张卡片只表达一个可独立执行的稳定知识单元。
- 标题和文件名描述稳定领域事实，禁止用日期或 `fix`、`add`、`redesign`、`optimize` 等事件命名。
- 不复制 brief 的实现过程与一次性验证输出。
- 新增前必须按 `domain + keywords + scope` 查重；能原位更新时必须原位更新，不得新增重复卡片。
- active 卡片必须出现在 menu 的至少一条路由中。
- source 必须存在（含向 `changes/archive/` 的兜底解析），scope 必须明确。
- `domain` 值必须能在项目上下文地图中找到；地图缺失时本项降级为提示，不阻塞尚未建图的仓。
- deprecated 卡片必须指向替代卡片或明确写明无替代。

## 生命周期

- 新事实：新建卡片并加入 menu。
- 事实变化：原位更新，追加 source，验证后更新 verified。
- 事实失效：必须标记 deprecated，记录替代项或无替代理由；无有效引用后方可删除。
- 无长期事实：只在 brief 的知识评估中记录“无需变更”及理由。

## 冲突处理

优先级：

1. 当前代码与可重复验证结果。
2. active Knowledge。
3. 已完成 brief。
4. 历史索引与迁移记录。

代码与 Knowledge 冲突时不得猜测或静默覆盖。必须先确认代码是有意变更、回归还是卡片过期，再更新其中过期的一方。

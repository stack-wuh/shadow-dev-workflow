---
name: shadow-dev-drawio
description: 通用画图入口 — 按图型、渲染方式与视觉风格产出图表（drawio/PNG、ASCII 文本等）。触发词：画图、出图、流程图、数据字段来源图、组件分布图、状态机、模块依赖、页面流程、ER 图、时序图、ASCII 图、示意图。
---
# Shadow Dev Drawio — 通用画图入口

画图 = 图型（画什么）+ 渲染方式（怎么画）+ 视觉风格（长什么样），三者分别路由、互不绑定。

## 图型
| 图型 | 参考 | 用途 |
|---|---|---|
| 流程图 flowchart | `references/flowchart.md` | 步骤、分支、判断、数据流 |
| 数据字段来源图 data-field-source | `references/data-field-source.md` | 字段从数据源经接口/事件/转换到消费的全链路 |
| 组件分布图 component-distribution | `references/component-distribution.md` | 页面/模块的组件层级、归属与复用 |
| 状态机图 state-machine | `references/state-machine.md` | 状态集合与事件驱动的迁移 |
| 模块依赖图 module-dependency | `references/module-dependency.md` | 页面/模块分层依赖与调用关系 |
| 页面流程图 page-flow | `references/page-flow.md` | 用户操作路径与页面状态跳转 |
| ER 图 entity-relationship | `references/entity-relationship.md` | 数据实体、字段 PK/FK 与基数关系 |
| 接口时序图 sequence | `references/sequence.md` | 多参与者接口调用与事件回调时序 |

## 渲染方式
| 方式 | 参考 | 用途 |
|---|---|---|
| drawio（.drawio 源文件 + PNG） | `references/renderers/drawio.md` | 图形化终稿，复杂布局、需渲染成图片 |
| ascii（Markdown 代码块纯文本图） | `references/renderers/ascii.md` | 纯文本环境直贴（README/终端/草图） |

## 视觉风格
| 风格 | 参考 | 用途 |
|---|---|---|
| apple（浅色 Apple 主题 + Atom One Light 代码高亮） | `references/styles/apple.md` | 默认浅色风格，语义配色 + 代码标识符高亮 |

## 流程
1. 必须按「图型 + 渲染方式 + 视觉风格」各读一份参考；不确定时必须提问并给出候选。
2. 产出后必须核验：drawio 导出 PNG 并 `read_image` 目视；ASCII 复核对齐与宽度。
3. 交付：预览 + 源文件链接。

新增图型 / 渲染方式 / 视觉风格：在对应目录加文件并在上表登记，不改本入口。

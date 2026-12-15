---
name: shadow-dev-drawio
description: 通用画图入口 — 按图型、渲染方式与视觉风格产出图表（drawio/PNG、ASCII 文本等）。触发词：画图、出图、流程图、数据字段来源图、组件分布图、状态机、模块依赖、页面流程、ER 图、时序图、ASCII 图、示意图。
---
# Shadow Dev Drawio — 通用画图入口

画图 = 图型（画什么）+ 渲染方式（怎么画）+ 视觉风格（长什么样），三者分别路由、互不绑定。

## 图型
| 图型 | 参考 |
|---|---|
| 流程图 flowchart | `references/flowchart.md` |
| 数据字段来源图 data-field-source | `references/data-field-source.md` |
| 组件分布图 component-distribution | `references/component-distribution.md` |
| 状态机图 state-machine | `references/state-machine.md` |
| 模块依赖图 module-dependency | `references/module-dependency.md` |
| 页面流程图 page-flow | `references/page-flow.md` |
| ER 图 entity-relationship | `references/entity-relationship.md` |
| 接口时序图 sequence | `references/sequence.md` |

## 渲染方式
| 方式 | 参考 |
|---|---|
| drawio（.drawio 源文件 + PNG） | `references/renderers/drawio.md` |
| ascii（Markdown 代码块纯文本图） | `references/renderers/ascii.md` |

## 视觉风格
| 风格 | 参考 |
|---|---|
| apple（浅色 Apple 主题 + Atom One Light 代码高亮） | `references/styles/apple.md` |

## 流程
1. 按「图型 + 渲染方式 + 视觉风格」各读一份参考；不确定就问（给候选）。
2. 产出后核验：drawio 导出 PNG 并 `read_image` 目视；ASCII 复核对齐与宽度。
3. 交付：预览 + 源文件链接。

新增图型 / 渲染方式 / 视觉风格：在对应目录加文件并在上表登记，不改本入口。

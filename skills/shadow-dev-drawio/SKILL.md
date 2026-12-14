---
name: shadow-dev-drawio
description: 画图入口 — Apple 风格现代图表（drawio 源文件 + PNG），统一 Apple 浅色主题与 Atom One Light 代码高亮，按图型路由到 references/<type>.md。支持流程图、数据字段来源图、组件分布图、状态机图、模块依赖图、页面流程图、ER 图、接口时序图。触发词：画图、出图、流程图、数据字段来源图、组件分布图、状态机、模块依赖、页面流程、ER 图、时序图、示意图、Apple 风格图、drawio。
---
# Shadow Dev Drawio — 画图入口

统一画图入口：**本文件只放所有图型共用的主题、流程与图型路由**；每种图型的构图/布局规则在 `references/<type>.md`，画图前先按路由表读对应参考，不要把流程图当成唯一图型。

**执行纪律：** 图表为一次性本地产物，落 `outputs/<diagram-name>/`，不提交 git；AI 不执行 git 写操作（用户明确要求除外）。每次产出必须 `read_image` 目视核验 PNG。

## 一、图型路由表
| 图型 | 用途 | 参考文件 | 状态 |
|---|---|---|---|
| 流程图 flowchart | 步骤、分支、判断、数据流 | `references/flowchart.md` | 已支持 |
| 数据字段来源图 data-field-source | 字段从哪个源来、经何转换、被谁消费 | `references/data-field-source.md` | 已支持 |
| 组件分布图 component-distribution | 页面/模块的组件层级、归属与复用 | `references/component-distribution.md` | 已支持 |
| 状态机图 state-machine | 状态集合与事件驱动的迁移 | `references/state-machine.md` | 已支持 |
| 模块依赖图 module-dependency | 分层、模块与依赖（页面→组件→状态→服务→工具→外部） | `references/module-dependency.md` | 已支持 |
| 页面流程图 page-flow | 用户操作路径、页面跳转与判断分支 | `references/page-flow.md` | 已支持 |
| ER 图 entity-relationship | 实体字段（PK/FK）与基数关系 | `references/entity-relationship.md` | 已支持 |
| 接口时序图 sequence | 参与者交互时序（请求/响应/事件回调） | `references/sequence.md` | 已支持 |
| 架构图 architecture | 部署/非分层业务架构（分层依赖请用 module-dependency） | — | 规划 |

扩展新图型：先写 `references/<type>.md`（用途/构图/节点与连线/示例），再在本表登记；通用主题与代码高亮不得改写，仅可增补图型专属 token。不确定用哪张图或目标范围时先问用户（字段清单/组件范围/页面路由）。

## 二、通用产出流程
1. 按路由表确定图型并读对应参考；先列清目标对象（页面路由、字段清单或组件入口），不确定就问。
2. 写 `<name>.drawio`（页面宽 1100，高按内容）。
3. 导出 PNG：`C:\Program Files\draw.io\draw.io.exe -x -f png -s 2 -b 30 -o <out.png> <in.drawio>`；CLI 不存在时交付 .drawio 并说明用 diagrams.net 手动导出。
4. `read_image` 核验：无重叠、无裁切、无孤字折行、端口与代码着色正确；不合格回第 2 步。
5. 交付：回复内嵌 `![标题](绝对路径)` + 源文件与 PNG 链接。

## 三、Apple 基础主题（所有图型通用，token 不可偏离）
- 画布 `#FFFFFF`；标题 24px Segoe UI 加粗 `#1D1D1F` 居中；副标题 11px `#86868B`。
- 卡片（中性）：`fillColor=#FFFFFF;strokeColor=#D2D2D7;strokeWidth=1;arcSize=22;shadow=0;` 正文 12px `#1D1D1F`。
- 辅助/事件/数据源：`fillColor=#F5F5F7;strokeColor=#E5E5EA`。
- 判断（菱形）：`rhombus;fillColor=#FFFFFF;strokeColor=#007AFF;strokeWidth=1.5;fontStyle=1;fontColor=#007AFF`。
- 成功/同步/正向：`fillColor=#F0FAF4;strokeColor=#9BE0B3;fontColor=#1D7A3C`。
- 兜底/回退/中性辅助：`fillColor=#F5F5F7;strokeColor=#D2D2D7;fontColor=#6E6E73`。
- 异常/丢弃/缺失：`fillColor=#FFF2F1;strokeColor=#FFB4AF;fontColor=#C7271C`。
- 页面/模块容器：`rounded=1;fillColor=#F5F5F7;strokeColor=#D2D2D7;dashed=1;` 容器标题 12px `#86868B` 左上。
- 终点/根容器：黑底白字 `fillColor=#1D1D1F;strokeColor=#1D1D1F;strokeWidth=2;fontStyle=1;fontColor=#FFFFFF`。
- 连线：`edgeStyle=orthogonalEdgeStyle;rounded=0;strokeColor=#C7C7CC;strokeWidth=1.5;endArrow=block;endFill=1;` 标签 10px `#86868B` 白底；事件回调/条件分支用 `dashed=1`。
- 全节点 `fontFamily=Segoe UI`；图例 10px `#86868B` 居中于底部。

## 三·补充 图形库（drawio 原生形状 + Apple token）
按语义选形，配色沿用第三节 token；所有形状节点保持 `html=1`，标签文字仍按第四节做代码高亮：
- 卡片 / 组件默认形：`rounded=1;arcSize=18;`（白 `#FFFFFF/#D2D2D7`、灰 `#F5F5F7/#E5E5EA`、绿 `#F0FAF4/#9BE0B3`、红 `#FFF2F1/#FFB4AF`）
- 存储 / 库 / 缓存 / 状态：`shape=cylinder3;boundedLbl=1;size=12;fillColor=#F5F5F7;strokeColor=#D2D2D7;`
- 文件 / 配置 / 协议 / 工具：`shape=document;boundedLbl=1;fillColor=#FFFFFF;strokeColor=#D2D2D7;`
- 输入 / 输出 / 请求载荷 / 入参：`shape=parallelogram;perimeter=parallelogramPerimeter;fixedSize=1;fillColor=#F5F5F7;strokeColor=#D2D2D7;`
- 处理 / 转换 / 服务 / 共享小组件：`shape=hexagon;perimeter=hexagonPerimeter2;size=0.15;fillColor=#FFFFFF;strokeColor=#D2D2D7;`
- 判断 / 分支条件：`rhombus;fillColor=#FFFFFF;strokeColor=#007AFF;strokeWidth=1.5;fontStyle=1;fontColor=#007AFF;`
- 用户 / 角色：`shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;fillColor=#FFFFFF;strokeColor=#D2D2D7;`
- 外部系统 / 第三方 / 远端流：`shape=cloud;fillColor=#F5F5F7;strokeColor=#D2D2D7;`
- 备注 / 说明 / 规则：`shape=note;size=14;fillColor=#FFF9E6;strokeColor=#E5C07B;align=left;spacingLeft=10;`
- 模块 / 包：`shape=cube;size=14;fillColor=#FFFFFF;strokeColor=#D2D2D7;`
- 泳道 / 分层 / 分列：`swimlane;horizontal=1;startSize=26;fillColor=#F5F5F7;swimlaneFillColor=#FAFAFB;strokeColor=#D2D2D7;dashed=1;`
- 终点 / 根容器：黑卡 `fillColor=#1D1D1F;strokeColor=#1D1D1F;fontColor=#FFFFFF;fontStyle=1;`（已有）

非矩形形状（圆柱、文档、平行四边形、六边形等）文字多时手动 `<br>` 换行并适当加宽节点；连线需显式端口，避免从形状中心穿出。

## 四、Atom One Light 代码高亮（所有图型通用）
- 代码标识符（函数/字段/路径/事件名/组件名）统一等宽 `Consolas` + 语法色；**禁止深色背景 chip**（视觉过重，已否决）。
- 映射：函数/方法 `#4078F2`；字段/变量 `#E45649`；字符串/事件名/路径 `#50A14F`；运算符/括号 `#A626A4`；类型/文件名 `#C18401`；数字 `#986801`；普通代码 `#383A42`。
- 深色终端/根容器内改用深底友好色：函数 `#61AFEF`、字段 `#E06C75`、字符串 `#98C379`、符号 `#C678DD`、类型 `#E5C07B`。
- 写法：`<font face='Consolas' color='#4078F2'>dispatchCustom</font>`（html=1 标签内），不改正文叙述文字颜色。

## 五、连线与端口规则（所有图型通用）
- 菱形/容器出线必须显式指定端口：右出 `exitX=1;exitY=0.5;entryX=0;entryY=0.5;`、左出 `exitX=0;exitY=0.5;entryX=1;entryY=0.5;`、下出 `exitX=0.5;exitY=1;entryX=0.5;entryY=0;`、侧入 `entryX=0/1;entryY=0.3;`。
- 批量替换 edge style 时必须保留 `exitX/exitY/entryX/entryY`，否则连线从图形中心穿出（曾导致横线穿菱形）。
- 分支标签用短词（是/否、是（空）/否（有值））。

## 六、PowerShell 脚本避坑
- 值模板用占位符替换（如 `@b`→蓝、`@r`→红、`@g`→绿、`@p`→紫、`@y`→黄、`@/`→`</font>`）；不要用短函数名 `B/G/P/R/Y/D`（与别名冲突：R=Invoke-History、CP=Copy-Item），也不要在双引号里用 `$(fn 'x')` 拼 HTML。
- `{}` 直接在占位符文本内写字面量，不要用 `{{` 转义（PowerShell 普通字符串不转义花括号）。
- 写盘用 `[System.IO.File]::WriteAllText(path, xml, UTF8Encoding($false))`；写完用 `[System.Net.WebUtility]::HtmlDecode` 抽查值。
- 节点文字易折出孤字时：加宽节点、手动 `<br>` 分行或缩短文案；菱形两侧文本节点不宜太窄。

## 七、交付位置
- 所有图型输出均为 `outputs/<diagram-name>/<name>.drawio` 与 `<name>.png`（该图型默认风格）；其它风格变体为 `<name>-<variant>.{drawio,png}`（一次性产物不提交 git）。
- 多图型同屏（≥4 列）可放宽页面宽度到 1400；单列卡片流 1100 足够。

## 八、风格变体与默认风格（同一图型多风格供挑选）
同一图型提供多风格变体，输出 `outputs/<diagram-name>/<name>-<variant>.{drawio,png}`（默认风格可用 `<name>.{drawio,png}` 命名，其余变体加 `-<variant>` 后缀）。**默认风格按图型区分（用户 2026-12-14 选定）**：
- 数据字段来源图 `data-field-source` 默认为 `swimlane`；组件分布图 `component-distribution` 默认为 `swimlane`；流程图 `flowchart` 默认为 `card`。
- 状态机图 `state-machine` 默认为 `swimlane`（SM3，用户 2026-12-14 选定）；模块依赖图 `module-dependency` 默认为 `card`（MD1）；页面流程图 `page-flow` 默认为 `card`（PF1）；ER 图 `entity-relationship` 默认为 `card`（ER1）；接口时序图 `sequence` 默认为 `card`（SQ1）。
- 新增图型（state-machine / module-dependency / page-flow / entity-relationship / sequence）需要提供给用户挑选时，统一按「编号 + 三风格」产出：`SM1/2/3`、`MD1/2/3`、`PF1/2/3`、`ER1/2/3`、`SQ1/2/3`，其中 `1=card`、`2=shapes`、`3=swimlane`；用编号交流（用户 2026-12-14 约定）。除 `state-machine` 默认选中 `SM3` 外，其余 4 类默认 `*1`。
- `swimlane`：泳道/分层风——用 `swimlane` 做行/列/层分区，节点收紧为紧凑卡片。数据字段来源图按字段分横向泳道（标题写字段名，泳道内 数据源 → 接口/事件 → 状态/转换 → 消费/输出）；组件分布图按层级分横向泳道（L1 页面层 / L2 主聊天区 / L2 弹层·抽屉 / L2 底部·输入 / L3 状态与逻辑）。
- `card`：Apple 卡片流（第三节基础 token）。
- `shapes`：语义形状风——按「三·补充 图形库」用圆柱/文档/平行四边形/六边形/云/角色/note 区分节点类型，配色仍用 Apple token。
每次出图：先给默认风格（主文件名），再附 `card` / `shapes` 变体供挑选；各图型详细差异见对应 `references/<type>.md`。

## 九、drawio XML 与连线避坑（通用）
- 所有 `mxCell value` 属性里的 HTML 标签（`<b>`、`<font>`、`<br>`）必须做 XML 属性转义（`<`→`&lt;`、`>`→`&gt;`、`&`→`&amp;`、`"`→`&quot;`）；直接写裸 HTML 会导致 drawio 解析失败、导出 PNG 只剩标题。
- 边标签重叠时：调整 `exitX/exitY/entryX/entryY` 端口让线路分叉；用 `mxGeometry` 内 `<mxPoint x=".." y=".." as="offset"/>` 平移标签；复杂绕行走 `Array as="points"` 显式 waypoints 走空白走廊。
- 跨层/跨泳道长线要避开节点文字与标签走廊：宁可绕远走外层空白，也不要穿过卡片。

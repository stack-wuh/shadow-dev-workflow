---
name: shadow-dev-drawio
description: Apple 风格现代图表绘制 — 用 drawio 源文件（.drawio）+ PNG 双产物产出浅色 Apple 风格、Atom One Light 代码语法高亮的图表。当前支持流程图，后续扩展时序图、架构图、ER 图、状态机等图型。触发词：画图、画流程图、流程图、架构图、时序图、示意图、Apple 风格图、drawio。
---
# Shadow Dev Drawio — Apple 风格图表

用 drawio XML + drawio CLI 导出 PNG，默认 **Apple 浅色风格 + Atom One Light 代码着色**：浅色底、白色圆角卡片、发丝描边、细灰箭头、低饱和语义色。

**执行纪律：** 图表为一次性本地产物，落 `outputs/<diagram-name>/`，不提交 git；AI 不执行 git 写操作（用户明确要求除外）。每次产出必须目视核验 PNG。

## 一、产出流程
1. 明确图型、标题、节点/分支内容，先设计布局（主链路居中纵向，分支/异常挂两侧，留足留白）。
2. 写 `<name>.drawio`（页面宽 1100，高按内容），复用本主题 token。
3. 导出 PNG：`C:\Program Files\draw.io\draw.io.exe -x -f png -s 2 -b 30 -o <out.png> <in.drawio>`；若 CLI 不存在，交付 .drawio 并告知用 diagrams.net 打开手动导出。
4. `read_image` 核验：无重叠、无裁切、无孤字折行、代码着色与端口正确；不合格回第 2 步。
5. 交付：回复内嵌 `![标题](绝对路径)` + 源文件与 PNG 链接。

## 二、Apple 基础主题（token 不可偏离）
- 画布：`#FFFFFF`；标题 24px Segoe UI 加粗 `#1D1D1F` 居中；副标题 11px `#86868B`。
- 卡片（中性）：`fillColor=#FFFFFF; strokeColor=#D2D2D7; strokeWidth=1; arcSize=22; shadow=0;` 文字 12px `#1D1D1F`。
- 辅助/事件节点：`fillColor=#F5F5F7; strokeColor=#E5E5EA`。
- 判断（菱形）：`rhombus; fillColor=#FFFFFF; strokeColor=#007AFF; strokeWidth=1.5; fontStyle=1; fontColor=#007AFF`。
- 成功/同步：`fillColor=#F0FAF4; strokeColor=#9BE0B3; fontColor=#1D7A3C`。
- 兜底/回退：`fillColor=#F5F5F7; strokeColor=#D2D2D7; fontColor=#6E6E73`。
- 异常/丢弃：`fillColor=#FFF2F1; strokeColor=#FFB4AF; fontColor=#C7271C`。
- 终点：黑底白字 `fillColor=#1D1D1F; strokeColor=#1D1D1F; strokeWidth=2; fontStyle=1; fontColor=#FFFFFF`。
- 连线：`edgeStyle=orthogonalEdgeStyle; rounded=0; strokeColor=#C7C7CC; strokeWidth=1.5; endArrow=block; endFill=1;` 标签 10px `#86868B`、白底标签。
- 全节点 `fontFamily=Segoe UI`；图例 10px `#86868B`，色词按节点类别着色。

## 三、Atom One Light 代码高亮
- 代码标识符（函数/字段/路径/事件名）统一等宽 `Consolas` + 语法色；**禁止深色背景 chip**（视觉过重，已否决）。
- 映射：函数/方法 `#4078F2`；字段/变量 `#E45649`；字符串/事件名/路径 `#50A14F`；运算符/括号 `#A626A4`；类型/文件名 `#C18401`；数字 `#986801`；普通代码 `#383A42`。
- 深色终点节点内改用深底友好色：函数 `#61AFEF`、字段 `#E06C75`、字符串 `#98C379`、符号 `#C678DD`、类型 `#E5C07B`。
- 写法：`<font face='Consolas' color='#4078F2'>dispatchCustom</font>`（html=1 标签内），不改正文叙述文字颜色。

## 四、连线与端口规则
- 菱形判断出线必须显式指定端口：右出 `exitX=1;exitY=0.5;entryX=0;entryY=0.5;`、左出 `exitX=0;exitY=0.5;entryX=1;entryY=0.5;`、下出 `exitX=0.5;exitY=1;entryX=0.5;entryY=0;`、侧入 `entryX=0/1;entryX=0;entryY=0.3;`（照此取用）。
- 批量替换 edge style 时必须保留 `exitX/exitY/entryX/entryY`，否则连线从图形中心穿出（曾导致横线穿菱形）。
- 分支标签用「是 / 否」「是（空）/ 否（有值）」等短词。

## 五、编写脚本避坑（PowerShell）
- 值模板用占位符替换（如 `@b`→蓝、`@r`→红、`@g`→绿、`@p`→紫、`@y`→黄、`@/`→`</font>`）；不要用短函数名 `B/G/P/R/Y/D`（与别名冲突：R=Invoke-History、CP=Copy-Item），也不要在双引号里用 `$(fn 'x')` 拼 HTML。
- `{}` 直接在占位符文本内写字面量，不要用 `{{` 转义（PowerShell 普通字符串不转义花括号）。
- 写盘用 `[System.IO.File]::WriteAllText(path, xml, UTF8Encoding($false))`；写完用 `[System.Net.WebUtility]::HtmlDecode` 抽查值。
- 节点文字易折出孤字时：加宽节点、手动 `<br>` 分行或缩短文案；菱形两侧文本节点不宜太窄。

## 六、图型索引与扩展
- **已支持**：流程图 — 纵向主链路 + 菱形判断 + 侧挂分支/异常 + 底部图例；样式见上文模板。
- **规划**：时序图、架构图、ER 图、状态机 — 复用第二/三节主题与代码高亮，仅扩展构图语言。
- 扩展流程：新图型先写 `references/<type>.md`（布局规则 + 示例），再在本节登记；通用主题与代码高亮不得改写，仅可增补图型专属 token。
- 所有图型输出均为 `outputs/<diagram-name>/<name>.drawio` 与 `<name>.png`。

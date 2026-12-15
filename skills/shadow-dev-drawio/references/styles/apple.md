# 视觉风格：apple

浅色 Apple 主题 + Atom One Light 代码高亮。本文件只放视觉 token；图型布局见 `../<type>.md`，渲染流程见 `../renderers/<renderer>.md`。

## 基础主题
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

## 图形库（drawio 原生形状 + apple token）
按语义选形，配色沿用上节；所有形状节点保持 `html=1`，标签文字按代码高亮节处理：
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

非矩形形状文字多时手动 `<br>` 换行并适当加宽节点；连线需显式端口，避免从形状中心穿出。

## Atom One Light 代码高亮
- 代码标识符（函数/字段/路径/事件名/组件名）统一等宽 `Consolas` + 语法色；**禁止深色背景 chip**。
- 映射：函数/方法 `#4078F2`；字段/变量 `#E45649`；字符串/事件名/路径 `#50A14F`；运算符/括号 `#A626A4`；类型/文件名 `#C18401`；数字 `#986801`；普通代码 `#383A42`。
- 深色终端/根容器内改用深底友好色：函数 `#61AFEF`、字段 `#E06C75`、字符串 `#98C379`、符号 `#C678DD`、类型 `#E5C07B`。
- 写法：`<font face='Consolas' color='#4078F2'>dispatchCustom</font>`（html=1 标签内），不改正文叙述文字颜色。

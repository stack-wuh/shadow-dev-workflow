# 渲染方式：drawio

产出 `.drawio` 源文件 + `.png`（通过 draw.io CLI 导出）。一次性本地产物落 `outputs/<diagram-name>/`，不提交 git（用户明确要求除外）；AI 不执行 git 写操作（用户明确要求除外）。

## 产出流程
1. 按 `references/<type>.md` 构图，按 `references/styles/<style>.md` 取视觉 token（未指定时用 `../styles/apple.md`）。
2. 写 `<name>.drawio`（页面宽未指定时 1100，列多可放宽到 1400；高按内容）。
3. 导出 PNG：运行时定位 draw.io CLI，执行 `drawio -x -f png -s 2 -b 30 -o <out.png> <in.drawio>`（Windows 使用安装目录下的 draw.io.exe）；CLI 不存在时交付 `.drawio` 并说明用 diagrams.net 手动导出。
4. `read_image` 核验：无重叠、无裁切、无孤字折行、端口与代码着色正确；不合格回到第 2 步。
5. 交付：`![标题](绝对路径)` + 源文件与 PNG 链接。

## 编号与文件命名
- 同一图型多布局变体按编号交流：`1=card`、`2=shapes`、`3=swimlane`；图型前缀 `SM/MD/PF/ER/SQ`（如 `SM3` = 状态机 swimlane）。默认布局见各图型 `references/<type>.md`。
- 输出 `outputs/<diagram-name>/<name>.drawio|png`；其它变体加 `-<variant>` 后缀。

## XML 与连线避坑
- `mxCell value` 属性里的 HTML 标签（`<b>`、`<font>`、`<br>`）必须做 XML 属性转义（`<`→`&lt;`、`>`→`&gt;`、`&`→`&amp;`、`"`→`&quot;`）；直接写裸 HTML 会导致 drawio 解析失败、PNG 只剩标题。
- 菱形/容器出线显式指定端口：右出 `exitX=1;exitY=0.5;entryX=0;entryY=0.5;`、左出 `exitX=0;exitY=0.5;entryX=1;entryY=0.5;`、下出 `exitX=0.5;exitY=1;entryX=0.5;entryY=0;`、侧入 `entryX=0/1;entryY=0.3;`。批量替换 edge style 时保留 `exitX/exitY/entryX/entryY`。
- 边标签重叠：调整端口分叉；用 `mxGeometry` 内 `<mxPoint x=".." y=".." as="offset"/>` 平移标签；复杂绕行走 `Array as="points"` 显式 waypoints 走空白走廊，不穿过节点与文字。
- 分支标签用短词（是/否、是（空）/否（有值））。

## PowerShell 脚本避坑
- 值模板用占位符替换（`@b`→蓝、`@r`→红、`@g`→绿、`@p`→紫、`@y`→黄、`@/`→`</font>`）；不要用短函数名 `B/G/P/R/Y/D`（与别名冲突：R=Invoke-History、CP=Copy-Item），也不要在双引号里用 `$(fn 'x')` 拼 HTML。
- `{}` 直接在占位符文本内写字面量，不要用 `{{` 转义；写盘用 `[System.IO.File]::WriteAllText(path, xml, UTF8Encoding($false))`。

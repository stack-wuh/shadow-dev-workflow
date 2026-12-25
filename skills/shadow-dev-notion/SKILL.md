---
name: shadow-dev-notion
description: Use when 将 Markdown 文章发布到 Notion 或维护 Notion 知识库页面：发 Notion、发到 Notion、Notion 草稿、文章发布、发布博客、md 转 Notion、排版迁移、推送到 Notion、知识库搭建、Notion 图标、Notion 封面、知识库图册、Card preview、Page cover。
---

# Shadow Dev Notion — 发布、入库与页面视觉

将 Markdown 或 `.mdx` 发布为 Notion 页面并落入知识库，同时维护原创图标、封面与图册视图。完成判据是 `notion-fetch` 回读与真实渲染，不是工具返回 ok。

> **每个新建 Notion 页面都必须有页级图标 + 页级封面，缺一即未完成。** 正文发布或入库成功不等于页面完成。统一视觉规范见 `references/visual-system.md`，生成器见 `scripts/render-visuals.js`，页内合成粘贴步骤见 `references/chrome-upload-playbook.md`。视觉结论交用户肉眼确认；助手仅确认附件已落盘、页面未污染，禁止跑全量检查或拿自动化结果代替用户审美。

## 前置

- 禁止写死本机或仓库绝对路径；目标位置运行时向用户索取，示例用 `<博客仓>`、`<源文件>`。
- 调用前先用 `mcp__notion__load_tools` 加载 create-pages、fetch、search、update-page、get-async-task。
- 浏览器操作先加载宿主浏览器技能并复用已登录 Notion 标签页；无关标签页与账号禁止读写。
- 正文含 `pat`、`token`、`GITLAB_TOKEN=`、6-8 位工号、`*.ky-tech.com.cn` 或内网 IP 时，建页前必须替换为占位；MCP 无删页能力，历史版本仍留敏感值，漏脱敏只能覆盖后人工删页。

## 快速发布

1. 读源文件与用户给的页面链接，禁止凭记忆复述标题或正文。
2. 新页必须在建页前完成本地归一，禁止先建后改：剥掉 `.mdx` 的 `import` / `export` 与 JSX 自定义标签，语言标签按表映射，密钥与工号脱敏，补齐标题行、摘要 callout、标签行。
3. 建页：`notion-create-pages` 顶层传 `creation_mode: "draft"` 与 `allow_async`，二者与 `pages` 同级，禁止塞进 `pages[]`；每项含 `properties.title`、`content`、`full_width`。
4. `allow_async: true` 时返回 async_task，必须用 `get_async_task` 轮询到 succeeded 再取 page id 与 URL；未 succeeded 禁止回读。同步建页直接取 page id。
5. 回读：`notion-fetch` 取页面 Markdown；`truncated: true` 时按 offset 续读到完整。
6. **补视觉：必须在交付前完成，不得后置省略。** 按 `references/visual-system.md` 给每页定一张视觉卡，用 `scripts/render-visuals.js` 在页内生成图标/封面，按 `references/chrome-upload-playbook.md` 上传并回读附件。缺图标或封面不得进入交付。
7. 交付：报 page id 与 URL 并附回读证据；草稿默认私有，Move 到指定父页或团队空间由用户拍板。

建页调用形状，正文键名是 `content`：

```json
{"creation_mode":"draft","allow_async":true,"pages":[{"properties":{"title":"文章名"},"full_width":true,"content":"# 文章名\n\n<callout>摘要：一句话</callout>\n\n<span color=\"gray\">标签：CLI ｜ 关键词：glab</span>"}]}
```

## 落点约定

| 项 | 取值 |
|----|------|
| 父级 | `creation_mode=draft`，不猜 parent |
| 版面 | `full_width=true` |
| 标题 | `properties.title` 与正文首行 `# 标题` 一致，回读无重复标题 |
| 摘要 | 标题下一行独立 `<callout>摘要：…</callout>`，废止 `>` 引用块 |
| 标签行 | 摘要 callout 下一行 `<span color="gray">标签：… ｜ 关键词：…</span>` |

## 页面图标与封面

**每个新建页都必须有页级图标与页级封面，缺一即未完成。** 必须先查 `references/visual-system.md` 选固定视觉卡（kind/theme/motif/label/subtitle/initials），再用 `scripts/render-visuals.js` 在页内生成；禁止每次临时设计色板、构图，或依赖本机字体/临时文件。视觉是否合格交用户肉眼确认，助手只做附件落盘的最小回读。

MCP 无 `create-file-upload`；PNG 只能经 Notion 网页 `Upload` 转成 `attachment:...:image.png`，没有真实附件证据禁止声称已设置。

- 图标：用 `scripts/render-visuals.js` 从固定母版派生，每页独立主图形与主题色，导出透明方形 PNG（512×512，源规范 ≥256×256），禁止用内置图标库拼凑或临时改色。
- 封面：固定 1500×600 PNG。图册 `Card preview = Page cover` 约 16:9，只显示中央约 1067×600（x≈217..1283）；标识、标题、副标题、页脚与主图形必须落在安全区；图册出现残词必须改母版重传，禁止交付裁切封面。
- 上传：默认走 `references/chrome-upload-playbook.md` 的页内 Canvas + 合成 `ClipboardEvent` 粘贴，不依赖系统剪贴板/系统焦点。图标点页级 `Add icon` 或 `Change page icon`，禁止误点 `Change callout icon`；封面 hover `img.notion-page-cover` 及父级触发 `Update the page cover image`；`Add cover` 先塞随机图，必须继续上传自制图替换。弹窗切 `Upload` 页签并确认出现上传提示（当前界面实测为 `or Ctrl+V to paste an image or link`，部分界面还会显示 `Upload file`）后才可粘贴；激活或焦点切换后必须重新确认弹窗存在，禁止盲发粘贴。图标等 `Preview` 且 `naturalWidth>0` 后点 `Save`；封面粘贴后自动保存并关窗。
- `PAGE_HIDDEN`：不盲重试、不抢前台；`document.hidden` 时继续用 `chrome_evaluate` 的页内合成粘贴，禁止用 CDP `Input.dispatchKeyEvent` 模拟 Ctrl+V；该误操作案例详见 `references/chrome-upload-playbook.md`。需要真实输入而拿不到焦点时交回用户点亮标签页。
- 误粘贴正文：立即用 `notion-update-page` 的 `replace_content` 清掉误入图片并回读确认原页恢复（空页 `<blank-page>`）。
- 验收：图标认 `icon="attachment:...:image.png"`；`notion-fetch` 不回显 page cover，封面认 `img.notion-page-cover.src` 新 attachment。`Card preview=Page cover` 由浏览器设置并在用户可见处呈现；助手只核附件/正文没有被污染，视觉是否完整可读交用户肉眼，不跑全量检查、不替用户宣布「好看/通过」。交付告诉用户看两处：数据库页顶部封面与图册卡片。

## 风格层：wuh.site 硬特征

- 头部四件套 `title` / `labels` / `summary` / `keywords`：标题进 `properties.title`，摘要与标签进正文前三行。
- 小节标题写成观点句，名词式标题改为判断句。
- 一句一段，单段不超三行；细节放列表与代码块，长段拆开。
- 关键判断独占一行用 `>` 引用。
- 全文以 `## 最后一句` 收束，一段给结论。

## 代码块与语言标签映射

| 源 | 提交值 |
|----|--------|
| 命令行块 | `bash`，保留行首 `$ ` 提示符 |
| 命令的纯输出块 | `txt` |
| ` ```zsh ` | `bash`，`zsh` 禁止提交 |
| `typescript` / `tsx` | `ts` |
| `python` | `py` |
| PowerShell 交互块 | `powershell` |
| 结构化数据块 | `json` |
| 未列入本表的标签 | 原样提交，回读时逐个核对 |

命令与输出必须分两块；只有命令没有输出时只改标签为 `bash`，禁止编造输出凑块。

## 执行纪律：Notion MCP 实证坑位

- **建页报错属假失败**：`notion-create-pages` 返回 `Output JSON schema not defined` 时页已建，禁止原样重试；先用 `notion-search` 按标题查重，取 `created_time` 最新者，仍不确定则问用户，禁止默认复用旧页；未命中才补建一次。`pages[]` 多条逐条按标题对账，禁止整批重试。
- **fence 存储态是 `txt`**：`notion-fetch` 回显为 `text`，`update_content` 的 `old_str` 必须按存储态 `txt` 写；按 `text` 写会 fuzzy_match 或 no_match。未提交过的块按原标签写 `old_str`，命中失败立即转整页重写。
- **返修命令**：单块替换走 `notion-update-page` 的 `update_content`，传 `content_updates[]` 内 `old_str` 与 `new_str`；整页重写走同工具 `replace_content`，传 `new_str` 全文；二者仅用于已发布页返修，新页禁止先建后改。
- **含续行反斜杠的块改不动**：`old_str` 落在反斜杠行必 no_match，一律 `replace_content` 整页重写一次收口。
- **整页重写要顺带清历史缺陷**：提交前必须删掉遗留字面量 `\<callout …>` 与重复尾巴。
- **块级标签必须独占行**：`<callout>`、表格、分隔线插在段落内会落成转义字面量并错位复制相邻文本。
- **MCP 无删页能力**：探测用临时页只能由用户手动 Archive，交付必须列出遗留 page id。
- **属性值回显带转义**：文本属性里的 `_` 与 `<` 回显为 `\_`、`\<` 是渲染转义，不是内容损坏；`old_str` 命中失败时按存储态原文重写。
- **MCP 无建视图能力**：`create-database` / `update-data-source` 只改 schema 与 `page_layout`；Gallery / Board / Calendar 与筛选视图由用户手建或按授权经浏览器 UI 操作，已有视图 `Card preview` 设置同样走浏览器 UI。入库靠 `notion-query-data-sources` 属性查询，视图效果靠真实截图。
- **`MCP OAuth request failed` 多为瞬时**：`notion-fetch` 连报先跑 `notion-search` 或 `notion-get-teams` 探活，隔几步再试一次；探活成功而目标仍失败才按链路故障处理，禁止据此改走浏览器。

## 知识库入库

发布必须落入知识库结构，不得留孤页；索引与聚合一律以数据库属性为准，禁止只写正文。

- 四库分工：`知识条目` 一行一篇；`实体` 装工具、系统、仓库、概念；`操作速查` 装单条命令与场景；`专题系列` 装连载。库 data source id 禁止写死，运行时用 `notion-search` 按库名解析，多个同名库交用户选。
- 条目行必填属性：`类型`、`领域`、`状态`、`发布日期`、`摘要`、`线上地址`；`实体` 与 `专题系列` 用 relation，指向不存在的实体行时先建实体再挂，禁止留空。
- 领域取 开发规范 / 系统设计 / 经验总结 / 项目 / 其他，类型取 教程 / 排查复盘 / 速查 / 观点 / 随笔；同词多种写法必须收敛为一值。
- 正文引用其他条目一律用 mention 或页面链接，禁止裸 URL，避免反向链接断链。
- 排查复盘按模板五段：现象、定位过程、判据、修复动作、复现命令；速查必须给命令与失效日期。模板用 `as_template` 建在库内，禁止靠自觉补齐。
- 时效是第二道闸：条目回填 `最后核对` 日期，超过维护窗口未核对必须进「到期未核对」视图复扫，禁止把过期命令当现状。
- 索引行只存属性与正文页链接，正文页存全文，禁止两处都存正文形成双份事实。
- 建库写值：DDL 用 `RICH_TEXT` 而非 `TEXT`；`ALTER COLUMN "x" SET SELECT(...)` 的 `SET` 不可省；`SELECT` / `MULTI_SELECT` 值必须先存在于 schema，未声明报 `Invalid multi_select value`，开放词表改 `RICH_TEXT`；`RELATION` 传 page id 或页面 URL 数组。

## 验收

- 机器：`notion-fetch` 回读；以本地归一 Markdown 的 fence 数量与标签序列为基线逐项相等；摘要 callout 独立成块且非转义字面量、标签行紧跟摘要 callout 后、无重复标题、无字面量 `\<`、无重复段落、`truncated: false`；返修页比对 `page_last_edited_at` 前后值，新页只核非空。未回读禁止称已发布。
- 入库：`notion-query-data-sources` 按 `线上地址` 或标题查得到该行，必填属性无空，relation 至少指向存在实体行；查不到即未入库。
- 视觉资产：确认页级图标与页封面均有新 attachment（icon 回读、cover `img` 回读）、原正文未被污染；两者缺一即未完成。风格/裁切是否满意由用户肉眼判断，不默认跑全量检查。
- 人工：视觉/版式结论交用户肉眼确认；助手只做必要的附件/回读，不将自动化检查或截图当作审美通过。`PAGE_HIDDEN` 不盲重试，按 `references/chrome-upload-playbook.md` 用页内合成粘贴；需要真实输入而仍失败时交回用户点亮标签页。

## 协作与收尾

- 与 `<博客仓>` 同源：排版口径变更必须同时回写本技能与该仓文章规范。
- 本地仓路径、库 id、工号等机器专属值禁止进正文，运行时取或问用户。
- 新坑位、新语言标签口径直接回写本技能正文；跨包路径禁止引用 `norms/`、`shadow-docs/knowledge/`。
- 验收必须按改动面取最小闭环：本技能文档/脚本改动用语法、一次生成冒烟、引用路径存在这类针对性检查；禁止习惯性跑 `check:knowledge` 或无关全量检查。视觉结论交用户肉眼。

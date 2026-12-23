---
name: shadow-dev-notion
description: 把 Markdown 文章发布成 Notion 页面并按回读收口——wuh.site 风格排版、私有草稿落点、代码块「命令+输出」拆块、update_content 两坑兜底。触发词：发 Notion、发到 Notion、Notion 草稿、文章发布、发布博客、md 转 Notion、排版迁移、推送到 Notion。
---

# Shadow Dev Notion — 文章发布到 Notion

把本地 Markdown 或 `.mdx` 变成 Notion 页面。完成判据是回读结果，不是工具返回 ok。三层分离：风格层照 wuh.site 排版口径，落点层照 Notion 草稿约定，校验层用 `notion-fetch` 对账。

## 前置

- **禁止写死路径**：本技能正文禁止出现本机绝对路径与具体仓路径，文件与仓位置一律运行时向用户索取；示例统一用占位符 `<博客仓>`、`<源文件>`。
- 先加载工具：`mcp__notion__load_tools` 传 create-pages、fetch、search、update-page、get-async-task；未加载即调用必定失败。
- 脱敏自检：正文含 `pat`、`token`、`GITLAB_TOKEN=`、工号 6-8 位数字、`*.ky-tech.com.cn`、内网 IP 时，先替换为 `<你的 PAT>` 一类占位再建页。MCP 无删页能力，`replace_content` 覆盖后 Notion 历史版本仍留敏感值，漏脱敏只能靠覆盖加人工删页补救。

## 快速发布

1. 读源文件与用户给的页面链接，禁止凭记忆复述标题或正文。
2. 本地归一，新页必须在建页前做完，禁止先建后改：剥掉 `.mdx` 的 `import` / `export` 与 JSX 自定义标签只留标准 Markdown；语言标签按映射表收敛；密钥与工号脱敏；补齐标题行、摘要 callout、标签行。
3. 建页：`notion-create-pages` 顶层传 `creation_mode: "draft"` 与 `allow_async`，二者与 `pages` 同级，禁止塞进 `pages[]` 元素；每个元素含 `properties.title`、`content`、`icon`、`full_width`。
4. 取 id：`allow_async: true` 时建页返回 async_task，必须用 `get_async_task` 轮询到 succeeded 再取 page id 与 URL，未 succeeded 禁止进入回读；同步建页直接返回 page id。
5. 回读：`notion-fetch` 取页面 Markdown；`truncated` 为 true 时按 offset 续读到完整。
6. 交付：报 page id 与 URL 并附回读证据；草稿默认落在私有区，Move 到指定父页或团队空间由用户拍板。

建页调用形状，正文键名是 `content`：

```json
{"creation_mode":"draft","allow_async":true,"pages":[{"properties":{"title":"文章名"},"icon":"🦊","full_width":true,"content":"# 文章名\n\n<callout icon=\"📌\">摘要：一句话</callout>\n\n<span color=\"gray\">标签：CLI ｜ 关键词：glab</span>"}]}
```

## 落点约定

| 项 | 取值 | 依据 |
|----|------|------|
| 父级 | `creation_mode=draft`，不猜 parent | 猜错落点会把私稿混进共享区 |
| 图标 | `🦊` | 与既有博客页统一标识 |
| 版面 | `full_width=true` | 正文含代码块，窄栏换行错乱 |
| 标题 | 文章名进 `properties.title`，正文首行同时写 `# 文章名` | 回读与导出件需正文自带标题，页面顶部大标题属编辑器视图 |
| 摘要 | 标题下一行独立 `<callout icon="📌">摘要：…</callout>`，废止 `>` 引用块写法 | 段内插块级标签会落成转义字面量 |
| 标签行 | 摘要 callout 下一行 `<span color="gray">标签：… ｜ 关键词：…</span>` | 与 wuh.site frontmatter 同源信息 |

## 风格层：wuh.site 硬特征

- 头部四件套 `title` / `labels` / `summary` / `keywords`：标题进 `properties.title`，摘要与标签进正文前三行。
- 小节标题写成观点句，名词式标题一律改写为判断句。
- 一句一段，单段不超三行；细节交给列表与代码块，长段落必须拆开。
- 关键判断单独一行用 `>` 引用承载。
- 全文以 `## 最后一句` 收束，一段给出结论。

## 代码块与语言标签映射

| 源 | 提交值 |
|----|--------|
| 命令行块 | `bash`，保留行首 `$ ` 提示符 |
| 命令的纯输出块 | `txt` |
| ` ```zsh ` | `bash`，`zsh` 禁止提交，宿主会错映射成 `javascript` |
| `typescript` / `tsx` | `ts` |
| `python` | `py` |
| PowerShell 交互块 | `powershell` |
| 结构化数据块 | `json` |
| 未列入本表的标签 | 原样提交，回读时逐个核对是否被错映射 |

- 命令与输出必须分两块；只有命令没有输出的块只改标签为 `bash`，禁止编造输出凑拆块。

## 执行纪律：Notion MCP 实证坑位

- **建页报错属假失败**：`notion-create-pages` 返回 `Output JSON schema not defined` 时页面已建，禁止原样重试；先用 `notion-search` 按标题查重，命中多个同名页时取 `created_time` 最新者并核对 `icon` 为 `🦊`，仍不确定则问用户，禁止默认复用旧页；未命中才补建一次。`pages[]` 传多条时逐条按标题对账，禁止整批重试。
- **fence 存储态是 `txt`**：`notion-fetch` 回显为 `text`，`update_content` 的 `old_str` 只有按存储态 `txt` 才命中，按 `text` 写一律 fuzzy_match 或 no_match；本技能未提交过的块按其原标签写 `old_str`，命中失败立即转整页重写。
- **返修命令的身份**：单块替换走 `notion-update-page` 的 `update_content`，参数为 `content_updates[]` 内 `old_str` 与 `new_str`；整页重写走同一工具的 `replace_content`，参数为 `new_str` 全文。二者只用于已发布页返修，新页禁止先建后改。
- **含续行反斜杠的块改不动**：`old_str` 落在反斜杠行必 no_match，此类改动一律走 `replace_content` 整页重写一次收口。
- **整页重写要顺带清历史缺陷**：提交前必须先把遗留的字面量 `\<callout …>` 与重复尾巴一并改掉，否则原样带走。
- **块级标签必须独占行**：`<callout>`、表格、分隔线在段落内插入会落成转义字面量并错位复制相邻文本。
- **MCP 无删页能力**：探测用临时页只能由用户在 Notion 里手动 Archive，交付时必须列出遗留 page id。
- **属性值回显带转义**：文本属性里的 `_` 与 `<` 在 fetch 回显中呈 `\_`、`\<`，是渲染转义不是存储差异，禁止据此判定内容损坏；`old_str` 命中失败时按存储态原文重写。
- **MCP 无建视图能力**：`create-database` / `update-data-source` 只能改 schema 与 `page_layout`，Gallery / Board / Calendar 与筛选视图必须由用户在 Notion 侧手建，入库判据只能靠 `notion-query-data-sources` 的属性查询兜住。
- **`MCP OAuth request failed` 多为瞬时**：`notion-fetch` 连报时先跑 `notion-search` 或 `notion-get-teams` 探活，隔几步再重试一次；探活成功而目标调用仍失败才按链路故障处理，禁止据此改走浏览器。

## 知识库入库

发布不是落一张孤页，孤页进不了视图也查不出来，必须落进知识库结构。Notion 侧的索引层是数据库属性，检索与聚合一律以属性为准，禁止把类别信息只写进正文。

- 四库分工：`知识条目` 装文章一行一篇；`实体` 装工具、系统、仓库、概念；`操作速查` 装单条命令与适用场景；`专题系列` 装跨篇连载。库的 data source id 禁止写死在本技能里，运行时用 `notion-search` 按库名解析，命中多个同名库交用户挑。
- 条目行必填属性：`类型`、`领域`、`状态`、`发布日期`、`摘要`、`线上地址`；`实体` 与 `专题系列` 走 relation，指向不存在的实体行时先建实体行再挂关系，禁止留空凑数。
- 领域与类型取值与工作区记忆的分类同源：领域取 开发规范 / 系统设计 / 经验总结 / 项目 / 其他，类型取 教程 / 排查复盘 / 速查 / 观点 / 随笔。同一词的多种写法必须收敛到一个取值。
- 正文里引用其他条目一律用 mention 或页面链接，禁止贴裸 URL 文本，否则 Notion 的反向链接图断链。
- 排查复盘类条目必须按模板出五段：现象、定位过程、判据、修复动作、复现命令；速查类必须给命令与失效日期。模板通过 `as_template` 建在库内，禁止靠自觉补齐。
- 时效属性是知识库的第二道闸：条目回填 `最后核对` 日期，超过维护窗口未核对的行必须进「到期未核对」视图复扫，禁止把过期命令当现状交付。
- 索引行与正文页分工：正文页存全文，索引行只存属性与指向正文页的链接，禁止两处都存正文形成双份事实。
- 建库与写值约束：DDL 类型关键字用 `RICH_TEXT` 而非 `TEXT`；`ALTER COLUMN "x" SET SELECT(...)` 的 `SET` 不可省；`SELECT` / `MULTI_SELECT` 的值必须先存在于 schema，写入未声明的值报 `Invalid multi_select value`，开放词表（别名、自由标签）改用 `RICH_TEXT`；`RELATION` 值传 page id 或页面 URL 数组。

## 验收

- 机器：`notion-fetch` 回读，以本地归一后 Markdown 的 fence 数量与标签序列为基线，逐项相等；另核对 `icon` 为 `🦊`、摘要 callout 独立成块且回显为块级标记而非转义字面量、标签行紧跟摘要 callout 之后、标题行之后无重复标题、无字面量 `\<`、无重复段落、`truncated` 为 false；返修页须比对 `page_last_edited_at` 前后值，新页只核该值非空。未回读禁止声称「已发布」。
- 入库：`notion-query-data-sources` 按 `线上地址` 或标题查得到该行，必填属性无空，relation 属性至少指向一个已存在的实体行；查不到即视为未入库，禁止声称完成。
- 人工：浏览器目视渲染一次，确认列表缩进、代码块高亮、表格列宽。报 `PAGE_HIDDEN` 时交回用户点亮标签页，不得反复重试输入；无法目视时交付只能写「已建页并回读通过，未目视」。

## 协作与收尾

- 与 `<博客仓>` 同源：排版口径变更必须同时回写本技能与该仓的文章规范。
- 本地仓路径、库 id、工号一类的机器专属值禁止进本技能正文，需要时运行时取或问用户。
- 新坑位、新语言标签口径：直接回写本技能正文，跨包路径禁止引用 `norms/`、`knowledge/`。

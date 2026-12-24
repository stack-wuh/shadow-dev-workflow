# Notion 视觉系统 · Shadow Field Manual

## 硬门槛

每个**新建** Notion 页面交付前必须有**页级图标 + 页级封面**，缺一即未完成。正文发布、索引行、实体 relation 都完成也不能代替视觉。

图标与封面都从 `scripts/render-visuals.js` 生成，不临时改色板、不临时换构图；要调整风格先改脚本和本文件，并同步 `VERSION`。

视觉结论（好不好看、是否要换图）交用户肉眼确认。助手只确认附件确实落盘、原正文没有被污染；不要跑全量检查或替用户宣布「通过」。

## 跨机一致性的来源

- 所有形状、布局、色值都在 `scripts/render-visuals.js` 内；不读系统字体，不下载字体，不依赖临时图片或系统剪贴板。
- 文字使用脚本内置的 5x7 点阵字形（`A-Z`、`0-9`、空格与 `. / - : _ + > # ! ? ( ) =`），统一转大写；中文标题留在 Notion 页面标题，不进图。
- 图标和封面在同一张视觉卡下生成，同一个 `slug + kind + theme + motif + label + subtitle + initials + footer` 永远得到同一张图；没有随机数与时间戳。
- 图形用 Canvas 2D（运行在 Notion 页内，经 Chrome 执行），用 PNG 导出；不同电脑上使用同一版 Chrome 与脚本即可保持同一风格。

## 固定尺寸

| 产物 | 尺寸 | 要求 |
|------|------|------|
| 页级图标 | 512×512 RGBA PNG | 透明画布，圆角深色 tile；模糊/残影不算成品 |
| 页级封面 | 1500×600 RGB PNG | 内容完全放在图册安全区内 |

- 图册 `Card preview = Page cover` 约 16:9，只显示封面的中央约 1067×600（`x≈217..1283`）。封面的主图形、标题、副标题、页脚全部在 `x=217..1283` 内。
- 封面内部布局已固定：左侧标题区 `x≈236..850`，右侧母题中心 `x=1060`、环半径 `220`；超出安全区的内容不得交付。优先改文字/主图形，不要拉伸安全区。

## 页面类型 → 视觉卡

| kind | 主题（theme） | 主图形（motif） | 默认 label | 默认 subtitle | 默认 initials | 使用场景 |
|------|---------------|----------------|------------|---------------|---------------|----------|
| `workflow` | `amber` | `stack` | `WORKFLOW` | `SHADOW-DEV / CONTROL PLANE` | `WF` | 系统 / 工作流实体 |
| `cli` | `sky` | `terminal` | `CLI` | `SHADOW-DEV / COMMAND LINE` | `CLI` | CLI 工具实体 |
| `worktree` | `jade` | `branch` | `WORKTREE` | `GIT WORKTREES / CONCEPT` | `WT` | worktree 概念 / Git 本体 |
| `index` | `violet` | `ledger` | `INDEX` | `KNOWLEDGE ENTRY / INDEX` | `IDX` | 知识索引行 |
| `article` | `coral` | `hub` | `FIELD NOTE` | `SHADOW-DEV / FIELD MANUAL` | `FN` | 文章正文；用 `label/subtitle/initials` 标明本篇 |

五个 kind 默认对应五组不同的主题 + 主图形，方便同一批页面互相区分。多篇文章用同一种 kind 时，必须给每篇不同的 `label`、`subtitle`、`initials`，并在可用的主题/主图形中换一组，保证每页有自己的主图形与主题色；禁止把一组图复制给所有页面。

### 主题色板

| theme | bg0 | bg1 | glow | accent | accent2 | text | muted |
|-------|-----|-----|------|--------|---------|------|-------|
| `jade` | `#061510` | `#102B22` | `#37C996` | `#6FF0C0` | `#2E9C7A` | `#EFFBF6` | `#93BDAE` |
| `sky` | `#06131F` | `#0D2738` | `#2E9FD4` | `#74D7F7` | `#2A7D9E` | `#F0FAFF` | `#96B4C7` |
| `amber` | `#161006` | `#2B2111` | `#C88E38` | `#F5C46D` | `#A07231` | `#FFF8E9` | `#D0B78F` |
| `violet` | `#100C20` | `#21183C` | `#7B63C9` | `#C3B0FF` | `#7C65BE` | `#F7F3FF` | `#B7ABD3` |
| `coral` | `#1B0D0F` | `#33191C` | `#D06A58` | `#FF9E8C` | `#A45143` | `#FFF4F1` | `#D6ADA6` |

只使用表中主题；禁止在页面里临时调色、吸色或引入渐变以外的外链素材。

### 主图形

- `branch`：分叉主干 + 节点，表示 Git worktree / 分支。
- `terminal`：终端窗口 + 提示符 + 光标，表示 CLI。
- `stack`：错位文档叠层 + 流程节点，表示工作流 / 系统。
- `ledger`：九宫格索引块，表示知识条目索引。
- `hub`：中心节点 + 四向连接，表示文章 / 通用主题。

## 字段规则

| 字段 | 说明 | 约束 |
|------|------|------|
| `slug` | 输出文件名前缀 | 小写字母/数字/连字符 |
| `kind` | 上表五类 | 必填；缺省 `article` |
| `theme` | 上表主题 | 默认取 kind 对应主题；同批重复时显式换 |
| `motif` | 上表主图形 | 默认取 kind 对应主图形 |
| `label` | 封面大标题 | 1–14 字符，仅内置字形集 |
| `subtitle` | 封面副标题 | 1–34 字符，仅内置字形集 |
| `initials` | 图标左下缩写 | 1–4 字符 |
| `footer` | 封面底部字 | ≤42 字符；默认 `SHADOW-DEV  /  NOTION` |

不支持中文、emoji 或表外字体——含未知字符会直接报错；这是为了保证任何电脑导出同样结果。页面中文名仍然放在 Notion `properties.title` 与正文，不塞进图里。

## 使用步骤

1. **先列视觉卡**：为每个新页面写一张卡（`slug`、`kind`、可选 `theme/motif/label/subtitle/initials`）。一次写完，不边画边想。
2. **在目标 Notion 标签页安装生成器**：加载 `dsh-chrome-use` 技能，把 `scripts/render-visuals.js` 全文作为 `chrome_evaluate` 的表达式执行；返回 `shadow-notion-visual 1.0.0 ready` 表示 `__shadowNotionVisual` 已挂到页面全局。导航/刷新后需要重装。
3. **生成并上传**：按 `references/chrome-upload-playbook.md` 调用 `__shadowNotionVisual.prepare(card)`，再真正上传 icon 与 cover。
4. **最小回读**：icon 用 `notion-fetch` 看 `icon="attachment:...:image.png"`；cover 在浏览器读 `img.notion-page-cover.src` 含新 `attachment:`（MCP fetch 不回显封面）。确认正文没有被误贴图片。视觉验收交给用户肉眼看图册与页顶封面。

### 这张变更的视觉卡示例

```js
const cards = [
  { slug: 'worktree-field-manual', kind: 'article', label: 'WORKTREE', subtitle: 'FIELD MANUAL / FIXED ROOT', initials: 'WT' },
  { slug: 'worktree-index', kind: 'index', subtitle: 'KNOWLEDGE ENTRY / 2026' },
  { slug: 'shadow-dev-workflow', kind: 'workflow', subtitle: 'SYSTEM / CONTROL PLANE' },
  { slug: 'shadow-dev-cli', kind: 'cli', subtitle: 'TOOL / WORKTREE CONTROL' },
  { slug: 'worktree', kind: 'worktree', subtitle: 'CONCEPT / GIT WORKTREES' },
];
```

每张卡只改 `label/subtitle/initials` 不够时，再显式换 `theme`/`motif`；不允许把同一张图重复用于两个页面。

## 修改样式时

- 调色、改主图形、改间距、改点阵字形：同步修改 `scripts/render-visuals.js` 与本文；`VERSION` 升一个版本，并在同一变更里说明影响范围。
- 已有页面不需要因为样式升级而重传；只有用户要求重做或某页被判定不合格时才重传。
- 本目录只保留规范和生成器，不保存临时 PNG、`assets/` 样本或本机路径；每次生成即时上传。
- 最小验证只做一次脚本语法检查与页内一次 `prepare` 冒烟、以及链接/引用路径存在性；不要用 `check:knowledge` 等全量检查代替，也不要对视觉结果自动断言审美。

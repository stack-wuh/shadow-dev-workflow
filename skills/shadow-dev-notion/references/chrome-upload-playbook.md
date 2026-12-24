# 用 Chrome-use 上传 Notion 图标与封面

适用于已登录 Notion 标签页的**页级图标 / 页级封面**。开始前加载 `dsh-chrome-use` 与 `shadow-dev-notion`，只操作当前任务的 Notion 标签页；不要碰不相关标签页或其它账号。

## 为什么不走系统剪贴板和焦点

Notion 标签页经常在后台：`document.hidden === true`，但 `chrome_evaluate` 仍可执行 JS、点击按钮、派发合成事件。此时 `chrome_click`、`chrome_key`、`chrome_cdp Input.dispatchKeyEvent`、`chrome_upload` 常返回 `PAGE_HIDDEN` 或 `Not allowed`；Windows 上 `cua.getApp('Chrome').activate()` 还可能直接 `FOREGROUND_DENIED`。

**默认快路径：在 Notion 页内用 Canvas 生成 PNG，再把 PNG 装进 `DataTransfer`，朝 Upload 弹窗派发合成 `ClipboardEvent('paste')`。** 它不依赖系统剪贴板、不依赖焦点、不写临时文件，跨机器也更容易保持一致。不要为上传图标去抢前台或反复模拟键盘。

## 安装生成器

1. 读取 `scripts/render-visuals.js` 全文，作为 `chrome_evaluate` 的表达式在目标 Notion 标签页执行。
2. 返回 `shadow-notion-visual 1.0.0 ready` 即成功；`globalThis.__shadowNotionVisual` 提供 `prepare`、`paste`、`dialogInfo`、`all`、`hover`、`sleep`、`waitFor`。
3. 页面导航或刷新后生成器状态会丢，需要重新执行整段脚本。

## 准备一张视觉卡

```js
(async () => {
  const vs = __shadowNotionVisual;
  return await vs.prepare({
    slug: 'worktree-field-manual',
    kind: 'article',
    label: 'WORKTREE',
    subtitle: 'FIELD MANUAL / FIXED ROOT',
    initials: 'WT',
  });
})()
```

- 一次 `prepare` 同时生成 icon canvas 与 cover canvas，并保存成内存里的两个 `File`；之后 `paste('icon')` 与 `paste('cover')` 都从这里取文件。
- 上传完当前页前**不要再次 `prepare`**（会换掉缓存的图）。要换图就重新 `prepare` 后从图标流程重来。
- 卡片的主题、主图形、字段限制见 `references/visual-system.md`；不支持的字形会直接抛错。

## 上传图标

目标：保存后 MCP 回读为 `icon="attachment:...:image.png"`。

1. 在页顶找到页级 `Add icon` / `Change page icon`，用页面 JS 点击。若按钮尚未出现，先对页顶标题区域派发 hover 再查一次；不要用坐标乱点，也不要误点正文里的 callout icon。

```js
(async () => {
  const vs = __shadowNotionVisual;
  const title = document.querySelector('h1') || document.querySelector('[role="main"]') || document.body;
  vs.hover(title);
  await vs.sleep(350);
  const btn = vs.all().find((el) => /^(Add icon|Change page icon)$/.test((el.getAttribute('aria-label') || '').trim()));
  if (!btn) return { ok: false, step: 'open-icon', error: 'button not found' };
  btn.click();
  const open = await vs.waitFor(() => vs.dialogInfo('icon').exists, 3000);
  return { ok: Boolean(open), dialog: vs.dialogInfo('icon') };
})()
```

2. 弹窗必须存在（`role="dialog"`、`aria-label="Page icon"`）。若文案还没有 `or Ctrl+V to paste an image`，找弹窗里文字为 `Upload` 的页签按钮并点击；等弹窗重新出现上传提示后再继续。**确认文案出现后**才粘贴；没出现就停，不盲发粘贴。

```js
(async () => {
  const vs = __shadowNotionVisual;
  const hasUploadText = () => /or Ctrl\+V to paste an image/i.test(vs.dialogInfo('icon').text);
  if (!hasUploadText()) {
    const tab = vs.all().find((el) => (el.getAttribute('role') === 'tab' || el.tagName === 'BUTTON') && (el.textContent || '').trim() === 'Upload');
    if (tab) tab.click();
  }
  const ready = await vs.waitFor(() => vs.dialogInfo('icon').exists && hasUploadText(), 2500);
  return { ok: Boolean(ready), dialog: vs.dialogInfo('icon') };
})()
```

3. 调 `vs.paste('icon')`；返回 `{ ok: true, canceled: true }` 说明弹窗接受了合成粘贴。

```js
(() => __shadowNotionVisual.paste('icon'))()
```

4. 等弹窗里出现已加载的预览图（之前实测是 512×512 的 `img`，`naturalWidth>0`），再点文字为 `Save` 的按钮。没出现预览不要点 Save，更不要重复发粘贴。

```js
const save = __shadowNotionVisual.all().find((el) => (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') && (el.textContent || '').trim() === 'Save' && !el.disabled);
if (save) save.click();
```

5. 保存后弹窗可能关闭，也可能又弹出一个 Emoji 选择器。**不要因为第二个弹窗就重复上传**：用一次 `Escape`（或弹窗的 Cancel/Close）关掉它即可；随后用 `notion-fetch` 核对 `icon="attachment:...:image.png"`，并确认正文没有新增图片块。
6. 若页面原本已有图标，也可以点 `Change page icon` 走同样流程替换；生成器会给出新附件。旧的附件留在 Notion 历史里，页面当前状态以新样式为准。

## 上传封面

目标：保存后真正替换掉 Notion 随机塞入的封面；MCP `notion-fetch` 不回显 page cover，**只认浏览器里的 `img.notion-page-cover.src` 新 attachment**。

1. 若页面还没有封面（找不到 `img.notion-page-cover`），在页顶找文字 `Add cover` 并点击——Notion 会先塞一张随机图，这是临时占位，必须用自制封面替换。若页面已有旧封面，直接下一步，不要点 `Add cover`。
2. 等 `img.notion-page-cover` 出现；先对 `img` 派发 hover（`vs.hover(img)`），等带 `aria-label="Update the page cover image"` 的按钮出现并点击；确认 `Page cover` 弹窗打开。若封面按钮被滚出视口，先用页面滚动把它带回视口再 hover。

```js
(async () => {
  const vs = __shadowNotionVisual;
  const cover = document.querySelector('img.notion-page-cover') || vs.all().find((el) => el.tagName === 'IMG' && /notion-page-cover/.test(el.className || ''));
  if (!cover) {
    const add = vs.all().find((el) => (el.textContent || '').trim() === 'Add cover' && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'menuitem'));
    if (add) add.click();
  }
  const img = await vs.waitFor(() => document.querySelector('img.notion-page-cover') || vs.all().find((el) => el.tagName === 'IMG' && /notion-page-cover/.test(el.className || '')), 3000);
  if (!img) return { ok: false, step: 'cover-add', error: 'cover image not found' };
  vs.hover(img);
  const update = await vs.waitFor(() => vs.all().find((el) => (el.getAttribute('aria-label') || '').trim() === 'Update the page cover image'), 2500);
  if (!update) return { ok: false, step: 'cover-update', error: 'update button not found' };
  update.click();
  const open = await vs.waitFor(() => vs.dialogInfo('cover').exists, 3000);
  return { ok: Boolean(open), oldSrc: img.src, dialog: vs.dialogInfo('cover') };
})()
```

3. 在 `Page cover` 弹窗切到 `Upload` 页签并等上传提示出现，然后调 `vs.paste('cover')`；封面粘贴后自动保存并关窗，没有 Save 按钮。

```js
(async () => {
  const vs = __shadowNotionVisual;
  const hasUploadText = () => /or Ctrl\+V to paste an image/i.test(vs.dialogInfo('cover').text);
  if (!hasUploadText()) {
    const tab = vs.all().find((el) => (el.getAttribute('role') === 'tab' || el.tagName === 'BUTTON') && (el.textContent || '').trim() === 'Upload');
    if (tab) tab.click();
  }
  const ready = await vs.waitFor(() => vs.dialogInfo('cover').exists && hasUploadText(), 2500);
  if (!ready) return { ok: false, step: 'cover-upload-tab', dialog: vs.dialogInfo('cover') };
  return vs.paste('cover');
})()
```

4. 等约 1–2 秒，确认 `img.notion-page-cover.src` 含 `attachment:` 且 `naturalWidth=1500` / `naturalHeight=600`（旧随机图 src 已变）。**不要用截图或全量检查去证明审美**；把用户需要看的页顶封面与图册位置告诉用户，由用户肉眼确认。
5. 图册显示（只有在数据库页面/图册需要封面时才做）：在浏览器打开该数据库的 Gallery 视图 → `Settings → Layout → Card preview` 选 `Page cover`；一个数据库设置一次即可，已有的不要重复点。是否裁切到残词也交用户肉眼，看到问题再改母版重传。

## 失败处理

- `PAGE_HIDDEN` / `Not allowed`：不要重试 `chrome_click`、`chrome_key`、`chrome_upload`，不要调用 CUA 抢焦点；继续用 `chrome_evaluate` 和本手册的合成粘贴。
- **禁止用 `chrome_cdp Input.dispatchKeyEvent` 模拟 Ctrl+V 或盲按 Escape**：曾经在弹窗丢失后发出快捷键，把页级图标误改成了随机 Emoji；遇到问题先重新读 DOM 状态，再选择路径。需要真实键盘而页面不可聚焦时交回用户点亮标签页。
- `paste(...)` 返回 `DIALOG_NOT_FOUND` 或 `ok:false`：说明弹窗不在/已关，重新打开并确认 `Upload` 页签与提示文案后才可再贴；**不要盲目重复 paste**。
- `chrome_evaluate` 超时：页面操作可能已生效；先用新的简单 `chrome_evaluate` 读弹窗/`img`/`icon` 状态，禁止直接重放整段上传。
- 误把图片贴进正文或属性块：立即用 `notion-update-page` 的 `replace_content` 清掉误入图片并 `notion-fetch` 回读为 `<blank-page>`；不要再用键盘去删。
- 如果把随机 Emoji 当成了图标：重新打开 `Change page icon`，切 Upload 页签并 `vs.paste('icon')` 覆盖正确图标；不要声称旧图标已删历史。
- MCP `MCP OAuth request failed` 是传输层瞬时问题，与浏览器上传无关：稍后重试 `notion-fetch`/`notion-query-data-sources`；不要因此改走浏览器建页。
- 图标/封面的可见性结论交用户。助手只确认附件落盘（icon 的新 attachment、cover 的新 `img` src）与正文无污染；用户没看时，不替用户写「已目视通过」。

## 最短顺序

1. `chrome_evaluate` 装 `scripts/render-visuals.js`；
2. `__shadowNotionVisual.prepare(card)`；
3. 点 `Add/Change page icon` → Upload 页签 → `paste('icon')` → 预览 → `Save` → 关掉可能残留的 Emoji 弹窗；
4. `Add cover`（或已有封面）→ hover cover → `Update the page cover image` → Upload 页签 → `paste('cover')` → 等 1–2 秒自动保存；
5. `notion-fetch` 核 icon；浏览器读 `img.notion-page-cover.src` 核 cover；把用户该看的页顶封面和图册告诉用户。

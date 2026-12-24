# 渲染方式：ascii

用纯文本字符在 Markdown 代码块里画图，无需图形渲染器；适合 README、终端、聊天、MR 描述，或快速草图。

## 何时用
- 图表要能直接贴进纯文本环境、不依赖图片查看。
- 结构简单（≤ 12 个节点）或作为方案讨论草稿（可配合 drawio 终稿）。

## 语法规范
- 用 ```` ```text ```` 或 ```` ``` ```` 代码块包裹；一图一块。
- 框线字符集二选一，同一图内不混用：
  - Unicode：`┌─┐ │ └┘ ├┤ ┬┴ ┼ ▶ ◀ ▼ ▲`
  - 纯 ASCII：`+--+ | + + +`、`->`、`<-`、`v`、`^`
- 宽度 ≤ 80 列（超宽图表拆块或缩短文案）；中文按 2 列宽计算；框内左右各留 1 空格 padding；同行对齐后再逐行核对宽度。
- 节点文案 ≤ 框宽 - 2；需要代码/字段高亮时用 `[ ]` 或反引号在代码块外说明，块内保持等宽对齐优先。

## 常用图例
- 流程图 / 状态机：节点框 + 箭头 + `[条件]` 标签，拒绝/回退画在侧边或另起一行：

```text
[ 用户点击分享 ] --> { 流式中? } --(是)--> [ rejected: toast ]
                          | (否)
                          v
                    [ 多选分享模式 ] --> [ POST /api/share/save ] --> (200) [ 成功 shareId ]
                          | (失败)
                          v
                    [ 错误提示，可重试 ]
```

- 分层架构 / 模块依赖（自上而下）：

```text
[ Page: HomePc / pc.vue ]
        | 渲染
        v
[ ChatList ] --> [ AnswerBox ] [ EvaluationBox ]
        | mixin
        v
[ home-chat.js ] --SSE--> [ client.js ] --SSE--> [ @kye/agent-sdk ]
```
- 时序图（列对齐生命线）：

```text
用户        HomePc         client.js      API
 |--- 发送问题 ---> |              |
 |                  |-- runAgent ->|
 |                  |<- CUSTOM kye_assistant_message --|
 |                  |-- syncLocalMessageIds({messageId})
 |--- 多选分享 ---> |              |
 |                  |-- shareMessagesToKs -----------> |
 |                  |-- GET /api/sessions/{id}/messages ->|
```

## ASCII 变体
- `box`（Unicode 框线）、`minimal`（只用箭头与文本，不画框）、`ascii`（纯 ASCII 字符，兼容性最高）。选哪种风格遵循用户指定；未指定时默认 `box`。

## 核验
- 逐行核对中文/ASCII 混排宽度、框线闭合与对齐；确定没有折行错位后再交付。

# v12 实战证据档（2026-11-07 · 某文学改编长片 v12，全部踩过）

本文件是 `shadow-dev-video` 技能的证据层，按需加载。每条 = 坑 → 实测 → 规则；正文 SKILL.md 只留规则与指向本文件的指针。

## dispatch-ref（派发必须带 --ref）

`gh workflow run` 不带 `--ref <branch>` 就跑默认分支 main。v12 因此在 main 的旧 manifest 上渲出一支 245s / 38 镜的废片。规则：派发必须带 `--ref <branch>`。

## zombie-chrome（本机不渲，第一铁律）

本机 8 核 / 16GB 集显跑不动 Remotion。本地起渲染残留 88 个 chrome-headless 僵尸进程，其中一条跑了 2h50m 占 82% CPU，导致后续抽帧全部 SIGSEGV。规则：渲染只在 GitHub Actions；万一用户明确要求本地跑，先清场——`lsof -ti :3211 | xargs kill -9`、`pkill -f chrome-headless-shell`、`pkill -f puppeteer_dev_chrome_profile`。

## frame-local（帧号只用局部）

Sequence 挂载后 useCurrentFrame 已是局部帧；v12 再减幕起点，六幕动画全军覆没。规则：镜内动画 `frame - shotStart`，禁止再减幕起点。

## duration-in-frames（装配层根时长陷阱）

`useVideoConfig().durationInFrames` 在装配层是根时长（如 9060）不是镜长；任何拿它算推进进度的组件装进序列后推拉近乎静止（1.000→1.002）。v12 有 21 镜中招，且从上一版一直带着。规则：镜内一律用显式传入 `total` + `frame` 的 `ShotScene/ShotSlide`。

## input-range（淡变窗必须自适应）

写死淡入淡出窗 `[from, from+10, to-12, to]` 遇到短于 22f 的元素变成 `[132,142,138,150]` → `interpolate` 抛 `inputRange must be strictly monotonically increasing` → 该镜三次重试全败 → 整片拼不出。规则：淡变窗按实际时长自适应，并留 ≥1f 满亮度。

## narration-drift（旁白按镜铺，不按幕铺）

每幕从幕起点 +0.5s 顺序排、排到幕尾就停：句子逐幕漂移（实测最重 −16.17s）、幕尾空 4–13s、部分镜全静音、另一些镜凭空多句。规则：先建行→镜映射（分镜字幕列逐字文案，`／` 分隔；字符串匹配为主，不中的按顺序 + 幕归属就近判定并登记），再镜内顺序排（首句 +0.6s、句间 0.35s、末句 ≤ 镜尾 −0.25s；塞不下压气口 → 溢出到下一镜并报告）。

## agent-parallel（多 agent 分工）

agent 在本机起渲染会把机器堵死，全员抽帧 SIGSEGV。规则：按幕切片（如 A1–A4 / A5–A8），一镜一文件、零共享状态，禁止任何 agent 在本机起渲染；Lead 统一提交，提交前 `git status` 核对是否混入二进制/隐私文件。

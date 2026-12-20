# Android 图形渲染架构 · 深度课程

同一个 GitHub Pages 站点上有两套课程：

- **深度课程（17 模块 / 173 章）** —— 总纲页：https://klkjjhjkhjhg.github.io/android-graphics-course/courses/
- **M0 legacy 课程（17 节 / 7 张可交互图）** —— 站点首页：https://klkjjhjkhjhg.github.io/android-graphics-course/

首页顶部有一条导航条（站点名 · 深度课程总纲 · 全部课程下拉），任意页面都能回到这两套课程。

## 深度课程 · 模块直达

| 模块 | 标题 | 章数 | 页面 |
|---|---|---|---|
| M01 | Android 系统架构基础 | 13 | [`courses/m01-system-basics/`](courses/m01-system-basics/) |
| M02 | 进程与线程 | 10 | [`courses/m02-process-thread/`](courses/m02-process-thread/) |
| M03 | Java 侧对象模型：View 树到 RenderNode | 12 | [`courses/m03-java-objects/`](courses/m03-java-objects/) |
| M04 | Java→Native 交接 | 4 | [`courses/m04-render-proxy/`](courses/m04-render-proxy/) |
| M05 | HWUI | 13 | [`courses/m05-hwui/`](courses/m05-hwui/) |
| M06 | Skia（整个架构与能力 + GPU 后端 + 性能机制） | 21 | [`courses/m06-skia/`](courses/m06-skia/) |
| M07 | 色彩管理与 HDR | 10 | [`courses/m07-color-hdr/`](courses/m07-color-hdr/) |
| M08 | 内存与 Buffer | 11 | [`courses/m08-buffer/`](courses/m08-buffer/) |
| M09 | SurfaceFlinger | 11 | [`courses/m09-surfaceflinger/`](courses/m09-surfaceflinger/) |
| M10 | HWC 与 fence | 11 | [`courses/m10-hwc-fence/`](courses/m10-hwc-fence/) |
| M11 | 窗口与 Surface | 11 | [`courses/m11-window/`](courses/m11-window/) |
| M12 | 帧调度与动画 | 10 | [`courses/m12-frame-scheduling/`](courses/m12-frame-scheduling/) |
| M13 | 输入 | 10 | [`courses/m13-input/`](courses/m13-input/) |
| M14 | 性能分析与归因 | 10 | [`courses/m14-performance-attribution/`](courses/m14-performance-attribution/) |
| M15 | 实战 | 8 | [`courses/m15-practice/`](courses/m15-practice/) |
| M16 | Vulkan 与 App 渲染路径 | 5 | [`courses/m16-vulkan-app-path/`](courses/m16-vulkan-app-path/) |
| M17 | Display Pipeline 与可变刷新 | 3 | [`courses/m17-display-pipeline/`](courses/m17-display-pipeline/) |

每章固定六块：结论 / 为什么 / 调用链 / 数据结构 / 三段式误解 / 动手观测；章内 `文件:行号` 锚点全部对照
`android-16.0.0_r1` 源码树校验，配图由正文自己的调用链锚点生成（节点可点开看源码位置）。
课程进度与未决项见 [`courses/index.html`](courses/index.html)。

## 目录结构

| | |
|---|---|
| `index.html` | M0 legacy 课程页（17 节），正文**未改动**，只在 `<body>` 顶部加了一条导航（`site-nav`） |
| `courses/index.html` | 深度课程总纲：模块树 + 34 个词条索引 + 进度清单 |
| `courses/<mid>/index.html` | 每模块一页，章为页内锚点，如 `courses/m09-surfaceflinger/index.html#m09-c07` |
| `README.md` | 本文件 |

## 源码与构建

本仓库只放**构建好的 HTML 发布件**。源码工作区是私有仓库
[`klkjjhjkhjhg/course-deck`](https://github.com/klkjjhjkhjhg/course-deck)（设计层 `docs/design/`、章表 `spec/`、
正文零件与锚点表 `courses/<mid>/src/`、门禁工具 `tools/`）。流程：改源码 → 跑全部门禁（结构 / 密度 / 调用链 /
锚点 / 来源 / 页面 16 项）→ `tools/publish_public.py` 复制到本仓库 `courses/` → 提交推送。

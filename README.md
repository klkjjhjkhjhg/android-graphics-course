# Android 图形渲染架构 · 深度课程

一节自包含的 HTML 课程：**17 节 / 7 张可交互架构图 / 49 条源码锚点**，
讲清「一次绘制从 UI 线程走到屏幕」的全过程。

**在线阅读**：https://klkjjhjkhjhg.github.io/android-graphics-course/

| | |
|---|---|
| `index.html` | 课程本体 —— 单文件、零外部依赖、离线可看 |
| 源码所在 | [`klkjjhjkhjhg/aosp-graphics-roadmap`](https://github.com/klkjjhjkhjhg/aosp-graphics-roadmap) 的 `lessons/graphics-course/`（课程 spec + 7 张图数据 + 锚点表），那边可改可重建 |
| 视觉评估 | 同一仓库的 `docs/graphics-course-visual-review.md` |

课程里每一条技术说法都对应一个 `文件:行号`，行号对着本地 AOSP 源码树
（`android-16.0.0_r1`）校验过 —— 换一份源码树时课程会告诉你哪些说法失效了。

本仓库只放**发布用的构建产物**，改动请到上面那个源码仓库进行。

## 新课程：Android 图形渲染架构 · 深度课程（16 模块 / 165 章，进行中）

| | |
|---|---|
| 总纲页 | [`courses/index.html`](courses/index.html) —— 模块树 + 概念索引（34 词条）+ 进度清单 |
| 已发布模块 | M1–M15，共 165 章；每模块一页，章为页内锚点，如 `courses/m09-surfaceflinger/index.html#m09-c07` |
| 每章结构 | 结论 / 为什么 / 调用链 / 数据结构 / 三段式误解 / 动手观测，全部锚点按 `文件:行号` 对 `android-16.0.0_r1` 校验 |
| 构建 | 私有工作区构建并过门禁后，把发布件推到本仓库 `courses/`（本仓库只放发布件） |

根目录 `index.html` 是已发布的 M0 legacy 课程页（17 节），**保持原样、URL 不变**；
新课程在 `courses/` 下，两者互不影响。

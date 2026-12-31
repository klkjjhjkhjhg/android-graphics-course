# Android 图形架构与渲染技术

**[开始或继续学习](https://klkjjhjkhjhg.github.io/android-graphics-course/)** · [学习路径](https://klkjjhjkhjhg.github.io/android-graphics-course/#sequence) · [检索 173 章](https://klkjjhjkhjhg.github.io/android-graphics-course/courses/#library)

[三种知识地图](https://klkjjhjkhjhg.github.io/android-graphics-course/#atlas) · [课程设计与学习深度](CURRICULUM.md) · Android 框架、现代渲染、移动 GPU、图形 API、资源同步与显示。重点训练读调用链、识别硬件边界和解释抓帧证据的能力。

第一次打开请从[全景十讲](https://klkjjhjkhjhg.github.io/android-graphics-course/#sequence)开始。每讲沿同一问题对照实现，图下可回查原章与依据。之后可以从任意领域查图，或继续 Android 框架八讲。

学习 Android 框架，建议从[一帧的架构地图](https://klkjjhjkhjhg.github.io/android-graphics-course/#map/8/0)或[第一讲](https://klkjjhjkhjhg.github.io/android-graphics-course/#theory/1)开始。八讲用同一次下拉解释输入、渲染、缓冲交接和显示。每讲沿三个概念解释主图与对照图。课后再做会诊或查看模块导读和深度章节。浏览不计进度。

[旧版 17 节交互总览](legacy.html) · [模块与术语表](courses/catalog.html)

[跨模块精读](https://klkjjhjkhjhg.github.io/android-graphics-course/courses/#paths) 从 173 章中选出 35 章，用一次下拉串联通信、渲染与显示。[Perfetto 实验室](https://klkjjhjkhjhg.github.io/android-graphics-course/labs/) 提供公开 trace、SQL 和盲测练习。

设计参考包括 [Android Basics 的分路径学习和测验](https://developer.android.com/courses/android-basics-compose/course) 与 [Mermaid 时序图技能的参与者和范围约定](https://www.skills.sh/naykel76/skills-and-guidelines/mermaid-diagram)。本站用本地 SVG 和 HTML 绘制。技术参考包括 [Binder](https://source.android.com/docs/core/architecture/ipc/binder-overview)、[图形架构](https://source.android.com/docs/core/graphics)、[同步框架](https://source.android.com/docs/core/graphics/sync) 和 [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline)。

## 课程改版

[教学目标与知识范围](CURRICULUM.md) · [阶段进度、发布与验收](ROADMAP.md)。课程统一阅读路径，围绕同一个场景解释机制的起因、实现差异与验证方法。下文以当前已发布功能为准。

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

## 个人学习记录

打开[我的记录](https://klkjjhjkhjhg.github.io/android-graphics-course/#records)查看全景十讲、118 节专题、Android 八讲、24 个概念、173 章的独立统计。只计入“已理解”和“已掌握”。旧版显式完成的讲次与章节沿用“已理解”。浏览、滚动、写笔记均不改变学习状态。选择非初始状态会记录所在位置，也可以单独点“记到这里”。复习由学习者自行安排。

在概念、讲次或深度章节打开笔记，选中文字可添加摘录批注，图下可按图号批注。记录保存在当前浏览器。共享电脑和同源页面可访问本地存储，不要写入凭据或敏感工作资料。只有仓库所有者能用自己的细粒度令牌手动同步到指定私有仓库。只授权该仓库 Contents 读写。令牌不写入本地存储。同步按状态、位置、笔记分别合并，冲突须手动选择。草稿、会诊和短导读记录只保留本地。同步文件上限 950000 字节，私有仓库会保留提交历史。

运行 `node atlas/test_records.cjs` 可用模拟 GitHub 接口测试进度、批注和两端合并，不需要真实令牌。

## 八讲理论主线

从[一次下拉](https://klkjjhjkhjhg.github.io/android-graphics-course/#theory/1)开始。全景 → 输入 → 界面 → 线程 → 渲染 → 缓冲 → 显示 → 串联。每讲三个概念，每个概念通过两张图比较机制。主页按手动设置的书签或状态续学，历史双时长链接与旧记录可继续使用。每讲末尾可选做复核。

在 `atlas/overview.txt` 维护十讲内容与图号对，`atlas/comparisons.txt` 维护讲首双路径、读图提示、证据与讲间衔接，`atlas/comparison_art.py` 生成每讲的两幅对照图，`atlas/connections.txt` 维护讲末关系图，构建时生成 `atlas/reading-data.js`。`atlas/dependencies.txt` 为每个专题指定一个前置知识和一个延伸问题，构建时检查所有前置链能回到全景。跨课查阅可从标题下返回原问题。

在 `atlas/theory.txt` 维护讲次衔接、概念和引用章号。构建脚本从章节提取图、机制说明和复核答案到 `atlas/theory-data.js`。更新章节或图示样式后重新构建。

## 学后复核

[架构地图](https://klkjjhjkhjhg.github.io/android-graphics-course/#map) 可切换职责、通信、数据、同步，点击节点查阅模块。首页可选 [SystemUI 等待](https://klkjjhjkhjhg.github.io/android-graphics-course/#session/0)、[Vulkan 同步](https://klkjjhjkhjhg.github.io/android-graphics-course/#session/1) 或 [双图层会诊](https://klkjjhjkhjhg.github.io/android-graphics-course/#session/2)。前两项为示意，第三项引用实验室公开记录。每项先预测、播放或单步查看证据、复述。接着比较变式并交接证据。进度与笔记存储在当前浏览器，不上传。

## 可操作的原理图

- [缓冲依赖](https://klkjjhjkhjhg.github.io/android-graphics-course/#read/T02/model) 固定显示读者，只移动录屏结束时刻。
- [分块读取](https://klkjjhjkhjhg.github.io/android-graphics-course/#read/T05/model) 保持输出点不动，对比同位置读取与跨块的邻域采样。
- [玻璃卡片](https://klkjjhjkhjhg.github.io/android-graphics-course/#read/T10/model) 拖动背景白线，分辨混合、模糊和坐标偏移。

示意由 `atlas/experiments.js` 在浏览器中绘制。控件不改变进度，图号可用于笔记回跳。运行 `node atlas/test_experiments.cjs` 检查这三个例子。

## 读图与复查

图题上方标明机制示意、示例数据、公式计算或公开样本。点击图中元素或“分步看”可沿说明核对，点“放大”可展开细节。图中数值仅在标明的前提下有效。

[公开样本如何解释一帧](https://klkjjhjkhjhg.github.io/android-graphics-course/#read/T09/trace)从同一个应用帧编号追到两次显示。比较工作完成和实际呈现的时间，再沿线程图核对重叠区间。[I10](https://klkjjhjkhjhg.github.io/android-graphics-course/#read/I10/trace) 可从性能分析角度返回同一例子。检索批注正文或图号可以打开对应图示。

[正向追踪](https://klkjjhjkhjhg.github.io/android-graphics-course/courses/m14-performance-attribution/#m14-c08)从同一个 surface token 出发，[反查显示](https://klkjjhjkhjhg.github.io/android-graphics-course/courses/m15-practice/#m15-c07)按 display token 并列保留每个输入。[实验室的三条线程轨迹](https://klkjjhjkhjhg.github.io/android-graphics-course/labs/#lab-threads)按相同观察窗口裁剪。样本来自 Perfetto 公开测试数据，无法代表某台手机的性能。

## 维护课程

- `atlas/world.js` 为每章指定主要领域，按原始章号排列，保持链接与记录稳定。
- 在 `atlas/studio.js` 维护地图与案例，在 `atlas/routes.js` 维护精读顺序。精读使用 `?study=35`，普通章节保留原链接。
- 已安装 Playwright 和 Chromium 时运行 `node atlas/test_studio.cjs`，检查两种屏宽上的任务、地图与精读跳转。

- 在 `atlas/lessons.txt` 编辑 23 节导读，每节依次写编号与标题、图示、图题、图注、正文、自测、关联章节。编号从 00 开始，与旧链接和手动完成状态一致。`ref` 共用深读插图，`routes` 使用可跳转的通信路径图。在 `atlas/chapters/mXX.txt` 编辑章节。`atlas/chapter_paths.txt` 为每章指定一条读图提示、回查专题和一个会改变判断的后续问题，保留原模块顺序和图号。每章依次写标题、结论、图示、图注、两段机制说明、自测、实验、源码和关联入口，以空行分章。
- `atlas/modules.json` 指定模块内学习顺序。保留原章号供旧书签定位。图题在 `atlas/figure_titles.txt`，图示由 `atlas/diagrams.py` 选择通用布局或 `atlas/plates.py` 中的专用绘图函数。
- 使用 Python 3.10+ 运行 `python -X utf8 atlas/build.py` 生成模块页面和索引，再用 `python -X utf8 atlas/build.py --check` 检查一致性。如有本地 Android 16 源码树，可追加 `--aosp 路径` 校验引文。
- 站点直接发布仓库根目录。提交修改时包含生成的 `courses/m*/index.html` 和 `atlas/index.js`。还须提交受影响的 `atlas/lessons.js`、`atlas/theory-data.js` 与 `labs/threads*.svg`。
- 运行 `python -X utf8 atlas/check_links.py` 与 `node atlas/test_figures.cjs` 检查导航、分步阅读和五种屏宽下的图文边界。`node atlas/test_trace.cjs` 验证轨迹图、搜索、多个图号的批注回跳与浏览状态。
- 构建直接读取 `atlas/sample-a.json`，无需联网。核验时用实验室链接中的原始文件和 Trace Processor v49.0，运行 `python -X utf8 atlas/trace_data.py <处理器路径> <样本A> <样本B>`。脚本复跑 `labs/queries.sql`，只接受指定公开样本。换版本时行号可能改变。

## 源码与适用范围

源码定位以 `android-16.0.0_r1` 为基准。`atlas/source-map.json` 中的短引文归原作者所有，原文件和许可见各章链接、[AOSP 许可说明](https://source.android.com/docs/setup/about/licenses)与 [Skia LICENSE](https://skia.googlesource.com/skia/+/main/LICENSE)。设备实现、配置和运行路径需另行验证。另见 [Binder 线程模型](https://source.android.com/docs/core/architecture/ipc/binder-threading)、[利用率钳制](https://docs.kernel.org/scheduler/sched-util-clamp.html) 与 [Vulkan 呈现信号量复用](https://docs.vulkan.org/guide/latest/swapchain_semaphore_reuse.html)。

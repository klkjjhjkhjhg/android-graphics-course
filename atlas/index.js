const modules = [
  [
    "m01-system-basics",
    "Android 系统架构基础",
    {
      "m01-c01": "Android 进程全景：init / zygote / system_server / app",
      "m01-c02": "init 与属性系统：系统怎么被配置起来的",
      "m01-c03": "Zygote 与 fork：App 进程怎么来的",
      "m01-c04": "system_server：AMS / WMS / PowerManager 的容器",
      "m01-c05": "Binder：驱动、ServiceManager、客户端/服务端",
      "m01-c06": "Parcel：Binder 传参的编解码",
      "m01-c07": "HIDL / AIDL / HAL 三个词的准确区别",
      "m01-c08": "Java 框架层 ↔ Native：JNI 在体系里的位置",
      "m01-c09": "Looper / Handler / MessageQueue：线程内的事件循环（A16 三实现）",
      "m01-c10": "fd 与跨进程 fd 传递",
      "m01-c11": "时钟：monotonic vs realtime，vsync 与 fence 的时间戳语义",
      "m01-c12": "图形栈在这个体系中的位置图",
      "m01-c13": "SELinux 与权限对渲染的影响（概览）"
    }
  ],
  [
    "m02-process-thread",
    "进程与线程",
    {
      "m02-c01": "进程与线程的基本模型",
      "m02-c02": "Android 进程层级与优先级",
      "m02-c03": "线程创建与调度：Thread / Executor / HandlerThread",
      "m02-c04": "线程优先级、nice、uclamp 与 cgroup（A16）",
      "m02-c05": "主线程与 RenderThread 的分工（预备）",
      "m02-c06": "SurfaceFlinger 独立进程：其线程模型",
      "m02-c07": "Binder 线程与跨进程调度",
      "m02-c08": "跨进程调用的代价：往返、序列化、阻塞与超时",
      "m02-c09": "线程安全与锁：进程内/跨线程的同步手段",
      "m02-c10": "进程/线程与图形栈的全景对照表"
    }
  ],
  [
    "m03-java-objects",
    "Java 侧对象模型：View 树到 RenderNode",
    {
      "m03-c01": "View 树与 ViewRoot：从 `setText` 到第一次遍历",
      "m03-c02": "invalidate 与脏区：`invalidateChild` → `invalidateChildInParent` → `ViewRootImpl`",
      "m03-c03": "调度遍历：`requestLayout` / `scheduleTraversals` / `CALLBACK_TRAVERSAL`（不是每帧都跑）",
      "m03-c04": "measure：MeasureSpec 传递规则、`View.measure`/`ViewGroup.onMeasure`、AT_MOST/EXACTLY",
      "m03-c05": "layout：`layout()` / `onLayout()`、边界与偏移",
      "m03-c06": "draw 与 `dispatchDraw`：draw 阶段的脏区重叠判断",
      "m03-c07": "硬件加速开启：RenderNode 从 View 树创建、`RenderProperties`",
      "m03-c08": "RenderNode 树：属性双缓冲、`syncDisplayList`、`RecordingDisplayList`",
      "m03-c09": "DisplayList 记录：`CanvasOpBuffer` / `SkiaDisplayListWrapper`",
      "m03-c10": "RenderNode 的生命周期：树更新、脏节点、可见性",
      "m03-c11": "到 HWUI 的交接点（不展开，留给 M4）",
      "m03-c12": "【概念章】Force Dark / Stretch effect / Hole punching 对 View 树的影响"
    }
  ],
  [
    "m04-render-proxy",
    "Java→Native 交接",
    {
      "m04-c01": "RenderProxy：UI 线程到 RenderThread 的通道",
      "m04-c02": "DrawFrameTask：一帧的任务与幂等",
      "m04-c03": "双缓冲属性：UI 线程与 RenderThread 并发而不加锁",
      "m04-c04": "同步点：什么时候必须等（sync/traversal）"
    }
  ],
  [
    "m05-hwui",
    "HWUI",
    {
      "m05-c01": "HWUI 在图形栈中的位置",
      "m05-c02": "渲染后端选择（RenderPipelineType：SkiaGL / SkiaVulkan / SkiaCpu）",
      "m05-c03": "IRenderPipeline 接口：两个实现的契约",
      "m05-c04": "RenderNode 树到绘制命令的转换（HWUI 侧）",
      "m05-c05": "RenderThread 渲染循环（与 M4 的分工）",
      "m05-c06": "图层与 offscreen layer（layer 促进）",
      "m05-c07": "缓冲与 CanvasContext 提交（交 M8 深入）",
      "m05-c08": "缓存与 GPU 内存（预算方向，深入 M6）",
      "m05-c09": "效果与 blur / mask / 路径（HWUI 效果层）",
      "m05-c10": "文本与字形（HWUI 侧，Skia 深入 M6）",
      "m05-c11": "色彩模式在 HWUI（方向，深入 M7）",
      "m05-c12": "跳帧与绘制停滞（方向，深入 M6）",
      "m05-c13": "HWUI 边界与演进（OOPR 等方向）"
    }
  ],
  [
    "m06-skia",
    "Skia",
    {
      "m06-c01": "Skia 的分层：core / gpu / effects / modules，依赖方向",
      "m06-c02": "三类 canvas：raster / picture / gpu",
      "m06-c03": "记录侧：`SkCanvas` 的绘制命令、`SkPicture`、`SkDisplayList`、`SkRecord`",
      "m06-c04": "回放侧：`SkPicture::playback` 与 GPU 路径差异",
      "m06-c05": "离屏与延迟：`SkDeferredDisplayList`（OOP 录制，HWUI 相关）",
      "m06-c06": "GPU 上下文：`GrDirectContext` / `GrRecordingContext` / `GrDrawingManager`",
      "m06-c07": "Ganesh 架构：`GrOp` / `GrDrawOp` / `GrPipeline` / `GrRenderer`",
      "m06-c08": "Ganesh 的 draw 流程：op 合并、排序、flush",
      "m06-c09": "Graphite 架构：Dawn 后端、Recorder/Program/Device",
      "m06-c10": "HWUI 用哪个后端：事实核查与原因边界",
      "m06-c11": "EGL 架构：egl_connection_t、`EGL_ANDROID_native_fence_sync`/`EGL_ANDROID_presentation_time`、`debug.gles.layers`、blob cache",
      "m06-c12": "shader/program 缓存：`EGL_ANDROID_blob_cache`、MultifileBlobCache、BlobCache",
      "m06-c13": "Vulkan on Android：驱动加载、ABP baseline profiles、`VK_KHR_swapchain`→BufferQueue、`VK_GOOGLE_display_timing`、pre-transform、pixel snap",
      "m06-c14": "GPU 资源与缓存：scratch/unique、`GrSurfaceContext`、预算（1080×2400×48≈124MB、后台 50%、extremelowram→20）",
      "m06-c15": "Damage tracking / buffer age / 部分重绘：age 0/1/2/N、`DamageAccumulator` 传播",
      "m06-c16": "跳帧原因：`DrawingOff` / `ContextIsStopped` / `NothingToDraw` / `NoOutputTarget` / `NoBuffer` / `AlreadyDrawn`",
      "m06-c17": "能力清单与边界：路径/文字/图像/shader/color filter/blend/mask filter/path effect；哪些内部是“知道存在就够”",
      "m06-c18": "演进方向：OOPR（`SkiaIpcPipeline`，A16 树内无）、Threaded RenderEngine、Display LUTs/HDR tone mapping、modeset 状态机、Graphite 进 SF（核实版本）",
      "m06-c19": "Vulkan swapchain：`VK_KHR_swapchain` 镜像怎么落到 BufferQueue",
      "m06-c20": "Vulkan display timing：`VK_GOOGLE_display_timing` 与 FrameTimeline 的 presentTime",
      "m06-c21": "Vulkan 的 pre-transform 与 pixel snap：buffer 尺寸、display 变换与像素对齐"
    }
  ],
  [
    "m07-color-hdr",
    "色彩管理与 HDR",
    {
      "m07-c01": "色彩空间基础：sRGB / P3 / BT2020，linear vs encoded",
      "m07-c02": "HWUI 的 color mode：`libs/hwui/ColorMode.h`，Default/HTN/Extended 的差异",
      "m07-c03": "Skia 的 `SkColorSpace` 与色图：`libs/renderengine/skia/ColorSpaces.cpp`",
      "m07-c04": "BufferQueue 的 Dataspace：像素带着色彩信息流转",
      "m07-c05": "SF 色彩管理：跨 layer 色域转换",
      "m07-c06": "HWC 侧：layer dataspace、display gamut、panel 能力",
      "m07-c07": "HDR：`HdrMetadata` / `HdrCapabilities`、tone mapping、Display LUTs",
      "m07-c08": "坑：`EGL_GL_COLORSPACE_LINEAR_KHR` 在 Default 模式下不代表线性光",
      "m07-c09": "Dataspace 的协商与 HdrMetadata 的结构",
      "m07-c10": "Tone mapping 与 Display LUT 的实际路径"
    }
  ],
  [
    "m08-buffer",
    "内存与 Buffer",
    {
      "m08-c01": "BufferQueue 状态机：多缓冲/槽位、async vs sync",
      "m08-c02": "GraphicBuffer 与 AHardwareBuffer",
      "m08-c03": "Gralloc 的 AOSP 侧契约：allocator / mapper 接口",
      "m08-c04": "生产者/消费者 API：dequeue / queue / cancel 与 fence",
      "m08-c05": "BLASTBufferQueue（A15+：生产/消费端在 client）",
      "m08-c06": "背压与多缓冲：为什么不会撕裂、如何卡",
      "m08-c07": "三把 fence 在流转中的角色（acquire / release / present）",
      "m08-c08": "跨进程零拷贝：fd 传递与内存共享",
      "m08-c09": "内存回收与释放：release / use-after-free 边界",
      "m08-c10": "Buffer 在图形栈中的全景（与 M9/M10 衔接）",
      "m08-c11": "Gralloc 分配协商：usage / format / 对齐 / buffer 数量"
    }
  ],
  [
    "m09-surfaceflinger",
    "SurfaceFlinger",
    {
      "m09-c01": "SF 架构与进程/线程模型",
      "m09-c02": "Layer 与 LayerStack",
      "m09-c03": "CompositionEngine：合成管线",
      "m09-c04": "合成策略（GPU / 混合 / HWC）",
      "m09-c05": "RenderEngine（Skia）与客户端合成",
      "m09-c06": "Graphite 在 SF：需核实 A16 是否启用",
      "m09-c07": "帧调度与 vsync 处理（与 M12 衔接）",
      "m09-c08": "显示与 HDR 输出（方向，深入 M7/M10）",
      "m09-c09": "性能与内存（预算/丢帧）",
      "m09-c10": "SF 与应用的交互（Binder 接口、事务）",
      "m09-c11": "SF 边界与演进（Threaded RenderEngine 等）"
    }
  ],
  [
    "m10-hwc-fence",
    "HWC 与 fence",
    {
      "m10-c01": "HWC 接口：AIDL/HAL 结构与合约",
      "m10-c02": "HWComposer 与 Composer HAL（AIDL 实现）",
      "m10-c03": "合成类型与硬件平面（何时 fallback 到 GPU）",
      "m10-c04": "Fence：HWC 侧 present/release 产生与等待",
      "m10-c05": "模式切换（modeset）与状态机",
      "m10-c06": "颜色/色域在 HWC（方向，深入 M7）",
      "m10-c07": "厂商实现与责任边界（接口 owner 视角）",
      "m10-c08": "错误/回退/超时处理",
      "m10-c09": "与 Display/DRM 的边界（DRM 不在树）",
      "m10-c10": "HWC 性能与卡顿的归因入口（交 M14）",
      "m10-c11": "HWC 边界与演进"
    }
  ],
  [
    "m11-window",
    "窗口与 Surface",
    {
      "m11-c01": "WindowManager 与窗口生命周期",
      "m11-c02": "WindowState / 窗口属性与层级",
      "m11-c03": "可见性与输入显示/隐藏",
      "m11-c04": "SurfaceControl / Surface 创建（与 M8 衔接）",
      "m11-c05": "首帧握手（starting surface → 首帧）",
      "m11-c06": "窗口动画/过渡（方向）",
      "m11-c07": "多窗口/分屏/上下文窗口",
      "m11-c08": "显示与尺寸/旋转（方向，M7/M12 衔接）",
      "m11-c09": "令牌/权限/安全（与 M1 衔接）",
      "m11-c10": "窗口性能与首帧卡顿（交 M14）",
      "m11-c11": "窗口与图形栈的边界"
    }
  ],
  [
    "m12-frame-scheduling",
    "帧调度与动画",
    {
      "m12-c01": "Choreographer：与 vsync 的绑定",
      "m12-c02": "vsync 来源与分发（app/SF offset）",
      "m12-c03": "帧回调与动画时间（frameTimeNanos）",
      "m12-c04": "渲染 ahead / 管线加深",
      "m12-c05": "动画系统：ValueAnimator/属性动画与 Choreographer",
      "m12-c06": "高刷与分帧（60/90/120、可除以整）",
      "m12-c07": "掉帧与 jank 的初步判读（深入 M14）",
      "m12-c08": "批处理/调度策略（为什么不是每帧都干活）",
      "m12-c09": "帧调度与功耗/电池（方向）",
      "m12-c10": "调度边界与演进"
    }
  ],
  [
    "m13-input",
    "输入",
    {
      "m13-c01": "InputFlinger 架构与线程",
      "m13-c02": "输入事件从内核/设备到 App（Dispatcher/注入）",
      "m13-c03": "输入消费者与 View 事件分发",
      "m13-c04": "触摸滑动与递归/分发规则",
      "m13-c05": "输入事件的丢弃/合并/超时",
      "m13-c06": "输入与渲染的衔接（invalidate/measure → M3）",
      "m13-c07": "输入延迟的构成（端到端）",
      "m13-c08": "多点/手势与系统手势",
      "m13-c09": "输入性能与卡顿（交 M14）",
      "m13-c10": "输入边界与演进"
    }
  ],
  [
    "m14-performance-attribution",
    "性能分析与归因",
    {
      "m14-c01": "帧与刷新：60/90/120 名义间隔 vs 实际产出帧数",
      "m14-c02": "Choreographer 与 vsync：app +2ms / SF +6ms offset（特定设备口径），90Hz 时 app 仅 10ms",
      "m14-c03": "FrameTimeline：Expected vs Actual 两条时间线、色编码",
      "m14-c04": "jank 分类：App-side jank vs SurfaceFlinger jank（第一分支）",
      "m14-c05": "线程与调度：MainThread / RenderThread；RenderThread 是CPU 线程",
      "m14-c06": "Buffer 侧指标：App-side QueuedBuffer、SF-side BufferTX、BlastBufferQueue（A15+ 端点在 client）",
      "m14-c07": "fence 正确读法：`queueBuffer` 提交 buffer+fence ≠ GPU 完成 ≠ 已显示",
      "m14-c08": "Perfetto 判读：follow doFrame/DrawFrames token，相邻 slice ≠ 同一帧",
      "m14-c09": "归因决策树：现象 → 侧（App/SF）→ 层（CPU 调度/GPU 负载/Binder 阻塞/fence 延迟/掉帧类型）→ 证据",
      "m14-c10": "报告与复现：可复现结论、如何交给 SF/HWC/驱动团队（接口 owner 视角）"
    }
  ],
  [
    "m15-practice",
    "实战",
    {
      "m15-c01": "工具总览：dumpsys / atrace / Perfetto / FrameTimeline 各能回答什么",
      "m15-c02": "场景一：App 侧卡顿的定位",
      "m15-c03": "场景二：SF 侧/合成问题的定位",
      "m15-c04": "场景三：首帧/启动慢（图形相关部分）",
      "m15-c05": "场景四：跨团队问题的定位与报告（接口 owner 视角）",
      "m15-c06": "回归与自动化：把诊断变成可复现检查",
      "m15-c07": "案例研究（需真实 trace/场景）",
      "m15-c08": "实战边界与继续深入的方向"
    }
  ],
  [
    "m16-vulkan-app-path",
    "Vulkan 与 App 渲染路径",
    {
      "m16-c01": "ANGLE：GLES 到 Vulkan 的翻译层",
      "m16-c02": "App 自建 Vulkan 路径：队列、swapchain 与 external semaphore",
      "m16-c03": "ADPF 与 game mode：帧率与调度提示",
      "m16-c04": "Graphite / Dawn 在 App 侧：现状与核实方法",
      "m16-c05": "边界清单：哪些在树、哪些只能真机确认"
    }
  ],
  [
    "m17-display-pipeline",
    "Display Pipeline 与可变刷新",
    {
      "m17-c01": "Display mode 与刷新率选择：`RefreshRateSelector` 的输入与打分",
      "m17-c02": "帧率请求怎么落地：`setFrameRate`、`FrameRateOverride` 与整除约束",
      "m17-c03": "折叠屏与多屏：display 配置变更与合成目标重建"
    }
  ]
]
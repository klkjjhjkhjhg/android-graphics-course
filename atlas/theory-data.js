const [units,concepts,figureCSS] = [
 [
  [
   "全景",
   "从手指到屏幕，一帧经过谁",
   "先把通知面板当作一张会移动的图。手指拖动时，系统要解决三个问题：谁响应手势，谁生成新内容，谁决定这一轮屏幕显示什么。接下来七讲会反复回到这三个问题。",
   "输入决定状态，渲染准备内容，合成选择内容。三段可以重叠，每一段都有自己的完成条件。",
   [
    [
     "先分清进程与角色",
     "通知栏看起来是操作系统的一部分，却有自己的界面进程 SystemUI。窗口管理服务 WMS 在 system_server 中管理窗口策略，独立的 SurfaceFlinger（SF）负责组织图层合成。三者共同完成一件事，持有的状态各不相同。",
     "对照窗口生命周期看这三个角色。窗口已经获得位置时，新尺寸的内容可能还在绘制，屏幕上仍能看到旧缓冲。",
     "0101",
     "1101"
    ],
    [
     "沿箭头读交接物",
     "窗口创建时，SystemUI 可以通过 Binder 请求系统服务。此后手指移动，输入系统沿已经建立的通道送达事件。界面需要更新时，渲染方再交付缓冲引用和同步依赖。把每个箭头上的名词读出来，就能区分控制、事件、图像这三条路。",
     "把创建阶段和运行阶段叠在一起看。服务引用和输入通道可跨多次事件复用，移动手指时无须反复查询服务。",
     "0112",
     "0105"
    ],
    [
     "把应用的一帧放回整屏",
     "面板只是屏幕的一层。同一轮显示还要考虑状态栏、壁纸等其他层。SF 与硬件合成器 HWC 协商这些层如何组合。某层可以沿用上一份内容，另一层同时呈现新内容。",
     "跟着一张旧缓冲继续走。整屏呈现和这张图何时可以重写属于不同对象，后面会用 fence 解释它们的关系。",
     "0904",
     "1004"
    ]
   ]
  ],
  [
   "输入",
   "从触摸样本到一次界面更新",
   "上一讲把输入、渲染和合成分开。现在放大第一段。手指连续移动时，设备采样、应用收到事件、屏幕刷新分属三种节奏。",
   "一串输入能被收进一次状态更新。真正交给下一段的是某个时刻的界面状态。",
   [
    [
     "从目标窗口到目标 View",
     "输入系统先确定事件应送往哪个窗口。到了 SystemUI，View 树还要在父容器与孩子之间分发。手指从通知卡片开始滑动，后续可能被负责面板展开的父容器接管。窗口目标没变，处理者却变了。",
     "在同一窗口内读 CANCEL 的含义。原控件需要清理按压状态，否则视觉上可能留下已经失效的手势反馈。",
     "1302",
     "1304"
    ],
    [
     "输入样本如何进入主线程",
     "一次 MOVE 可以携带历史位置。系统保留采样顺序，应用在某次处理机会里一次拿到多个点。于是设备采样次数、回调次数和界面更新次数可以不同。",
     "主线程还需要处理其他消息。把输入达到通道的时刻和实际执行回调的时刻分开，理解消息队列为何可能改变观察到的顺序。",
     "1305",
     "0109"
    ],
    [
     "让多次变化共用一帧",
     "应用把位移写入状态，Choreographer 按帧组织输入、动画和遍历等回调。若多次更新都发生在同一次遍历前，最后一次位置可以影响这次绘制。事件与帧之间没有固定的一一映射。",
     "同一帧内依次运行的动画回调可以共用一个逻辑时间。用实际开始时刻估算剩余预算，用帧时间保持动画进度一致。",
     "1201",
     "1203"
    ]
   ]
  ],
  [
   "界面",
   "从 View 树到可复用的绘制指令",
   "现在面板有了新的展开位置。界面系统要决定哪些尺寸、位置或内容需要更新，以及哪些工作可以留到下一帧继续用。",
   "View 描述界面，RenderNode 保存可同步的渲染状态，DisplayList 记录可回放的绘制操作。",
   [
    [
     "布局和内容更新走不同入口",
     "文字变长可能改变控件需要的宽度，因而需要重新测量或布局。仅改变文字颜色通常只影响绘制内容。两类变化都可能汇入同一次遍历，沿树找出需要做的工作。",
     "观察硬件加速路径中的标脏如何传播。View 级失效提示和最终写回窗口缓冲的像素范围分处不同层次。",
     "0303",
     "0302"
    ],
    [
     "把绘制操作记录下来",
     "绘制通知背景时，代码描述矩形、颜色和裁剪。在常见硬件加速 View 路径中，这些操作可先录入显示列表。渲染端随后回放，同一份指令能够在不同帧参与绘制。",
     "对比 HWUI 与 SkPicture 的记录器。两者都允许延迟回放，但交给调用者的对象及其生命周期不同。",
     "0309",
     "0603"
    ],
    [
     "将内容与位置分开保存",
     "一张卡片向下平移时，文字本身没有变化。RenderNode 把可变属性和记录的内容组织在一起，允许渲染端复用文字指令并应用新变换。这样省掉了重录工作，屏幕上的像素仍需更新。",
     "观察旧位置露出的背景。即使内容完全复用，损伤区域仍可能覆盖旧位置与新位置。",
     "0308",
     "0403"
    ]
   ]
  ],
  [
   "线程",
   "从 UI 线程到 RenderThread",
   "主线程已经组织好界面。下一步要让另一条线程看到一致的树状态，同时尽早放行主线程去处理下一轮输入。",
   "同步结束、提交工作和设备完成是三个时间点。一个长切片还要拆成实际运行与各类等待。",
   [
    [
     "两次边界，先跨语言再跨线程",
     "SystemUI 的 Java 调用进入 native 代码时，执行者仍可能是原主线程。直到渲染任务进入队列并由 RenderThread（RT）取走，才发生执行线程的变化。两条线程属于同一进程。",
     "看传递的句柄、节点状态和时间信息。它们让接收端继续组织绘制，无须把整幅画面作为 Java 参数传入。",
     "0401",
     "0311"
    ],
    [
     "同步一份可供回放的状态",
     "UI 线程持续修改属性，RT 需要稳定的数据才能绘制。同步阶段把待更新状态交给渲染侧。条件允许时，RT 在后续绘制结束前就能唤醒 UI，下一轮业务处理于是可以和渲染重叠。",
     "对照父节点和子节点。同步对象可只涉及属性，也可能包含新的显示列表或层更新。资源准备情况会改变等待边界。",
     "0402",
     "0504"
    ],
    [
     "沿时间轴看相邻两帧",
     "假设上一帧 RT 还在工作，下一帧 UI 已发来同步请求。新请求会排队。即使这次 UI 的计算很短，从发出请求到返回仍可能很长。读图时把上一帧的尾部一起纳入。",
     "把同一时间窗投影到线程状态。正在执行、已经就绪和等待依赖分别对应不同的耗时来源。",
     "0205",
     "1405"
    ]
   ]
  ],
  [
   "渲染",
   "从绘制指令到 GPU 工作",
   "上节结束时 RT 已经拿到了可用状态。本节沿一次面板背景绘制，区分管理一帧、组织绘制操作与让设备执行工作的三个层次。",
   "HWUI 管理渲染过程，Skia 组织绘制，具体图形后端提交设备工作。完成写入的时间可以晚于缓冲交付。",
   [
    [
     "HWUI 组织一帧",
     "Android 硬件加速界面渲染框架 HWUI 维护节点树、目标和每帧工作。它决定哪些内容需要回放，再通过所选管线绘制。相同的 View 代码在不同进程配置下可能经过不同后端。",
     "追踪后端选择何时锁定。设备具备某种能力、进程选择该管线、实际创建成功需要分别确认。",
     "0501",
     "0502"
    ],
    [
     "Skia 组织有顺序的绘制",
     "通知文字、半透明背景和图标依次覆盖。Skia 可以把兼容的操作组织在一起，但重排改变颜色结果时必须保留顺序。滤镜还可能引入中间图像，让一次视觉效果产生多次读取和写入。",
     "对照节点滤镜和窗口背景模糊。两者输入内容不同，工作可能落在应用绘制或系统合成阶段。",
     "0608",
     "0509"
    ],
    [
     "把 Android 窗口路径与 Vulkan 对齐",
     "熟悉 Vulkan 时，可以用获取图像、提交绘制和交付窗口三个阶段理解 HWUI。具体实现要沿 HWUI 自己的窗口调用链阅读。交回窗口时可携带写入完成依赖，设备仍在执行时下游就能先接收描述信息。",
     "转到应用直接管理交换链的场景。两条路径都需要处理复用，但帧槽、交换链图像和窗口缓冲各有自己的身份与同步契约。",
     "0619",
     "1602"
    ]
   ]
  ],
  [
   "缓冲",
   "让两个进程安全共享一张图",
   "GPU 的结果需要有地方存放。接下来跟着一张面板缓冲走完取得、写入、交付、读取和重新使用的循环。",
   "分配回答数据在哪里，队列回答谁持有槽位，事务关联图层，fence 约束何时可以真正读写。",
   [
    [
     "分配可以复用，内容会更新",
     "BufferQueue 管理可循环使用的槽位。生产者取出可用槽写入内容，消费者取得提交项并在使用后释放。槽位可以绑定新分配，同一分配也可以装入新一帧内容。",
     "Gralloc 按格式和使用方式分配存储。接收进程导入句柄后获得自己的访问对象，两端无需拥有相同的地址。",
     "0801",
     "0803"
    ],
    [
     "让缓冲和图层属性一起交付",
     "面板尺寸改变时，新内容需要匹配新的位置和裁剪。BLASTBufferQueue 可以获取应用侧队列里的缓冲，将缓冲引用、相关信息和同步依赖放入图层事务交给 SF。",
     "将绘制目标 Surface 和控制图层的 SurfaceControl 放在两条线上。只移动图层时可以继续使用已有内容。",
     "0805",
     "1104"
    ],
    [
     "按访问关系读 fence",
     "写入者可能已经交出图像，但 GPU 还没有写完。读取前要满足写入依赖。之后旧读者用完，下一次写入也要满足释放依赖。这样元数据的传递可以与硬件工作并行。",
     "当消费速度持续低于生产速度，可复用缓冲渐渐用尽。多加一个槽会改变阻塞出现的时间，也可能增加内容的排队年龄。",
     "0807",
     "0806"
    ]
   ]
  ],
  [
   "显示",
   "从多张图层到一次显示",
   "缓冲到达 SF 以后，还要和同屏的状态栏、壁纸等内容组合。现在将视角从单窗口移到整台显示设备。",
   "显示结果由可见层、合成分工、颜色处理和显示节奏共同决定。应用提交速率和屏幕刷新率可以不同。",
   [
    [
     "按显示设备确定要合成的内容",
     "SF 组织图层状态并考虑父子关系、变换、裁剪与遮挡。面板只展开一半时，部分背景仍需显示。完全不透明覆盖和半透明叠加对下层内容的需求不同。",
     "查看每个输出如何选择合成策略。预测可以让一些准备工作提前开始，实际验证结果仍决定最终使用的目标。",
     "0902",
     "0903"
    ],
    [
     "客户端目标与颜色转换",
     "需要客户端合成时，SF 可通过 RenderEngine 先把部分层绘到客户端目标，再交给 HWC 和其他层一起输出。若背景是 HDR 视频而通知栏是普通界面，还要考虑各层数值代表的亮度和目标设备能力。",
     "沿颜色标签里的传递函数读一次色调映射判定。色域转换、亮度映射和合成位置是三个需要分别理解的问题。",
     "0905",
     "0710"
    ],
    [
     "让内容节奏匹配显示机会",
     "屏幕按一定节奏提供刷新机会，内容也有自己的更新频率。24 fps 视频在固定 120 Hz 下可以每张维持五拍。界面动画叠加时，系统还要协调其他层的请求与设备支持的模式。",
     "对照 90 Hz 和 120 Hz 的保持序列。相同的平均更新率可以产生不同的间隔分布，视觉上的平顺程度也会不同。",
     "1701",
     "1206"
    ]
   ]
  ],
  [
   "串联",
   "沿时间线读懂整次下拉",
   "最后把前七讲串起来。手指触发状态变化，UI 记录、RT 和 GPU 准备缓冲，SF 与 HWC 选择内容并显示。现在给这张架构图加上时钟和身份标识。",
   "描述一帧时同时说清对象、目标时刻和依赖。用这三项把窗口内容、线程和显示记录接回同一张架构图。",
   [
    [
     "建立输入到显示的共同时间轴",
     "先选定一个确实改变界面的输入样本，再找到反映该变化的内容。沿接收、处理、应用提交和呈现分段。多条线程可能同时工作，因此各轨道的切片宽度不能直接相加。",
     "跨设备日志与系统跟踪比较之前，核对时钟来源和休眠区间。相同单位的两个时间戳未必能直接相减。",
     "1307",
     "0111"
    ],
    [
     "给图层内容和显示帧分别编号",
     "同一进程可以在一次更新中提交多个图层。状态栏和面板可能共享一个 surface token，却进入不同的显示帧。保留每一行的层身份，再沿 display token 找到显示侧记录，才能知道这一轮组合了什么。",
     "将实际记录与预期记录对照。应用内容相对目标迟到与某个显示帧自身准时可以同时成立。",
     "1408",
     "1403"
    ],
    [
     "把一段等待还原成依赖",
     "若面板在第 5 ms 入队，写入要到第 12 ms 才完成，下游提前收到引用也无法在第 10 ms 安全读取。观察到等待的位置和产生依赖的位置分别位于消费端和生产端。",
     "回到完整时间轴，依次对照可读、选层、合成和呈现。只有把最早受限的边界放回全景，才能向另一个团队准确说明还缺哪一段信息。",
     "1407",
     "1503"
    ]
   ]
  ]
 ],
 {
  "0101": [
   "m01-c01",
   "init 直接启动 SF，系统服务请求启动 SystemUI，普通应用进程从 zygote 派生。",
   "<figure class=\"diagram tree\" aria-label=\"结构与职责\"><div class=\"figtop\"><b>图 01.01　结构与职责</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">设备启动后的角色图 · 每行按关系读</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">init</span><span class=\"edge\">启动原生服务</span><span class=\"target\">SurfaceFlinger</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">init</span><span class=\"edge\">启动虚拟机宿主</span><span class=\"target\">zygote</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">zygote</span><span class=\"edge\">派生</span><span class=\"target\">system_server</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">system_server</span><span class=\"edge\">请求启动服务组件</span><span class=\"target\">SystemUI</span></div><div class=\"step \" data-step=\"5\" ><span class=\"ordinal\">05</span><span class=\"origin\">zygote 家族</span><span class=\"edge\">提供应用进程</span><span class=\"target\">SystemUI 和其他 App</span></div></div><figcaption>“请求启动组件”和“创建进程”是两类关系。图中 SystemUI 出现两次，对应同一应用的两种视角。不同进程拥有各自的主线程。</figcaption></figure>",
   "以 64 位系统的一种启动配置为例，init 读取 rc 后启动 app_process64，参数要求 zygote 建立 system_server。SystemServer 创建窗口、活动、电源等服务，再按配置取得 SystemUI 的服务组件并以系统用户启动它。包清单给出默认进程名，部分组件还可声明独立进程。",
   "SurfaceFlinger（SF）单独由 init 启动。它接收众多进程的图层更新，因此某个应用重启并不意味着 SF 一同重启。Composer 服务的名字、承载进程和实现随设备变化，需从实际服务与进程表确认，不能仅靠包名猜测。",
   "系统签名的 SystemUI 能直接解引用 WMS 的对象地址吗？",
   "通常两者 PID 不同，地址空间独立。即使权限充分，也要用 Binder 等通道交互。"
  ],
  "1101": [
   "m11-c01",
   "窗口登记、绘制目标和内容各有生命周期。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 11.01　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">窗口请求</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">addWindow</span><b class=\"target\">建立窗口状态</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">relayout</span><b class=\"target\">配置绘制目标</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">remove</span><b class=\"target\">清理窗口</b></div></div><figcaption>一个 WindowState 的寿命可跨越多次 Surface 更换。窗口存在不保证绘制目标已经分配或仍有效。</figcaption></figure>",
   "应用根通过 Session 进入 WMS，后者检查身份、类型和显示条件并维护窗口。",
   "后续布局会确定绘制目标，窗口离开时还可能存在退出动画或尚未完成的缓冲使用。",
   "窗口仍在，Surface 为什么换了？",
   "若窗口身份保持，先检查 relayout 与目标重配。不能将每次缓冲重建都当成新窗口。"
  ],
  "0112": [
   "m01-c12",
   "把输入、窗口控制、绘制工作、缓冲交接与显示拆开，就能分别追查每条依赖。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 01.12　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">输入分发端</span><span class=\"edge\">InputChannel · 触摸</span><span class=\"target\">SystemUI 主线程</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">窗口调用者</span><span class=\"edge\">Binder · 窗口请求</span><span class=\"target\">system_server 中的 WMS</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">SystemUI 主线程</span><span class=\"edge\">进程内任务与同步</span><span class=\"target\">本进程 RenderThread</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">应用侧 BLAST</span><span class=\"edge\">事务、缓冲引用与依赖</span><span class=\"target\">SurfaceFlinger</span></div><div class=\"step \" data-step=\"5\" ><span class=\"ordinal\">05</span><span class=\"origin\">SurfaceFlinger</span><span class=\"edge\">Composer 命令与结果</span><span class=\"target\">显示实现</span></div></div><figcaption>箭头给出责任接口。建窗通常早于这次滑动，属性动画也可能复用已有内容，因此五行不表示每帧都发生五次顺序调用。</figcaption></figure>",
   "先锁定一个可见变化。例如通知行的文本更新，主线程可能记录新的绘制指令，RT 再准备树、组织绘制并把缓冲交给窗口。Android 16 常见的 BLAST 路径在生产者侧进程取得入队缓冲，并把它和 acquire 依赖放进事务。SF 消费事务时还要考虑合成策略。",
   "换成只移动整个窗口的场景，已有图像可能复用，变化主要来自 SurfaceControl 的位置更新。看到 SF 有新显示帧而应用没有一条对应的重绘记录，可以先检查图层属性和其他窗口。时间上的先后要靠 transaction、图层或帧标识继续核实。",
   "交给 SF 的缓冲引用能证明画面已经可读吗？",
   "引用解决定位，读依赖还要满足。即便可读，显示仍要经历选层、合成与提交。"
  ],
  "0105": [
   "m01-c05",
   "Binder 适合远程接口调用，连续触摸样本可经 InputChannel 独立传输。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 01.05　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:4\"><div class=\"heads\"><b>客户端</b><b>服务目录</b><b>Binder 驱动</b><b>远端服务</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">客户端 <span>→</span> 服务目录</b><span class=\"signal right\">按名查找，省略驱动细节</span></div><div class=\"step \" data-step=\"2\" style=\"--a:0;--b:1\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">服务目录 <span>→</span> 客户端</b><span class=\"signal left\">返回可复用引用</span></div><div class=\"step \" data-step=\"3\" style=\"--a:0;--b:2\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">客户端 <span>→</span> Binder 驱动</b><span class=\"signal right\">代理提交事务号和 Parcel</span></div><div class=\"step \" data-step=\"4\" style=\"--a:2;--b:3\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">Binder 驱动 <span>→</span> 远端服务</b><span class=\"signal right\">向接收线程分发</span></div><div class=\"step \" data-step=\"5\" style=\"--a:3;--b:3\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">远端服务 <span>↻</span></b><span class=\"signal local\">Stub 解码并调用实现</span></div><div class=\"step \" data-step=\"6\" style=\"--a:2;--b:3\"><span class=\"ordinal\">06</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">远端服务 <span>→</span> Binder 驱动</b><span class=\"signal left\">提交同步回复</span></div><div class=\"step \" data-step=\"7\" style=\"--a:0;--b:2\"><span class=\"ordinal\">07</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">Binder 驱动 <span>→</span> 客户端</b><span class=\"signal left\">原调用者取得回复</span></div></div></div><figcaption>这里选择非本地、未命中缓存的一次服务查找，再展示使用引用的一次同步调用。引用也可由另一个接口直接返回。之后的业务请求无需反复经过服务目录。</figcaption></figure>",
   "同一接口在本进程可能直接返回本地实现。在远程路径上，AIDL 生成的 Proxy 编码参数，BinderProxy 把请求传到 native 层。IPCThreadState 处理驱动交互，接收端按事务号分派。同步调用方等待 reply，远端 oneway 无业务回复，但仍有提交成本和服务端积压风险。",
   "窗口建立时可借 Binder 传递输入通道端点。之后 InputChannel 通过本地有序分组套接字发送输入消息与完成反馈。图形场景同样要拆开“谁安排操作”和“大块内容存在哪儿”，通常用事务传缓冲引用及依赖。Binder 本身也能传小块字节，不能把业务约定说成传输限制。",
   "看到 InputDispatcher 与应用之间没有逐次 Binder 事务，能判定输入没送到吗？",
   "应检查输入通道的发送、接收与回执。控制请求和高频事件使用的传输机制可以不同。"
  ],
  "0904": [
   "m09-c04",
   "合成类型是本次输入与设备协商的结果。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 09.04　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">合成协商</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">提交候选</span><span class=\"edge\">各层期望类型</span><span class=\"target\">设备验证</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">类型变更</span><span class=\"edge\">接受调整</span><span class=\"target\">准备客户端目标</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">呈现</span><span class=\"edge\">交付混合结果</span><span class=\"target\">取回依赖</span></div></div><figcaption>给视频层叠加透明模糊窗口，比较验证前后 CLIENT 和 DEVICE。层数没变也可能因效果、格式或带宽改变决策。</figcaption></figure>",
   "平台先组织每层参数，设备根据可用资源和约束反馈类型变更。",
   "如果部分图层要由客户端绘制，就需要一张或可复用的一份客户端目标，再与设备处理的层一起提交。",
   "只新增一层就变 CLIENT，能说平面用尽吗？",
   "若只改某种效果便发生变化，应优先请求对应能力证据。硬件资源原因仍需厂商确认。"
  ],
  "1004": [
   "m10-c04",
   "逐层释放与整屏呈现保护不同对象。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 10.04　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">逐层 release</span><span class=\"edge\">保护上一次使用的缓冲</span><span class=\"target\">转交上游生产方</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">逐屏 present</span><span class=\"edge\">描述该屏幕的呈现</span><span class=\"target\">核对显示契约</span></div></div><figcaption>无有效 fd 时检查该接口的约定和错误返回，不能把负值当时间戳，也不能自动推断从未显示。</figcaption></figure>",
   "一个显示器可有多张输入图像。",
   "设备返回的逐层释放信息需按图层身份匹配到旧缓冲的具体使用，屏幕级信号则对应显示提交。空结果与无效描述符还需按方法契约解释。",
   "两层共用一次显示提交，可以共用一个 release 时间吗？",
   "逐层使用者和最后读取时间可能不同。信号可以重合，但不能仅凭同屏显示将它们替换。"
  ],
  "1302": [
   "m13-c02",
   "输入先被转换成事件，再按窗口与手势状态投递。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 13.02　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">触屏事件</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">EventHub</span><b class=\"target\">InputReader</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">规范化</span><b class=\"target\">InputDispatcher</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">选择窗口</span><b class=\"target\">InputChannel</b></div></div><figcaption>初始 DOWN 根据显示、坐标、窗口资格和安全策略确定目标。后续事件还需考虑已建立的手势归属。</figcaption></figure>",
   "读取过程将原始事件解释为触摸动作、坐标和时间。",
   "分发侧查找合适的窗口，再通过输入通道投递。对于连续手势还要保留最初选中的目标以及后续转移记录。",
   "DOWN 落点改变后 MOVE 必定重新选窗口吗？",
   "手势通常沿已有目标继续。转移、接管或窗口失效时才需要结合具体策略分析。"
  ],
  "1304": [
   "m13-c04",
   "父容器接管手势时，原先的子目标可能收到取消。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 13.04　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:2\"><div class=\"heads\"><b>父容器</b><b>子控件</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i></div><b class=\"actor\">父容器 <span>→</span> 子控件</b><span class=\"signal right\">分发 DOWN</span></div><div class=\"step \" data-step=\"2\" style=\"--a:0;--b:1\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i></div><b class=\"actor\">子控件 <span>→</span> 父容器</b><span class=\"signal left\">消费并成为目标</span></div><div class=\"step \" data-step=\"3\" style=\"--a:0;--b:0\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i></div><b class=\"actor\">父容器 <span>↻</span></b><span class=\"signal local\">后续 MOVE 触发拦截</span></div><div class=\"step \" data-step=\"4\" style=\"--a:0;--b:1\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i></div><b class=\"actor\">父容器 <span>→</span> 子控件</b><span class=\"signal right\">发送 CANCEL</span></div><div class=\"step \" data-step=\"5\" style=\"--a:0;--b:0\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i></div><b class=\"actor\">父容器 <span>↻</span></b><span class=\"signal local\">处理后续 MOVE</span></div></div></div><figcaption>假设没有禁止拦截的请求。子控件收到取消时应复位按压和速度状态，不能触发点击。</figcaption></figure>",
   "窗口目标已经确定之后，父容器还能决定是否继续把动作发给既有的子目标。",
   "观察拦截时应记录何时出现阈值变化、子项取消和父级接手三个事件。",
   "子控件为什么收不到 UP？",
   "子控件通常收到 CANCEL。若仍等待 UP 才清理状态，可能出现残留高亮。"
  ],
  "1305": [
   "m13-c05",
   "批量交付可以保留历史样本，丢弃和超时有另外的判据。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 13.05　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">样本少了的原因</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">批量消费</span><span class=\"edge\">历史点仍在</span><span class=\"target\">查 historySize</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">丢弃</span><span class=\"edge\">查策略和目标变化</span><span class=\"target\">确认原因</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">等待超时</span><span class=\"edge\">查未完成分发</span><span class=\"target\">核对 ANR 条件</span></div></div><figcaption>输入采样频率高于渲染频率时，一次 MOVE 可以携带多个历史点。</figcaption></figure>",
   "连续运动可以批量送达，每个回调携带多个时间点。",
   "未及时完成的分发可能进入等待与超时处理，真实丢弃则需要确认目标消失或策略拒绝等原因。",
   "两个 MOVE 中间少了采样点意味着丢失吗？",
   "历史中存在说明可能被批量交付。缺失时还需排除采样频率与记录范围差异。"
  ],
  "0109": [
   "m01-c09",
   "同步屏障会挡住其后的同步消息，已到期的异步消息仍有机会被派发。",
   "<figure class=\"diagram state\" aria-label=\"状态迁移\"><div class=\"figtop\"><b>图 01.09　状态迁移</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">A 已到期</span><span class=\"edge\">无屏障阻挡</span><span class=\"target\">先执行 A</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">屏障成为队首</span><span class=\"edge\">B 为同步消息</span><span class=\"target\">B 暂留队列</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">C 异步且到期</span><span class=\"edge\">满足越过屏障条件</span><span class=\"target\">先执行 C</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">移除屏障</span><span class=\"edge\">重新选择到期消息</span><span class=\"target\">再执行 B</span></div></div><figcaption>假设最初入队顺序是 A、屏障、B、C，且它们都到期。执行顺序可以是 A、C、B。屏障会影响选择，不会抢占正在执行的 A。</figcaption></figure>",
   "Handler 把任务投递到某个 Looper 所属队列，Looper 在所属线程取出并派发消息。ViewRootImpl 预约遍历时放入同步屏障并向 Choreographer 注册 traversal。帧调度的异步消息能越过屏障，执行遍历前会移除对应 token 的屏障，取消预约也需要清理。",
   "Legacy 实现里可沿 target 为空的屏障查找后面的异步项。此基线还包含 Concurrent 与 Combined 的队列实现，不能把某一份源码里的链表扫描成本直接套给所有设备。排查先确认具体构建和实际队列实现，再研究唤醒路径。",
   "把耗时计算投到异步 Handler，就会在后台线程执行吗？",
   "异步标志改变屏障下的选择资格。若它仍绑定主 Looper，长任务仍占用 UI 线程。"
  ],
  "1201": [
   "m12-c01",
   "应用帧回调按阶段安排，把状态更新放在遍历之前。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 12.01　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">INPUT</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">输入后</span><b class=\"target\">ANIMATION</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">动画后</span><b class=\"target\">INSETS_ANIMATION</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">布局和绘制</span><b class=\"target\">TRAVERSAL</b></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"edge\">应用收尾</span><b class=\"target\">COMMIT</b></div></div><figcaption>顺序表示回调阶段，各阶段可为空。最后一项是应用侧回调，不能等同于 SF 提交或屏幕显示。</figcaption></figure>",
   "Choreographer 将一轮工作分成有先后的阶段，输入与动画可以改变随后的布局和绘制需求。",
   "回调在阶段开始时提取到期项，因此新增工作是否赶上本轮还取决于登记时机。",
   "COMMIT 回调完成代表已经上屏吗？",
   "应用回调阶段只标记该调度流程的位置，后续硬件和合成可能尚未完成。"
  ],
  "1203": [
   "m12-c03",
   "动画进度用帧时间，剩余预算看实际执行时刻。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 12.03　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">动画时间</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">帧时间 100 ms</span><span class=\"edge\">相对起点 80</span><span class=\"target\">动画已过 20 ms</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">实际开始 104 ms</span><span class=\"edge\">目标截止 110</span><span class=\"target\">还剩 6 ms</span></div></div><figcaption>假设使用线性 100 ms 动画且帧时间已校正，当前进度为 20%。不能用 24% 替换帧时间进度。</figcaption></figure>",
   "frameTimeNanos 是本轮动画使用的时间参考。",
   "迟到时实现可校正有效帧时间，不能把回调首条日志直接当作帧时间。测量剩余预算还需知道当前目标的截止时刻。",
   "动画进度该用当前执行时间还是帧时间？",
   "共享帧时间能让同批动画采用一致的逻辑时刻。剩余执行预算仍需用实际时刻估计。"
  ],
  "0303": [
   "m03-c03",
   "同一根已有遍历预约时会合并请求，真正布局期间的新请求另有处理。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 03.03　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:4\"><div class=\"heads\"><b>子 View</b><b>ViewRootImpl</b><b>消息队列</b><b>帧调度</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">子 View <span>→</span> ViewRootImpl</b><span class=\"signal right\">沿父级传播 requestLayout</span></div><div class=\"step \" data-step=\"2\" style=\"--a:1;--b:1\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>↻</span></b><span class=\"signal local\">设 mLayoutRequested</span></div><div class=\"step \" data-step=\"3\" style=\"--a:1;--b:2\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>→</span> 消息队列</b><span class=\"signal right\">首次预约加入屏障</span></div><div class=\"step \" data-step=\"4\" style=\"--a:1;--b:3\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>→</span> 帧调度</b><span class=\"signal right\">注册 traversal 回调</span></div><div class=\"step \" data-step=\"5\" style=\"--a:0;--b:1\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">子 View <span>→</span> ViewRootImpl</b><span class=\"signal right\">又一次变更到达</span></div><div class=\"step \" data-step=\"6\" style=\"--a:1;--b:1\"><span class=\"ordinal\">06</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>↻</span></b><span class=\"signal local\">已有预约，避免重复注册</span></div><div class=\"step \" data-step=\"7\" style=\"--a:1;--b:3\"><span class=\"ordinal\">07</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">帧调度 <span>→</span> ViewRootImpl</b><span class=\"signal left\">执行 doTraversal</span></div><div class=\"step \" data-step=\"8\" style=\"--a:1;--b:2\"><span class=\"ordinal\">08</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>→</span> 消息队列</b><span class=\"signal right\">移除屏障</span></div><div class=\"step \" data-step=\"9\" style=\"--a:1;--b:1\"><span class=\"ordinal\">09</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">ViewRootImpl <span>↻</span></b><span class=\"signal local\">进入 performTraversals</span></div></div></div><figcaption>图中第二次变化发生在 doTraversal 之前，且假定通知传到了根。父容器已有布局请求时，它还可能更早被合并。</figcaption></figure>",
   "布局需求和预约状态分开保存。mLayoutRequested 描述布局工作，mTraversalScheduled 记录是否已经挂上回调。scheduleTraversals 只在尚无预约时设位、加屏障并登记 Choreographer 回调。一次回调可以同时消费布局与内容更新。",
   "doTraversal 在进入真正遍历前清除预约标志与屏障。若布局过程中又改变结构，根可能处理布局期间的请求，也可能延后进一步工作。另一个窗口有自己的根和标志，因此同一进程可以在一轮帧调度中处理多个遍历任务。",
   "连续收到五次尺寸更新，测量次数一定小于等于一次吗？",
   "合并的是遍历预约。父布局仍可能多次测量子项，布局期间还可能出现追加请求。"
  ],
  "0302": [
   "m03-c02",
   "硬件加速的 ViewGroup 会转入后代失效通知并返回，软件路径才继续向上传矩形。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 03.02　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">ViewGroup.invalidateChild 检查挂载信息与硬件加速</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">已挂载且硬件加速</span><span class=\"edge\">onDescendantInvalidated</span><span class=\"target\">通知父级并提前返回</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">已挂载且软件绘制</span><span class=\"edge\">变换、偏移与裁剪</span><span class=\"target\">invalidateChildInParent</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">尚未挂载</span><span class=\"edge\">缺少窗口关联</span><span class=\"target\">不能推断已有窗口刷新</span></div></div><figcaption>假设子 View 在父坐标 (20,10)，局部损伤是 [0,0,8,6]。软件路径在无变换、无滚动且未裁剪时可得到 [20,10,28,16]。这一步不能替代硬件路径的 RT 损伤计算。</figcaption></figure>",
   "View.invalidateInternal 在满足条件时更新脏位和缓存标志，向父级传递局部信息。ViewGroup 检测到加速挂载后调用 onDescendantInvalidated 并直接返回。后代失效通知可跨多级传向根，期间涉及软件层等特殊处理，不能再接到下方的软件矩形循环。",
   "ViewRootImpl 收到通知后可把根的 dirty 设为窗口大小并安排遍历。这仍不足以推断每个子节点都重录，或 GPU 一定重画整屏。显示列表有效性、RT 的新旧变换以及后端缓冲历史分别影响实际工作。",
   "根的 mDirty 覆盖全窗，等于 GPU 一定执行全窗像素工作吗？",
   "两者发生在不同阶段。还需检查节点重录、RT damage、裁剪和缓冲可用历史。"
  ],
  "0309": [
   "m03-c09",
   "硬件录制时矩形先进入 HWUI 显示列表，回放时才送往实际目标画布。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 03.09　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:4\"><div class=\"heads\"><b>Java 录制</b><b>HWUI JNI</b><b>HWUI 记录器</b><b>目标画布</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">Java 录制 <span>→</span> HWUI JNI</b><span class=\"signal right\">nDrawRect 传浮点边界和 Paint</span></div><div class=\"step \" data-step=\"2\" style=\"--a:1;--b:2\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI JNI <span>→</span> HWUI 记录器</b><span class=\"signal right\">分派到当前记录画布</span></div><div class=\"step \" data-step=\"3\" style=\"--a:2;--b:2\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 记录器 <span>↻</span></b><span class=\"signal local\">结束录制，写入暂存列表</span></div><div class=\"step \" data-step=\"4\" style=\"--a:2;--b:2\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 记录器 <span>↻</span></b><span class=\"signal local\">树同步后当前列表生效</span></div><div class=\"step \" data-step=\"5\" style=\"--a:2;--b:3\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 记录器 <span>→</span> 目标画布</b><span class=\"signal right\">回放 draw 指令</span></div></div></div><figcaption>第二列到第三列的关键是当前 canvas 指向记录器。最后一个箭头跨过了结束录制和 RT 树同步，图中省略了调用栈的中间包装。</figcaption></figure>",
   "BaseRecordingCanvas.drawRect 传入画布句柄与 Paint 数据，JNI 取回原生 Canvas。SkiaRecordingCanvas 继承 SkiaCanvas，录制初始化把 mRecorder 绑定到显示列表，再让 SkiaCanvas 指向这个记录器。由此即使看到 mCanvas 调用 drawRect，也还要检查目标是什么。",
   "endRecording 把这批内容放入 RenderNode。同步后，RenderNodeDrawable 在合适变换和裁剪下调用显示列表的 draw。这里的 SkiaDisplayList 属于 frameworks/base 下的 HWUI，不能仅因名字里有 Skia 就推定走了 external/skia 的 SkPicture 通路。",
   "一条 Java drawRect 等于一个 GPU draw call 吗？",
   "裁剪可能消掉绘制，后端也可能批处理、拆分或引入中间步骤。录制条数无法替代 GPU 统计。"
  ],
  "0603": [
   "m06-c03",
   "HWUI 和 SkPicture 各有记录格式，不能混作同一个对象。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 06.03　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">两套记录</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">HWUI</span><span class=\"edge\">SkiaRecordingCanvas</span><span class=\"target\">SkiaDisplayList</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">SkPictureRecorder</span><span class=\"edge\">SkRecorder</span><span class=\"target\">SkRecord</span></div></div><figcaption>前者能记录子 RenderNode 引用，后者可结束录制得到 SkPicture。两者都可接受 Canvas 操作，不代表存储格式相同。</figcaption></figure>",
   "HWUI 的记录画布绑定到显示列表，结束后交给暂存节点。",
   "SkPictureRecorder 则提供自己的录制画布和结束接口。后者适合把一组绘制作为独立对象在别处重放。",
   "能把 RenderNode 的显示列表直接当 Picture 播放吗？",
   "一边把记录交给节点，另一边形成 Picture。需要显式转换或重新录制，不能仅按概念互换类型。"
  ],
  "0308": [
   "m03-c08",
   "修改会先进入暂存属性并标记变化，在全量同步时进入渲染侧属性。",
   "<figure class=\"diagram state\" aria-label=\"状态迁移\"><div class=\"figtop\"><b>图 03.08　状态迁移</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">当前值 1.0</span><span class=\"edge\">UI 设置为 0.6</span><span class=\"target\">暂存 0.6，当前仍为 1.0</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">暂存 0.6</span><span class=\"edge\">同步前再改为 0.4</span><span class=\"target\">暂存 0.4，脏位保留</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">全量树准备</span><span class=\"edge\">消费属性脏位</span><span class=\"target\">当前更新到 0.4</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">同步结束</span><span class=\"edge\">复用已有绘制指令</span><span class=\"target\">按新透明度处理内容</span></div></div><figcaption>图选直接操作 RenderNode、两次写入之间没有同步且没有独立动画的例子。中间的 0.6 不一定产生任何显示帧。</figcaption></figure>",
   "setAlpha 把 native 句柄和浮点值交给 JNI。SET_AND_DIRTY 以底层属性修改是否生效决定是否标记字段。若值没变，重复 setter 并不等价于多次有效更新。记录内容改变时则另有显示列表的更新路径。",
   "完整树同步进入 pushStagingPropertiesChanges。脏字段提示需要工作，syncProperties 复制暂存属性整体。旧位置和新位置都可能影响损伤。透明度变化若涉及重叠绘制，实际回放可能需要离屏合并，不能用“只改一个 float”来估算 GPU 成本。",
   "两次 setter 调用会产生两个待播放的 alpha 关键帧吗？",
   "直接写属性通常只留下这次同步能看到的状态。要获得连续动画，还需要按时间推进并触发相应帧。"
  ],
  "0403": [
   "m04-c03",
   "属性同步时，渲染线程在复制前后分别考虑旧位置和新位置的损伤。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 04.03　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">UI 写平移量</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">设置脏位</span><b class=\"target\">暂存属性</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">全量同步</span><b class=\"target\">旧位置标脏</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">复制属性</span><b class=\"target\">新位置标脏</b></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"edge\">合并影响</span><b class=\"target\">本帧损伤</b></div></div><figcaption>假设一个宽 40 的不透明方块从横坐标 10 移到 35。旧区间 [10,50) 和新区间 [35,75) 的并集为 [10,75)。只画新区间，左边可能留下旧像素。</figcaption></figure>",
   "Java 发起 translationX 修改时，JNI 将变化写到 staging 属性并设置相应字段标志。RenderNode 的 prepareTreeImpl 在 MODE_FULL 下推进暂存属性。若 mDirtyPropertyFields 非零，先清除标志，在旧变换下对自身标脏，再退出旧变换并用 syncProperties 将暂存值复制给当前属性。",
   "新属性可能改变矩阵或效果，RT 再压入新变换并对自身标脏。两次标脏让后续损伤累计能覆盖移动前后。父变换、裁剪、阴影和多次引用同一节点都会影响最终范围。属性副本、DisplayList 内容和窗口缓冲分别管理，不要据两份属性推算窗口缓冲数。",
   "没有触发新的 onDraw 就没有新像素吗？",
   "记录可以复用，但相同指令通过新变换回放后覆盖的屏幕区域会改变，仍可能有 GPU 工作。"
  ],
  "0401": [
   "m04-c01",
   "JNI 传入帧信息，真正的线程切换发生在任务入队之后。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 04.01　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:3\"><div class=\"heads\"><b>Java UI</b><b>Native UI</b><b>RenderThread</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Java UI <span>→</span> Native UI</b><span class=\"signal right\">传入代理句柄与 FrameInfo</span></div><div class=\"step \" data-step=\"2\" style=\"--a:1;--b:1\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Native UI <span>↻</span></b><span class=\"signal local\">校验长度，复制时间字段</span></div><div class=\"step \" data-step=\"3\" style=\"--a:1;--b:1\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Native UI <span>↻</span></b><span class=\"signal local\">调用 DrawFrameTask.drawFrame</span></div><div class=\"step \" data-step=\"4\" style=\"--a:1;--b:2\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Native UI <span>→</span> RenderThread</b><span class=\"signal right\">把 run 投递到 RT 队列</span></div><div class=\"step \" data-step=\"5\" style=\"--a:1;--b:1\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Native UI <span>↻</span></b><span class=\"signal local\">等待 mSignal，释放锁</span></div><div class=\"step \" data-step=\"6\" style=\"--a:2;--b:2\"><span class=\"ordinal\">06</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">RenderThread <span>↻</span></b><span class=\"signal local\">同步本帧状态</span></div><div class=\"step \" data-step=\"7\" style=\"--a:1;--b:2\"><span class=\"ordinal\">07</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">RenderThread <span>→</span> Native UI</b><span class=\"signal left\">发信号，等待者可竞争锁</span></div><div class=\"step \" data-step=\"8\" style=\"--a:0;--b:1\"><span class=\"ordinal\">08</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">Native UI <span>→</span> Java UI</b><span class=\"signal left\">返回同步结果位</span></div></div></div><figcaption>前两列共用同一个线程。看箭头跨到第三列的位置，区分语言边界和调度边界。图中选择一次 UI 先进入等待的执行顺序。</figcaption></figure>",
   "窗口渲染器创建期间，RenderProxy 为复用的 DrawFrameTask 绑定 RenderThread、CanvasContext 和目标节点。稳态下，ThreadedRenderer 把 FrameInfo 传给 HardwareRenderer。JNI 先检查数组长度，再把时间字段复制到代理提供的存储。数组里的帧时间与截止信息让渲染线程知道这次工作的调度背景。绘制指令本身保存在可从根节点访问的显示列表里。",
   "drawFrame 清空本次结果并记下 mSyncQueued，再调用 postAndWait。发送方持有互斥锁完成投递，条件等待会释放这把锁；RT 在同一把锁下发信号。即使 RT 已经工作，通知也不会在发送方建立这次等待之前直接穿过这个临界区。醒来后还要重新拿锁，返回的结果可同时包含多个标志。",
   "UI 线程卡在 native 方法里，能据此断定 JNI 复制很慢吗？",
   "只能说明调用尚未返回。若此时 UI 在条件变量上睡眠，RT 尚未开始处理，先查队列前项和调度延迟，再量复制区间。"
  ],
  "0311": [
   "m03-c11",
   "根节点保留绘制记录，帧调用传入代理句柄和时间数据，再取回同步标志。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 03.11　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">View 树</span><span class=\"edge\">更新并引用子列表</span><span class=\"target\">根 RenderNode</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">HardwareRenderer</span><span class=\"edge\">mNativeProxy</span><span class=\"target\">本进程 RenderProxy</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">FrameInfo 数组</span><span class=\"edge\">JNI 复制时间字段</span><span class=\"target\">DrawFrameTask</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">同步结果位</span><span class=\"edge\">需要重绘或重取目标</span><span class=\"target\">ViewRootImpl 后续动作</span></div></div><figcaption>三种载荷不要混写。根节点保存结构关系，代理句柄选择上下文，时间字段描述这次调度。图中没有通过 JNI 复制一张完整窗口位图。</figcaption></figure>",
   "ThreadedRenderer 先更新 View 树的显示列表。若根记录需要重建，根 RecordingCanvas 通过 drawRenderNode 纳入子树，之后结束记录。JNI 从 mNativeProxy 恢复代理，读取 Java 数组内容。帧间可以复用代理和根节点，不能把代理指针当成每帧唯一标识。",
   "回程的 syncResult 是位集合。在本路径上，丢失目标可能促使下一轮重新做窗口布局，请求重绘的标志则引出 invalidate。这些动作都可能形成下一帧工作。另一些调用方可能对这组位采用不同处理策略。",
   "一段日志里代理值相同，能借它把每条 RT 任务绑定到唯一显示帧吗？",
   "同一个代理处理多个帧。还要核对进程实例、帧时间线信息、窗口与具体提交。"
  ],
  "0402": [
   "m04-c02",
   "能否早唤醒由 prepareTextures 决定，本帧能否进入 draw 另看跳过原因。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 04.02　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">syncFrameState 返回值 × 是否有跳过原因</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">允许早唤醒 · 可画</span><span class=\"edge\">通知 UI</span><span class=\"target\">再进入 draw</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">允许早唤醒 · 跳过</span><span class=\"edge\">通知 UI</span><span class=\"target\">处理遗留工作</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">不能早唤醒 · 可画</span><span class=\"edge\">先执行 draw 路径</span><span class=\"target\">后段通知 UI</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">不能早唤醒 · 跳过</span><span class=\"edge\">先处理遗留工作</span><span class=\"target\">后段通知 UI</span></div></div><figcaption>四行是两个条件的逻辑组合，未承诺每台设备都能复现每种组合。先横向读执行顺序，再纵向比较同一列。draw 内部仍可能提前返回。</figcaption></figure>",
   "run 创建 MODE_FULL 的 TreeInfo。syncFrameState 先尝试 makeCurrent，处理待更新图层并准备渲染树，再检查输出目标。缺目标会设置 NoOutputTarget 和对应结果位，有目标但上下文停止会记录 ContextIsStopped。最终有跳过原因就打上 FrameDropped 位。RT 用 skippedFrameReason 决定是否调用 draw。",
   "另一条线索是可变图片的生命周期。FULL 模式起初允许准备纹理，SkiaDisplayList 遇到 pinImages 失败会把 prepareTextures 清为 false。任务先取好后续需要的局部数据，再按这个值决定能否立即通知 UI。延后路径走过绘制或跳过处理以及可选的完成回调后才通知。跳过时也可能 flush 已有上传并收尾线程池任务，早唤醒和晚唤醒都不能证明显示完成。",
   "如果没有输出目标，UI 一定要等到任务末尾吗？",
   "缺目标决定跳过绘制。若 prepareTextures 仍为 true，UI 仍可在跳过处理前得到通知。不要根据一条丢帧标记倒推唤醒分支。"
  ],
  "0504": [
   "m05-c04",
   "准备渲染树会同步变更、计算损伤并安排需要更新的层。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 05.04　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">根节点</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">全量准备</span><b class=\"target\">同步属性</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">提交新列表</span><b class=\"target\">遍历孩子</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">汇总损伤</span><b class=\"target\">按需更新层</b></div></div><figcaption>prepareTree 可遍历已录好的节点，遍历本身不能作为 Java 重录的计数器。</figcaption></figure>",
   "FULL 模式同步暂存属性和待更新的显示列表。",
   "节点随后递归处理孩子，汇总对父级的影响。只有需要独立层的节点才进一步检查层表面和更新范围。",
   "父节点进入 prepareTree 就说明父内容重录了吗？",
   "先看属性脏位，再查 mNeedsDisplayListSync。孩子变化可以引起祖先参与遍历但不产生新的父绘制指令。"
  ],
  "0205": [
   "m02-c05",
   "本帧同步完成后，UI 可能开始下一帧工作，RT 和 GPU 仍在处理前一帧。",
   "<figure class=\"diagram time\" aria-label=\"时间线 · ms\"><div class=\"figtop\"><b>图 02.05　时间线 · ms</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"ruler\"><b>0</b><b>8</b><b>16 ms</b></div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>UI</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:18.75000%\"></i><i class=\"tone1\" style=\"left:18.75000%;width:12.50000%\"></i><i class=\"tone2\" style=\"left:37.50000%;width:18.75000%\"></i><i class=\"tone3\" style=\"left:56.25000%;width:12.50000%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–3 录制 N</span><span><i class=\"tone1\"></i>3–5 等同步</span><span><i class=\"tone2\"></i>6–9 录制下一帧</span><span><i class=\"tone3\"></i>9–11 等同步</span></div></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>RT</b><div class=\"bands\"><i class=\"tone0\" style=\"left:18.75000%;width:12.50000%\"></i><i class=\"tone1\" style=\"left:31.25000%;width:31.25000%\"></i><i class=\"tone2\" style=\"left:62.50000%;width:6.25000%\"></i><i class=\"tone3\" style=\"left:68.75000%;width:25.00000%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>3–5 同步 N</span><span><i class=\"tone1\"></i>5–10 绘制 N</span><span><i class=\"tone2\"></i>10–11 同步下一帧</span><span><i class=\"tone3\"></i>11–15 绘制下一帧</span></div></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><b>GPU</b><div class=\"bands\"><i class=\"tone0\" style=\"left:50.00000%;width:31.25000%\"></i><i class=\"tone1\" style=\"left:81.25000%;width:18.75000%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>8–13 执行 N</span><span><i class=\"tone1\"></i>13–16 后续工作</span></div></div></div><figcaption>示例中 6 到 9 ms 的 UI 工作与 RT 的 N 帧绘制重叠。下一次等待 9 到 11 ms，可拆成 1 ms 排队与 1 ms 同步。</figcaption></figure>",
   "UI 的记录阶段处理 View 变化，RT 在树同步时取得这次更新，再按条件解除等待。解除等待后，UI 线程可以继续处理输入和消息，下一帧何时开始仍由帧调度决定。GPU 工作还可能在 CPU 提交后持续进行。",
   "如果 RT 在前一帧取缓冲受阻，下一次同步任务即使已经投递也得等。这会使下一帧的 UI 同步区间看起来更长。要解释它，应回看上一帧而不只检查本次同步函数。画相邻两帧可以识别这种跨帧传递。",
   "图中 UI 与 RT 的时间相加等于端到端时长吗？",
   "会重复计算重叠和等待。求用户延迟要明确起止点，求 CPU 成本则只加各线程真正运行的部分。"
  ],
  "1405": [
   "m14-c05",
   "线程切片的墙上时间由运行与不同等待状态组成。",
   "<figure class=\"diagram time\" aria-label=\"时间线 · ms\"><div class=\"figtop\"><b>图 14.05　时间线 · ms</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"ruler\"><b>0</b><b>6</b><b>12 ms</b></div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>RT 总跨度</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:100.00000%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–12 观察窗口</span></div></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>状态</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:33.33333%\"></i><i class=\"tone1\" style=\"left:33.33333%;width:25.00000%\"></i><i class=\"tone2\" style=\"left:58.33333%;width:41.66667%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–4 运行</span><span><i class=\"tone1\"></i>4–7 可运行</span><span><i class=\"tone2\"></i>7–12 阻塞</span></div></div></div><figcaption>示例时间线。用 thread_state 与目标区间求交再求和。跨边界片段只计交集，未知状态不要强制归类。</figcaption></figure>",
   "选择同一 utid，按异常窗口裁剪每个线程状态区间。",
   "运行时检查函数和实际工作量，可运行时检查核心竞争，睡眠时沿唤醒或依赖找前序工作。",
   "Running 只有三分之一，是否该优化 shader？",
   "如果线程主要在等 CPU，优先查调度。若阻塞则继续识别对象，GPU 判断需要额外证据。"
  ],
  "0501": [
   "m05-c01",
   "HWUI 把节点树绘制到目标缓冲，跨窗口合成由 SF 组织。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 05.01　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">View 录制</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">保存绘制内容</span><b class=\"target\">节点树</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">RT 同步</span><b class=\"target\">回放</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">Skia 绘制</span><b class=\"target\">窗口缓冲</b></div></div><figcaption>只修改通知行的位置可复用指令，但仍需根据新变换重新决定损伤和绘制。</figcaption></figure>",
   "通知卡片里父节点只需引用子节点，不必把孩子的每条命令展开。",
   "沿这条链查耗时，分别数录制次数、实际回放次数和提交的缓冲数量。",
   "通知文字没变，只移位置，哪一步可以省？",
   "内容记录可能复用，变换及回放仍可存在。若两组都重录，查父级是否同时重新绑定内容。"
  ],
  "0502": [
   "m05-c02",
   "后端选择取决于进程选型时读到的策略和缓存。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 05.02　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">后端选择</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">已有缓存</span><span class=\"edge\">直接返回</span><span class=\"target\">沿用原管线</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">未锁定</span><span class=\"edge\">覆盖值为 skiavk</span><span class=\"target\">Vulkan</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">其他候选</span><span class=\"edge\">未命中 skiavk</span><span class=\"target\">GL</span></div></div><figcaption>先查静态缓存，再由 use_vulkan 提供缺省值，debug.hwui.renderer 可覆盖，get 调用锁定结果。Android 工厂不编入这里的 SkiaCpu 分支，创建 GrDirectContext 失败处有致命检查，不能假设自动回退。</figcaption></figure>",
   "peekRenderPipelineType 可以只读候选，getRenderPipelineType 才把结果保存到 sRenderPipelineType。",
   "默认策略、设备支持和初始化是否成功是三份独立证据。",
   "设备支持 Vulkan，应用却跑 GL，矛盾吗？",
   "不矛盾。首次选择 GL 后缓存先于属性读取。另起进程才适合验证新的启动选项，勿混入已锁定样本。"
  ],
  "0608": [
   "m06-c08",
   "在兼容且保持可见结果的前提下，后端才有机会合并工作。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 06.08　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">操作序列</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">检查兼容与顺序</span><b class=\"target\">合并或分开</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">flush</span><b class=\"target\">后端命令</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">submit</span><b class=\"target\">提交设备</b></div></div><figcaption>比较同状态相邻矩形和隔着重叠透明绘制的矩形。后者不能任意跨越中间操作，submit 返回仍须另查完成信号。</figcaption></figure>",
   "首先保留目标的读写顺序，再检查相邻或可安全移动的操作。",
   "flush 使待处理绘制进入后端处理，submit 推进实际提交，两者都不能替代等待完成的契约。",
   "两个红矩形中间插入半透明蓝层还能任意合并吗？",
   "顺序影响覆盖结果时不能随意重排。即使不重叠，也要满足资源和状态约束才可能合并。"
  ],
  "0509": [
   "m05-c09",
   "先找效果的执行进程，再讨论覆盖面积和采样成本。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 05.09　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">模糊在哪执行</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">View RenderEffect</span><span class=\"edge\">节点图像滤镜</span><span class=\"target\">应用渲染端</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">窗口背景模糊</span><span class=\"edge\">跨层背景</span><span class=\"target\">查 SF 合成</span></div></div><figcaption>固定半径把宽高各减半，覆盖像素约剩四分之一。再固定面积改变半径，分开观察两端 GPU 时间。</figcaption></figure>",
   "节点模糊作用于该节点绘制出的内容。",
   "背景模糊还要取得窗口后方的输入。即使前景本身静止，下方视频变化也会改变合成结果。",
   "关闭模糊就顺滑，能确定是应用端慢吗？",
   "核对应用 RT 与 SF 客户端合成是否分别变化。效果关闭还可能改合成类型，需要记录这一中间变量。"
  ],
  "0619": [
   "m06-c19",
   "HWUI 在交回窗口缓冲前准备写入完成依赖。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 06.19　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:4\"><div class=\"heads\"><b>HWUI 管线</b><b>VulkanManager</b><b>VulkanSurface</b><b>原生窗口</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 管线 <span>→</span> VulkanManager</b><span class=\"signal right\">获取下一缓冲</span></div><div class=\"step \" data-step=\"2\" style=\"--a:1;--b:2\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">VulkanManager <span>→</span> VulkanSurface</b><span class=\"signal right\">请求窗口图像</span></div><div class=\"step \" data-step=\"3\" style=\"--a:2;--b:3\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">VulkanSurface <span>→</span> 原生窗口</b><span class=\"signal right\">dequeueBuffer</span></div><div class=\"step \" data-step=\"4\" style=\"--a:0;--b:1\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 管线 <span>→</span> VulkanManager</b><span class=\"signal right\">绘制后 finishFrame</span></div><div class=\"step \" data-step=\"5\" style=\"--a:0;--b:1\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">VulkanManager <span>→</span> HWUI 管线</b><span class=\"signal left\">返回含 presentFence 的结果</span></div><div class=\"step \" data-step=\"6\" style=\"--a:0;--b:1\"><span class=\"ordinal\">06</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">HWUI 管线 <span>→</span> VulkanManager</b><span class=\"signal right\">swapBuffers 移动依赖</span></div><div class=\"step \" data-step=\"7\" style=\"--a:1;--b:2\"><span class=\"ordinal\">07</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">VulkanManager <span>→</span> VulkanSurface</b><span class=\"signal right\">presentCurrentBuffer</span></div><div class=\"step \" data-step=\"8\" style=\"--a:2;--b:3\"><span class=\"ordinal\">08</span><div class=\"rails\"><i></i><i></i><i></i><i></i></div><b class=\"actor\">VulkanSurface <span>→</span> 原生窗口</b><span class=\"signal right\">queueBuffer 交回 fd</span></div></div></div><figcaption>正常导出路径先安排信号量并取得 fd，再交给窗口队列，信号可以稍后才满足。createReleaseFence 是另一个入口，不应串到此次入队之后。</figcaption></figure>",
   "窗口消费方拿到的依赖保护本轮图像写入。",
   "正常路径可以在 GPU 尚未写完时提交缓冲，消费端要在真正读取前满足依赖。无有效 fd 时检查该分支是否已经同步完成或发生错误。 SkiaVulkanPipeline::flush 才另调 createReleaseFence。应用标准 WSI 的获取与呈现入口见 M16-C02。",
   "入队后才调用 createReleaseFence 吗？",
   "finishFrame 在前，swapBuffers 移交已有依赖。独立 flush 才另调 createReleaseFence。还要区分导出成功和信号满足。"
  ],
  "1602": [
   "m16-c02",
   "应用交换链、显式外部内存和 HWUI 窗口路径要分别分析。",
   "<figure class=\"diagram track\" aria-label=\"帧槽与图像\"><div class=\"figtop\"><b>图 16.02　帧槽与图像</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">四轮 WSI 提交 · 每列一轮，数字为对象下标</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>帧槽</b><div class=\"ticks\"><i class=\"tone0\">0</i><i class=\"tone1\">1</i><i class=\"tone0\">0</i><i class=\"tone1\">1</i></div><span>提交 fence 保护命令资源 C</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>图像</b><div class=\"ticks\"><i class=\"tone2\">2</i><i class=\"tone0\">0</i><i class=\"tone1\">1</i><i class=\"tone2\">2</i></div><span>按 imageIndex 选呈现等待信号量 S</span></div></div><figcaption>竖读第三列，复用 C0 却配 S1。第四列再用 S2 前要重获图像 2 并满足获取同步。提交 fence 不能证明呈现已消费等待信号量，重建交换链时核对旧资源的所有使用者。</figcaption></figure>",
   "标准路径中获取图像返回 imageIndex 和相应同步条件。",
   "队列提交等待图像可用并发出渲染完成信号，呈现再等待它。CPU 帧槽用提交 fence 保护命令资源。外部缓冲导入则必须另查内存类型、布局、队列所有权和同步契约。 例如两个帧槽和三个交换链图像可以独立轮转。呈现完成依赖的生命周期不能只用提交 fence 判断。",
   "两帧在途需要哪些不同的复用条件？",
   "帧槽 0 再用时先确认上次提交已结束。呈现等待信号量可按图像管理，重新获取并满足获取同步后再复用。处理 OUT_OF_DATE 时先安排安全重建。"
  ],
  "0801": [
   "m08-c01",
   "槽位状态规定谁能操作，实际读写还受同步依赖约束。",
   "<figure class=\"diagram state\" aria-label=\"状态迁移\"><div class=\"figtop\"><b>图 08.01　状态迁移</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">FREE</span><span class=\"edge\">dequeue</span><span class=\"target\">DEQUEUED</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">DEQUEUED</span><span class=\"edge\">queue</span><span class=\"target\">QUEUED</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">QUEUED</span><span class=\"edge\">acquire</span><span class=\"target\">ACQUIRED</span></div><div class=\"step \" data-step=\"4\" ><span class=\"ordinal\">04</span><span class=\"origin\">ACQUIRED</span><span class=\"edge\">release</span><span class=\"target\">FREE</span></div><div class=\"step \" data-step=\"5\" ><span class=\"ordinal\">05</span><span class=\"origin\">DEQUEUED</span><span class=\"edge\">cancel</span><span class=\"target\">FREE</span></div></div><figcaption>简化为普通非共享模式。槽位是索引，重新分配可让同一索引指向另一缓冲，FREE 仍可能带写前依赖。</figcaption></figure>",
   "生产者可以在尚未入队时取消本次占用。",
   "消费者完成持有后把槽位交回，队列仍能保留其已分配的图像。共享缓冲模式与被替换帧要另看对应状态变化。",
   "槽位回到 FREE 就表示分配已经销毁吗？",
   "取消可绕过消费，尺寸变化可能换分配。按槽位与 buffer ID 两列记录，不能只记索引。"
  ],
  "0803": [
   "m08-c03",
   "申请新存储和导入既有句柄有不同失败条件。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 08.03　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">Gralloc 操作</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">分配</span><span class=\"edge\">格式与 usage</span><span class=\"target\">返回句柄和 stride</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">导入</span><span class=\"edge\">验证已有句柄</span><span class=\"target\">建立本地对象</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">清理</span><span class=\"edge\">释放导入引用</span><span class=\"target\">检查其他持有者</span></div></div><figcaption>失败要记录分配器返回和导入结果。平台接口不足以确认厂商实际采用的内存堆。</figcaption></figure>",
   "生产与消费双方对读写用途的要求共同约束分配。",
   "分配器产生存储，映射器管理导入、访问与释放。错误可能来自格式用途不兼容、无效句柄或资源压力。",
   "导入失败是否证明内存不足？",
   "成功分配不保证可以导入。先查句柄、格式与兼容性，不能跳过接口错误直接推断设备内存。"
  ],
  "0805": [
   "m08-c05",
   "BLAST 在本地消费队列，把缓冲和图层事务交给 SF。",
   "<figure class=\"diagram seq\" aria-label=\"交互时序\"><div class=\"figtop\"><b>图 08.05　交互时序</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"lanes\" style=\"--n:3\"><div class=\"heads\"><b>生产者</b><b>应用侧 BLAST</b><b>SF</b></div><div class=\"step \" data-step=\"1\" style=\"--a:0;--b:1\"><span class=\"ordinal\">01</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">生产者 <span>→</span> 应用侧 BLAST</b><span class=\"signal right\">本地 queueBuffer</span></div><div class=\"step \" data-step=\"2\" style=\"--a:1;--b:1\"><span class=\"ordinal\">02</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">应用侧 BLAST <span>↻</span></b><span class=\"signal local\">acquireBuffer 取出图像</span></div><div class=\"step \" data-step=\"3\" style=\"--a:1;--b:2\"><span class=\"ordinal\">03</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">应用侧 BLAST <span>→</span> SF</b><span class=\"signal right\">事务包含缓冲与依赖</span></div><div class=\"step \" data-step=\"4\" style=\"--a:2;--b:2\"><span class=\"ordinal\">04</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">SF <span>↻</span></b><span class=\"signal local\">处理图层更新</span></div><div class=\"step \" data-step=\"5\" style=\"--a:1;--b:2\"><span class=\"ordinal\">05</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">SF <span>→</span> 应用侧 BLAST</b><span class=\"signal left\">释放回调与依赖</span></div><div class=\"step \" data-step=\"6\" style=\"--a:1;--b:1\"><span class=\"ordinal\">06</span><div class=\"rails\"><i></i><i></i><i></i></div><b class=\"actor\">应用侧 BLAST <span>↻</span></b><span class=\"signal local\">归还本地槽位</span></div></div></div><figcaption>Android 12 已能找到 BLAST 记录。release 回调关联具体缓冲和帧，收到回调后仍须遵守写前的释放依赖。</figcaption></figure>",
   "本地消费者从队列取得 BufferItem，在事务中附带图层、缓冲、帧号和回调。",
   "SF 不再需要该次提交时可以沿回调交回释放信息。客户端再据具体使用记录处理归还。",
   "SF 是这条本地队列的直接消费者吗？",
   "本地消费后通过事务把图像交给 SF。回调可以晚到，归还时仍需使用正确的同步依赖。"
  ],
  "1104": [
   "m11-c04",
   "SurfaceControl 修改图层，Surface 给生产者提供绘制目标。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 11.04　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">SurfaceControl</span><span class=\"edge\">事务修改位置与裁剪</span><span class=\"target\">图层状态</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">Surface</span><span class=\"edge\">连接生产者写入缓冲</span><span class=\"target\">图像内容</span></div></div><figcaption>窗口移动可不换图像，内容更新也可不动窗口。两者需要同时生效时，再查同步事务和提交帧。</figcaption></figure>",
   "控制句柄使调用者能对目标层提交属性事务。",
   "生产端则要取得图像、写入并交回。使用 BLAST 时内容可以和几何变化协调提交，避免出现新位置配旧尺寸的过渡。",
   "移动窗口为何不需要每次重画？",
   "前者允许重用图像。后者即使复用同一分配，也可能有新的内容帧号。"
  ],
  "0807": [
   "m08-c07",
   "沿同一块存储的读写关系区分 acquire、release 和 present。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 08.07　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">生产者写完</span><span class=\"edge\">acquire fence</span><span class=\"target\">消费者可读</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">消费端用完</span><span class=\"edge\">release fence</span><span class=\"target\">生产者可重写</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">显示提交</span><span class=\"edge\">present fence</span><span class=\"target\">按显示契约观察呈现</span></div></div><figcaption>信号关联的对象和方向不同。队列转移所有权、fd 移交与实际发信号可以发生在不同时间。</figcaption></figure>",
   "生产端提供的写完成信号在消费端被称为 acquire。",
   "消费端的 release 保护下一轮复用。屏幕的 present 信号要按具体显示契约解释，不能替代光学测量。",
   "哪个信号能证明缓冲可以重新写？",
   "上一次消费者的 release 保护后续重写。逐屏 present 不能无条件替代每层释放。"
  ],
  "0806": [
   "m08-c06",
   "缓冲能吸收短时抖动，持续供过于求则会积压、阻塞或丢弃。",
   "<figure class=\"diagram time\" aria-label=\"时间线 · ms\"><div class=\"figtop\"><b>图 08.06　时间线 · ms</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"ruler\"><b>0</b><b>15</b><b>30 ms</b></div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>帧 A</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:33.33333%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–10 等消费</span></div></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>帧 B</b><div class=\"bands\"><i class=\"tone0\" style=\"left:13.33333%;width:53.33333%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>4–20 等消费</span></div></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><b>帧 C</b><div class=\"bands\"><i class=\"tone0\" style=\"left:26.66667%;width:73.33333%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>8–30 等消费</span></div></div></div><figcaption>示例假定 FIFO、容量足够且不丢弃。多一个槽可推迟生产者阻塞，却可能增加内容年龄。可替换队列结果会不同。</figcaption></figure>",
   "生产周期短于消费周期时，队列容量决定何时出现背压。",
   "若优先显示最新内容，还要检查是否允许替换未消费项目。丢弃旧内容可能降低延迟，却改变了最终序列。",
   "加入第三个槽会减少延迟吗？",
   "前者可能让生产者更早阻塞，后者改变最终显示的内容。吞吐、排队年龄和丢弃数应并列。"
  ],
  "0902": [
   "m09-c02",
   "请求的图层状态需要经过层级与输出空间计算才能得到可见区域。",
   "<figure class=\"diagram layers\" aria-label=\"图层剖面\"><div class=\"figtop\"><b>图 09.02　图层剖面</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">简化为 100 单位宽的水平切片</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>子层请求</b><div class=\"plane\"><i style=\"left:10%;width:80%\"></i></div><span>局部请求范围</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>父裁剪</b><div class=\"plane\"><i style=\"left:20%;width:50%\"></i></div><span>映射到同一坐标</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><b>无额外遮挡</b><div class=\"plane\"><i style=\"left:20%;width:50%\"></i></div><span>输出可见区域</span></div></div><figcaption>子层请求 [10,90)，父层仅允许 [20,70)，在同坐标且无遮挡时交集为 [20,70)。多显示器还需各自变换。</figcaption></figure>",
   "前端把请求的层级与局部属性解析为供后续阶段使用的快照。",
   "合成端还需针对每个输出建立对应关系，同一层在内屏与外屏上的可见区域可能不同。",
   "一个 Layer 在两个显示器上的可见面积一样吗？",
   "投影与遮挡依赖输出。输入状态相同也可能产生不同的可见区。"
  ],
  "0903": [
   "m09-c03",
   "每个输出按策略准备合成，必要时生成客户端目标。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 09.03　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">Output 准备路径</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">同步准备</span><span class=\"edge\">prepareFrame</span><span class=\"target\">进入 finishFrame</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">异步预测成功</span><span class=\"edge\">沿用准备结果</span><span class=\"target\">进入 finishFrame</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">异步预测未命中</span><span class=\"edge\">按实际策略补做</span><span class=\"target\">进入 finishFrame</span></div></div><figcaption>异步准备允许策略选择与部分渲染重叠，预测失败需检查结果是否可用。设备能处理全部图层时不必为它们重画客户端目标。</figcaption></figure>",
   "同步方式等待策略选择后再处理需要的客户端工作。",
   "异步方式可以先按预测准备目标，待真实结果返回后检查能否复用。finishFrame 需要考虑已有结果，不能把 composeSurfaces 画成每次都重新调用。 在 finishFrame 中，若需要新的客户端目标且没有可用结果，再进入 composeSurfaces。",
   "异步准备一定能缩短关键路径吗？",
   "预测失败可能丢弃部分预备结果或重做工作。比较实际等待缩短量与额外绘制，避免只数并发线程。"
  ],
  "0905": [
   "m09-c05",
   "RenderEngine 可为设备合成准备一张已经混合的目标图像。",
   "<figure class=\"diagram flow\" aria-label=\"处理流程\"><div class=\"figtop\"><b>图 09.05　处理流程</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">客户端合成</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"edge\">获取目标缓冲</span><b class=\"target\">构造输入层</b></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"edge\">drawLayers</span><b class=\"target\">完成依赖</b></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"edge\">交付目标</span><b class=\"target\">Composer</b></div></div><figcaption>客户端目标承载需要 SF 绘制的那部分层。检查目标是否复用、RenderEngine 在哪条线程执行，以及返回的同步对象何时满足。</figcaption></figure>",
   "合成器整理每个输入层的源裁剪、目标坐标、变换和混合方式，再确定输出缓冲。",
   "RenderEngine 接收输入依赖，返回描述目标就绪条件的结果。检查是否实际发生绘制，避免漏掉复用路径。",
   "客户端合成就是应用重画吗？",
   "这里的客户端是 HWC 的客户端。应用缓冲可复用，SF 仍可能绘制混合目标。"
  ],
  "0710": [
   "m07-c10",
   "此处的判断取决于归一化后的传递函数与特例。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 07.10　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">needsToneMapping</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">P3 与 sRGB 同传递</span><span class=\"edge\">归一后相同</span><span class=\"target\">返回假</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">PQ 到 sRGB</span><span class=\"edge\">传递不同</span><span class=\"target\">返回真</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">线性与 sRGB 互转</span><span class=\"edge\">显式排除</span><span class=\"target\">返回假</span></div></div><figcaption>A16 此函数取 transfer 掩码，保留 LINEAR、HLG、ST2084，其余归为 sRGB。外层线性变暗和其他颜色处理另判，函数返回假不排除色域转换。</figcaption></figure>",
   "比较前先屏蔽色域和范围位，再对传递函数归一化。",
   "保留线性、HLG 和 ST2084，其余在这段函数中按 sRGB 类别处理。随后还要排除线性与 sRGB 间的特殊转换。",
   "dataspace 整数不同就要做色调映射吗？",
   "三组依次为假、真、假。LUT 查表是一种实现手段，是否走它还要看外层配置。"
  ],
  "1701": [
   "m17-c01",
   "先确定允许的模式，再比较各层偏好与策略权重。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 17.01　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">刷新选择</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">硬约束</span><span class=\"edge\">允许 60 与 120</span><span class=\"target\">过滤 90</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">视频 24 fps</span><span class=\"edge\">120 除以 24 为 5</span><span class=\"target\">均匀重复</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">动画 60 fps</span><span class=\"edge\">两档均整除</span><span class=\"target\">再看权重和策略</span></div></div><figcaption>教学例只展示候选与节奏匹配，真实打分还受兼容类型、可见层权重、触摸和功耗政策影响。</figcaption></figure>",
   "策略规定可用范围，图层则带着可见性、偏好和兼容要求参与匹配。",
   "一个更适合视频的候选如果被上限过滤，后续再高的匹配分也无法让它生效。",
   "策略只准 60 Hz 时视频如何显示？",
   "60 除以 24 为 2.5，可能交替 2 和 3 拍。被过滤掉的 120 即使节奏更理想也不可选。"
  ],
  "1206": [
   "m12-c06",
   "固定刷新下，非整数比可能产生不均匀的驻留时间。",
   "<figure class=\"diagram track\" aria-label=\"刷新节奏\"><div class=\"figtop\"><b>图 12.06　刷新节奏</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">同一段约 66.67 ms，每格为该行的一次刷新</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>90 Hz</b><div class=\"ticks\"><i class=\"tone1\">A</i><i class=\"tone1\">A</i><i class=\"tone2\">B</i><i class=\"tone3\">C</i><i class=\"tone3\">C</i><i class=\"tone0\">D</i></div><span>每张交替维持两拍和一拍</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>120 Hz</b><div class=\"ticks\"><i class=\"tone1\">A</i><i class=\"tone1\">A</i><i class=\"tone2\">B</i><i class=\"tone2\">B</i><i class=\"tone3\">C</i><i class=\"tone3\">C</i><i class=\"tone0\">D</i><i class=\"tone0\">D</i></div><span>每张都维持两拍</span></div></div><figcaption>90 Hz 的间隔可交替约 11.11 与 22.22 ms，平均约 16.67 ms。实际切换模式或可变刷新时重新测量。</figcaption></figure>",
   "固定 90 Hz 的一个节拍约为 11.11 ms。",
   "若 60 fps 内容要维持平均速度，某些图像要被重复扫描。面板选择其他模式或采用可变周期时，固定间隔推演不再直接适用。",
   "90 Hz 如何显示平均 60 fps？",
   "两段时间都约 66.67 ms，前者帧间隔不匀。实际内容节奏要从时间线验证。"
  ],
  "1307": [
   "m13-c07",
   "系统记录能量出部分软件延迟，物理端点需要额外观测。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 13.07　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">端到端延迟</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">物理接触</span><span class=\"edge\">传感器采样</span><span class=\"target\">需外部基准</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">事件时间</span><span class=\"edge\">处理到系统呈现</span><span class=\"target\">可用系统记录</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">扫描与响应</span><span class=\"edge\">实际发光</span><span class=\"target\">需光学观测</span></div></div><figcaption>若采样在 10 ms、系统呈现在 36 ms，可报告软件段 26 ms。物理端到端还缺两头。</figcaption></figure>",
   "硬件采样给出软件可见的输入起点，系统呈现事件只对应显示协议中的时刻。",
   "评估真实触摸到光线变化，还要考虑采样前的等待、扫描位置和像素响应。",
   "系统 trace 可以测出真实触屏到发光吗？",
   "触摸检测之前和面板光学响应通常不在系统轨道中。跨设备时还需校准时间。"
  ],
  "0111": [
   "m01-c11",
   "先核对时钟、单位与有效性，再计算间隔。同为纳秒也可能来自不同时间基准。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 01.11　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">深睡前 → 深睡后 · 示例读数</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">uptime</span><span class=\"edge\">10 000 → 10 020 ms</span><span class=\"target\">增加 20 ms</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">elapsedRealtime</span><span class=\"edge\">15 000 → 20 020 ms</span><span class=\"target\">增加 5 020 ms</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">墙上时间</span><span class=\"edge\">期间可能校时</span><span class=\"target\">需另外校准</span></div></div><figcaption>同一对采样点上，两种增量相差 5 000 ms，可解释为约 5 秒的深睡影响。两个时钟在起点已有 5 秒差值，不能拿一端的绝对读数去减另一端。</figcaption></figure>",
   "Android 的 uptime 系列使用单调时间，深睡期间不累积。elapsedRealtime 使用包含深睡的启动时间。墙上时间服务于日历和日志，人为校时也能改变它。多数据源记录可通过 trace 中的时钟快照对齐，已经归一到 trace 时间轴的数据不应重复转换。",
   "看 fence 时还要检查状态。getSignalTime 遇到无效对象、查询失败或尚未满足可能返回特殊值，合并信号还要找最后完成的组成项。遇到 VSync 预测目标和实际唤醒之差时，先确认两者的语义。调度偏移不自动等于时钟换算常数。",
   "把 5000 ms 的起点差固定加到整段 uptime 上可行吗？",
   "本例经过深睡后差值已变为 10000 ms。跨越休眠时应用分段时钟快照，避免单一常量外推。"
  ],
  "1408": [
   "m14-c08",
   "单个 surface token 可以对应不同层和不同显示帧。",
   "<figure class=\"diagram compare\" aria-label=\"路径对照\"><div class=\"figtop\"><b>图 14.08　路径对照</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">真实样本 · surface 212512</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">StatusBar 1704</span><span class=\"edge\">display 212540</span><span class=\"target\">On-time Present</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">NotificationShade 1710</span><span class=\"edge\">display 212562</span><span class=\"target\">Late Present</span></div></div><figcaption>实测两条应用记录起点仅差 40 ns。按时间最近或 surface token 单独连接都会丢失图层语义。打开实验室运行查询。 状态栏和通知面板都来自 com.android.systemui。</figcaption></figure>",
   "先选中 SystemUI 的真实进程实例，按 surface_frame_token 查出候选，保留层名、实际行 ID 和 display_frame_token。",
   "再按每个显示标识查所有相关记录，检查缺失、丢弃与多层关系。",
   "同一 surface token 为什么对应不同显示帧？",
   "层可分别进入不同显示帧。212540 还关联其他内容，不能把每个显示 token 当成唯一应用记录。"
  ],
  "1403": [
   "m14-c03",
   "先区分应用层与显示层记录，再谈连接条件。",
   "<figure class=\"diagram net\" aria-label=\"数据与控制\"><div class=\"figtop\"><b>图 14.03　数据与控制</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">应用预期</span><span class=\"edge\">进程实例和 surface token</span><span class=\"target\">核查预期时间窗</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">应用实际</span><span class=\"edge\">再看图层与实际记录 ID</span><span class=\"target\">保留每层差异</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">显示实际</span><span class=\"edge\">有效 display token</span><span class=\"target\">查 SF 行</span></div></div><figcaption>同一 token 可出现多层，预期记录也可能不唯一。先数候选、看 flow，再做时长比较。</figcaption></figure>",
   "actual_frame_timeline_slice 中应用记录带有图层语义，显示帧汇聚多张输入。",
   "保留原始记录 ID 才能检查连接前后的数量。缺少有效关联时要让该行继续留在调查表里。",
   "如何避免连接产生重复行？",
   "212512 有两条应用记录。对每条分别核对显示帧，不要让去重操作悄悄删掉其中一层。"
  ],
  "1407": [
   "m14-c07",
   "及时入队不能排除图像生产工作迟到。",
   "<figure class=\"diagram time\" aria-label=\"时间线 · ms\"><div class=\"figtop\"><b>图 14.07　时间线 · ms</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"ruler\"><b>0</b><b>6</b><b>12 ms</b></div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><b>生产端</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:41.66667%\"></i><i class=\"tone1\" style=\"left:41.66667%;width:58.33333%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–5 提交前</span><span><i class=\"tone1\"></i>5–12 等待写完</span></div></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><b>目标</b><div class=\"bands\"><i class=\"tone0\" style=\"left:0.00000%;width:83.33333%\"></i><i class=\"tone1\" style=\"left:83.33333%;width:16.66667%\"></i></div><div class=\"spans\"><span><i class=\"tone0\"></i>0–10 可用预算</span><span><i class=\"tone1\"></i>10–12 超期</span></div></div></div><figcaption>示例时间线。示例假定该帧确实需要这张缓冲且时钟一致。等待发生在消费端不能单凭此认定消费端慢。</figcaption></figure>",
   "一个缓冲可以带着未满足的 acquire 依赖交给下游。",
   "消费者可以先处理无关工作，直到真正使用图像才需要结果。记录两者之间有多少工作被覆盖。",
   "在 5 ms 提交，10 ms 截止，为什么还会晚？",
   "第一种满足读依赖，第二种晚于目标。第一种仍可能有后续合成延迟，不能从单个条件证明整帧按时。"
  ],
  "1503": [
   "m15-c03",
   "沿图像可读、合成开始和呈现依赖逐段核实。",
   "<figure class=\"diagram fork\" aria-label=\"条件分支\"><div class=\"figtop\"><b>图 15.03　条件分支</b><div class=\"focus-controls\" hidden><button data-move=\"-1\" aria-label=\"上一步\">←</button><button data-focus>分步看</button><button data-move=\"1\" aria-label=\"下一步\">→</button></div></div><div class=\"canvas\"><div class=\"source\">SF 侧迟到复核</div><div class=\"step \" data-step=\"1\" ><span class=\"ordinal\">01</span><span class=\"origin\">队列已交付</span><span class=\"edge\">acquire 未满足</span><span class=\"target\">仍查上游</span></div><div class=\"step \" data-step=\"2\" ><span class=\"ordinal\">02</span><span class=\"origin\">图像可读</span><span class=\"edge\">SF 主线程未运行</span><span class=\"target\">查调度</span></div><div class=\"step \" data-step=\"3\" ><span class=\"ordinal\">03</span><span class=\"origin\">合成已提交</span><span class=\"edge\">显示依赖仍晚</span><span class=\"target\">查设备侧</span></div></div><figcaption>先按有效显示 token 查关联层，再核对合成截止。SF 的 CPU 持续时间不足以判定 GPU 或面板完成。</figcaption></figure>",
   "在已匹配的显示帧上，分别问输入是否齐备、合成线程是否及时运行、设备结果是否如期返回。",
   "若任一段没有可用数据，不把余下时间自动算给 SF。",
   "应用已经入队，能把问题移交 SF 吗？",
   "若可读性未知，保留上游解释。若可读及时但 SF 本身很晚才开始，再查主线程和调度。"
  ]
 },
 "*{box-sizing:border-box}\n:host{--paper:#f6f9f9;--ink:#102d3d;--main:#006e61;--line:#d4e1e4;--mint:#90f0d9;--bright:#1dc7aa;--panel:#23475a;--mono:Consolas,\"SFMono-Regular\",monospace}\n[hidden]{display:none!important}\nbody{margin:0;background:var(--paper);color:var(--ink);font:16px/1.8 \"Microsoft YaHei\",\"PingFang SC\",\"Noto Sans SC\",sans-serif;overflow-wrap:anywhere}\nbutton,a,summary{font:inherit;color:var(--main);cursor:pointer}\nbutton{background:none;border:1px solid transparent;border-radius:6px;padding:3px 8px}\nbutton:hover{border-color:currentColor}\na{text-decoration:none}\na:hover{text-decoration:underline}\n:focus-visible{outline:3px solid #de9135;outline-offset:2px}\nh2:focus{outline:none}\nheader{background:white;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}\nheader nav,main,footer{display:flex;margin:auto;max-width:1220px;width:94%;gap:28px}\nheader nav{height:62px;align-items:center;font-size:15px}\n.home{margin-right:auto;font-weight:700;color:var(--ink);font-size:19px;display:flex;align-items:center;gap:10px}\n.home:before{content:\"\";width:19px;height:19px;background:repeating-linear-gradient(0deg,var(--main) 0 4px,transparent 4px 7px);transform:skewY(-20deg)}\nmain{padding:32px 0 48px;align-items:flex-start;gap:5%}\naside{width:26%;font-size:14px;position:sticky;top:82px;max-height:calc(100vh - 102px);overflow:auto;scrollbar-width:thin;padding-right:9px}\naside p{color:#44616e;line-height:1.75}\nh1,h2,h3,h4{margin:4px 0 14px;line-height:1.4;letter-spacing:-.02em}\nh1{font-size:23px}\nh2{font-size:clamp(26px,2.4vw,34px);margin:7px 0 10px}\nh3{margin-top:28px;font-size:21px}\nsmall,.eyebrow,.figtop,.ordinal{font:600 13px/1.65 var(--mono);color:var(--main);letter-spacing:.03em}\n.progress{display:flex;align-items:center;gap:12px;color:var(--main);margin-bottom:10px}\nprogress{width:50%;flex:1;height:9px;accent-color:var(--main)}\naside nav a{display:flex;gap:11px;padding:9px 10px;line-height:1.65;border-radius:7px;color:#304f5d}\naside nav b{color:var(--main);font:15px/1.65 var(--mono);min-width:18px}\naside nav a:hover,aside [aria-current]{background:#d9f3ea;color:#005247;text-decoration:none}\naside [aria-current]{font-weight:bold}\n.back{display:block;margin-top:12px;border-top:1px solid var(--line);padding:15px 4px}\narticle{min-width:0;flex:1}\n.chapter{scroll-margin-top:88px}\n.chapter+.chapter{margin-top:70px}\n.reading .chapter{margin-top:0}\n.eyebrow,.figtop,.turn{display:flex;align-items:center;gap:12px;justify-content:space-between}\n.mark{border-color:#b6d7d1}\n.mark[aria-pressed=true]{background:#d9f3ea}\n.answer{font-size:19px;line-height:1.65;color:#2c5362;margin:9px 0 18px}\n.diagram{background:var(--ink);color:white;margin:0;border-radius:14px;box-shadow:0 8px 18px #143e4c10;overflow:hidden}\n.figtop{padding:14px 22px 12px;color:var(--mint)}\n.focus-controls{display:flex;gap:5px;align-items:center}\n.focus-controls button{color:white;border-color:#577582;padding:3px 9px;min-width:34px}\n.focus-controls button:hover{background:var(--panel)}\n.canvas{padding:8px 22px 22px;font-size:15px;line-height:1.55}\nfigcaption{font-size:15px;color:#274856;background:#e1f1ee;padding:15px 22px;line-height:1.8}\n.step{position:relative;padding-left:37px;border-radius:6px}\n.step[role=button]{cursor:pointer}\n.ordinal{position:absolute;left:6px;top:50%;transform:translateY(-50%);color:var(--mint)}\n.focusing .step:not(.lit){opacity:.55}\n.step.lit,.step[role=button]:hover{background:#244b5d;box-shadow:0 0 0 1px var(--bright)}\n.step.lit .ordinal{color:white}\n.source,.origin,.target,.heads b{display:block;padding:10px 8px;background:var(--panel);border-radius:6px;text-align:center;font-weight:600}\n.source{width:fit-content;margin:0 auto 14px;min-width:35%;background:#10584f;border:1px solid #38b29c;padding:8px 15px}\n.edge{position:relative;text-align:center;display:block;padding:4px 6px;color:var(--mint);font-size:14px}\n:is(.net,.state,.fork,.tree,.compare) .step{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.35fr);align-items:center;gap:7px;margin-top:7px;padding-block:3px;padding-right:4px}\n:is(.net,.state,.fork,.flow,.loop) .edge{border-bottom:2px solid var(--bright);margin-right:3px}\n:is(.net,.state,.fork,.flow,.loop) .edge:after{content:\"\";position:absolute;bottom:-5px;right:0;border:4px solid transparent;border-left:9px solid var(--bright);border-right:none}\n:is(.fork,.tree) .canvas{position:relative}\n:is(.fork,.tree) .source{margin:0 auto 0 38px}\n:is(.fork,.tree) .step{margin-left:17px;padding-left:49px}\n:is(.fork,.tree) .ordinal{left:20px}\n:is(.fork,.tree) .step:before{content:\"\";position:absolute;inset:-34px auto 50% 0;width:14px;border-left:1px solid #63a498;border-bottom:1px solid #63a498}\n:is(.fork,.tree) .step:nth-child(2):before{top:-12px;width:12px}\n:is(.fork,.tree) .source:before{content:\"\";position:absolute;left:17px;top:50%;width:21px;border-top:1px solid #63a498;bottom:-15px;border-left:1px solid #63a498}\n:is(.fork,.tree) .source{position:relative}\n:is(.fork,.tree) .source:before{left:-21px}\n:is(.fork,.tree) .step:not(:last-child):after{content:\"\";position:absolute;left:0;top:50%;bottom:-8px;border-left:1px solid #63a498}\n.tree .target,.compare .target{background:#183d4d;border-bottom:1px solid #4d7383;font-weight:400}\n:is(.flow,.loop) .canvas{max-width:750px;margin:auto}\n:is(.flow,.loop) .source{margin:0 0 7px auto;width:50%}\n:is(.flow,.loop) .step{display:grid;grid-template-columns:45% 53%;align-items:center;gap:2%;margin-top:4px;padding-block:4px}\n:is(.flow,.loop) .target{position:relative}\n:is(.flow,.loop) .target:before{position:absolute;content:\"↓\";top:-15px;left:calc(50% - 8px);line-height:18px;color:var(--mint);font-size:19px}\n.return{text-align:right;padding:8px;color:var(--mint)}\n.lanes{padding-left:34px}\n.heads,.rails{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));text-align:center;gap:4px}\n.heads b{padding:8px 4px}\n.rails{position:absolute;inset:0;pointer-events:none}\n.rails i:before{content:\"\";display:block;width:50%;height:100%;border-right:1px dashed #537787}\n.seq .step{padding:7px 0 11px}\n.seq .ordinal{left:-30px}\n.signal{position:relative;display:block;text-align:center;color:white;line-height:1.45;min-height:24px;padding-bottom:2px;width:calc((var(--b) - var(--a))*100%/var(--n));margin-left:calc((var(--a) + .5)*100%/var(--n));border-bottom:2px solid var(--bright);text-shadow:1px 1px var(--ink),-1px -1px var(--ink)}\n.signal:after{content:\"\";position:absolute;bottom:-5px;right:0;border:4px solid transparent;border-left:9px solid var(--bright);border-right:0}\n.signal.left:after{right:auto;left:0;transform:rotate(180deg)}\n.signal.local{width:calc(100% / var(--n));margin-left:calc(var(--a)*100%/var(--n));border:none;color:var(--mint)}\n.signal.local:after{content:\" ↻\";position:static;border:0}\n.actor{display:none}\n.time .step,.layers .step,.track .step{display:grid;grid-template-columns:23% 1fr;row-gap:5px;column-gap:9px;align-items:center;padding-block:9px;padding-right:6px}\n.bands,.ruler,.plane{height:22px;position:relative;background:repeating-linear-gradient(90deg,#27485b 0 calc(10% - 1px),#59717e calc(10% - 1px) 10%);border-radius:3px}\n.ruler{display:flex;margin-left:calc(23% + 36px);justify-content:space-between;background:none;color:var(--mint);font:14px var(--mono)}\n.bands i,.plane i{position:absolute;top:0;height:100%;border-right:1px solid #123}\n.spans,.layers .step>span:last-child,.track .step>span:last-child{grid-column:2;color:#d5e9ee;font-size:14px}\n.spans{display:flex;gap:4px 15px;flex-wrap:wrap}\n.spans i{display:inline-block;width:10px;height:10px;margin-right:5px;border-radius:2px}\n.tone0,.plane i{background:#54dcc2}\n.tone1{background:#ffca7c}\n.tone2{background:#84bafa}\n.tone3{background:#e2b0f8}\n.ticks{display:flex;gap:2px}\n.ticks i{flex:1;min-width:0;font:bold 15px/2 var(--mono);color:var(--ink);text-align:center;border-radius:3px}\n.study{font-size:17px;line-height:1.9}\n.study p{margin:10px 0 18px}\ndetails{border:1px solid var(--line);border-radius:9px;padding:14px 18px;background:#fff;margin-bottom:12px;font-size:16px}\nsummary{line-height:1.75;color:var(--ink)}\nsummary b{display:inline-block;color:var(--main);margin:0 12px 0 6px}\ndetails[open] summary{border-bottom:1px solid var(--line);padding-bottom:10px}\n.study details p{margin-bottom:0}\n.proof h4{margin:18px 0 0}\n.proof p,.proof small{font-size:14px;color:#476272}\n.proof section a{display:flex;gap:12px;font:14px/1.6 var(--mono);padding:5px;background:#f6f9fa;border-bottom:1px solid #dae3e7}\n.proof b{min-width:64px;text-align:right}\ncode{color:var(--ink);font:inherit}\n.related{display:flex;flex-wrap:wrap;gap:6px 22px;font-size:15px;margin:20px 0}\n.related small{margin-right:6px}\n.to-lab{background:var(--main);color:white;border-radius:5px;padding:6px 10px}\n.turn{border-top:1px solid var(--line);padding:20px 0}\n.next{margin-left:auto;text-align:right;max-width:75%;font-weight:bold}\n.next small{display:block}\nfooter{justify-content:center;border-top:1px solid var(--line);padding:22px 0;align-items:center;font-size:14px;flex-wrap:wrap}\n#menu{display:none}\n@media (max-width:960px){\n main{display:block;width:min(94%,840px);padding:20px 0}\n aside{width:100%;position:static;max-height:none}\n .reading aside{display:none}\n .open aside{display:block;position:fixed;top:60px;bottom:0;left:0;padding:18px 4%;z-index:4;background:var(--paper);overflow:auto}\n .reading #menu{display:block;background:var(--main);color:white}\n}\n@media(max-width:650px){\n header nav{height:55px;font-size:13px;gap:10px;white-space:nowrap}\n .home{font-size:14px;gap:5px}\n .home:before{width:13px;height:14px}\n .open aside{top:55px}\n h2{font-size:24px}\n .answer{font-size:17px}\n .study{font-size:16px}\n .canvas{font-size:14px;padding:5px 10px 14px}\n .figtop{padding:11px;gap:4px;font-size:12px}\n figcaption{font-size:14px;padding:12px 14px}\n .ordinal{font-size:12px;left:3px}\n .step{padding-left:23px}\n .edge{font-size:13px;padding:3px}\n .origin,.target{padding:8px 4px}\n :is(.net,.state,.fork,.tree,.compare) .step{gap:5px;grid-template-columns:1fr 1.15fr 1.25fr}\n :is(.fork,.tree) .step{margin-left:2px;padding-left:25px}\n :is(.fork,.tree) .ordinal{left:8px}\n :is(.fork,.tree) .step:before{width:7px}\n :is(.fork,.tree) .source{margin-left:23px}\n :is(.fork,.tree) .step:nth-child(2):before{width:6px}\n .lanes{padding:0}\n .heads,.rails{display:none}\n .seq .step{padding:6px 5px 6px 25px;border-bottom:1px solid #365566}\n .seq .ordinal{left:2px}\n .actor{display:block;font-weight:400;color:var(--mint);font-size:13px}\n .actor span{font-size:15px}\n .signal,.signal.local{border:none;margin-left:0;text-align:left;width:100%;color:white}\n .signal:after,.signal.local:after{display:none}\n .ruler{margin-left:calc(23% + 24px)}\n .spans,.track .step>span:last-child,.layers .step>span:last-child{font-size:13px}\n details{padding:12px;font-size:15px}\n .proof section a,.proof small{font-size:12px}\n .proof b{min-width:48px}\n .focus-controls{gap:3px}\n .focus-controls button{padding:5px;min-width:30px}\n footer{gap:10px}\n}\n@media(max-width:390px){.home:before{display:none}header nav{font-size:12px;gap:7px}.figtop{flex-wrap:wrap}.home{font-size:13px}.eyebrow{font-size:12px}}\n@media print{\n header,aside,footer,.mark,.turn,.focus-controls{display:none!important}\n main{display:block;width:100%}\n body,.study{font-size:11pt;background:white}\n .diagram{print-color-adjust:exact;-webkit-print-color-adjust:exact;break-inside:avoid}\n .chapter[hidden]{display:block!important}\n .chapter+.chapter{break-before:page}\n .focusing .step:not(.lit){opacity:1}\n .proof section{break-inside:avoid}\n}\n"
]

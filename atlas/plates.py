"""Subject-specific plates. Distances are schematic unless an axis is drawn.
Each part number binds marks to the matching sentence in the step reader.
"""
from ink import (Ink, INK, SUB, RULE, BLUE, GREEN, OCHRE, GRAY, ICE, FOAM,
                 SAND, ASH, WHITE, PAINT)

from trace_data import snapshot

TRACE=snapshot()
PLATES={}


def plate(keys,kind):
    def add(func):
        for key in keys.split():
            assert key not in PLATES
            PLATES[key]=(kind,func)
        return func
    return add


@plate('0101','进程关系')
def processes(f,key):
    # Boot edges are intentionally separate from the logical service request.
    narrow=f.narrow
    left=72 if narrow else 138
    right=f.w-left
    w=134 if narrow else 206
    x=left-w/2
    x2=right-w/2
    f.box(f.x-w/2,5,w,40,'init',tone='s')
    f.line(f.x,45,f.x,60,c=BLUE)
    f.part(1)
    f.arrow(f.x,60,left,60,left,92)
    f.text(left,82,'启动原生服务',14,BLUE,True,halo=True)
    f.box(x,92,w,60,'SurfaceFlinger','组织图层合成','g',14 if narrow else 16)
    f.part(2)
    f.arrow(f.x,60,right,60,right,92)
    f.text(right,82,'启动虚拟机',14,BLUE,True,halo=True)
    f.box(x2,92,w,60,'zygote','派生进程')
    f.part(3)
    f.arrow(right,152,right,176,left,176,left,219)
    f.text(left,201,'派生',14,BLUE,True,halo=True)
    f.box(x,219,w,63,'system_server','WMS 等系统服务','b',14 if narrow else 16)
    f.part(4)
    f.arrow(right,176,right,219)
    f.text(right,201,'提供应用进程',14,BLUE,True,halo=True)
    f.box(x2,219,w,63,'SystemUI','通知面板与状态栏','g')
    f.part(5)
    f.arrow(left,282,left,313,right,313,right,282,c=OCHRE,dash='5 3')
    f.tag(f.x,318,'请求启动组件',OCHRE,14)
    f.part()
    return 336,[
        'init 单独拉起 SurfaceFlinger。它有自己的进程和主线程。',
        'init 也启动 zygote。zygote 负责准备运行环境和派生进程。',
        'system_server 由 zygote 派生。WMS 在这里管理窗口。',
        'SystemUI 运行在应用进程里。画通知栏的主线程属于这个进程。',
        '虚线单列启动组件的请求。请求方是系统服务，提供应用进程的是 zygote 一侧。']


@plate('0112','通信边界')
def wires(f,key):
    # Left/right always denote participants. The verb and transport are on the edge.
    n=f.narrow
    links=[
        ('SystemUI','WMS','Binder','登记窗口','b'),
        ('输入分发端','UI 线程','InputChannel','事件与回执','b'),
        ('UI 线程','RenderThread','进程内任务队列','移交树状态','b'),
        ('应用侧 BLAST','SurfaceFlinger','图层事务','缓冲引用与依赖','g'),
        ('SurfaceFlinger','HWC','Composer HAL','合成命令与结果','g')]
    steps=[]
    y=0
    for i,(a,b,transport,payload,tone) in enumerate(links,1):
        if i in (1,2):
            f.panel(6,y+17,'A　建窗时' if i==1 else 'B　滑动更新时',f.w-12)
            y+=27
        w=111 if n else 172
        f.part(i)
        if n:
            f.box(4,y,w,40,a,tone=tone,size=13.5)
            f.box(f.w-w-4,y,w,40,b,tone=tone,size=13.5)
            f.arrow(4+w,y+20,f.w-w-4,y+20,c=PAINT[tone][1])
            if i in [2,5]:f.arrow(f.w-w-4,y+26,4+w,y+26,c=PAINT[tone][1])
            f.text(f.x,y+59,transport+'  ·  '+payload,13.5,PAINT[tone][1],True)
            y+=74
        else:
            f.box(4,y,w,48,a,tone=tone)
            f.box(f.w-w-4,y,w,48,b,tone=tone)
            f.arrow(4+w,y+24,f.w-w-4,y+24,c=PAINT[tone][1])
            if i in [2,5]: f.arrow(f.w-w-4,y+29,4+w,y+29,c=PAINT[tone][1])
            f.text(f.x,y+16,transport,15,PAINT[tone][1],True)
            f.text(f.x,y+46,payload,14,SUB)
            y+=64
        f.part()
        if i==1:
            f.rule(y-5)
        steps.append(a+' 与 '+b+'　'+transport+' · '+payload+'。')
    steps[0]+='窗口建立后通常可以复用输入通道。'
    steps[1]+='回执描述事件处理进度。'
    steps[2]+='这次换线程仍在 SystemUI 进程里。'
    steps[3]+='共享图像的像素不需要逐个写入事务。'
    steps[4]+='设备可反馈合成类型变更。'
    return y,steps


@plate('1101','生命周期')
def lifetime(f,key):
    narrow=f.narrow
    l=16 if narrow else 130
    r=f.w-15
    w=r-l
    def pos(t): return l+w*t
    f.text(r,18,'相对次序　→',13,SUB,anchor='end')
    y=27
    for i,(name,spans) in enumerate([
        ('窗口状态',[(0,1,'WindowState','b')]),
        ('绘制目标',[(.1,.54,'Surface A','g'),(.57,.94,'Surface B','g')]),
        ('屏上内容',[(.21,.73,'旧缓冲 A','s'),(.73,.94,'新缓冲 B','o')])],1):
        f.part(i)
        f.text(10,y+(15 if narrow else 25),name,14,SUB,True,'start')
        if narrow:y+=22
        for a,b,label,tone in spans:
            f.box(pos(a),y,w*(b-a),39,label,tone=tone,size=14)
        f.part()
        y+=59
    a,b=pos(.57),pos(.73)
    for x in (a,b):
        f.line(x,y-59,x,y+1,c=OCHRE,dash='3 3')
    f.line(a,y,a,y+6,b,y+6,b,y,c=OCHRE)
    f.text(f.x,y+28,'新目标已建立，屏幕暂时仍用旧内容',14,OCHRE,True)
    return y+40,[
        '窗口登记后，WMS 可在整个区间里保留同一个 WindowState。',
        '重建绘制目标后，生产者转向 Surface B。图中 A、B 表示两代目标。',
        '沿两条虚线之间的区间读。新内容还未呈现，显示侧仍可保留旧缓冲。']


@plate('0905','图层与合成目标')
def client_target(f,key):
    # The shapes on the left reappear in the output. The HWC-only status bar
    # is added later, so it is intentionally absent from the client target.
    n=f.narrow
    w=102 if n else 166
    xa=6 if n else 42
    xb=f.w-xa-w
    a=xa+w/2
    b=xb+w/2
    f.part(1)
    f.text(a,20,'面板 P · CLIENT',14,BLUE,True)
    f.text(b,20,'壁纸 W · CLIENT',14,GREEN,True)
    def panel(x,y):
        f.rect(x,y,w,35,ICE,BLUE,2)
        f.card(x+7,y+7,w-14,21,WHITE,BLUE)
    def background(x,y):
        f.rect(x,y,w,74,FOAM,GREEN,2)
        f.path(f'M{x+5} {y+66} l{w*.28} -22 {w*.22} 14 {w*.15} -10 L{x+w-5} {y+66} Z',
               GREEN,1,fill='#a6c8bb')
        f.dot(x+w*.78,y+44,5,GREEN)
    f.rect(xa,38,w,74,WHITE,RULE,2,1,'4 3')
    panel(xa,38)
    background(xb,38)
    f.text(a,98,'透明区',13,SUB)
    f.text(f.x,81,'＋',19,INK,True)
    f.arrow(a,112,a,163,c=BLUE)
    f.arrow(b,112,b,163,c=GREEN)
    f.tag(a,143,'等 P 可读',BLUE,13.5)
    f.tag(b,143,'等 W 可读',GREEN,13.5)
    f.part(2)
    f.box(xa,163,xb+w-xa,54,'SF  ·  RenderEngine','按裁剪、变换和叠放顺序绘制','s',16)
    f.arrow(a,217,a,259,c=GREEN)
    f.tag(a,244,'写目标',GREEN)
    background(xa,259)
    panel(xa,259)
    f.text(a,358,'客户端目标 T',14,INK,True)
    f.part(3)
    f.arrow(xa+w,296,xb,296,c=OCHRE)
    f.tag(f.x,283,'T 的引用',OCHRE,13.5)
    f.tag(f.x,318,'＋ 依赖',OCHRE,13.5)
    f.box(xb,259,w,74,'HWC','等 T 可读','g',16)
    f.text(b,358,'再组合状态栏',14,INK,True)
    f.part(4)
    f.note(5,388,'应用可沿用 P 和 W，SF 仍可能重画 T','s')
    return 430,[
        '状态栏走 DEVICE 路径。这里只展开两个 CLIENT 输入。虚线框内面板下方透明，可看见下层壁纸。',
        'SF 准备可写的目标 T。RenderEngine 在满足输入依赖后取样，先画壁纸，再叠面板。',
        'HWC 接收的是合成目标 T 和对应的 acquire 依赖。这张图不含另交给设备处理的状态栏。',
        '即使 P 和 W 的像素没变，改变叠放位置也可能需要重画 T。若输入和合成条件未变，还可检查是否复用已有目标。']


@plate('0904','合成分工')
def composition(f,key):
    n=f.narrow
    if n:
        f.panel(6,16,'输入图层 · 本次验证后的分工示例',308)
        f.part(1)
        f.box(6,35,142,48,'状态栏','DEVICE','b')
        f.box(166,35,148,48,'面板 ＋ 背景','CLIENT','g')
        f.part(2)
        f.arrow(240,83,240,117,c=GREEN)
        f.box(166,117,148,53,'RenderEngine','由 SF 组织绘制','g')
        f.arrow(240,170,240,200,c=GREEN)
        f.box(166,200,148,48,'客户端目标','一张合成图像','g')
        f.part(3)
        f.arrow(77,83,77,280)
        f.tag(77,150,'交设备处理',BLUE)
        f.arrow(240,248,240,280,c=GREEN)
        f.box(6,280,308,42,'HWC 组合输出',tone='s')
        f.part(4)
        f.arrow(160,322,160,345)
        f.phone(129,345,62,89,.60)
        f.text(115,391,'同一屏幕',14,SUB,True,'end')
        f.text(204,391,'一次呈现',14,SUB,True,'start')
        h=441
    else:
        f.panel(8,23,'图层',112)
        f.panel(213,23,'按验证结果分工',164)
        f.panel(477,23,'设备输出',145)
        f.rule(34)
        f.part(1)
        f.box(8,52,120,47,'状态栏','DEVICE')
        f.box(8,130,120,47,'面板','CLIENT','g')
        f.box(8,202,120,47,'背景','CLIENT','g')
        f.part(2)
        f.arrow(128,154,172,154,172,184,212,184,c=GREEN)
        f.line(128,226,172,226,172,184,c=GREEN)
        f.dot(172,184,3,GREEN)
        f.box(212,158,169,53,'RenderEngine','由 SF 组织绘制','g')
        f.arrow(296,211,296,241,c=GREEN)
        f.box(212,241,169,43,'客户端目标',tone='g')
        f.part(3)
        f.arrow(128,76,495,76,495,127)
        f.tag(289,65,'交给设备处理',BLUE,14)
        f.arrow(381,263,495,263,495,185,c=GREEN)
        f.box(442,127,106,58,'HWC','组合输出','s')
        f.part(4)
        f.arrow(548,156,571,156)
        f.phone(571,104,64,104,.63)
        h=300
    return h,[
        '示意一次协商结果。状态栏交给设备处理，面板和背景需要客户端合成。图层类型可以随帧变化。',
        '这里的客户端是 SF。RenderEngine 把两个相邻的 CLIENT 层画入客户端目标。',
        '设备使用客户端目标和 DEVICE 层。实际读取输入前，必须满足相应写入依赖。',
        '同一轮输出里，状态栏可以保留旧像素，面板则可以使用新内容。']


@plate('1004','逐层释放与逐屏呈现')
def display_fences(f,key):
    # This is an identity diagram. The vertical axis does not order signal times.
    n=f.narrow
    w=113 if n else 181
    margin=8 if n else 45
    x,y=margin,f.w-margin-w
    a,b=x+w/2,y+w/2
    f.text(a,18,'上次使用',14,SUB,True)
    f.text(b,18,'本次提交',14,SUB,True)
    for j,label in enumerate(('A','B'),1):
        f.part(j)
        t=41+(j-1)*68
        f.box(x,t,w,43,label+'₀　旧图',tone='b',size=15)
        f.arrow(x+w,t+21,y,t+21,c=SUB)
        f.tag(f.x,t+13,'层 '+label,SUB,13.5)
        f.box(y,t,w,43,label+'₁　新图',tone='g',size=15)
    f.part()
    f.rule(182)
    f.text(f.x,208,'本次显示提交后，返回的信号各对应谁？',14,INK,True,fit=f.w-12)
    f.part(1)
    f.box(6,234,f.x-13,56,'release A','保护 A₀ 的复用','b',15)
    f.part(2)
    f.box(6,302,f.x-13,56,'release B','保护 B₀ 的复用','b',15)
    f.part(3)
    f.rect(f.x+7,234,f.x-13,124,FOAM,GREEN)
    mx=f.x+7+(f.x-13)/2
    f.text(mx,260,'present D',16,GREEN,True)
    f.text(mx,287,'物理屏 D',14,INK,True)
    f.text(mx,312,'本轮 A₁ ＋ B₁',14,INK,True)
    f.text(mx,339,'一次呈现反馈',13.5,GREEN)
    f.part(4)
    f.note(5,384,'按对象配对，图中没有规定发信号的先后','o')
    return 426,[
        '假设 A、B 都由设备处理且本轮都换图。层 A 的 release 对应设备对 A₀ 的上一次读取。',
        '同理，层 B 的 release 保护 B₀。即使两层的信号时间恰好相同，也要按层追踪。',
        '物理屏 D 的 present 对应本次提交。它不能单独证明所有旧图的其他读者都已结束。',
        '这里假设两层都返回有效释放信号。若缺少独立 fd，要核对接口约定和错误码，不能拿屏幕信号补值。']


@plate('0807','访问依赖')
def fences(f,key):
    n=f.narrow
    f.panel(6,18,'A　跟踪同一块缓冲 B',f.w-12)
    if n:
        f.part(1)
        f.box(5,37,127,51,'生产者写 B','GPU 工作','g')
        f.box(188,37,127,51,'消费者读 B','合成使用','b')
        f.arrow(68,88,68,126,252,126,252,88,c=OCHRE)
        f.tag(160,120,'acquire · 写完可读',OCHRE,14)
        f.part(2)
        f.arrow(252,37,252,29,318,29,318,176,69,176,69,207,c=OCHRE,dash='5 3')
        f.tag(178,168,'release · 用完可重写',OCHRE,14)
        f.box(5,207,127,51,'再次写 B','下一次使用','g')
        f.text(152,226,'即使已取到槽位，',14,SUB,anchor='start')
        f.text(152,247,'仍要满足写前依赖。',14,SUB,anchor='start')
        y=279
    else:
        f.part(1)
        f.box(6,52,133,57,'生产者写 B','GPU 工作','g')
        f.box(254,52,132,57,'消费者读 B','合成使用','b')
        f.arrow(139,81,254,81,c=OCHRE)
        f.tag(196,69,'acquire',OCHRE,15)
        f.text(196,103,'写完可读',14,OCHRE)
        f.part(2)
        f.box(501,52,133,57,'再次写 B','下一次使用','g')
        f.arrow(386,81,501,81,c=OCHRE,dash='5 3')
        f.tag(444,69,'release',OCHRE,15)
        f.text(444,103,'用完可重写',14,OCHRE)
        y=139
    f.part()
    f.rule(y)
    f.panel(6,y+29,'B　另看显示器 D 的一次提交',f.w-12)
    f.part(3)
    w=98 if n else 163
    f.box(6,y+50,w,45,'显示提交',tone='s')
    f.box(f.w-6-w,y+50,w,45,'呈现反馈',tone='s')
    f.arrow(6+w,y+74,f.w-6-w,y+74,c=OCHRE)
    f.tag(f.x,y+65,'present',OCHRE,15)
    f.part()
    f.note(6,y+114,'按层匹配旧缓冲，按显示器匹配呈现','o')
    return y+157,[
        '先把写入者和读取者标在 B 两侧。图层事务可以先走，真正读取前要满足 acquire 依赖。',
        '复用同一块 B 时，确认上次读取已结束。即使槽位已经交还，也要满足对应的 release 依赖。',
        'present 描述显示提交。要回答某张旧缓冲能否覆盖，还得回到对应的使用和释放记录。']


@plate('1302','触摸路由')
def touch(f,key):
    n=f.narrow
    w=f.w
    f.part(1)
    f.phone(10,8,83,130,.68)
    f.dot(46,36,8,WHITE,BLUE,1.6)
    f.dot(46,36,3,BLUE)
    f.arrow(46,48,46,107,c=OCHRE,dash='4 3')
    f.text(111,37,'DOWN 落在通知卡片',15,BLUE,True,'start')
    f.text(111,70,'MOVE 移到原卡片外',15,OCHRE,True,'start')
    f.text(111,106,'仍可保持原窗口目标',14,SUB,False,'start')
    y=161
    if n:
        f.rule(149)
        f.box(5,y+5,125,53,'EventHub','读取设备事件','s')
        f.arrow(130,y+31,180,y+31)
        f.box(180,y+5,135,53,'InputReader','转换触摸样本')
        f.part(2)
        f.arrow(247,y+58,247,y+95)
        f.box(180,y+95,135,55,'InputDispatcher','选定窗口','b',14)
        f.arrow(180,y+123,130,y+123)
        f.box(5,y+95,125,55,'InputChannel','交给窗口','b',14)
        f.part(3)
        f.arrow(67,y+150,67,y+187)
        f.box(5,y+187,125,54,'ViewRootImpl','进入界面树','g',14)
        f.arrow(130,y+214,180,y+214,c=GREEN)
        f.box(180,y+187,135,54,'父容器 / 子项','分发到控件','g')
        h=y+249
    else:
        f.line(320,6,320,325,c=RULE,dash='4 3')
        f.box(361,8,224,47,'EventHub','读取设备事件','s')
        f.arrow(473,55,473,88)
        f.box(361,88,224,47,'InputReader','转换触摸样本')
        f.part(2)
        f.arrow(473,135,473,168)
        f.box(361,168,224,56,'InputDispatcher','按手势状态选择窗口')
        f.arrow(361,196,281,196)
        f.box(30,168,251,56,'InputChannel','送到 SystemUI 窗口')
        f.part(3)
        f.arrow(155,224,155,263)
        f.box(30,263,251,56,'ViewRootImpl → 父容器 → 子项','在同一个窗口内分发','g')
        f.note(345,274,'先看窗口，再查 View 内部接管','s',273)
        h=332
    return h,[
        '设备记录位置变化，EventHub 读取，InputReader 转为触摸语义。',
        'InputDispatcher 结合 DOWN 命中和资格选定窗口。后续 MOVE 还要看已有手势状态和转移。',
        '窗口内部再做分发。控件处理者改变时，系统选择的窗口仍可以保持不变。']


@plate('1305','输入批处理')
def samples(f,key):
    f.panel(6,17,'采样时间　/　ms · 示意',f.w-12)
    f.part(1)
    f.arrow(14,72,f.w-9,72,c=SUB)
    pts=[f.x-(104 if f.narrow else 195),f.x,f.x+(104 if f.narrow else 195)]
    for i,x in enumerate(pts):
        f.dot(x,72,6,WHITE,BLUE,2)
        f.text(x,54,f'{2+i*4} ms',14,BLUE,True)
        f.text(x,95,'y = '+str([18,31,46][i]),14,SUB)
    f.part(2)
    f.rect(7,150,f.w-14,100,ASH,RULE,6)
    f.text(f.x,243,'一次 MOVE 回调',14,INK,True)
    for j,x in enumerate(pts):
        f.arrow(x,104,x,162,c=BLUE if j<2 else GREEN)
        f.box(x-45,162,90,53,'历史点 '+str(j) if j<2 else '当前点',
              str(2+j*4)+' ms','b' if j<2 else 'g',14)
    f.part(3)
    f.note(7,270,'historySize = 2　｜　合计 3 个样本','g')
    return 312,[
        '同一根手指连续移动，设备在 2、6、10 ms 记录了三个位置。',
        '批量消费时，较早的两个样本可作为 history，末尾样本作为本次 MOVE 的当前位置。',
        '统计时把历史点和当前点一起读取。一次回调可能含三个样本，真实丢弃还要另找证据。']


@plate('0109','队列选择')
def queue(f,key):
    left=12 if f.narrow else 195
    w=(f.w-left-8)/4
    for i,(action,cells) in enumerate([
        ('A 已到期，先执行 A',['A','屏障','B','C']),
        ('屏障在队首，B 暂留',['','屏障','B','C']),
        ('已到期的异步 C 先执行',['','屏障','B','C']),
        ('移除屏障，执行 B',['','','B',''])],1):
        y=5+(i-1)*(88 if f.narrow else 69)
        f.part(i)
        f.text(9,y+(15 if f.narrow else 27),action,14,INK,True,'start',f.w-14 if f.narrow else left-17)
        if f.narrow:y+=24
        for j,cell in enumerate(cells):
            x=left+w*j
            if cell=='屏障':
                f.box(x,y,w-6,42,cell,tone='o')
            elif cell:
                select=(i,cell) in [(1,'A'),(3,'C'),(4,'B')]
                f.box(x,y,w-6,42,cell+(' · 异步' if cell=='C' else ' · 同步'),tone='g' if select else 's',size=13.5,border=2 if select else 1)
                if select:f.line(x+4,y+47,x+w-10,y+47,c=GREEN,sw=2.5)
            else:f.rect(x,y,w-6,42,WHITE,RULE,3,1,'3 4')
        if i==3:
            f.arrow(left+1.5*w,y+43,left+1.5*w,y+55,left+3.5*w,y+55,left+3.5*w,y+45,c=OCHRE,dash='4 2')
    f.part()
    y+=63
    f.note(6,y,'下划线标记取走的消息　·　A → C → B','g')
    return y+43,[
        '屏障和消息都已到期。排在屏障前的 A 可以先被派发。',
        '轮到屏障时，同步消息 B 不能继续。',
        'C 是异步消息，且已到期，可以越过屏障。',
        '移除屏障后再派发 B。这里表示选择顺序，不规定底层队列实现。']


@plate('1201','回调顺序')
def callbacks(f,key):
    phases=[
      ('INPUT','处理输入','吸收最新位移'),
      ('ANIMATION','推进动画','更新目标值'),
      ('INSETS_ANIMATION','更新系统栏等动画','改变可用区域'),
      ('TRAVERSAL','遍历界面树','按需布局或记录'),
      ('COMMIT','应用侧收尾','完成本轮回调')]
    f.panel(7,20,'一次 Choreographer.doFrame',f.w-14)
    x=11
    w=158 if f.narrow else 225
    for i,(name,verb,effect) in enumerate(phases,1):
        y=38+(i-1)*65
        f.part(i)
        if i!=1:f.arrow(x+w/2,y-20,x+w/2,y)
        f.box(x,y,w,45,name,tone='g' if i==4 else 'b',size=14 if f.narrow else 16)
        f.text(x+w+14,y+17,verb,14,INK,True,'start',f.w-x-w-17)
        f.text(x+w+14,y+38,effect,13.5,SUB,False,'start',f.w-x-w-17)
    f.part()
    f.rule(364)
    f.note(6,380,'COMMIT 之后，还要另查合成与显示','o')
    return 420,[a+'　'+b+'，'+c+'。'+('此处只表示回调阶段，不能证明已呈现。' if i==4 else '该阶段可以为空。') for i,(a,b,c) in enumerate(phases)]


@plate('1203','帧时间与预算')
def clocks(f,key):
    l=18
    span=f.w-36
    def pos(t):return l+(t-80)*span/30
    f.arrow(l,117,f.w-6,117,c=SUB)
    for t in [80,100,104,110]:
        x=pos(t)
        f.line(x,104,x,128,c=SUB)
        f.text(x,146,t,13.5,SUB,True)
    f.part(1)
    f.rect(pos(80),53,pos(100)-pos(80),35,ICE,BLUE)
    f.text((pos(80)+pos(100))/2,76,'动画已过 20 ms',14,BLUE,True)
    f.text(l,32,'起点',14,BLUE,True,'start')
    f.text(pos(100),32,'帧时间',14,BLUE,True)
    f.line(pos(80),37,pos(80),113,c=BLUE,dash='4 3')
    f.line(pos(100),37,pos(100),113,c=BLUE,dash='4 3')
    f.part(2)
    f.rect(pos(104),160,pos(110)-pos(104),32,SAND,OCHRE)
    f.line(pos(104),120,pos(104),192,c=OCHRE,dash='4 3')
    f.line(pos(110),120,pos(110),192,c=OCHRE,dash='4 3')
    f.text((pos(110)+pos(104))/2,181,'6 ms',14,OCHRE,True)
    f.text(pos(104)-10,181,'实际开始',14,OCHRE,True,'end')
    f.text(pos(110),214,'截止',14,OCHRE,True,'end')
    f.text(l,178,'时间 / ms',13,SUB,anchor='start')
    return 224,[
        '起点 80 ms，本轮的帧时间是 100 ms。对 100 ms 的线性动画，这一步进度为 20%。',
        '执行到 104 ms 才开始，距 110 ms 只剩 6 ms。不能用这次实际开始时刻替换帧时间。']


@plate('0308','属性快照')
def alpha(f,key):
    n=f.narrow
    x1,x2=(102,244) if n else (271,503)
    if n:x1,x2=133,257
    w=105 if n else 169
    f.text(x1,19,'暂存属性',14,BLUE,True)
    f.text(x2,19,'渲染侧属性',14,GREEN,True)
    for i,(label,a,b) in enumerate([
        ('初始','1.0','1.0'),('第一次写','0.6','1.0'),
        ('第二次写','0.4','1.0'),('同步后','0.4','0.4')],1):
        y=33+(i-1)*70
        f.part(i)
        f.text(4 if n else 20,y+28,label,14,INK,True,'start')
        for xx,v,tone in [(x1,a,'b'),(x2,b,'g')]:
            fill,col=PAINT[tone]
            f.rect(xx-w/2,y,w,46,fill,col)
            f.rect(xx-w/2+7,y+7,31,32,WHITE,RULE)
            f.add(f'<g opacity="{v}">')
            f.rect(xx-w/2+9,y+9,27,28,col)
            f.add('</g>')
            f.text(xx+17,y+28,v,16,INK,True)
        if i==4:f.arrow(x1+w/2,y+23,x2-w/2,y+23,c=OCHRE)
    f.part()
    f.note(6,306,'渲染侧只经历 1.0 → 0.4，可能跳过 0.6','g')
    return 348,[
        '假定初始两侧的 alpha 都是 1.0，且没有独立动画。',
        'UI 改成 0.6，先写暂存值并标脏。渲染侧仍看到 1.0。',
        '下一次同步前，暂存值已被 0.4 覆盖，脏位仍在。',
        '同步消费脏位。已有显示列表可以继续复用，渲染时使用新的透明度。']


@plate('0305 0312 0403 0902','空间剖面')
def coverage(f,key):
    scenarios={
        '0305':[
            ('原布局',[(10,50,'b')],'left = 10，translationX = 0'),
            ('只平移',[(35,75,'g')],'left = 10，translationX = 25'),
            ('重新布局',[(35,75,'s')],'left = 35，translationX = 0')],
        '0312':[
            ('上层遮挡',[(45,65,'o')],'不透明覆盖 [45, 65)'),
            ('父窗口开孔',[(20,80,'b')],'这里标出的区域允许下层透出'),
            ('下层内容',[(20,80,'s')],'独立图像范围 [20, 80)'),
            ('实际可见',[(20,45,'g'),(65,80,'g')],'扣除遮挡，余下两段')],
        '0403':[
            ('旧位置',[(10,50,'b')],'方块宽 40，原来在 [10, 50)'),
            ('新位置',[(35,75,'g')],'向右平移 25，移动到 [35, 75)'),
            ('只更新新区',[(10,35,'o'),(35,75,'g')],'[10, 35) 可能残留旧像素'),
            ('合并损伤',[(10,75,'g')],'更新 [10, 75)，旧背景也得到恢复')],
        '0902':[
            ('子层请求',[(10,90,'b')],'同一坐标系内请求 [10, 90)'),
            ('父级裁剪',[(20,70,'s')],'只保留 [20, 70)'),
            ('显示器 A',[(20,70,'g')],'没有额外遮挡，可见宽度 50'),
            ('显示器 B',[(20,45,'g'),(45,70,'o')],'设右侧 [45, 70) 被遮挡，只剩宽度 25')]}
    rows=scenarios[key]
    n=f.narrow
    l=12 if n else 132
    span=f.w-l-14
    def pos(t):return l+span*t/100
    f.panel(5,15,'同一水平切片 · 横向坐标',f.w-10)
    for t in range(0,101,10):
        x=pos(t)
        f.text(x,43,t,12.6,SUB)
        f.line(x,49,x,54,c=SUB)
    f.line(l,55,l+span,55,c=RULE)
    y=68
    desc=[]
    for i,(name,bands,hint) in enumerate(rows,1):
        f.part(i)
        if n:
            f.text(l,y+9,name,13.5,INK,True,'start')
            y+=19
        else:f.text(9,y+18,name,15,INK,True,'start')
        f.rect(l,y,span,25,ASH,r=1)
        for a,b,tone in bands:
            bg,col=PAINT[tone]
            f.rect(pos(a),y,pos(b)-pos(a),25,bg,col,r=1)
            if tone=='o':
                for j in range(int((pos(b)-pos(a)-9)/9)):
                    start=pos(a)+j*9+1
                    f.line(start,y+23,start+9,y+2,c=OCHRE,sw=1)
            else:
                f.text((pos(a)+pos(b))/2,y+17,f'{a}–{b}',13,col,True,fit=pos(b)-pos(a)-3)
        f.text(l,y+45,hint,13.5,SUB,False,'start',span)
        f.part()
        desc.append(name+'　'+hint+'。')
        y+=65
    return y-6,desc


@plate('0302','损伤传播')
def dirty(f,key):
    f.panel(5,18,'子 View 在父坐标 (20, 10)',f.w-10)
    f.part(1)
    x=13 if f.narrow else 148
    f.rect(x,36,167,116,ASH,SUB)
    f.rect(x+60,66,91,62,ICE,BLUE)
    f.rect(x+60,66,24,18,SAND,OCHRE,1,1.5)
    f.line(x+72,75,x+125,47,x+173,47,c=OCHRE)
    f.text(x+180,52,'局部 8 × 6',14,OCHRE,True,'start')
    f.text(x+104,112,'子 View',14,BLUE,True)
    f.text(x+9,140,'父级',13,SUB,True,'start')
    f.text(x+180,92,'硬件与软件的',14,SUB,anchor='start')
    f.text(x+180,114,'起点相同',14,SUB,anchor='start')
    f.part()
    f.rule(171)
    for i,(label,method,result,tone) in enumerate([
        ('硬件加速','后代失效通知','RT 另算损伤','b'),
        ('软件绘制','偏移与裁剪','[20,10,28,16]','g'),
        ('尚未挂载','缺少窗口关联','无法推断刷新','s')],2):
        f.part(i)
        y=(i-2)*59+190
        w=81 if f.narrow else 139
        endw=111 if f.narrow else 166
        f.box(4,y,w,43,label,tone=tone,size=14)
        f.arrow(4+w,y+27,f.w-4-endw,y+27,c=PAINT[tone][1])
        f.text((f.w+w-endw)/2,y+18,method,13.5,SUB,fit=f.w-w-endw-14)
        f.box(f.w-4-endw,y,endw,43,result,tone=tone,size=14)
    return 366,[
        '同一块局部脏区从子 View 原点开始，宽 8、高 6。',
        '已挂载且硬件加速时，父级通过 onDescendantInvalidated 收到通知。不能拿局部矩形直接当最终损伤。',
        '软件路径在没有额外变换、滚动或裁剪时，两个角各加 (20, 10)。',
        '尚未挂载时，缺少与窗口的关联。']


@plate('0603 0311 0504 0501','对象关系')
def objects(f,key):
    data={
       '0603':('同一类 Canvas 绘制操作',[
          ('HWUI','SkiaRecordingCanvas','SkiaDisplayList','节点树可包含子 RenderNode 引用'),
          ('SkPictureRecorder','SkRecorder','SkRecord','结束录制得到可回放的 SkPicture')]),
       '0311':('HardwareRenderer 发起一次帧调用',[
          ('View 树','保留绘制操作','根 RenderNode','根节点与子列表组成要同步的结构。'),
          ('mNativeProxy','选择上下文','RenderProxy','句柄只在本进程中有对应意义。'),
          ('FrameInfo','复制时间字段','DrawFrameTask','传入的是本轮帧信息。'),
          ('同步结果位','返回给调用侧','ViewRootImpl','调用侧据此决定后续操作。')]),
       '0504':('根 RenderNode · 一次完整树准备',[
          ('父节点','同步脏属性','新变换','旧位置和新位置都可能受影响。'),
          ('子节点 A','有新显示列表','提交新列表','内容确实改变，需要消费新的记录。'),
          ('子节点 B','内容没有改变','继续复用','遍历到它不能证明 Java 又录了一遍。'),
          ('受影响区域','汇总损伤','按需更新层','按实际影响决定需要更新哪些区域。')]),
       '0501':('窗口内 · 以平移通知卡片为例',[
          ('UI 线程','只改卡片位置','节点新属性','已有文字与背景指令可留在显示列表中。'),
          ('HWUI · RT','同步并遍历','回放到目标','渲染侧应用新变换并处理损伤。'),
          ('Skia 后端','组织绘制命令','写入窗口缓冲','设备可能在提交返回后才写完像素。'),
          ('SF 与 HWC','选择与组合','整屏输出','跨窗口组合由系统侧组织。')])}
    title,rows=data[key]
    f.note(5,5,title,'s')
    y=53
    desc=[]
    for i,(a,b,c,d) in enumerate(rows,1):
        n=f.narrow
        f.part(i)
        w=124 if n else 167
        if n:
            f.text(10,y+18,b,14,BLUE,True,'start')
            y+=26
        left=6
        right=f.w-w-6
        f.box(left,y,w,44,a,tone='b',size=14 if n else 15)
        f.arrow(left+w,y+25,right,y+25,c=BLUE)
        if not n:f.tag(f.x,y+15,b,BLUE,14)
        f.box(right,y,w,44,c,tone='g',size=14 if n else 15)
        f.text(7,y+65,d,13.5,SUB,anchor='start',fit=f.w-14)
        y+=83
        desc.append(a+'　'+b+' → '+c+'。'+d)
        f.part()
        if i<len(rows): f.rule(y-6)
    return y,desc


@plate('0402','条件矩阵')
def wake(f,key):
    n=f.narrow
    x=74 if n else 132
    w=(f.w-x-8)/2
    f.panel(5,20,'横向看能否画，纵向看何时唤醒 UI',f.w-10)
    f.text(x+w/2,55,'可画',14,BLUE,True)
    f.text(x+w*1.5,55,'跳过',14,BLUE,True)
    desc=[]
    for j in range(2):
        y=70+j*131
        f.text(x/2,y+54,'允许' if j==0 else '不能',14,INK,True)
        f.text(x/2,y+75,'早唤醒',14,INK,True)
        for k in range(2):
            f.part(j*2+k+1)
            todo='进入 draw' if k==0 else '处理遗留工作'
            a,b=('唤醒 UI',todo) if j==0 else (todo,'唤醒 UI')
            l=x+k*w
            f.rect(l,y,w-4,118,WHITE,RULE)
            for idx,act in enumerate((a,b)):
                f.box(l+6,y+8+64*idx,w-16,38,act,tone='o' if act=='唤醒 UI' else 'b',size=14)
            f.arrow(l+w/2-2,y+46,l+w/2-2,y+72)
            desc.append(('允许' if j==0 else '不能')+'早唤醒、'+('可画' if k==0 else '跳过')+'　先'+a+'，再'+b+'。')
            f.part()
    return 331,desc


@plate('0502','选择条件')
def backend(f,key):
    n=f.narrow
    width=139 if n else 205
    left=6
    right=f.w-6-width
    a,b=left+width/2,right+width/2
    f.box(left,7,width,46,'已有管线缓存？',tone='s')
    f.part(1)
    f.arrow(left+width,30,right,30)
    f.tag(f.x,21,'是',BLUE)
    f.box(right,7,width,46,'直接沿用',tone='b')
    f.part(2)
    f.arrow(a,53,a,98)
    f.tag(a+16,80,'否',BLUE)
    f.box(left,98,width,55,'use_vulkan','提供缺省偏好')
    f.arrow(a,153,a,188)
    f.box(left,188,width,55,'读取覆盖值','debug.hwui.renderer','b',15,13)
    f.part(3)
    f.arrow(left+width,216,right,216)
    f.box(right,188,width,55,'命中 skiavk？',tone='s')
    f.arrow(b,243,b,288)
    f.tag(b+17,268,'是',BLUE)
    f.box(right,288,width,42,'Skia Vulkan',tone='g')
    f.part(4)
    f.arrow(b,244,b,257,a,257,a,288)
    f.tag(a-16,271,'否',BLUE)
    f.box(left,288,width,42,'Skia GL',tone='g')
    f.part()
    f.note(5,351,'选择结果还要经过管线创建与运行验证','o')
    return 394,[
        '已有缓存时先返回选型。修改系统属性不一定会改变已有进程。',
        '首次选型先看默认偏好，再检查进程实际读到的覆盖值。',
        '命中 skiavk 会选择 Vulkan 管线。这还不能证明创建成功。',
        '这里其余候选走 GL 分支。不能推断 Vulkan 初始化失败时一定自动回退。']


@plate('0608','像素叠加')
def blend(f,key):
    # Choose one point inside the overlap. Draw two different orderings of the
    # same three primitives, with an opaque B and 60% source-over C.
    mid=f.w/2
    w=mid-8
    f.panel(6,17,'A、B 为不透明矩形，C 为半透明覆盖层',f.w-12)
    for i,(order,caption) in enumerate([('ACB','B 最后盖住交点'),('ABC','C 最后给交点着色')],1):
        f.part(i)
        x=(mid*(i-.5))
        f.text(x,51,' → '.join(order),15,INK,True)
        f.rect(x-69,67,138,105,WHITE,RULE,r=1)
        for letter in order:
            if letter=='A':
                f.rect(x-59,76,78,52,'#e2a375',OCHRE,r=0)
                f.text(x-44,96,'A',14,INK,True)
            elif letter=='B':
                f.rect(x-17,99,75,62,'#e2a375',OCHRE,r=0)
                f.text(x+45,151,'B',14,INK,True)
            else:
                f.add('<g opacity="0.60">')
                f.rect(x-49,84,82,64,'#7198c5',BLUE,r=0)
                f.add('</g>')
                f.text(x-36,141,'C',14,INK,True)
        f.dot(x+7,113,6,'none',INK,1.7)
        f.text(x,196,caption,13.5,SUB,True,fit=w-4)
        f.part()
    f.rule(213)
    f.part(3)
    f.text(f.x,240,'圈内结果改变，不能跨过 C 合并 A 与 B',14,INK,True,fit=f.w-12)
    f.part(4)
    w=(f.w-102)/3
    f.box(5,280,w,43,'有序操作',tone='s')
    f.arrow(5+w,301,51+w,301)
    f.tag(28+w,271,'flush',BLUE,13)
    f.box(51+w,280,w,43,'后端命令',tone='b')
    f.arrow(51+w*2,301,97+w*2,301)
    f.tag(74+w*2,271,'submit',BLUE,13)
    f.box(97+w*2,280,w,43,'设备队列',tone='g')
    return 337,[
        '左图先绘制 A，再叠上半透明 C，最后绘制 B。圈内最终可见 B 的原色。',
        '右图把两个同色矩形放到前面，最后叠 C。交点的输出颜色改变了。',
        '即使两个操作状态相容，也不能通过破坏中间覆盖关系来合并。',
        '再区分 flush 组织后端命令和 submit 提交设备工作。设备完成还要单独核实。']


@plate('0509','滤镜作用域')
def blur(f,key):
    for i,title in enumerate(['节点 RenderEffect','窗口背景模糊'],1):
        f.part(i)
        x=f.w*(.25 if i==1 else .75)
        f.text(x,22,title,14,INK,True)
        f.rect(x-65,41,130,173,ASH,SUB,6)
        for j in range(5):
            for k in range(5):
                f.rect(x-60+24*j,47+k*32,23,31,('#cddfed' if (j+k)%2 else '#a9c3d6'),r=0)
        if i==1:
            f.rect(x-55,88,110,72,WHITE,BLUE,4)
            for j in range(7):
                f.add(f'<g opacity="{.08+j*.025:.2f}">')
                f.card(x-45+j*.7,95+j,87,50,ICE,BLUE)
                f.add('</g>')
            f.line(x-50,157,x-50,175,x+50,175,x+50,157,c=BLUE)
            f.tag(x,183,'节点内容',BLUE,13)
        else:
            f.rect(x-59,73,118,113,'#bbd1e1',GREEN,3,1.4,'4 2')
            f.card(x-48,99,96,51,WHITE,GREEN)
            f.tag(x,176,'窗口后方',GREEN,13)
        f.text(x,240,'查应用渲染端' if i==1 else '查 SF 合成端',14,BLUE if i==1 else GREEN,True)
    f.part()
    f.line(f.x,5,f.x,252,c=RULE,dash='4 3')
    f.part(3)
    f.note(5,265,'固定采样半径，宽高减半 → 面积约为 ¼','s')
    return 307,[
        '左图滤镜输入来自节点自身。先看应用侧离屏目标和 GPU 工作。',
        '右图效果取样窗口后方的内容。先查合成侧是否执行、是否有降级。',
        '示意图只标作用范围。分别控制面积与半径，在相同设备上复测耗时。']


@plate('0615','缓冲年龄')
def age(f,key):
    f.panel(5,19,'每一帧只有一个角发生变化',f.w-10)
    for j,name in enumerate(['前两帧 A','上一帧 B','本帧 C']):
        x=f.w*(j+.5)/3
        f.rect(x-41,39,82,63,WHITE,SUB,2)
        f.rect(x+[-39,16,16][j],[41,41,80][j],23,20,[ICE,SAND,FOAM][j],[BLUE,OCHRE,GREEN][j],1)
        f.text(x,124,name,13.5,INK,True)
    f.rule(144)
    desc=[]
    for i,(label,result,why) in enumerate([
      ('age 0','保守全画','无法依赖历史'),
      ('age 1','只补 C','已含上一次结果'),
      ('age 3','补 A ∪ B ∪ C','缺少最近两次更新')],1):
        y=161+(i-1)*87
        f.part(i)
        f.text(9,y+36,label,15,BLUE,True,'start')
        x=f.x-70
        f.rect(x,y,82,63,ASH if i!=1 else FOAM,SUB,2)
        if i==1:
            for j in range(7):f.line(x+3+j*11,y+55,x+11+j*11,y+8,c=GREEN,sw=1)
        else:
            for j in (range(3) if i==3 else [2]):
                f.rect(x+[2,57,57][j],y+[2,2,41][j],23,20,[ICE,SAND,FOAM][j],[BLUE,OCHRE,GREEN][j],1)
        f.text(x+99,y+25,result,15,INK,True,'start')
        f.text(x+99,y+49,why,13.5,SUB,False,'start')
        desc.append(label+'　'+why+'，'+result+'。')
    return 420,desc


@plate('0621','坐标变换')
def rotation(f,key):
    f.panel(6,17,'顺时针旋转 90° · 坐标原点在左上',f.w-12)
    x=f.x
    f.part(1)
    f.rect(x-147,47,76,169,ICE,BLUE,2)
    f.dot(x-140,54,5,OCHRE)
    f.text(x-108,140,'原图',14,BLUE,True)
    f.text(x-109,240,'1080 × 2400',13,SUB,True)
    f.part(2)
    f.arrow(x-61,129,x-31,129)
    f.rect(x-20,92,169,76,FOAM,GREEN,2)
    f.dot(x+142,99,5,OCHRE)
    f.text(x+65,135,'旋转后',14,GREEN,True)
    f.text(x+65,195,'2400 × 1080',13,SUB,True)
    f.part(3)
    f.note(6,264,'边界点 (0, 0)　→　(2400, 0)','b')
    f.note(6,305,'像素索引 (0, 0)　→　(2399, 0)','o')
    return 346,[
        '原像素中心在 (0.5, 0.5)。圆点标出左上像素所在的角。',
        '边界点使用连续坐标。顺时针 90° 后，映射为 (H − y, x)。',
        '像素中心落在 (2399.5, 0.5)，离散下标为 (2399, 0)。']


@plate('1602','Vulkan 同步')
def wsi(f,key):
    # Column four uses S2 for image 2 again, but command resources for slot 1.
    n=f.narrow
    l=92 if n else 163
    w=(f.w-l-3)/4
    images=[2,0,1,2]
    f.panel(5,18,'同一交换链 · 两个帧槽，三张图像',f.w-10)
    f.text(6,54,'轮次',14,SUB,True,'start')
    for i in range(4):
        f.text(l+(i+.5)*w,54,'第'+str(i+1)+'轮',13.5,SUB,True)
    for j,(label,series) in enumerate([
        ('帧槽',[0,1,0,1]),('命令资源',['C0','C1','C0','C1']),
        ('图像索引',images),('呈现等待',['S2','S0','S1','S2'])]):
        y=68+j*53+(26 if j>=2 else 0)
        f.text(6,y+26,label,14,INK,True,'start')
        if j==2:
            f.rule(y-18)
        for i,val in enumerate(series):
            f.part(i+1)
            f.box(l+i*w+3,y,w-6,40,str(val),tone='b' if j<2 else 'g',size=15,border=1.8 if i==2 else 1)
            if j%2==0:f.arrow(l+(i+.5)*w,y+40,l+(i+.5)*w,y+53,c=BLUE if j==0 else GREEN)
            f.part()
    f.part(4)
    x0,x3=l+w/2,l+w*3.5
    f.arrow(x0,293,x0,326,x3,326,x3,293,c=OCHRE,dash='4 3')
    f.tag((x0+x3)/2,331,'重新取得图像 2',OCHRE,13)
    f.part()
    f.note(6,354,'重获同一图像并满足获取同步后，才复用 S2','o')
    return 396,[
       '第一轮使用帧槽 0，得到图像 2。命令资源选 C0，呈现要等待 S2。',
       '第二轮使用帧槽 1，得到图像 0。对应 C1 和 S0。',
       '第三轮回到槽 0，先确认槽位提交已完成。由于取得图像 1，选择 C0 和 S1。',
       '第四轮换到槽 1 又取得图像 2。满足获取同步后才再次用 S2。提交 fence 本身不足以证明上一次呈现等待已消费。']


@plate('0801','槽位状态机')
def slot(f,key):
    w=127 if f.narrow else 182
    off=6 if f.narrow else 28
    x1,x2=off, f.w-off-w
    a,b=x1+w/2,x2+w/2
    y1,y2=48,235
    f.box(x1,y1,w,58,'FREE','可再次出队','s')
    f.part(1)
    f.box(x2,y1,w,58,'DEQUEUED','生产者持有','b')
    f.arrow(a,y1,a,21,b,21,b,y1)
    f.tag(f.x,25,'dequeue',BLUE,15)
    f.part(2)
    f.box(x2,y2,w,58,'QUEUED','等待消费','g')
    f.arrow(b,y1+58,b,y2,c=GREEN)
    f.tag(b,185,'queue',GREEN,15)
    f.part(3)
    f.box(x1,y2,w,58,'ACQUIRED','消费者持有','g')
    f.arrow(b,y2+58,b,322,a,322,a,y2+58,c=GREEN)
    f.tag(f.x,327,'acquire',GREEN,15)
    f.part(4)
    f.arrow(a,y2,a,y1+58,c=BLUE)
    f.tag(a,185,'release',BLUE,15)
    f.part(5)
    f.arrow(x2+14,y1+58,x2+14,136,x1+w-14,136,x1+w-14,y1+58,c=OCHRE,dash='4 3')
    f.tag(f.x,140,'cancel',OCHRE,14)
    f.part()
    f.note(5,349,'顺着实线走一圈，虚线是放弃本次生产','s')
    return 392,[
        'dequeue 取得一个可用槽。生产者写入前，还要满足上一轮的释放依赖。',
        'queue 提交给队列，可以附带尚未满足的写入完成依赖。',
        'acquire 取得提交项，真正读取前要满足写入依赖。',
        '消费者 release 让槽位回到 FREE。底层分配可以继续保留。',
        '在 DEQUEUED 状态放弃这一轮可走 cancel 分支，直接归还槽位。']


@plate('0808','跨进程引用寿命')
def lifetime(f,key):
    # Draw the two independent references and the underlying allocation to a
    # shared event axis. These spans are schematic, not wall-clock durations.
    left,right=8,f.w-8
    a,b,c=[left+(right-left)*t for t in (.24,.55,.86)]
    f.panel(left,19,'同一块存储　·　按事件先后读图',f.w-16)
    for x,label in [(a,'B 导入成功'),(b,'A 退出'),(c,'B 释放')]:
        f.line(x,62,x,309,c=RULE,sw=1,dash='4 3')
        f.text(x,52,label,13.5,SUB,True)
    f.part(1)
    f.rect(left,79,b-left,40,ICE,BLUE,2)
    f.text((left+b)/2,104,'A 的本地引用',15,BLUE,True)
    f.dot(b,99,4,BLUE)
    f.arrow(a,119,a,159,c=BLUE)
    f.text(a+10,144,'传句柄',13.5,BLUE,True,'start',halo=True)
    f.part(2)
    f.rect(a,159,c-a,40,FOAM,GREEN,2)
    f.text((a+b)/2,184,'B 已持有',14,GREEN,True)
    f.line(b,160,b,198,c=GREEN,sw=1,dash='3 3')
    f.text((b+c)/2,184,'仍可持有',14,GREEN,True)
    f.dot(c,179,4,GREEN)
    f.text(b+14,105,'A 的引用结束',13.5,SUB,True,'start',halo=True)
    f.part(3)
    f.line(b,200,b,245,c=OCHRE,sw=1.6)
    f.tag(b,230,'B 的引用还在',OCHRE,14)
    f.rect(left,245,c-left,43,ASH,SUB,2)
    f.text((left+c)/2,272,'同一分配仍存活',15,INK,True)
    f.arrow(c,266,right,266,c=SUB,dash='4 3')
    f.part(4)
    f.text(right,324,'之后还要查映射、驱动与其他进程的引用',13.5,SUB,True,'end',f.w-15)
    f.note(6,347,'存储仍在 ≠ 写入已完成 ≠ 可以立即读','o')
    return 390,[
        'A 传递句柄。B 必须先成功导入并独立持有，不能依靠 A 的指针或 fd 数字。',
        'A 退出后，A 自己持有的引用结束。B 的有效引用可以继续维持这块分配。',
        '底层图像没有因这次交接而被复制。B 读取之前仍要检查使用权限和写入同步。',
        'B 释放也不能直接推算物理内存回收时刻。继续查映射、设备使用及其他持有者。']


@plate('0803','共享存储')
def allocation(f,key):
    x1,x2=f.w/4,f.w*.75
    w=138 if f.narrow else 180
    f.part(1)
    f.panel(x1-w/2,20,'进程 A · 分配',w)
    f.box(x1-w/2,36,w,52,'本地对象 A','格式与 usage')
    f.part(2)
    f.panel(x2-w/2,20,'进程 B · 导入',w)
    f.box(x2-w/2,36,w,52,'本地对象 B','导入并校验')
    f.line(f.x,6,f.x,210,c=RULE,dash='4 4')
    f.arrow(x1+37,88,x1+37,132,x2-37,132,x2-37,88)
    f.tag(f.x,136,'句柄',BLUE,14)
    f.part(3)
    f.arrow(x1-29,88,x1-29,221,c=GREEN)
    f.arrow(x2+29,88,x2+29,221,c=GREEN)
    f.tag(x1-29,183,'访问',GREEN,14)
    f.tag(x2+29,183,'访问',GREEN,14)
    f.rect(14,221,f.w-28,66,FOAM,GREEN)
    f.text(f.x,245,'同一块底层图像分配',15,INK,True)
    f.text(f.x,271,'两端的虚拟地址与 fd 编号可以不同',13.5,GREEN)
    f.part()
    f.note(6,307,'导入成功只说明获得了引用，读写另查同步','o')
    return 351,[
        '申请图像时先确定格式与用途。stride 与物理布局仍要从实际结果核实。',
        '跨进程传递句柄。另一端导入后建立自己的对象，沿导入错误排查兼容性和句柄有效性。',
        '两端各自管理引用。A 退出不必然令 B 的持有失效，访问前还要满足同步与使用约束。']


@plate('0805','队列与事务')
def blast(f,key):
    n=f.narrow
    f.rect(4,4,f.w-8,199,'#f7f9fc',RULE,5,1,'5 4')
    f.text(15,26,'应用进程',14,SUB,True,'start')
    x=14 if n else 49
    w=120 if n else 179
    a,b=x+w/2,f.w-x-w/2
    f.part(1)
    f.box(x,48,w,51,'生产者','绘入缓冲 B')
    f.arrow(a,99,a,136)
    f.tag(a,122,'queueBuffer',BLUE)
    f.box(x,136,w,51,'BufferQueue','本地槽位','b')
    f.part(2)
    f.box(f.w-x-w,136,w,51,'BLAST','本地消费者','g')
    f.arrow(x+w,160,f.w-x-w,160,c=GREEN)
    f.tag(b if n else f.x,118 if n else 151,'acquireBuffer',GREEN)
    f.part(3)
    f.arrow(b,187,b,283,c=GREEN)
    f.tag(b,230,'图层事务',GREEN,14)
    f.tag(b,254,'B 的引用与依赖',GREEN,13)
    f.box(14,283,f.w-28,59,'SurfaceFlinger','接收事务，按合成路径使用 B','s')
    f.part(4)
    f.arrow(a,283,a,187,c=OCHRE,dash='4 3')
    f.tag(a,230,'经 BLAST 归还',OCHRE,14)
    f.tag(a,254,'释放回调与依赖',OCHRE,13)
    f.part()
    f.note(6,361,'上方是应用侧的本地队列，下方按图层合成','s')
    return 404,[
        '生产者在应用侧入队。B 表示这一次使用的窗口缓冲。',
        'BLAST 在同一进程内取得队列项，承担这条 BufferQueue 的消费者角色。',
        '把 B 的引用、写入完成依赖和有关图层属性放进事务交给 SF。',
        '对应使用结束后，释放信息经 BLAST 返回本地队列。重写前仍需满足释放依赖。']


@plate('1104','内容与位置')
def reposition(f,key):
    f.panel(6,18,'对照三次显示 · 矩形代表同一图层',f.w-12)
    w=min(138,(f.w-32)/3)
    for i,(name,sub,off,content) in enumerate([
        ('初始状态','帧号 18',0,'A'),('只移图层','仍为 18',34,'A'),
        ('替换内容','帧号 19',34,'B')],1):
        f.part(i)
        x=(i-.5)*f.w/3
        f.rect(x-w/2,45,w,139,WHITE,SUB,5)
        f.rect(x-w/2+7,65,w-14,48,WHITE,RULE,4,1,'4 3')
        f.card(x-w/2+7,65+off,w-14,48,ICE if i!=3 else FOAM,BLUE if i!=3 else GREEN)
        f.text(x,54+off+13,content,13.5,INK,True,halo=True)
        f.text(x,210,name,14,INK,True)
        f.text(x,232,sub,13.5,SUB)
    f.part()
    f.note(6,255,'SurfaceControl 改几何，Surface 交新内容','b')
    return 299,[
        '起点是内容 A 和帧号 18。记录它的位置、层身份和缓冲使用。',
        '用图层事务下移，虚框是原位置。原来的像素仍可使用。',
        '在相同位置提交内容 B 后，帧号变了。分配 ID 却有可能复用。']


@plate('0903','策略分支')
def prediction(f,key):
    f.panel(6,19,'同一输出的三种准备路径 · 箭头表示先后',f.w-12)
    steps=[]
    for j,(title,a,b,c,why) in enumerate([
        ('同步准备','准备策略','按结果准备','合成收尾','等待验证结果，再决定要准备的内容。'),
        ('预测命中','预测并准备','核对命中','复用准备','验证结果与预测一致时，已有准备可继续用。'),
        ('预测未命中','预测并准备','核对未命中','按需补做','回到实际策略，核对先前工作哪些仍能复用。')],1):
        f.part(j)
        y=45+(j-1)*114
        f.text(7,y+12,title,14,INK,True,'start')
        width=(f.w-60)/3
        for i,node in enumerate((a,b,c)):
            x=6+i*(width+24)
            if i:f.arrow(x-24,y+50,x,y+50)
            f.box(x,y+29,width,43,node,tone='o' if j==3 and i==2 else 'g' if i==2 else 'b',size=14)
        f.text(6,y+96,why,13.5,SUB,anchor='start',fit=f.w-12)
        steps.append(title+'　'+why)
    return 389,steps


@plate('0710','传递函数')
def transfer(f,key):
    f.panel(6,19,'仅看此处 needsToneMapping 的判定',f.w-12)
    f.part(1)
    f.box(5,43,f.w-10,44,'提取 transfer 位，按本函数规则归类',tone='s')
    f.arrow(f.x,87,f.x,114)
    f.box(5,114,f.w-10,42,'LINEAR  /  HLG  /  ST2084  /  其余按 sRGB',tone='b',size=14)
    for i,(a,b,c) in enumerate([
         ('P3 与 sRGB','同传递函数','假'),
         ('PQ → sRGB','归类后不同','真'),
         ('线性 ↔ sRGB','特例排除','假')],2):
        f.part(i)
        y=185+(i-2)*59
        w=f.w*.37
        f.box(6,y,w,42,a,tone='b',size=14)
        f.arrow(w+6,y+26,f.w-66,y+26)
        f.text((w+f.w-60)/2,y+18,b,13.5,BLUE)
        f.box(f.w-66,y,60,42,c,tone='o' if c=='真' else 's')
    f.part()
    f.note(5,368,'返回假时，仍可能需要色域或其他转换','s')
    return 410,[
        '提取传递函数。这个函数把不属于 LINEAR、HLG、ST2084 的其他输入归入 sRGB。',
        '即使色域不同，使用同一条传递函数时，该判定也可以为假。',
        'PQ 即 ST2084。转到 sRGB 时归类不同，并且没有落入此处的排除项。',
        '线性与 sRGB 的互转是专门排除的组合。']


@plate('1206 1701 1702 1401','刷新节奏')
def cadence(f,key):
    if key=='1701':
        title='同一段 83.33 ms · 两张 24 fps 内容'
        series=[('60 Hz','AAABB','A 留 3 拍，B 留 2 拍'),('120 Hz','AAAAABBBBB','A、B 各留 5 拍')]
        callout='若策略仅允许 60 Hz，只能选第一行'
    elif key=='1401':
        title='固定 120 Hz · 连续 12 次刷新机会'
        series=[('显示','AABBCCDDEEFF','示意 6 张新图，另 6 拍复用上一张'),('计数','新续新续新续新续新续新续','7 次提交里假设 1 次未采用')]
        callout='分别统计提交数、新图数和重复刷新数'
    else:
        title='同一段 66.67 ms · 四张 60 fps 内容'
        series=[('90 Hz','AABCCD' if key=='1206' else 'ABBCDD','交替保持 2 拍和 1 拍' if key=='1206' else '交替保持 1 拍和 2 拍'),('120 Hz','AABBCCDD','A 到 D 每张保持 2 拍')]
        callout='平均速率相同，观察每次内容切换的间隔'
    f.panel(6,20,title,f.w-12)
    f.text(6,48,'一格代表对应行的一次刷新机会',13.5,SUB,anchor='start')
    x=8 if f.narrow else 105
    width=f.w-x-7
    y=68
    steps=[]
    for j,(hz,ticks,label) in enumerate(series,1):
        f.part(j)
        f.text(8,y+(13 if f.narrow else 25),hz,14,INK,True,'start')
        if f.narrow:y+=24
        w=width/len(ticks)
        for i,ch in enumerate(ticks):
            tone={'A':'b','B':'g','C':'s','D':'o','E':'b','F':'g','新':'g','续':'s'}[ch]
            fill,ink=PAINT[tone]
            xx=x+w*i
            f.rect(xx,y,w,40,fill,WHITE,r=0)
            if not i or ch!=ticks[i-1]:
                f.line(xx,y-4,xx,y+43,c=ink,sw=1.6)
            f.text(xx+w/2,y+26,ch,15,INK,True)
        f.line(x+width,y-4,x+width,y+43,c=SUB,sw=1)
        f.text(x,y+65,label,13.5,SUB,anchor='start')
        y+=89
        steps.append(hz+'　'+ticks+'。'+label+'。')
    f.part(3)
    f.note(5,y,callout,'s')
    steps.append(callout+'。')
    return y+43,steps


@plate('1307','测量边界')
def latency(f,key):
    f.panel(5,18,'取同一次可见变化 · 距离仅示意',f.w-10)
    left=18 if f.narrow else 75
    right=f.w-left
    for j,(label,val,tone) in enumerate([
        ('手指接触','需外部基准','s'),('输入样本','10 ms','b'),
        ('应用与合成','可查中间依赖','b'),('系统呈现','36 ms','b'),('屏幕发光','需光学观测','s')]):
        f.part(1 if j==0 else 2 if j<4 else 3)
        y=52+j*64
        if j<4:f.line(left,y,left,y+64,c=BLUE if j in (1,2) else GRAY,dash='' if j in (1,2) else '4 3')
        f.dot(left,y,5,WHITE,PAINT[tone][1],2)
        f.text(left+15,y+5,label,14,INK,True,'start')
        f.text(f.x+3,y+5,val,13.5,PAINT[tone][1],True)
    f.part(2)
    x=right-7
    f.line(x-10,116,x,116,x,244,x-10,244,c=GREEN,sw=1.6)
    f.tag(x-17,168,'26 ms',GREEN,14)
    f.tag(x-17,192,'软件段',GREEN,13)
    f.part()
    f.note(5,338,'36 − 10 = 26 ms　·　物理两端仍未知','s')
    return 380,[
        '接触屏幕到设备采样之间可能存在额外时间。系统 trace 往往没有真实接触时刻。',
        '确认时间基准一致和内容对应后，从 10 ms 事件到 36 ms 系统呈现是 26 ms。',
        '呈现到具体像素发光还有扫描和响应过程。要量整段需补外部观测。']


@plate('0111','时钟对照')
def clock_pair(f,key):
    f.panel(5,20,'同一对采样点　/　单位 ms',f.w-10)
    w=85 if f.narrow else 137
    for i,(name,a,b,diff,tone) in enumerate([
      ('uptime · 深睡时暂停','10 000','10 020','＋20','b'),
      ('elapsedRealtime · 包含深睡','15 000','20 020','＋5 020','g')],1):
        f.part(i)
        y=41+106*(i-1)
        f.text(7,y+17,name,14,INK,True,'start')
        f.box(6,y+36,w,46,a,tone=tone)
        f.arrow(w+6,y+59,f.w-w-6,y+59,c=PAINT[tone][1])
        f.tag(f.x,y+51,diff,PAINT[tone][1],14)
        f.box(f.w-w-6,y+36,w,46,b,tone=tone)
    f.part(3)
    f.note(5,259,'增量之差　5 020 − 20 ＝ 5 000 ms','o')
    return 302,[
        '同一时钟的两次 uptime 读数相减，得到 20 ms。',
        'elapsedRealtime 在深睡时继续累计，增量是 5 020 ms。',
        '增量相差约 5 秒。墙上时间还可能校时，不能用一个固定偏移覆盖整个区间。']


@plate('1408','从图层追显示')
def tokens(f,key):
    left,right=TRACE['target']
    delta=int(right['ts'])-int(left['ts'])
    w=(f.w-30)/2
    f.part(1)
    f.box(5,5,f.w-10,53,'SystemUI　·　upid '+left['upid'],
          'surface token　'+left['s'],'s',16,15)
    f.line(f.x,58,f.x,78,c=BLUE)
    desc=['在同一次记录中限定进程实例和 surface token。两层共用 '+left['s']+'，先完整保留两行。']
    for j,r in enumerate((left,right),2):
        x=5+(j-2)*(w+20)
        mid=x+w/2
        name,num=r['layer_name'].removeprefix('TX - ').split('#')
        ontime=r['present_type']=='On-time Present'
        result='准时' if ontime else '迟到'
        fill,c=(ICE,BLUE) if ontime else (SAND,OCHRE)
        f.part(j)
        f.arrow(f.x,78,mid,78,mid,98,c=c)
        f.rect(x,98,w,105,fill,c)
        f.text(mid,121,name,15,INK,True,fit=w-9)
        f.text(mid,143,('状态栏' if ontime else '通知面板')+' #'+num,14,SUB)
        f.line(x+9,154,x+w-9,154,c=c,sw=.8)
        f.text(mid,175,'应用行 '+r['id']+' · '+result,14,c,True,fit=w-8)
        f.text(mid,194,'无异常标签' if ontime else r['jank_type'],13,c)
        f.arrow(mid,203,mid,254,c=GREEN)
        f.tag(mid,233,'display token',GREEN,14)
        f.box(x,254,w,65,r['d'],'显示行 '+r['display_row']+' · 准时','g',18,13.5)
        desc.append(name+' #'+num+' 的应用行 '+r['id']+result+'，关联显示 '+r['d']+
                    '。SF 行 '+r['display_row']+' 自身准时。')
    f.part(4)
    f.note(5,341,f'两层起点相差 {delta} ns，却进入不同显示帧','s')
    desc.append(f'起点只差 {delta} ns。面板行标有 Buffer Stuffing，仍需顺着前几帧查内容积压，不能直接归因到 SF。')
    return 382,desc


@plate('1507','从显示反查图层')
def display_frames(f,key):
    w=(f.w-30)/2
    f.part(1)
    f.box(5,4,f.w-10,54,'SystemUI　·　全样本',
          f"{TRACE['records']} 条实际记录　/　{TRACE['surfaces']} 个不同 surface token",'s',15,14)
    f.part()
    f.text(f.x,86,'按 display token 分列，保留其他进程的输入',14,SUB,True,fit=f.w-10)
    desc=['SystemUI 的实际行数多于不同 surface token 的数量。下面按两次显示反查，桌面属于另一个进程。']
    for j,r in enumerate(TRACE['target'],2):
        f.part(j)
        x=5+(j-2)*(w+20)
        mid=x+w/2
        f.box(x,102,w,56,r['d'],'SF 行 '+r['display_row']+' · 准时','g',17,13.5)
        f.arrow(mid,158,mid,189,c=GREEN)
        items=[row for row in TRACE['inputs'] if row[3]==int(r['d'])]
        for i,(name,layer) in enumerate([('状态栏','#1704'),('面板','#1710'),('桌面','#1705')]):
            y=189+77*i
            row=next((t for t in items if t[1].endswith(layer)),None)
            if row is None:
                f.box(x,y,w,69,name+' '+layer,'无匹配记录','w',14,13,'5 4')
                continue
            rid,_,surface,_,present,_=row
            target=surface==int(r['s'])
            fill,c=(ICE,BLUE) if target else (ASH,SUB)
            f.rect(x,y,w,69,fill,c if target else 'none',3,1.5)
            f.text(mid,y+18,name+' '+layer,13.5,c,True)
            f.text(mid,y+40,surface,17,INK,True)
            late=present=='Late Present'
            f.text(mid,y+59,f'行 {rid} · '+('迟到' if late else '准时'),13,OCHRE if late else SUB,late)
        desc.append('显示 '+r['d']+' 的应用记录为'+
                    '、'.join(t[1].split('#')[0]+' '+str(t[2]) for t in items)+'。')
    f.part(4)
    f.note(5,429,'蓝框是同一个 212512，灰框是其他输入','b')
    desc.append('横看面板，212475 和 212512 先后关联两次显示。虚框只表示查询没有匹配行，不能推断状态栏消失。')
    return 471,desc


@plate('1403','记录匹配')
def join(f,key):
    n=f.narrow
    w=139 if n else 212
    left=6
    right=f.w-w-6
    f.part(1)
    f.note(5,6,'限定同一次采集、进程实例与时间窗口','s')
    f.box(left,68,w,53,'应用预期','先检查候选数')
    f.box(right,68,w,53,'应用实际','保留全部图层')
    f.arrow(left+w/2,121,left+w/2,159,right+w/2,159,right+w/2,121)
    f.tag(f.x,164,'upid + surface token',BLUE,14)
    f.part(2)
    f.arrow(right+w,94,f.w-1,94,f.w-1,219,f.w-12,219,c=GREEN)
    f.box(12,194,f.w-24,50,'实际行 ID ＋ 层名 ＋ 有效 display token',tone='g',size=14)
    f.part(3)
    f.arrow(f.x,244,f.x,307,c=GREEN)
    f.tag(f.x,279,'核对 flow 与时间窗',GREEN,14)
    f.box(12,307,f.w-24,54,'显示侧实际记录','保留缺失与多行匹配','g')
    return 370,[
        '先按进程实例和 surface token 对齐候选。不要假设预期记录只有一行。',
        '实际记录保留层名与行 ID。丢弃或缺失的显示标识需单列。',
        '有效 display token 再关联显示记录。用 flow 与时间窗复查身份，避免一对多连接放大计数。']


@plate('1503 1409','诊断路径')
def diagnosis(f,key):
    rows=([('确认本帧已交付','未入队','回查应用'),
           ('所需图像已可读','依赖未满足','沿 fence 回查'),
           ('SF 合成已推进','未开始','查线程调度'),
           ('呈现依赖已满足','仍未满足','核对设备侧')] if key=='1503' else
          [('记录完整','轨道缺失','补采数据'),
           ('关联到同一帧','身份不明','查进程与图层'),
           ('找到首个晚点','多段都晚','保留竞争假设'),
           ('能稳定复现','尚未复现','补充对照样本')])
    w=133 if f.narrow else 205
    l=5
    x=l+w/2
    endw=100 if f.narrow else 171
    right=f.w-5-endw
    desc=[]
    for j,(name,cond,choice) in enumerate(rows,1):
        f.part(j)
        y=9+(j-1)*87
        if j>1:
            f.arrow(x,y-40,x,y,c=GREEN)
            f.tag(x+15,y-15,'是',GREEN)
        f.box(l,y,w,47,name,tone='b',size=14)
        f.arrow(l+w,y+28,right,y+28,c=OCHRE,dash='4 2')
        f.text((l+w+right)/2,y+18,cond,13,OCHRE,True,fit=right-l-w-7)
        f.box(right,y,endw,47,choice,tone='o',size=14)
        desc.append(name+'？若'+cond+'，'+choice+'。')
    f.part()
    f.note(5,347,'沿实线逐项核实，虚线列出补证方向','s')
    return 388,desc


@plate('1306','属性动画')
def translate(f,key):
    n=f.narrow
    f.panel(6,19,'同一张通知卡片，两种变化',f.w-12)
    for j,(name,label,yy) in enumerate([
            ('原始状态','列表 L1',57),('纯位移','复用 L1',92),('文字变化','新列表 L2',92)],1):
        x=(j-.5)*f.w/3
        w=min(119,f.w/3-14)
        f.part(j)
        f.rect(x-w/2,39,w,125,WHITE,SUB,4)
        if j>1: f.rect(x-w/2+6,57,w-12,42,ASH,RULE,3,1,'4 3')
        f.card(x-w/2+6,yy,w-12,42,ICE if j<3 else FOAM,BLUE if j<3 else GREEN)
        if j==3:
            f.line(x-14,yy+34,x+23,yy+34,c=GREEN,sw=2)
        if j==2:
            f.arrow(x,51,x,87,c=OCHRE)
        f.text(x,189,name,14,INK,True)
        f.text(x,211,label,14,SUB)
    f.part()
    f.note(6,237,'节点平移可省重录，仍可能需要画新缓冲','b')
    return 280,[
        '在硬件加速的 View 路径里，L1 表示这张卡片已录好的文字与背景指令。',
        '改变 translationY 可以沿用 L1，在新位置回放。即使没有新的 onDraw，窗口像素仍可能更新。',
        '再修改文字，原先的指令不再描述新内容。对应节点需要重新录制，且可能需要重新布局。']


@plate('0804','访问顺序')
def buffer_access(f,key):
    rows=[
        ('dequeue','取到槽位','检查上一轮释放依赖'),
        ('写入','生产者写 B','CPU 或 GPU 执行绘制'),
        ('queue','提交 B','可附尚未满足的写入依赖'),
        ('acquire','取得队列项','读取前先满足写入依赖'),
        ('读取','消费者读 B','使用结束后归还'),
        ('release','归还槽位','下一轮写入仍可能要等')]
    w=110 if f.narrow else 174
    f.panel(6,18,'槽位归属与读写许可分开核对',f.w-12)
    for j,(event,state,why) in enumerate(rows,1):
        y=35+(j-1)*70
        f.part(j)
        if j>1:f.arrow(w/2+6,y-25,w/2+6,y,c=OCHRE if j in (2,5) else BLUE)
        f.box(6,y,w,45,event,tone='g' if j in (2,5) else 'b')
        f.text(w+22,y+16,state,14,INK,True,'start')
        f.text(w+22,y+37,why,13.5,OCHRE if j in (1,4,6) else SUB,anchor='start',fit=f.w-w-27)
    return 444,[event+'　'+state+'，'+why+'。' for event,state,why in rows]


@plate('0210','进程与线程')
def threads(f,key):
    width=(f.w-32)/2
    f.panel(6,21,'按进程实例分组，再顺着任务定位',f.w-12)
    for i,(owner,ui,rt,layer) in enumerate([('P','甲','乙','通知面板'),('Q','丙','丁','应用内容')],1):
        x=5+(i-1)*(width+22)
        center=x+width/2
        f.part(i)
        f.rect(x,42,width,219,'#f8fafc',SUB,4,1,'4 3')
        f.text(center,66,'进程 '+owner,15,INK,True)
        f.box(x+9,84,width-18,44,'线程'+ui+' · 遍历')
        f.arrow(center,128,center,183)
        f.tag(center,158,'投递任务',BLUE)
        f.box(x+9,183,width-18,54,'线程'+rt,'DrawFrames','b')
        f.part(3)
        f.arrow(center,261,center,331,c=GREEN)
        f.tag(center,289,layer,GREEN,14)
        f.text(center,310,'缓冲与事务',13.5,SUB)
    f.box(5,331,f.w-10,51,'进程 R · 组织合成',tone='g')
    return 395,[
        '先看 P 内部。甲在遍历后投递任务，乙处理 DrawFrames，是 RT 候选。',
        'Q 中也有独立的渲染线程。仅看相同的线程名，无法确认所属窗口。',
        '用图层归属和提交关系区分面板与应用。R 同时处理两者，不能据此合并两侧的进程身份。']


@plate('0910','队列就绪')
def apply_tokens(f,key):
    n=f.narrow
    f.part(1)
    f.box(6,6,f.w-12,45,'事务到达 SF　·　按 applyToken 分组',tone='s')
    left=10
    w=(f.w-42)/2
    right=f.w-w-left
    a=left+w/2
    b=right+w/2
    for x in (a,b):
        f.arrow(x,51,x,90)
    f.part(2)
    f.box(left,90,w,52,'A2','同组后继','b')
    f.arrow(a,142,a,179)
    f.box(left,179,w,52,'A1 · 队首','条件未满足','o')
    f.line(a,231,a,267,c=OCHRE,dash='5 3')
    f.line(a-42,267,a+42,267,c=OCHRE,sw=2)
    f.text(a,295,'A2 也要等',14,OCHRE,True)
    f.part(3)
    f.box(right,90,w,52,'B2','同组后继','b')
    f.arrow(b,142,b,179)
    f.box(right,179,w,52,'B1 · 队首','条件已满足','g')
    f.arrow(b,231,b,277,c=GREEN)
    f.text(b,295,'B1 可以先推进',14,GREEN,True)
    f.part()
    f.note(6,316,'假设 A、B 之间没有共同屏障或其他依赖','s')
    return 360,[
        '接收事务后还要经过收集和就绪检查。这里按两个 applyToken 画出候选队列。',
        ' A1 在队首且条件未满足。同组的后继 A2 不能靠自己就绪越过它。',
        '若 B1 就绪且与 A 没有共同依赖，它可以推进。跨组观察到的入站顺序不能证明生效顺序。']


@plate('1003','接口分支')
def validate(f,key):
    f.box(6,7,f.w-12,44,'presentOrValidate',tone='s')
    w=(f.w-32)/2
    left,right=5,f.w-w-5
    x1,x2=left+w/2,right+w/2
    for i,(x,name) in enumerate([(x1,'已提交呈现请求'),(x2,'只完成验证')],1):
        f.part(i)
        f.arrow(x,51,x,94)
        f.box(x-w/2,94,w,44,name,tone='g' if i==1 else 'b')
    f.arrow(x2,138,x2,173)
    f.box(right,173,w,57,'处理类型变化','按需准备客户端目标','b',14)
    f.arrow(x2,230,x2,269)
    f.box(right,269,w,44,'调用 present',tone='b',size=14)
    f.part(1)
    f.arrow(x1,138,x1,353,c=GREEN)
    f.tag(x1,215,'跳过重复提交',GREEN,14)
    f.part(3)
    f.arrow(x2,313,x2,353,c=GREEN)
    f.box(6,353,f.w-12,44,'收集呈现结果与相应释放信息',tone='g')
    return 407,[
        '先检查实际返回阶段。呈现请求已提交时，直接收集结果。屏幕更新仍需单独核对。',
        '如果只做了验证，还要处理类型变化，必要时准备新的客户端目标，再执行呈现。',
        '两条路径最终都要核对呈现与释放信息。DEVICE 并不保证独占某个硬件平面。']


@plate('0620','时间反馈')
def present_time(f,key):
    x,y=f.w*.24,f.w*.76
    f.part(1)
    f.text(x,26,'期望呈现',14,BLUE,True)
    f.line(x,39,x,133,c=BLUE,dash='4 3')
    f.text(x,156,'100 ms',15,BLUE,True)
    f.part(2)
    f.text(y,26,'实际反馈',14,GREEN,True)
    f.line(y,39,y,133,c=GREEN,dash='4 3')
    f.text(y,156,'116 ms',15,GREEN,True)
    f.arrow(14,107,f.w-14,107,c=SUB)
    f.dot(x,107,4,BLUE)
    f.dot(y,107,4,GREEN)
    f.line(x,80,x,71,y,71,y,80,c=OCHRE)
    f.tag(f.x,76,'相差 16 ms',OCHRE,14)
    f.part(3)
    f.rule(183)
    f.text(f.x,210,'这 16 ms 中，GPU 实际执行了多久？',14,INK,True)
    f.rect(9,230,f.w-18,50,ASH,SUB,3,1,'5 3')
    f.text(f.x,261,'未知 · 还缺 GPU 完成与显示机会',14,SUB,True)
    f.note(6,303,'匹配同一交换链和 presentID，再对齐时钟','b')
    return 348,[
        '应用提出期望呈现时刻。先确认扩展启用和时间单位，图中已换算为毫秒。',
        '同一交换链、同一 presentID 的实际反馈比期望晚 16 ms。这里只知道两个端点。',
        '补取 GPU 完成、排队与实际显示机会。Vulkan 的 presentID 不能直接作为 FrameTimeline 的 token。']


@plate('0811','行跨度')
def stride(f,key):
    f.panel(6,20,'RGBA8888 · 横向填充放大示意',f.w-12)
    left=8
    edge=f.w*.72
    right=f.w-8
    f.part(1)
    f.line(left,59,left,49,edge,49,edge,59,c=BLUE)
    f.tag((edge+left)/2,54,'1080 像素',BLUE,14)
    for i in range(4):
        y=71+36*i
        f.rect(left,y,edge-left,31,ICE,BLUE,1)
        f.text((left+edge)/2,y+21,'行 '+str(i+1)+' · 4320 字节',14,INK,True)
    f.part(2)
    f.tag((edge+right)/2,54,'＋8 像素',OCHRE,13)
    for i in range(4):
        y=71+36*i
        f.rect(edge,y,right-edge,31,SAND,OCHRE,1)
        f.text((edge+right)/2,y+21,'32 字节',13,OCHRE,True)
    f.line(left,218,left,229,right,229,right,218,c=SUB)
    f.text(f.x,254,'stride 1088 像素，行跨度 4352 字节',14,INK,True)
    f.part(3)
    f.note(5,276,'多出 32 × 2400 = 76 800 字节','o')
    return 320,[
        '例中每像素 4 字节，逻辑行宽 1080 像素，共 4320 字节。',
        '分配返回的 stride 为 1088 像素，因此每行还有 32 字节填充。图中为便于辨认放大了填充部分。',
        '仅按行填充，高 2400 行时多出 76 800 字节。多平面或压缩图像需另查布局。']


@plate('0304','测量约束')
def measurement(f,key):
    f.panel(6,17,'两轮都扣除左右各 12 px 的内边距',f.w-12)
    base=f.w-24
    for j,(parent,result,label) in enumerate([(360,336,'首轮 · 父宽上限'),(300,276,'次轮 · 父宽确定')],1):
        f.part(j)
        sx=base/360
        y=42+(j-1)*121
        w=parent*sx
        f.text(12,y+14,label+' '+str(parent)+' px',14,INK,True,'start')
        f.rect(12,y+29,w,59,SAND,OCHRE,2)
        f.rect(12+12*sx,y+29,result*sx,59,ICE if j==1 else FOAM,BLUE if j==1 else GREEN,1)
        f.text(12+w/2,y+64,('AT_MOST ' if j==1 else 'EXACTLY ')+str(result),15,INK,True)
        if j==2:f.line(12+w,y+96,12+base,y+96,c=SUB,dash='4 3')
    f.part(3)
    f.note(6,288,'规格改变后，再查是否真的调用 onMeasure','s')
    return 330,[
        '假设没有外边距，父宽上限是 360 px。两个符合条件的子项首轮上限为 336 px。',
        '父宽确定为 300 px 后，子项宽度变成 EXACTLY 276 px，而且模式也不同了。',
        '这里举 FrameLayout 的特定补测条件。measure 入口次数与 onMeasure 的实际执行次数仍要分开核对。']


@plate('0701','传递函数')
def srgb(f,key):
    # IEC sRGB inverse transfer function, positive domain. Plot real positions.
    lo=48 if f.narrow else 118
    width=f.w-lo-(29 if f.narrow else 80)
    bottom=282
    high=232
    def decode(c):return c/12.92 if c<=0.04045 else ((c+.055)/1.055)**2.4
    def x(t):return lo+width*t
    def y(t):return bottom-high*t
    f.text(7,18,'解码后的线性光强度',14,INK,True,'start')
    for a in (0,.25,.50,.75,1):
        f.line(lo,y(a),x(1),y(a),c='#d8e1e9',sw=1)
        f.line(x(a),y(1),x(a),bottom,c='#d8e1e9',sw=1)
        f.text(lo-7,y(a)+5,f'{a:g}',13,SUB,False,'end')
        f.text(x(a),bottom+21,f'{a:g}',13,SUB)
    f.line(lo,y(1),lo,bottom,x(1),bottom)
    f.text(lo+width/2,331,'归一化编码值',14,INK,True)
    f.part(1)
    f.line(lo,bottom,x(1),y(1),c=BLUE,sw=2.1,dash='6 3')
    f.tag(x(.27),y(.65),'线性编码',BLUE,14)
    f.line(x(.27),y(.62),x(.39),y(.39),c=BLUE,sw=1)
    f.part(2)
    f.line(*[v for j in range(101) for v in (x(j/100),y(decode(j/100)))],c=GREEN,sw=2.35)
    f.tag(x(.83),y(.32),'sRGB',GREEN,15)
    f.line(x(.83),y(.36),x(.78),y(decode(.78)),c=GREEN,sw=1)
    f.part(3)
    f.line(x(.5),bottom,x(.5),y(.5),c=OCHRE,dash='4 3')
    for v,c in [(.5,BLUE),(decode(.5),GREEN)]:
        f.dot(x(.5),y(v),4,WHITE,c,2)
        f.text(x(.5)-9,y(v)+4,f'{v:.3f}',14,c,True,'end',halo=True)
    f.note(5,350,'同样编码 0.5　·　线性 0.500，sRGB 约 0.214','s')
    return 391,[
       '虚线为线性编码。输入 0.5 时，归一化线性光强度也是 0.5。',
       '实线按 sRGB 的分段函数计算。输入 0.5 时取 ((0.5 + 0.055) / 1.055) 的 2.4 次方。',
       '沿 0.5 的竖线比较两个交点。这里固定原色和白点，只改变传递函数。']


@plate('0506','成本交点')
def cache(f,key):
    l=38 if f.narrow else 95
    r=f.w-(15 if f.narrow else 75)
    def x(i):return l+(r-l)*(i-1)/4
    def y(v):return 275-14*v
    f.panel(6,15,'累计成本 · 假设建层后内容不再变化',f.w-12)
    for v in (0,5,10,15):
        f.line(l,y(v),r,y(v),c=RULE,sw=1,dash='3 4')
        f.text(l-10,y(v)+5,v,13,SUB,anchor='end')
    f.line(l,46,l,y(0),r,y(0))
    for i in range(1,6): f.text(x(i),297,str(i)+' 帧',13,SUB,True)
    for j,(cost,paint,dash) in enumerate([(lambda i:3*i,BLUE,''),(lambda i:5+i,GREEN,'6 4')],1):
        f.part(j)
        f.line(x(1),y(cost(1)),x(5),y(cost(5)),c=paint,sw=2,dash=dash)
        for i in range(1,6):f.dot(x(i),y(cost(i)),4,WHITE,paint,2)
        f.tag(x(3),90 if j==1 else 205,'直接重画 3n' if j==1 else '缓存 5 + n',paint,14)
    f.part(3)
    f.line(x(2.5),y(0),x(2.5),y(7.5),c=OCHRE,dash='4 3')
    f.dot(x(2.5),y(7.5),4,OCHRE)
    f.note(6,320,'本例从第 3 帧起，复用抵消了建层成本','o')
    return 364,[
        '每次直接重画成本为 3。画 1 帧用 3，连续画 5 帧用 15。',
        '一次建层成本 5，每次采样成本 1。画 1 帧用 6，画 5 帧用 10。',
        '第 3 帧起 5 + n 小于 3n。若每帧都要重建，累计成本变成 6n，结论就变了。']


@plate('1402','派发与调度')
def dispatch(f,key):
    start=9
    unit=(f.w-2*start)/8
    f.panel(6,20,'同一时钟　/　ms · 示意',f.w-12)
    colors=[BLUE, OCHRE, GREEN]
    times=[5,6,9,12]
    for i in range(3):
        f.part(i+1)
        x=start+(times[i]-4.5)*unit
        w=unit*(times[i+1]-times[i])
        c=colors[i]
        f.rect(x,114,w,45,[ICE,SAND,FOAM][i],c,0)
        f.text(x+w/2,142,str(times[i+1]-times[i])+' ms',13,c,True,fit=w-3)
    f.part()
    for j,t in enumerate(times):
        x=start+(t-4.5)*unit
        y=55 if j!=1 else 87
        f.line(x,y+9,x,110,c=SUB,sw=1)
        f.text(x,y,['计划','唤醒','运行','截止'][j],14,INK,True)
        f.text(x,184,t,14,SUB,True)
    for j,s in enumerate(['通知偏差　6 − 5 ＝ 1 ms','等待 CPU　9 − 6 ＝ 3 ms','剩余预算　12 − 9 ＝ 3 ms']):
        f.part(j+1)
        f.note(6,213+j*41,s,['b','o','g'][j])
    return 341,[
        '从计划派发到实际唤醒经过 1 ms。记录唤醒事件才能拆分两种延迟。',
        '线程被唤醒后又经过 3 ms 才运行，查看这段时间的调度竞争。',
        '任务实际执行时距截止只剩 3 ms。不能把原来的 7 ms 全算作可执行时间。']


@plate('1506','分轮对照')
def tail(f,key):
    f.panel(5,20,'每一轮单独算 P95，再取三轮中位数',f.w-10)
    l=68 if f.narrow else 120
    r=f.w-25
    def x(t):return l+(t-9)*(r-l)/3.25
    for v in (9,10,11,12):
        f.line(x(v),49,x(v),207,c=RULE,sw=1,dash='4 3')
        f.text(x(v),226,str(v)+' ms',13,SUB)
    for i,(name,ids,c) in enumerate([('基线',[10,11,10],BLUE),('候选',[11,12,11],GREEN)],1):
        f.part(i)
        y=i*72+13
        f.text(6,y+6,name,14,INK,True,'start')
        for j,v in enumerate(ids):f.dot(x(v),y+(j-1)*17,5,WHITE,c,2)
        f.line(x(sorted(ids)[1])+10,y-25,x(sorted(ids)[1])+10,y+25,c=c,sw=2.5)
    f.part(3)
    f.text(f.x,265,'圆点代表一次实验，短竖线标记中位数',13.5,SUB)
    f.note(6,289,'10 → 11 ms　·　增加 10%，超过 5% 门槛','o')
    return 330,[
        '三轮基线 P95 依次为 10、11、10 ms，中位数为 10 ms。',
        '三轮候选 P95 依次为 11、12、11 ms，中位数为 11 ms。',
        '增幅为 (11 − 10) / 10 = 10%。达到本例告警条件，重查原始慢帧和跨轮波动。']


@plate('1501 1505 1508','证据链')
def evidence_steps(f,key):
    items={
      '1501':[('采集前','记录设备状态','版本、模式、进程、手势'),
              ('采集时','复现目标动作','确认场景落在时间窗内'),
              ('采集后','核实数据覆盖','检查目标进程与采集异常'),
              ('查帧表','先数记录再关联','找层名、surface 与 display')],
      '1505':[('应用侧','缓冲何时可读','同一内容帧的入队与写完'),
              ('合成侧','何时选择了它','图层与验证后的合成分工'),
              ('显示侧','何时完成显示','提交批次、依赖与呈现反馈'),
              ('交接','提出可推翻的问题','若已可读，哪条条件仍未满足')],
      '1508':[('0–30 秒','限定内容和场景','目标窗口、手势与刷新模式'),
              ('30–90 秒','定位首次偏差','最后准时点与第一个晚点'),
              ('90–150 秒','比较两个解释','什么观察会推翻各自的解释'),
              ('150–180 秒','列出缺口和验证','补采信号、负责人和回归门槛')]}[key]
    desc=[]
    w=100 if f.narrow else 158
    for j,(what,how,why) in enumerate(items,1):
        y=12+(j-1)*83
        f.part(j)
        if j>1:f.arrow(6+w/2,y-29,6+w/2,y)
        f.box(6,y,w,54,what,tone='s' if j<4 else 'g',size=14)
        f.text(w+25,y+19,how,15,INK,True,'start')
        f.text(w+25,y+43,why,13.5,SUB,anchor='start',fit=f.w-w-28)
        desc.append(what+'　'+how+'。核对'+why+'。')
    return 326,desc


@plate('guide06','目标与实际 · ms')
def two_deadlines(f,key):
    # A shared time scale, two different deadlines. The endpoints alone
    # cannot identify where the time was consumed.
    start,end=88,112
    left,right=19,f.w-19
    def x(t):return left+(t-start)/(end-start)*(right-left)
    f.panel(5,18,'一次下拉 · 同一显示帧关联的两条记录',f.w-10)
    f.text(6,45,'空心圆为目标，实心圆为实际时刻。',13.5,SUB,anchor='start')
    for t in range(start,end+1,4):
        f.text(x(t),76,t,13,SUB)
        f.line(x(t),84,x(t),264,c=RULE,sw=1,dash='4 4')
    for i,(label,target,actual,col,result) in enumerate([
            ('应用完成',96,95,GREEN,'提前 1 ms'),
            ('显示呈现',100,108,OCHRE,'晚 8 ms')],1):
        y=132+(i-1)*100
        f.part(i)
        f.text(8,y-26,label,15,INK,True,'start',halo=True)
        f.text(f.w-8,y-26,result,15,col,True,'end',halo=True)
        f.line(left,y,right,y,c=RULE,sw=1.5)
        f.line(x(target),y,x(actual),y,c=col,sw=4)
        f.dot(x(target),y,4.6,WHITE,col,2)
        f.dot(x(actual),y,4.6,col)
        f.text(f.x,y+27,f'目标 {target} ms　·　实际 {actual} ms',14,col,True,halo=True)
    f.part(3)
    f.note(5,283,'差值只定位晚点，下一步查合成与呈现','s')
    return 325,[
        '图层对应的应用帧在 95 ms 完成，比自己的 96 ms 目标早 1 ms。',
        '关联显示帧的目标呈现时刻为 100 ms，实际为 108 ms，相差 8 ms。',
        '两行各自比较目标与实际。不能把 95 到 108 ms 的间隔都算作 SF 的执行时间。']


@plate('1301','线程与进程')
def input_threads(f,key):
    f.panel(5,18,'先按 PID 分组，再沿 TID 查调度',f.w-10)
    f.rect(5,38,f.w-10,194,ASH,GRAY,5,1,'4 3')
    f.text(18,63,'系统侧　·　PID A',15,INK,True,'start')
    lab=108 if f.narrow else 192
    right=f.w-19
    for i,(name,tid,job) in enumerate([
        ('InputReader','TID A1','从 EventHub 读设备样本'),
        ('InputDispatcher','TID A2','选择窗口并投递事件'),
        ('UI 线程','TID B1','接收事件，分发给 View')],1):
        y=[77,158,319][i-1]
        f.part(i)
        if i==3:
            f.rect(5,278,f.w-10,117,'#f6faf8',GREEN,5,1,'4 3')
            f.text(f.w-17,304,'SystemUI　·　PID B',15,INK,True,'end')
        if i>1:
            f.arrow(lab/2+12,y-(24 if i==2 else 104),lab/2+12,y,c=BLUE if i==2 else GREEN)
        if i==3:f.text(lab/2+26,260,'InputChannel',14,GREEN,True,'start')
        f.box(15,y,lab-6,57,tid,tone='g' if i==3 else 'b',size=14)
        f.text(lab+20,y+21,name,15,INK,True,'start')
        f.text(lab+20,y+44,job,13.5,SUB,anchor='start',fit=right-lab-18)
    return 406,[
        '读取线程把设备事件转换为输入样本。PID 标识进程，TID 标识具体执行线程，图中标识仅用于区分。',
        '分发线程与读取线程可以同进程、不同线程。调度与等待要分别查看。',
        'InputChannel 把事件送到目标窗口。应用侧找到接收器所在的线程，再观察实际处理。']


@plate('1303','事件与画面')
def event_and_feedback(f,key):
    # Two consequences of the same MOVE. Vertical separation is not a time scale.
    f.panel(5,18,'一次 MOVE　·　跟踪 y = 46 的最新样本',f.w-10)
    f.part(1)
    f.box(6,38,f.w-12,56,'10 ms　事件时间','13 ms　投递到目标通道','s')
    f.arrow(f.x,94,f.x,123)
    f.box(6,123,f.w-12,58,'22 ms　窗口开始处理','View 收到 MOVE，更新面板位置')
    wide=f.w/2-15
    left=6+wide/2
    right=f.w-left
    f.line(f.x,181,f.x,203,c=BLUE)
    f.dot(f.x,203,3,BLUE)
    f.part(2)
    f.arrow(f.x,203,left,203,left,232)
    f.box(6,232,wide,59,'23 ms　应用侧','发出输入回执','b',14)
    f.text(left,328,'finishInputEvent',14,BLUE,True)
    f.text(left,355,'此时能看到变化吗？',13.5,SUB)
    f.text(left,381,'还缺呈现证据',14,OCHRE,True)
    f.part(3)
    f.arrow(f.x,203,right,203,right,232,c=GREEN)
    f.box(right-wide/2,232,wide,59,'30 ms　入队','含新位移的缓冲','g',14)
    f.arrow(right,291,right,331,c=GREEN)
    f.box(right-wide/2,331,wide,59,'36 ms　系统呈现','关联到显示帧','g',14)
    f.part(4)
    f.note(6,413,'本例回执与系统呈现相隔 13 ms','o')
    return 454,[
        '最后一个样本的事件时间为 10 ms。投递和开始处理分别在 13、22 ms，不能互换。',
        '23 ms 结束输入处理并发出回执。左路记录输入协议，不能证明新位置已显示。',
        '右路追踪包含这次位移的缓冲。本例 30 ms 入队，关联显示帧在 36 ms 呈现。',
        '36 − 23 = 13 ms 是两个观测点的间隔。整段软件延迟要从样本的 10 ms 开始算。']


@plate('1308','多指追踪')
def pointer_identity(f,key):
    # Each MotionEvent has its own array. Only pointer ID is stable here.
    f.panel(6,18,'按事件逐行读　·　同一根手指保持同一 ID',f.w-12)
    x0=f.w*.34
    x1=f.w*.76
    bw=min(168,f.w*.36)
    for j,x in enumerate([x0,x1]):
        f.text(x,49,'index '+str(j),14,INK,True)
    for j,(name,detail) in enumerate([
        ('MOVE','两指都在移动'),
        ('ACTION_POINTER_UP','抬起的是 ID 4'),
        ('下一次 MOVE','只剩 ID 9')],1):
        f.part(j)
        y=95+122*(j-1)
        f.text(7,y-15,name,13.5,INK,True,'start')
        f.text(f.w-7,y-15,detail,13.5,SUB,False,'end')
        if j==2:
            f.arrow(x0,y-70,x0,y-36,c=BLUE)
            f.arrow(x1,y-70,x1,y-36,c=GREEN)
        if j==3:
            f.arrow(x1,y-70,x1,y-59,x0,y-39,c=GREEN)
        f.box(x0-bw/2,y,bw,52,'ID 4' if j<3 else 'ID 9',
              ['首指','actionIndex = 0','当前 index = 0'][j-1],['b','o','g'][j-1],14,13)
        if j<3:
            f.box(x1-bw/2,y,bw,52,'ID 9','次指','g',14)
        else:
            f.box(x1-bw/2,y,bw,52,'无此索引',tone='s',size=14,dash='4 3')
    f.part(4)
    f.note(6,416,'下一次 MOVE　·　findPointerIndex(9) = 0','g')
    return 457,[
        '本例首指 ID 4 在索引 0，次指 ID 9 在索引 1。索引仅对当前事件有效。',
        'ACTION_POINTER_UP 仍包含两根手指。读取 actionIndex = 0，对应 ID 4 离开。',
        '下一次 MOVE 只剩 ID 9。它从索引 1 移到 0，旧索引 1 已经越界。',
        '用 ID 9 查询本次索引后再读坐标。找不到时先处理缺失，不继续索引。']


@plate('1310','受控对照')
def routing_difference(f,key):
    f.panel(6,18,'同样的起点与下拉轨迹　·　对照示例',f.w-12)
    gap=18 if f.narrow else 54
    w=(f.w-12-gap)/2
    for k,name in enumerate(['解锁场景 A','锁屏场景 B']):
        x=6+(w+gap)*k
        f.text(x+w/2,53,name,15,INK,True)
    rows=[
        ('初始命中','同一窗口 W','同一窗口 W'),
        ('窗口内分发','卡片收到 DOWN','卡片收到 DOWN'),
        ('后续 MOVE','面板接管','另一处理者接管'),
        ('面板展开量','开始变化','保持原值')]
    for j,(stage,a,b) in enumerate(rows,1):
        f.part(j)
        y=96+(j-1)*85
        f.text(f.x,y-14,stage,14,SUB,True,halo=True)
        for k,label in enumerate([a,b]):
            x=6+(w+gap)*k
            if j>1:f.arrow(x+w/2,y-42,x+w/2,y,c=BLUE if j<=3 else GREEN if not k else OCHRE)
            f.box(x,y,w,43,label,tone='s' if j<3 else 'g' if not k else 'o',size=14)
        if j==3:
            f.rect(2,y-5,f.w-4,53,'none',OCHRE,5,1.4,'5 4')
    f.part(5)
    f.note(5,416,'首处分歧在手势归属　·　先查接管规则','o')
    return 459,[
        '先确认两次 DOWN 送到哪一个窗口。图中假设都是 W，实际可能在此处已不同。',
        '两次都由同一张卡片先处理。只比较 DOWN，仍不能判断谁处理后续 MOVE。',
        '本例两次卡片都可能收到 CANCEL，但接管方不同。记录取消之后是谁继续处理事件。',
        '面板在 B 中没有收到同样的状态更新。眼下缺少的是输入与策略证据。',
        '若两次面板展开量都已改变，再对照节点属性、图层事务和首个反映位移的显示帧。']


@plate('0613','两条窗口路径')
def android_vulkan_paths(f,key):
    # The columns represent separate implementations for comparable frames,
    # never a call from one column into the other.
    n=f.narrow
    gap=14 if n else 38
    w=(f.w-gap-12)/2
    f.panel(6,18,'各沿一列向下读　·　普通非共享模式',f.w-12)
    paths=[
        ('应用直接使用 WSI','KHR 交换链','获取交换链图像' if n else 'vkAcquireNextImageKHR',
         'libvulkan','应用提交绘制','呈现等待信号量','vkQueuePresentKHR','libvulkan'),
        ('HWUI 窗口管线','VulkanSurface','从窗口取缓冲' if n else 'dequeueNativeBuffer',
         'VulkanSurface','Skia 提交绘制','导出写完依赖','交回窗口缓冲' if n else 'presentCurrentBuffer','VulkanSurface')]
    for k,(head,owner,get,reader,draw,wait,put,writer) in enumerate(paths):
        x=6+k*(w+gap)
        mid=x+w/2
        tone='g' if k else 'b'
        c=GREEN if k else BLUE
        f.part(1)
        f.box(x,39,w,56,head,owner,tone,14)
        f.part(2)
        f.arrow(mid,95,mid,120,c=c)
        f.box(x,120,w,58,get,reader,tone,14)
        f.text(mid,202,'dequeueBuffer',14,SUB,True)
        f.part(3)
        f.arrow(mid,211,mid,238,c=c)
        f.box(x,238,w,55,draw,wait,'s',14)
        f.part(4)
        f.arrow(mid,293,mid,319,c=c)
        f.box(x,319,w,58,put,writer,tone,13.5 if n else 15)
        f.text(mid,401,'queueBuffer',14,SUB,True)
    f.part(5)
    f.note(6,424,'窗口接口同名，沿栈向上找各自的调用者','o')
    return 465,[
        '左列是应用使用 Vulkan 窗口系统集成接口，右列是 Android 16 的 HWUI Vulkan 管线。两列可以出现在同一进程。',
        '应用调用 vkAcquireNextImageKHR，经 libvulkan 取图。右侧由 VulkanSurface 的 dequeueNativeBuffer 取图。两边都能走到窗口的 dequeueBuffer。',
        '左侧按获取同步条件使用图像，渲染结束的信号供呈现等待。右侧 finishFrame 在正常导出路径交出写完依赖的文件描述符。',
        '左侧 vkQueuePresentKHR 通过平台实现交回图像。右侧 swapBuffers 把依赖交给 presentCurrentBuffer。两边都能见到窗口的 queueBuffer。',
        '只看进程、驱动或 queueBuffer 都无法区分这两条路径。分别保留上一层调用栈和窗口身份。']


@plate('1605','表面能力与模式')
def mailbox_eligibility(f,key):
    f.panel(6,19,'Android 16　·　已选定设备、队列族和窗口',f.w-12)
    f.part(1)
    f.box(6,39,f.w-12,56,'队列族支持向此表面呈现','*pSupported = VK_TRUE','b',15)
    f.part(2)
    f.arrow(f.x,95,f.x,126)
    f.box(6,126,f.w-12,62,'还要查询目标窗口的呈现模式','本例只比较 MAILBOX 的加入条件','s',15)
    f.part(3)
    f.text(f.x,222,'最少需保留的缓冲数 + 1 < 缓冲总数上限',14,INK,True,fit=f.w-12)
    gap=14 if f.narrow else 42
    w=(f.w-gap-12)/2
    f.line(f.x,235,f.x,248,c=SUB)
    for i in range(2):
        x=6+i*(w+gap)
        mid=x+w/2
        f.part(3+i)
        maximum=3+i
        ok=2+1<maximum
        col=GREEN if ok else OCHRE
        f.arrow(f.x,248,mid,248,mid,270,c=col)
        f.box(x,270,w,56,'窗口 '+('B' if i else 'A'),f'保留 2　上限 {maximum}','w',14)
        f.text(mid,353,f'2 + 1 < {maximum}',15,col,True)
        f.arrow(mid,365,mid,391,c=col)
        f.box(x,391,w,55,'条件成立' if ok else '条件不成立',
              '列出 MAILBOX' if ok else '不列出 MAILBOX','g' if ok else 'o',14)
    f.part(5)
    f.note(6,469,'应用以实际枚举为准，再验证创建和呈现','b')
    return 511,[
        '查询返回 VK_SUCCESS 表示调用成功。另读 pSupported 指向的布尔值，确认队列族能否向该表面呈现。',
        '继续查询支持的呈现模式。图中仅展开 Android 16 基线中有效窗口查询成功后的一个判断。',
        '窗口 A 的输入数字是假设值。2 + 1 等于上限 3，严格小于不成立，列表不含 MAILBOX。',
        '窗口 B 把上限改成 4，3 小于 4，此实现会把 MAILBOX 加入列表。两例的队列族支持结果相同。',
        '这个条件解释平台实现。应用应读取实际枚举结果，结合表面能力、格式与颜色空间创建交换链，最后验证目标场景。']

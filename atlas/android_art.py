"""Specific Android responsibilities, buffer identities and display geometry."""
from ink import INK, SUB, RULE, BLUE, GREEN, OCHRE, GRAY, ICE, FOAM, SAND, ASH, WHITE
from plates import plate
from field_art import paired


def ribbon(f,labels,start=0,step=60):
    """Rows represent parallel conditions or roles, never a chain of transitions."""
    left=f.w*.38
    for i,(a,b,c,tone) in enumerate(labels):
        y=start+i*step
        f.part(i+1)
        f.box(7,y,left-9,step-8,a,tone=tone,size=14)
        f.box(left+5,y,f.w-left-12,step-8,b,c,'s',14)
    return start+len(labels)*step


@plate('A01','输入与控制')
def inputs(f,key):
    (a,w),(b,_)=paired(f)
    for i,(cx,label,sub) in enumerate([(a,'窗口缓冲','卡片与窗口内容'),(b,'视频缓冲','另一条图像流')]):
        f.part(1)
        f.box(cx-w/2,5,w,54,label,sub,'b')
        f.arrow(cx,59,cx,83,f.x+(2*i-1)*39,83,f.x+(2*i-1)*39,103)
    f.part(2)
    f.box(a-w/2,191,w,52,'图层状态','层级、裁剪、位置','o')
    f.arrow(a,191,a,177,f.x-42,177,f.x-42,154,c=OCHRE)
    f.part(3)
    f.box(f.x-108,103,216,51,'系统合成','组织当前显示输出','g')
    f.arrow(f.x+42,154,f.x+42,177,b,177,b,191,c=GREEN)
    f.box(b-w/2,191,w,52,'显示设备','接收本轮输出','g')
    return 251,['卡片和独立的视频从两条路径提供内容。','图层控制状态告诉合成端怎样放置二者，不包含整张图的像素。',
        '合成端结合内容和状态组织本轮输出。分工和显示时序还需分别核对。']


@plate('A03','录制复用')
def node(f,key):
    (a,w),(b,_)=paired(f)
    f.part(1)
    f.box(f.x-111,6,222,49,'复用同一绘制列表','标题、图标和圆角背景')
    for i,(cx,width) in enumerate(paired(f)):
        f.part(2)
        f.arrow(f.x+(-1 if not i else 1)*48,55,cx,83)
        f.text(cx,105,['帧 N · x = 0','帧 N+1 · x = 24'][i],14,INK,True)
        f.part(3)
        f.rect(cx-65,119,130,93,ASH,RULE)
        f.card(cx-58+i*24,142,92,47,FOAM,GREEN)
    f.note(8,226,'同样的绘制描述，在窗口中占据不同位置','g')
    return 268,['标题、图标等没有改变，示例复用同一份已录制内容。',
        '新帧更新水平位移属性，不要求把标题和图标重新录一遍。','两张窗口图像仍然不同，旧位置与新位置都可能涉及更新。']


@plate('A04','线程时序')
def release_ui(f,key):
    a,b=paired(f)[0][0],paired(f)[1][0]
    w=f.x-25
    for t,x in [('UI 线程',a),('RenderThread',b)]:
        f.text(x,22,t,15,INK,True)
        f.line(x,33,x,250,c=RULE,dash='4 3')
    f.part(1)
    f.box(a-w/2,36,w,35,'准备帧 N',tone='s')
    f.arrow(a,71,a,84,b,84,b,100)
    f.box(b-w/2,100,w,40,'同步树与状态')
    f.part(2)
    f.arrow(b,140,b,162,a,162,a,185,c=GREEN)
    f.text(f.x,155,'允许提前通知时',13,GREEN,True,halo=True)
    f.box(a-w/2,185,w,58,'UI 可继续','准备后续更新','g')
    f.part(3)
    f.arrow(b,163,b,185)
    f.box(b-w/2,185,w,58,'RT 执行绘制','假设本帧可画','b')
    f.note(9,263,'UI 被唤醒时，设备工作可能还没开始','s')
    return 304,['UI 把帧任务交给 RenderThread，并等待允许它继续的信号。',
        '这里画提前通知的分支。若条件不允许，通知会留到后面的路径。',
        '本例假设本帧可画。是否跳过绘制要看另一项判断，两侧可以并行。']


@plate('A05 E10 F09','角色对照')
def roles(f,key):
    rows,steps={
        'A05':([('CPU 画布','目标像素','直接操作位图','g'),
                ('录制画布','操作记录','回放时再选目标','s'),
                ('GPU 画布','设备工作','按后端提交与同步','b')],
               ['CPU 位图画布在目标存储上执行绘制。','录制路径先保存如何绘制，像素在回放时产生。','GPU 路径还要确认提交、完成与后续访问要求。']),
        'E10':([('Acquire','新图 A₁','读之前，等写完','b'),
                ('Release','旧图 A₀','重写前，等读完','o'),
                ('Present','显示提交 D','核对该输出的反馈','g')],
               ['新图 A₁ 带着写入依赖交给下游。','旧图 A₀ 的上一次使用结束，才允许相关重写。','显示提交 D 有独立的反馈语义，不能拿来替换每一层的释放依赖。']),
        'F09':([('存储格式','RGBA8','数值如何放进内存','s'),
                ('传递函数','编码与光量的关系','解码后再做适合的运算','b'),
                ('原色与白点','变换到目标色彩基准','再按目标曲线编码','g')],
               ['先根据格式和数值范围取出源编码值。','理解源传递函数，获得对应的线性量。','在可比较的色彩基准下变换，必要时映射色域，再编码。'])
    }[key]
    return ribbon(f,rows,7,68),steps


@plate('A06','属性与像素')
def control(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,21,['更换内容','移动同一图层'][i],15,INK,True)
        f.rect(cx-65,37,130,143,ASH,RULE)
        if i:
            f.rect(cx-51,55,102,43,'none',GRAY,dash='4 3')
            f.arrow(cx,97,cx,119,c=GREEN)
            f.card(cx-51,119,102,43,ICE,BLUE)
        else:
            f.card(cx-51,55,102,43,FOAM,GREEN)
        f.text(cx,203,['图 B，原位置','图 A，新位置'][i],14,INK,True)
        f.text(cx,225,['内容端提供新图','控制端提交位置'][i],14,SUB)
    f.part(3)
    f.note(8,243,'假设卡片可作为独立层移动，原图为蓝色 A','s')
    return 285,['左侧在原位置显示新的内容 B，需要生产者交付新图。',
        '右侧保持图像 A 不变，只更新图层位置。虚线为旧位置。','若卡片和背景已经合入同一张缓冲，这一层的位置变化会同时移动二者。']


@plate('A08 F03','合成分工')
def composition(f,key):
    (a,w),(b,_)=paired(f)
    f.part(1)
    f.box(a-w/2,6,w,51,'壁纸与面板','CLIENT 图层','b')
    f.arrow(a,57,a,109)
    f.text(a,87,'RenderEngine',14,BLUE,True,halo=True)
    f.box(a-w/2,109,w,53,'客户端目标','系统侧绘制结果','g')
    f.part(2)
    if key=='A08':
        f.box(b-w/2,6,w,51,'另一路内容','视频解码输出','s')
        f.arrow(b,57,b,109,c=OCHRE)
        f.text(b,87,'保留独立输入',14,OCHRE,True,halo=True)
    f.box(b-w/2,109,w,53,'独立视频层','DEVICE 图层','o')
    f.part(3)
    for i,cx in enumerate([a,b]):
        x=f.x+(2*i-1)*54
        f.arrow(cx,162,cx,181,x,181,x,201,c=GREEN if not i else OCHRE)
    f.box(f.x-119,201,238,52,'设备侧接收两项输入','完成本轮显示合成','s')
    return 261,['假设壁纸和面板由客户端合成，二者先进入一张目标。',
        '视频以独立设备图层参与这一轮输出。','设备侧把两类输入合在一起。具体约束和最终方案要看验证结果。']


@plate('A09','父子坐标')
def translate(f,key):
    x=17
    unit=(f.w-34)/260
    for i in range(2):
        f.part(i+1)
        y=33+i*108
        dx=x+(20+100*i)*unit
        f.text(x,y-11,'父层起点 '+str(20+i*100),14,SUB,True,'start')
        f.line(x,y+58,f.w-16,y+58,c=GRAY)
        f.rect(dx,y,134*unit,58,ICE,BLUE)
        f.rect(dx+30*unit,y+9,90*unit,40,FOAM,GREEN)
        f.text(dx+75*unit,y+34,'局部 +30',14,GREEN,True)
        f.text(dx+30*unit,y+78,'x = '+str(50+i*100),14,INK,True)
    f.part(3)
    f.note(8,238,'仅平移 · 屏幕位置 = 父层起点 + 局部位置','g')
    return 279,['蓝色为父层。子层局部位置为 30，第一次屏幕位置为 20 + 30。',
                '第二次父层起点变成 120，子层局部位置仍为 30。','父层移了 100，子层屏幕坐标随之从 50 变为 150。']


@plate('A10','时间预算 · ms')
def deadline(f,key):
    x=15
    unit=(f.w-30)/8
    f.part(1)
    f.text(f.x,23,'假设本段工作需要在 7 ms 前交付',15,INK,True)
    f.box(x,46,unit*2,48,'排队',tone='o')
    f.part(2)
    f.box(x+unit*2,46,unit*5,48,'实际余量 5 ms',tone='g')
    for n,label in [(0,'目标'),(2,'开始执行'),(7,'截止')]:
        xx=x+unit*n
        f.line(xx,37,xx,107,c=SUB)
        f.text(xx,128,n,14,INK,True)
        f.text(xx,150,label,14,SUB,False,'start' if not n else 'middle')
    f.part(3)
    f.note(8,172,'回调的逻辑时间与实际运行时刻分别记录','s')
    return 213,['目标时刻到真正开始运行，假设已有 2 ms 的调度等待。','执行起点到所选截止时间只剩 5 ms。','应用剩余预算取决于目标、调度与后续工作的要求，不能直接等于显示周期。']


@plate('A11 E07','进程边界')
def blast(f,key):
    seam=f.w*.635
    a=seam/2
    b=(f.w+seam)/2
    f.text(a,20,'窗口所在进程',14,SUB,True)
    f.text(b,20,'系统合成进程',14,SUB,True)
    f.line(seam,30,seam,229,c=GRAY,sw=1.3,dash='5 4')
    f.part(1)
    f.box(6,38,seam-13,44,'窗口生产者')
    f.arrow(a,82,a,142)
    f.text(a,119,'本地 BufferQueue',14,BLUE,True,halo=True)
    f.box(6,142,seam-13,49,'BLAST','取出带依赖的缓冲','b')
    f.part(2)
    f.box(seam+7,38,f.w-seam-13,44,'SF','',tone='g')
    f.arrow(seam-7,157,b,157,b,82,c=GREEN)
    f.text(b,135,'图层事务',14,GREEN,True,halo=True)
    f.part(3)
    if key=='E07':
        f.arrow(b+29,82,b+29,222,a,222,a,191,c=OCHRE)
        f.text(f.x,227,'释放回调',14,OCHRE,True,halo=True)
        last='释放回调按使用身份返回，归还本地槽位时仍要考虑释放依赖。'
    else:
        f.note(9,211,'抽象的消费者角色可以拆到两个进程中','s')
        last='对照概念图里只有一个消费者的画法，辨认本地取图和系统合成的不同位置。'
    return 254,['这里由生产端进程内的 BLAST 消费本地队列。','图层事务带着缓冲及其依赖穿过进程边界。',last]


@plate('E01','分配与使用')
def identities(f,key):
    f.part(1)
    f.box(f.x-102,6,204,45,'分配对象 B',tone='s')
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        f.arrow(f.x+(-1 if not i else 1)*40,51,cx,81)
        f.box(cx-w/2,81,w,54,['使用 B · 帧 41','使用 B · 帧 44'][i],['先前一轮','后续一轮'][i],['b','g'][i])
        f.arrow(cx,135,cx,165)
        f.box(cx-w/2,165,w,45,['匹配 B，41','匹配 B，44'][i],tone='s')
    f.note(8,223,'同一生产者 · 按每次使用匹配对应释放记录','o')
    return 263,['两个记录引用相同的 B。','先前一轮的记录有自己的帧号与对应依赖。','后续一轮的内容已更新，要对上另一份使用记录。']


@plate('E03','存储布局')
def stride(f,key):
    f.part(1)
    f.box(7,5,f.w-14,46,'宽 101 × 高 40 · RGBA8','假设线性分配，每行跨度为 128 像素','s')
    f.part(2)
    x=12
    w=f.w-2*x
    split=x+w*101/128
    for i in range(3):
        f.rect(x,74+i*30,split-x,28,ICE,BLUE,r=0)
        f.rect(split,74+i*30,x+w-split,28,SAND,OCHRE,r=0)
        f.text((x+split)/2,93+i*30,'第 '+str(i+1)+' 行 · 404 B',14,BLUE,True)
        f.text((x+w+split)/2,93+i*30,'108 B',14,OCHRE,True)
    f.part(3)
    f.text(f.x,187,'蓝色为可见像素，橙色为行尾补齐',14,SUB)
    f.note(8,201,'(404 + 108) B × 40 行 = 20 480 B','g')
    return 243,['假设分配器给出的行跨度单位是像素。图中只展开前三行。','可见宽度用 404 字节。行末还有 27 个像素位置，共 108 字节。',
                '两行起点相距 512 字节。若每行都保留这段空间，40 行共用 20 480 字节。']


@plate('E04 E08 E11 F15','并列条件')
def rights(f,key):
    table={
        'E04':[('对象引用','acquire / release','维护对象寿命','s'),('访问权限','用途和格式','支持这类 CPU 或设备访问','b'),('同步依赖','等待上一位写者','读取时内容才可用','g')],
        'E08':[('对象寿命','引用仍有效','存储不应提前销毁','s'),('队列状态','已取得合法槽位','可以安排新工作','b'),('访问依赖','所有旧读者结束','才可覆盖原像素','g')],
        'E11':[('上一次写入','等待对应完成信号','确认是这一轮内容','b'),('缓存一致性','按接口开始与结束','配对包围 CPU 访问','s'),('地址解释','格式与平面跨度','按实际步长取值','g')],
        'F15':[('背景可读吗','输入图像和范围','确认访问与保护条件','b'),('谁做滤波','读邻域，写出结果','查命令和中间目标','s'),('怎样显示','分工和设备配置','核对验证与呈现结果','g')]}
    rows=table[key]
    return ribbon(f,rows,7,69),[a+' · '+b+'。'+c+'。' for a,b,c,_ in rows]


@plate('E05','句柄与对象')
def dmabuf(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.box(cx-w/2,8,w,61,['进程甲','进程乙'][i],['fd 12','fd 7'][i],['b','g'][i])
        f.arrow(cx,69,cx,106,f.x+(2*i-1)*48,106,f.x+(2*i-1)*48,144,c=BLUE if not i else GREEN)
    f.part()
    f.line(7,88,f.w-7,88,c=GRAY,dash='3 3')
    f.text(f.x,93,'内核边界',14,SUB,True,halo=True)
    f.part(3)
    f.box(f.x-135,144,270,56,'同一个 DMA-BUF 对象','两份引用，一份共享存储','s')
    return 209,['甲的进程内编号是 12。','乙接收引用后在自己的描述符表中使用 7。','两条边指向同一对象。比较描述符数值无法证明是否共享。']


@plate('E06','状态环')
def queue(f,key):
    x1,x2=f.x*.5,f.x*1.5
    width=f.x-29
    for i,(x,y,label) in enumerate([(x1,16,'FREE'),(x2,16,'DEQUEUED'),(x2,189,'QUEUED'),(x1,189,'ACQUIRED')]):
        f.part(4 if not i else i)
        f.box(x-width/2,y,width,45,label,tone=['s','b','b','g'][i],size=14)
    f.part(1)
    f.arrow(x1,61,x1,91,x2,91,x2,61)
    f.text(f.x,85,'dequeue',14,BLUE,True)
    f.part(2)
    f.arrow(x2+width*.35,61,x2+width*.35,189)
    f.text(x2+width*.35,159,'queue',14,BLUE,True,halo=True)
    f.part(3)
    f.arrow(x2,189,x2,162,x1,162,x1,189,c=GREEN)
    f.text(f.x,155,'acquire',14,GREEN,True)
    f.part(4)
    f.arrow(x1-width*.35,189,x1-width*.35,61,c=GREEN)
    f.text(x1-width*.35,132,'release',14,GREEN,True,halo=True)
    f.part(5)
    f.arrow(x2+width*.15,61,x2+width*.15,120,x1-width*.15,120,x1-width*.15,61,c=OCHRE,dash='5 4')
    f.text(f.x,115,'cancel',14,OCHRE,True)
    return 243,['从 FREE 选择一个槽位，交给生产者。','生产者将这轮内容排队。','消费者取得对应槽位。',
                '归还后可再次被选择。实际重写还要处理释放依赖。','生产者也能取消这次取出，按协议直接归还。']


@plate('E09','异步交付')
def ready(f,key):
    x=80
    w=f.w-x-9
    end=x+.68*w
    for i,txt in enumerate(['生产设备','下游 CPU','消费设备']):
        f.text(39,45+i*65,txt,14,INK,True)
    f.part(1)
    f.box(x,20,w*.68,40,'写入中',tone='b')
    f.arrow(x+.17*w,60,x+.17*w,85)
    f.part(2)
    f.box(x+.17*w,85,w*.37,40,'准备命令',tone='s',size=14)
    f.arrow(x+.54*w,105,x+.54*w,153)
    f.line(x+.54*w,168,end,168,c=OCHRE,dash='3 3')
    f.part(3)
    f.arrow(end,60,end,169,c=GREEN)
    f.text(end,81,'写完',14,GREEN,True,halo=True)
    f.box(end,150,w*.32,40,'可读取',tone='g')
    f.note(8,205,'先交引用 · 在需要的阶段满足依赖','g')
    return 246,['生产设备还在写，引用和依赖已经可以交给下一方。','下游 CPU 先准备工作，提交不必等到像素写完。',
                '真正的消费读取必须等待正确的输入。本图只表示依赖关系，不按实测时长绘制。']


@plate('E12 F14','双路径')
def two_paths(f,key):
    a=key=='E12'
    f.part(1)
    f.box(f.x-124,8,248,54,'共享输入 B' if a else '同一份 HDR 视频',
          '解码器写出的缓冲','b')
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        dx=f.x+(2*i-1)*36
        f.arrow(dx,62,dx,86,cx,86,cx,111,c=GREEN if not i else OCHRE)
        label=['显示端读取 B','GPU 读取 B'][i] if a else ['内屏 · HDR','外屏 · SDR'][i]
        sub=['直接处理','合成到新目标 C'][i] if a else ['按内屏能力映射','可能另做色调映射'][i]
        f.box(cx-w/2,111,w,63,label,sub,['g','o'][i])
    f.note(8,192,'同样省下交接复制，右侧仍有目标写入' if a else '示例假设两块屏幕都允许显示此内容','s')
    return 232,(['两条路径都从兼容的共享输入 B 开始。','若显示端能直接处理 B，就有机会省去创建额外合成目标的工作。',
                 '若 GPU 采样 B 再合成到 C，交接仍可共享，但写 C 的工作依然存在。'] if a else
                ['视频解码只提供一份来源。','内屏按当前亮度能力和色彩配置处理。','外屏的显示能力不同，需要为目标范围重新确定映射。'])


@plate('E13','队列年龄 · ms')
def freshness(f,key):
    x=32
    unit=(f.w-62)/10
    end=x+10*unit
    f.part(1)
    for j,t in enumerate([0,4,8,10]):
        xx=x+t*unit
        f.line(xx,41,xx,201,c=RULE,dash='4 3')
        f.text(xx,23,t,14,SUB,True)
        if j<3:
            f.dial(xx,51,str(j+1),'b')
        else:
            f.text(xx,55,'取图',14,INK,True)
    for i,(cx,label) in enumerate([(x,'按序取第 1 张 · 10 ms'),(x+8*unit,'取最新第 3 张 · 2 ms')]):
        f.part(i+2)
        y=111+i*73
        f.text(x,y-14,label,14,INK,True,'start')
        f.rect(cx,y,end-cx,16,[SAND,FOAM][i],[OCHRE,GREEN][i],r=2)
    f.note(8,219,'假设三张都已就绪，且策略允许相应选择','s')
    return 260,['在 0、4、8 ms 时各有一张图就绪，10 ms 才发生消费。','若按顺序取第一张，已有 10 ms 的等待。',
        '若允许丢弃旧项并选最新一张，等待只有 2 ms。这里只计算到取图为止。']


@plate('E14','按分配去重')
def resident(f,key):
    w=(f.w-12)/3
    for i,(name,state,tone) in enumerate([('A','两处引用','b'),('B','正在扫描','g'),('C','空闲留池','o')]):
        f.part(i+1)
        cx=6+w*(i+.5)
        f.text(cx,22,state,14,INK,True)
        for d in ([-16,16] if not i else [0]):
            f.arrow(cx+d,37,cx+d,78)
        f.box(cx-w/2+4,78,w-8,64,name,'8 MiB',tone)
    f.part(1,2,3)
    f.note(8,159,'三份独立分配 · 共 24 MiB，按分配计一次','g')
    return 201,['两处持有者共同引用 A，按实际分配只计一次。','B 仍在使用，不能马上回收。','C 空闲但仍在池中。此时三张图对应三份分配。']


@plate('F01','可见区域')
def visible(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,23,['卡片盖住视频','移开后露出视频'][i],14,INK,True)
        f.rect(cx-62,38,124,161,ASH,RULE)
        f.rect(cx-53,50,106,81,ICE,BLUE)
        f.path(f'M{cx-8} 74v32l23 -16Z',BLUE,1,fill=BLUE)
        f.card(cx-57,44+i*54,114,93,FOAM,GREEN)
        f.text(cx,224,['视频不可见','视频局部可见'][i],14,SUB)
    f.part(3)
    f.note(8,241,'仅移动上层，就能改变下层的可见区域','s')
    return 282,['假设上层完全不透明，且无开孔。左图中视频被覆盖。',
        '改变上层位置后，视频的部分区域重新可见。',
        '同样的两份输入图像因图层变换而产生不同结果。检查几何与可见性，再看本轮采用了怎样的分工。']


@plate('F06','共享能力')
def scaler(f,key):
    f.part(1)
    w=(f.w-12)/3
    for i,s in enumerate(['视频','卡片','空闲']):
        cx=6+w*(i+.5)
        f.box(cx-w/2+3,7,w-6,52,s,['需要缩放','需要缩放','无输入'][i],'b' if i<2 else 's')
    f.part(2)
    for i in range(2):
        cx=6+w*(i+.5)
        dx=f.x+(i*2-1)*49
        f.arrow(cx,59,cx,81,dx,81,dx,110,c=OCHRE)
    f.box(f.x-113,110,226,58,'只有一个兼容缩放器','本例每轮仅允许一个输入','o')
    f.part(3)
    f.note(9,183,'平面还有余量，缩放器却存在冲突','o')
    return 224,['假设共有三个平面，其中两个输入都需要缩放。','两个输入都要求同一个独占单元，第三个平面无法补上这个缺口。',
                '改为一比一映射再比较，可帮助判断是否与缩放约束相关。']


@plate('F07','变换顺序')
def scale_crop(f,key):
    unit=(f.w-50)/510
    x=25
    for i,(w,h) in enumerate([(120,80),(80,120),(160,240)]):
        f.part(i+1)
        ww=w*unit
        hh=h*unit
        cx=x+ww/2
        yy=57+120*unit
        f.rect(x,yy-hh/2,ww,hh,ICE if not i else FOAM,BLUE if not i else GREEN,r=2)
        if i:
            f.arrow(cx,yy-hh*.25,cx,yy+hh*.25,c=GREEN)
        else:
            f.arrow(cx-ww*.25,yy,cx+ww*.25,yy)
        f.text(cx,28,['裁剪','旋转 90°','放大 2 倍'][i],14,INK,True)
        f.text(cx,yy+120*unit+26,str(w)+' × '+str(h),14,SUB,True)
        if i<2:
            f.arrow(x+ww+8,yy,x+ww+75*unit-5,yy,c=GRAY)
        x+=ww+75*unit
    return round(103+240*unit),['先确定截取范围。源坐标中，方向箭头指向右侧。','顺时针旋转 90 度后宽高互换。',
                             '再把 80 × 120 映射到 160 × 240。此例两轴各放大两倍。']


@plate('F10','线性亮度对照')
def white(f,key):
    x=12
    w=f.w-24
    for i,peak in enumerate([300,600]):
        f.part(i+1)
        y=39+i*101
        f.text(x,y-12,'可用峰值 '+str(peak)+' cd/m²',15,INK,True,'start')
        f.rect(x,y,w,34,ASH,RULE)
        f.rect(x,y,w*150/peak,34,ICE,BLUE)
        f.text(x+w*75/peak,y+22,['1/2','1/4'][i],15,BLUE,True)
        f.text(x+w*(.5+75/peak),y+22,'剩余范围',14,SUB)
        f.text(x,y+56,'SDR 白 · 150 cd/m²',14,BLUE,True,'start')
    f.part(3)
    f.note(9,216,'按各自峰值归一化 · 两次 SDR 白同样亮','s')
    return 257,['上方以 300 为满量程。目标 SDR 白占一半。','下方满量程增至 600，同样的 SDR 白只占四分之一。',
                '两条都按自身峰值归一化。比较的是线性亮度比例，并非编码值的简单乘法。']


@plate('F11','量化阶梯')
def bands(f,key):
    x=12
    width=f.w-24
    for i,n in enumerate([5,33]):
        f.part(i+1)
        y=35+i*102
        f.text(x,y-11,str(n)+' 个示意等级',14,INK,True,'start')
        for j in range(n):
            c=[round(a+(b-a)*j/(n-1)) for a,b in zip((53,95,140),(230,239,249))]
            f.rect(x+j*width/n,y,width/n+.5,47,'rgb('+','.join(map(str,c))+')',r=0)
            xx=x+(j+.5)*width/n
            f.line(xx,y+52,xx,y+60,c=GRAY)
    f.part(3)
    f.note(8,215,'两条色带端点相同，只改变中间的等级数','s')
    return 255,['上图只有五个可选等级，原本平缓的变化变成几个明显的台阶。',
                '下图使用更多等级。每一段的差异更小。','这是夸张的示意。真实渐变还受色彩变换、抖动和屏幕输出影响。']


@plate('F12','离散时基')
def arr(f,key):
    x,unit=21,(f.w-42)/8
    f.part(1)
    f.text(f.x,19,'时基约 4.17 ms · 最短帧间隔为 2 格',14,INK,True)
    for j in range(9):
        xx=x+j*unit
        f.line(xx,31,xx,196,c=RULE,sw=1,dash='3 4')
        f.text(xx,48,j,13,SUB)
    for i,(label,marks) in enumerate([('固定间隔示例 · 每隔 2 格刷新',[0,2,4,6,8]),
                                       ('可变间隔示例 · 2 格、3 格、3 格',[0,2,5,8])]):
        f.part(i+2)
        y=102+75*i
        f.text(f.x,y-18,label,14,INK,True,halo=True)
        f.line(x,y,x+unit*8,y,c=GRAY)
        for j in marks:
            f.dot(x+j*unit,y,6,[BLUE,GREEN][i])
    f.note(8,205,'圆点为本例的刷新时刻，刻度只是可用时基','g')
    return 247,['每格约为 1/240 秒。假设至少间隔两格才能再次刷新。',
                '以固定两格的节奏刷新，此时刷新率约 120 Hz。','下方改为可变间隔，三格约为 12.5 ms。两图的时基一致。']


@plate('F13','扫描位置')
def scan(f,key):
    x=13
    w=110 if f.narrow else 184
    start=x+w+30
    f.part(1)
    f.rect(x,8,w,218,ASH,GRAY,7)
    f.rect(x+6,17,w-12,200,WHITE,RULE)
    f.arrow(x+w/2,26,x+w/2,209,c=BLUE)
    f.text(start,29,'开始 · 0 ms',14,SUB,True,'start')
    for i,(percent,t) in enumerate([(25,2),(75,6)]):
        f.part(i+2)
        y=17+percent*2
        f.line(x+6,y,x+w-6,y,c=[GREEN,OCHRE][i],sw=4)
        f.line(x+w,y,start-6,y,c=SUB,dash='3 3')
        f.text(start,y+5,'高度 '+str(percent)+'% · '+str(t)+' ms',14,[GREEN,OCHRE][i],True,'start')
    f.part(1)
    f.text(start,219,'结束 · 8 ms',14,SUB,True,'start')
    f.part(2,3)
    f.note(8,239,'假设有效扫描 8 ms，两处取数相差 4 ms','s')
    return 281,['以顶部为起点，假设 8 ms 均匀扫完整个有效区域。','经过四分之一高度时，用时 2 ms。',
                '经过四分之三高度时，用时 6 ms。这里比较扫描位置，尚未包含面板光学响应。']


@plate('F02','变化与输出')
def output_changed(f,key):
    f.part(1)
    f.box(f.x-135,8,270,55,'SurfaceFlinger 应用了新状态','这次变化影响当前输出吗？','s')
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        start=f.x+(2*i-1)*49
        f.arrow(start,63,start,83,cx,83,cx,112,c=GREEN if i else BLUE)
        f.box(cx-w/2,112,w,61,['屏外图层换图','卡片移开'][i],['可见画面未变','露出原来的视频'][i],['b','g'][i])
        f.text(cx,201,['可能沿用结果','需要更新输出'][i],14,INK,True)
    f.note(8,222,'假设其余条件不变，且没有其他输出更新请求','s')
    return 263,['先确认状态确实在这一轮得到了应用。','屏外的内容变化可能不影响当前显示，不必仅为这次变化重新合成。',
                '当卡片移开，已有视频重新可见。即便没有新的视频图像，本轮的可见组合也已变化。']


@plate('F08','逻辑读写对照')
def display_bw(f,key):
    f.part(1)
    f.box(f.x-143,8,286,48,'两张全屏图 A 和 B','每张图的逻辑字节数都记为 1','s')
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        xx=f.x+(-1 if not i else 1)*43
        f.arrow(xx,56,xx,75,cx,75,cx,98)
        f.box(cx-w/2,98,w,54,['分开送显','先由 GPU 合成'][i],['无额外合成目标','读 A、B，写 C'][i],['b','o'][i])
        f.arrow(cx,152,cx,180)
        f.box(cx-w/2,180,w,53,['显示读 A 和 B','显示只读 C'][i],['本段读 2 份','本段读 1 份'][i],'g')
    f.note(8,245,'右边能否省下总读写，还要看 C 复用几轮','s')
    return 287,['假设两个输入的尺寸与格式相同，比较从输入到显示这一段。','直接送显要读取两张图。',
                '先合成再送显，显示只读一张图，生成新目标的那一轮还要计入 GPU 的输入和输出。']

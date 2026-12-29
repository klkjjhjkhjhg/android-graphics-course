"""Figures for rendering, device execution and the API. All data are examples."""
from ink import (INK, SUB, RULE, BLUE, GREEN, OCHRE, GRAY, ICE, FOAM,
                 SAND, ASH, WHITE, PAINT)
from plates import plate


def paired(f):
    """Centre and available width of each of two labelled columns."""
    return [(f.w*(i+.5)/2, f.x-14) for i in range(2)]


def grid(f,x,y,n,m,cell):
    f.rect(x,y,n*cell,m*cell,WHITE,RULE,0)
    for i in range(1,n):
        f.line(x+i*cell,y,x+i*cell,y+m*cell,c=RULE,sw=.8)
    for j in range(1,m):
        f.line(x,y+j*cell,x+n*cell,y+j*cell,c=RULE,sw=.8)


@plate('B02','覆盖测试')
def raster(f,key):
    cell=21 if f.narrow else 31
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        x,y=cx-cell*3,40
        f.text(cx,23,['图元与样本位置','命中中心的像素'][i],15,INK,True)
        grid(f,x,y,6,5,cell)
        a,b,c=x+cell*.15,x+cell*5.9,y+cell*4.8
        if not i:
            f.path(f'M{a} {c}V{y+cell*.2}L{b} {c}Z',BLUE,2,fill='rgba(53,95,140,.16)')
        for row in range(5):
            for col in range(6):
                hit=(col+.5-.15)*4.6 < (row+.5-.2)*5.75
                xx,yy=x+col*cell,y+row*cell
                if i and hit:
                    f.rect(xx+.6,yy+.6,cell-1.2,cell-1.2,FOAM,r=0)
                f.dot(xx+cell/2,yy+cell/2,2.6,GREEN if i and hit else (RULE if i else BLUE))
    f.part(3)
    f.note(8,55+5*cell,'单样本示意 · 覆盖之后还有测试和混合','s')
    return 96+5*cell,['左侧每格中心有一个样本位置。斜边穿过一格，未必覆盖该位置。',
                       '右侧深色圆点标出通过覆盖测试的样本。边缘阶梯来自离散取样。',
                       '覆盖只提供候选。最终目标值还取决于测试、着色和混合等操作。']


@plate('B03','工作组网格')
def dispatch(f,key):
    cell=21 if f.narrow else 26
    x=12 if not f.narrow else f.x-cell*6.5
    y=36
    f.part(1)
    f.text(x+6.5*cell,22,'横向 13 组 × 纵向 9 组，每组 8 × 8',14,INK,True)
    grid(f,x,y,13,9,cell)
    f.rect(x,y,12.5*cell,8.75*cell,'rgba(53,95,140,.14)',BLUE,0,1.6)
    f.part(2)
    f.rect(x+12.5*cell,y,.5*cell,9*cell,SAND,OCHRE,0)
    f.rect(x,y+8.75*cell,12.5*cell,.25*cell,SAND,OCHRE,0)
    f.text(x+cell*6,y+4.5*cell,'100 × 70 有效像素',15,INK,True,halo=True)
    f.rect(x+12*cell,y+8*cell,cell,cell,'none',OCHRE,0,2)
    f.part(3)
    xx=f.x if f.narrow else 505
    top=y+9*cell+18 if f.narrow else y+26
    w=274 if f.narrow else 246
    f.box(xx-w/2,top,w,50,'右下角一组','4 列 × 6 行有效，40 个越界','o')
    f.box(xx-w/2,top+62,w,50,'全域 104 × 72 = 7 488','有效写入 7 000，跳过 488','g')
    return max(y+cell*9,top+112)+10,['每个格子是一组。横向和纵向都向上取整，确保覆盖边缘。',
        '蓝色区域对应实际图像。末列多出 4 个调用的宽度，末行多出 2 个调用的高度。',
        '右下角有 24 个有效调用。统计整图时用总调用减有效像素，避免重复统计边角。']


@plate('B05','采样对照')
def sample(f,key):
    f.part(1)
    f.text(f.x,19,'同一图像视图 · 相邻两个纹素',15,INK,True)
    f.rect(f.x-86,32,86,46,BLUE,r=0)
    f.rect(f.x,32,86,46,SAND,r=0)
    f.dot(f.x-43,55,3,WHITE)
    f.dot(f.x+43,55,3,OCHRE)
    f.line(f.x-12,28,f.x-12,83,c=INK,sw=2,dash='4 3')
    f.text(f.x,99,'在中心之间偏左处采样',14,SUB)
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        f.arrow(f.x+(2*i-1)*23,108,cx,136)
        f.text(cx,158,['最邻近过滤','线性过滤'][i],15,INK,True)
        f.rect(cx-54,169,108,32,[BLUE,'#7d92a7'][i],r=2)
        f.text(cx,223,['只取左侧值','按距离加权'][i],14,SUB)
    return 235,['点表示纹素中心，虚线是采样坐标。视图、坐标和细节层级都不变。',
        '最邻近模式选择离坐标更近的纹素。','线性模式在相邻值之间插值。这里固定另一维，色块只示意混合趋势。']


@plate('B08','渲染范围')
def scope(f,key):
    x,w=9,f.w-18
    f.rect(x,8,w,205,ASH,GRAY)
    f.part(1)
    f.text(x+14,34,'vkCmdBeginRendering',16,BLUE,True,'start')
    f.text(x+14,57,'颜色附件 A · 开始时清除',14,SUB,False,'start')
    for i,(cx,width) in enumerate(paired(f)):
        f.part(i+2)
        f.rect(cx-46,72,92,53,ICE,BLUE)
        if i:
            f.dot(cx,98,16,GREEN)
            f.line(cx-7,98,cx-2,103,cx+8,92,c=WHITE,sw=2.5)
        f.text(cx,147,['绘制 1 · 底色','绘制 2 · 图标'][i],14,INK,True)
    f.part(2,3)
    f.arrow(f.x-22,98,f.x+22,98)
    f.part(4)
    f.text(x+14,181,'vkCmdEndRendering',16,BLUE,True,'start')
    f.text(x+14,201,'结束时按存储约定保留结果',14,SUB,False,'start')
    f.note(9,225,'一个渲染实例　·　两次 draw　·　同一附件','g')
    return 266,['开始动态渲染时指定颜色附件及其初始处理。','绘制底色，目标是 A。',
        '仍在同一作用域内，图标继续写入 A。','结束渲染实例。要把 A 用作后续输入，还需合适的布局和同步。']


@plate('B09','透明度对照')
def opacity(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,23,['分别淡出','整组淡出'][i],16,INK,True)
        f.add('<g opacity=".5">' if i else '<g>')
        for j,c in enumerate((BLUE,GREEN)):
            if not i:
                f.add('<g opacity=".5">')
            f.rect(cx-65+44*j,42+29*j,86,69,c,r=6)
            if not i:
                f.add('</g>')
        f.add('</g>')
        f.text(cx,96,['0.75','0.5'][i],15,INK,True)
        f.text(cx,167,['每层 α = 0.5','整组 α = 0.5'][i],14,SUB)
        f.box(cx-w/2,180,w,50,['0.5 + 0.5 × 0.5','1 × 0.5'][i],
              ['重叠处更深','重叠处同样淡'][i],['o','g'][i])
    f.part(3)
    f.note(8,244,'数值是透明底上的输出 α，白色仅为纸面','s')
    return 285,['两个不透明矩形分别乘 0.5。重叠区第二次合成后，输出 alpha 增至 0.75。',
        '先把两层按原来顺序合成，后画的绿色矩形完全挡住背后的蓝色，再统一淡出。',
        '比较的是透明底上的组输出。若直接画在不透明背景上，整幅结果的 alpha 仍为 1。']


@plate('B10','可分离卷积')
def kernel(f,key):
    side=9 if f.narrow else 14
    y=41
    for i,(cx,w) in enumerate(paired(f)):
        x=cx-4.5*side
        f.part(i+1)
        f.text(cx,22,['直接计算','拆成两遍'][i],15,INK,True)
        grid(f,x,y,9,9,side)
        for dx in range(9):
            for dy in range(9):
                if not i or dy==4:
                    f.dot(x+(dx+.5)*side,y+(dy+.5)*side,side*.29,BLUE)
        if i:
            f.part(3)
            for j in range(9):
                f.dot(x+4.5*side,y+(j+.5)*side,side*.29,GREEN)
        f.part(1 if not i else 2,1 if not i else 3)
        f.box(cx-w/2,y+9*side+16,w,52,['9 × 9 = 81','9 + 9 = 18'][i],
              ['从原图读取','先横向，再纵向'][i],'s' if not i else 'g')
    f.part(3)
    f.note(8,y+9*side+82,'第二遍纵向读的是中间结果 T','g')
    return y+9*side+122,['左图每个点代表直接卷积中一个核项。','可分离时，先用横向的 9 项生成整张中间图 T。',
        '再从 T 取纵向 9 项。图中两条线在中心重叠，读取的图像不同。']


@plate('B11','资源依赖图')
def graph(f,key):
    (a,w),(b,_)=paired(f)
    f.part(1)
    f.box(a-w/2,8,w,51,'背景绘制','写图像 S')
    f.arrow(a,59,a,94)
    f.box(a-w/2,94,w,51,'滤镜','读 S，写 T','b')
    f.part(2)
    f.box(b-w/2,94,w,51,'前景绘制','写图像 F','s')
    f.part(3)
    f.arrow(a,145,a,170,f.x-45,170,f.x-45,195)
    f.arrow(b,145,b,170,f.x+45,170,f.x+45,195,c=GREEN)
    f.text(a-12,171,'T',14,BLUE,True,'end')
    f.text(b+12,171,'F',14,GREEN,True,'start')
    f.box(f.x-105,195,210,52,'最终合成','读 T 与 F，写窗口图像','g')
    return 256,['先由背景绘制写出 S，滤镜读 S 生成 T。','前景 F 没有从 S 读取的依赖。',
        '合成同时需要两条路径的结果。靠右的前景绘制无需等待滤镜，合成却缺一不可。']


@plate('C02 C11','执行时间轴 · ms')
def parallel(f,key):
    x=55
    scale=(f.w-x-12)/10
    for tick in range(0,11,2):
        xx=x+tick*scale
        f.line(xx,27,xx,162,c=RULE,sw=.8,dash='3 3')
        f.text(xx,18,tick,13,SUB)
    def bar(start,stop,y,txt,tone):
        f.box(x+start*scale,y,(stop-start)*scale,33,txt,tone=tone,size=14)
    if key=='C02':
        for name,y in [('CPU',60),('GPU',137)]:
            f.text(26,y,name,14,INK,True)
        f.part(1)
        bar(0,3,38,'录制 N','s')
        f.arrow(x+3*scale,71,x+3*scale,115)
        bar(3,9,115,'执行 N','b')
        f.part(2)
        bar(4,7,38,'录 N+1','g')
        f.rect(x+4*scale,33,3*scale,120,'none',GREEN,2,1.7,'3 3')
        f.text(x+5.5*scale,98,'重叠 3 ms',14,GREEN,True,halo=True)
        f.part(3)
        f.note(8,177,'两项合计 9 ms　·　区间 3 至 9 共 6 ms','g')
        steps=['假设 CPU 在 3 ms 提交 N，GPU 随后开始执行，持续 6 ms。',
               '4 至 7 ms，CPU 同时准备 N+1，持续 3 ms。',
               '这两项共占用 9 ms 的处理时间，但从 3 到 9 ms 只经过了 6 ms。']
    else:
        f.text(26,60,'条件',14,SUB,True)
        f.text(26,137,'设备',14,SUB,True)
        f.part(1)
        bar(3,6,38,'等输入','o')
        f.text(x+3*scale,96,'3 提交',13,OCHRE,True)
        f.part(2)
        f.arrow(x+6*scale,71,x+6*scale,115,c=GREEN)
        f.text(x+6*scale+10,96,'6 就绪',13,GREEN,True,'start')
        bar(6,8,115,'？','s')
        f.part(3)
        bar(8,10,115,'执行','g')
        f.note(8,177,'输入就绪到实际开始，仍有 2 ms 待解释','o')
        steps=['假设提交在 3 ms 返回，所观察的阶段需要的输入尚未就绪。',
               '6 ms 输入信号满足。图中的问号表示设备侧还可能有其他约束。',
               '直到 8 ms 才观测到目标阶段开始。需要查其他任务和调度证据。']
    return 218,steps


@plate('C03','并行层级')
def waves(f,key):
    f.part(1)
    f.text(f.x,22,'一个工作组 · 假设 64 个调用',15,INK,True)
    f.rect(6,35,f.w-12,134,ASH,RULE)
    cell=15 if f.narrow else 21
    for i,(cx,w) in enumerate(paired(f)):
        f.part(2)
        f.text(cx,60,'子组 '+str(i)+' · 32 个',14,INK,True)
        for j in range(32):
            f.dot(cx+(j%8-3.5)*cell,78+(j//8)*cell,cell*.34,[BLUE,GREEN][i])
        f.part(3)
        f.rect(cx-4*cell,78-cell*.5,8*cell,2*cell,'none',OCHRE,2,1.7)
    f.part(3)
    f.note(8,182,'框内走路径 A，框外走路径 B · 示意','o')
    return 223,['图中只画出一个工作组。每个点是一次着色器调用。','本例假设两个完整子组，实际子组大小由设备和管线设置等决定。',
        '若同一子组中的调用走不同路径，可能需要分开执行。不能据此直接得到固定减速比。']


@plate('C05','分块与图元')
def tiles(f,key):
    c=29 if f.narrow else 43
    y=40
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        x=cx-2*c
        f.text(cx,23,['一块目标区域','各块关联的图元'][i],15,INK,True,fit=w)
        grid(f,x,y,4,3,c)
        if not i:
            f.path(f'M{x+.2*c} {y+.14*c}h{2.55*c}L{x+.2*c} {y+2.64*c}Z',BLUE,1.4,fill=ICE)
            f.path(f'M{x+3.8*c} {y+.7*c}v{2.1*c}H{x+1.4*c}Z',GREEN,1.4,fill=FOAM)
            f.text(x+.81*c,y+c,'A',16,BLUE,True)
            f.text(x+3.22*c,y+2.42*c,'B',16,GREEN,True)
        else:
            for row,values in enumerate([['A','A','A','B'],['A','A','B','B'],['A','B','B','B']]):
                for col,s in enumerate(values):
                    xx=x+(col+.5)*c
                    yy=y+(row+.5)*c
                    f.text(xx,yy+5,s,15,BLUE if s=='A' else GREEN,True)
    f.part(3)
    f.note(8,58+3*c,'分块列表存放关联信息，图元可被多块引用','g')
    return 99+3*c,['图元 A 和 B 都跨过多个格子。每格代表一个屏幕分块。',
        '右侧列出有相交面积的图元。硬件也可能采用保守覆盖，列出额外候选。',
        '处理某一块时，可以只关注有关的候选，再进行覆盖和深度等测试。']


@plate('C06','附件寿命')
def transient(f,key):
    f.part(1)
    f.text(f.x,22,'本次绘制开始 · 两者都清除',15,INK,True)
    for i,(cx,w) in enumerate(paired(f)):
        f.arrow(cx,32,cx,55,c=BLUE)
        f.box(cx-w/2,55,w,55,['颜色 RGBA8','深度 32 位'][i],'16 × 16 × 4 B','b')
    f.part(2)
    a=f.x/2
    f.arrow(a,110,a,152,c=GREEN)
    f.box(7,152,f.x-14,54,'保留结果','STORE','g')
    f.part(3)
    b=f.w-a
    f.line(b,110,b,137,c=OCHRE,dash='4 3')
    f.line(b-11,137,b+11,137,c=OCHRE,sw=2.4)
    f.box(f.x+7,152,f.x-14,54,'后续不用','DONT_CARE','o')
    f.note(8,219,'载入与存储约定按附件给出','s')
    return 261,['单样本示例中，颜色和深度各占 1 024 字节原始数据。清除意味着不需要旧值。',
        '颜色图还要作为后续输入，需要保存。','深度只在当前阶段使用。允许丢弃为省去写回创造条件。']


@plate('C07','命中路径')
def cache(f,key):
    x,w=10,f.w*.55
    end=f.w-22
    for i,(name,sub) in enumerate([('近端缓存','纹理请求'),('后级缓存','上级未满足'),('外部存储','缓存均未满足')]):
        f.part(i+1)
        y=7+i*83
        f.box(x,y,w,49,name,sub,['b','s','o'][i])
        if i<2:
            f.arrow(x+w*.5,y+49,x+w*.5,y+83)
            f.text(x+w*.5+12,y+71,'未命中',13,SUB,False,'start')
        f.arrow(x+w,y+24,end,y+24,c=GREEN)
        f.text((x+w+end)/2,y+16,'命中' if i<2 else '取回',13,GREEN,True)
        f.dot(end,y+24,3,GREEN)
    f.part()
    f.line(end,31,end,197,c=GREEN)
    f.note(8,236,'离请求最近的未命中，不能直接算作外存读取','g')
    return 278,['若近端命中，沿右侧路径返回。','若近端未命中，后级仍可能满足请求。',
                '本示意只有最后一条路径需要外部存储。具体层数和统计边界取决于设备。']


@plate('C09 C13','单位换算')
def bandwidth(f,key):
    if key=='C09':
        data=[('一张 RGBA8 图','1 080 × 2 400 × 4 B','10.368 MB'),
              ('整图一读一写','10.368 × 2','20.736 MB / 帧'),
              ('每秒 60 帧','20.736 × 60','1.24416 GB/s')]
        steps=['每像素四字节，先计算单张紧密排列的图像。','一读一写要算两份图像的量。',
               '乘每秒帧数，得到每秒逻辑数据量。用十进制单位，未计对齐、缓存或压缩。']
    else:
        data=[('每核心平均','50 000 拍 × 16 B','0.8 MB'),
              ('汇总 8 核心','0.8 MB × 8','6.4 MB'),
              ('区间 10 ms','6.4 MB ÷ 0.010 s','640 MB/s')]
        steps=['从区间内的平均每核心传输拍数开始。这里假设一拍 16 字节。',
               '乘以被统计的 8 个核心，得到区间内总量。','除以区间的秒数，得到速率。若工具已显示速率，不要再做同样换算。']
    left=f.w*.53
    for i,(title,expr,value) in enumerate(data):
        y=7+77*i
        f.part(i+1)
        f.box(7,y,left-7,57,title,expr,'s',15)
        f.arrow(left,y+28,left+24,y+28)
        f.box(left+24,y,f.w-left-31,57,value,tone='g' if i==2 else 'b')
    return 227,steps


@plate('D01','抓帧回溯')
def target(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,24,['Draw 17 · 图像 A','Draw 24 · 窗口 W'][i],14,INK,True,fit=w)
        f.rect(cx-59,42,118,154,WHITE if i else ASH,RULE,6)
        if i:
            f.rect(cx-51,50,102,95,ICE,BLUE)
            f.dot(cx-24,76,13,BLUE)
            for j in range(3):
                f.rect(cx-4,66+j*10,39,3,BLUE)
        f.rect(cx-48,99,96,51,FOAM,GREEN,7)
        f.dot(cx-28,123,11,GREEN)
        f.line(cx-10,116,cx+35,116,c=GREEN,sw=4)
        f.line(cx-10,129,cx+21,129,c=GREEN,sw=4)
        f.text(cx,179,['写 A 的层 2','读 A，写 W'][i],14,INK,True)
    f.part(3)
    f.arrow(f.x+f.x/2-51,124,f.x/2+51,124,c=OCHRE,dash='4 3')
    f.note(8,212,'虚线从窗口变化反查输入，方向与写入相反','o')
    return 253,['教学抓帧中，绘制 17 写入图像 A 的数组层 2、mip 0。','绘制 24 经视图 V 采样这一层，窗口图像 W 中出现卡片。',
        '从最终图像向前回溯。核对读取的描述符和最后一次相关写入，不能只靠外观相似。']


@plate('D06','裁剪状态')
def scissor(f,key):
    f.part(1)
    f.box(f.x-117,8,234,41,'同一条管线 P · 动态裁剪',tone='s')
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        f.arrow(f.x+(i*2-1)*55,49,cx,79)
        f.rect(cx-66,79,132,86,ASH,RULE)
        f.rect(cx-66+i*66,79,66,86,[ICE,FOAM][i],[BLUE,GREEN][i],0)
        f.text(cx-33+i*66,128,['左','右'][i],15,INK,True)
        f.text(cx,190,['设置 A，再绘制','设置 B，再绘制'][i],14,INK,True)
    f.note(8,210,'示意各次允许写入的区域，省略其他测试','s')
    return 252,['先核对管线是否启用对应动态状态。','绘制左侧前设置裁剪框 A。',
        '改变裁剪框后再绘制右侧。这两个命令可以共用 P。']


@plate('D07','资源绑定')
def descriptors(f,key):
    f.part(1)
    f.box(f.x-136,6,272,46,'Draw 24 · set 1 绑定 S','binding 3，数组元素 0')
    (a,w),(b,_)=paired(f)
    f.part(2)
    f.arrow(f.x-54,52,a,84)
    f.box(a-w/2,84,w,47,'图像视图 V','指定层的范围','b')
    f.arrow(f.x+54,52,b,84)
    f.box(b-w/2,84,w,47,'采样器 K','指定过滤和寻址','s')
    f.part(3)
    step=(f.w-8)/3
    target=6+2*step+(step-4)/2
    f.arrow(a,131,a,154,target,154,target,177,c=GREEN)
    for i in range(3):
        f.box(6+i*step,177,step-4,43,'层 '+str(i),tone='g' if i==2 else 's')
    f.text(f.x,245,'图像 A · 视图只暴露层 2 的 mip 0',14,INK,True)
    return 256,['在绘制发生时读出描述符集 S。核对绑定号和数组下标。',
                '组合图像采样器同时提供视图和采样器信息。','从视图的子资源范围定位图像 A 的层索引 2，再查写入这一层的命令。']


@plate('D08','内存区间 · MiB')
def suballoc(f,key):
    x,w=15,(f.w-30)/8
    f.text(f.x,22,'一个 8 MiB 的 VkDeviceMemory 分配',15,INK,True)
    for i,(start,n,label,tone) in enumerate([(0,3,'图像 A','b'),(3,3,'图像 B','g'),(6,2,'余量','s')]):
        f.part(i+1)
        f.box(x+w*start,44,w*n,69,label,str(n)+' MiB',tone)
    f.part()
    for i in range(9):
        xx=x+i*w
        f.line(xx,114,xx,122,c=SUB)
        f.text(xx,140,str(i),14,SUB,i%3==0)
    f.part(1,2)
    f.note(8,160,'绑定偏移为 0 和 3，均满足 1 MiB 对齐','g')
    return 201,['图像 A 绑定在偏移为 0 的位置，使用前 3 MiB。','B 从 3 MiB 处开始，到 6 MiB 前结束。两段互不覆盖。',
        '剩余 2 MiB 仍属于该大块分配，不能直接当作已归还给系统的内存。']


@plate('D09','同步范围')
def dependency(f,key):
    f.part(1)
    f.box(9,6,f.w-18,60,'源阶段 · COLOR_ATTACHMENT_OUTPUT',
          '访问 · COLOR_ATTACHMENT_WRITE','b',14)
    f.part(2)
    f.arrow(f.x,66,f.x,91)
    f.box(9,91,f.w-18,67,'图像 A · 数组层 2，mip 0',
          '颜色附件布局 → 着色器只读布局','o')
    f.part(3)
    f.arrow(f.x,158,f.x,183,c=GREEN)
    f.box(9,183,f.w-18,60,'目标阶段 · FRAGMENT_SHADER',
          '访问 · SHADER_SAMPLED_READ','g',14)
    return 251,['从真实写入颜色附件的位置找源阶段。仅指向片元着色阶段会漏掉后面的附件写入。',
                '图像屏障指定旧新布局和所影响的子资源范围。','目标是片元着色器的采样读取。本例在一条队列上建立写后读依赖。']


@plate('D10','索引对照')
def frames(f,key):
    start=82
    w=(f.w-start-8)/4
    for i,(label,values) in enumerate([('轮次','1234'),('帧槽','0101'),('图像','2012'),('呈现等待','2012')]):
        y=7+i*49
        f.part(*([1,2,3] if not i else [i]))
        f.text(39,y+26,label,14,INK,True)
        for j,v in enumerate(values):
            f.box(start+w*j+2,y,w-5,39,('S' if i==3 else '')+v,tone=['s','b','g','g'][i])
    f.part(1,2,3)
    f.rect(start+w*2,3,w-1,194,'none',OCHRE,3,1.8)
    f.note(8,207,'第三轮 · 槽 0 → 图像 1（W）→ S1','o')
    return 247,['每列是一轮，帧槽按 0 和 1 循环。','图像索引由获取操作给出，轮次三使用槽 0 时拿到图像 1。',
        '此方案按图像索引选择呈现等待信号量。第 4 轮重新获取图像 2，须遵守获取同步后再复用 S2。']


@plate('B13','多重采样')
def multisample(f,key):
    (a,_),(b,_)=paired(f)
    f.part(1)
    f.text(a,24,'一个像素 · 四个位置',14,INK,True)
    f.rect(a-55,42,110,110,WHITE,RULE)
    f.path(f'M{a-55} 42H{a+55}V76L{a-21} 152H{a-55}Z',BLUE,1.6,fill=ICE)
    f.part(2)
    for x,y,hit in [(-14,59,True),(39,83,True),(-41,112,True),(12,135,False)]:
        f.dot(a+x,y,5,BLUE if hit else WHITE,BLUE,1.5)
    f.text(a,180,'三处有覆盖',14,BLUE,True)
    f.part(3)
    f.arrow(a+63,97,b-63,97)
    f.text(b,24,'解析后 · 一个颜色',14,INK,True)
    f.rect(b-55,42,110,110,'#6887a9',BLUE)
    f.text(b,180,'示例取四份值的均值',14,SUB)
    f.note(8,201,'以线性颜色为例，假设覆盖处蓝色，背景白色','s')
    return 243,['一个像素内设置四个示意样本位置，斜边仅覆盖部分位置。','三个位置有覆盖，右下位置保留原背景值。',
        '假设在此格式下取平均，得到三份蓝色与一份背景色的组合。']

"""Small vector experiments for the optional review and visual effects atlas."""
import math
from math import pi, exp, sin, cos, sqrt
from ink import (INK, SUB, RULE, BLUE, GREEN, OCHRE, GRAY, ICE, FOAM,
                 SAND, ASH, WHITE, PAINT, fmt)
from plates import plate
from field_art import paired


def technique(f,index,label):
    x,width=paired(f)[index]
    f.part(index+1)
    f.text(x,21,label,15,INK,True,fit=width)
    return x


@plate('G01','坐标轴')
def order(f,key):
    x,u=22,(f.w-44)/4
    for j in range(5):
        cx=x+u*j
        f.line(cx,28,cx,193,c=RULE,dash='4 4')
        f.text(cx,17,j*10,14,SUB)
    for i,(end,lab,c) in enumerate([(4,'先右移，再放大',BLUE),(3,'先放大，再右移',GREEN)]):
        f.part(i+1)
        y=81+i*90
        f.text(f.x,y-21,lab,15,c,True,halo=True)
        for j in range(1,end,1):
            if j<3:
                f.dot(x+u*j,y,5,c)
        f.arrow(x+u+6,y,x+2*u-6,y,c=c,sw=2)
        f.arrow(x+2*u+6,y,x+end*u,y,c=c,sw=2)
    f.part(3)
    f.note(8,204,'起点相同，中途同为 20，最终是 40 和 30','s')
    return 246,['上图先右移 10，再绕原点把坐标放大到两倍。',
        '下图先放大再平移，平移量不会被这次缩放放大。','即使两条路线中间都经过 20，第二步不同，结果就不同。']


@plate('G02','足迹与预过滤')
def footprint(f,key):
    x=11
    w=(f.w-22)/8
    f.part(1)
    for j in range(8):
        f.rect(x+w*j,11,w,62,WHITE if j%2 else '#000',GRAY,0)
    f.text(f.x,98,'一个输出位置对应 8 个源纹素',15,INK,True)
    for i,(cx,width) in enumerate(paired(f)):
        f.part(i+2)
        f.arrow(f.x+(-1 if not i else 1)*38,106,cx,138)
        if i:
            f.rect(cx-48,138,96,44,'#bcbcbc',GRAY)
        else:
            for j in range(2):
                f.rect(cx-48+j*51,138,45,44,['#000',WHITE][j],GRAY)
        f.text(cx,206,['只取一点 · 二选一','先过滤 · 稳定的灰'][i],14,SUB,True,fit=width)
    return 217,['先估算一个输出位置覆盖原纹理的范围。','最近点采样只保留其中一个值，移动后可能从黑变白。',
                '按等权线性亮度做预过滤，黑白各占一半，结果是稳定的中间亮度。']


@plate('G03','核与邻域')
def weights(f,key):
    step=(f.w-16)/3
    f.part(1)
    for i in range(3):
        x=8+step*i
        f.box(x+3,9,step-6,44,'1' if i==1 else '0',tone='b' if i==1 else 's')
    f.part(2)
    for i,n in enumerate([1,2,1]):
        cx=8+step*(i+.5)
        f.arrow(cx,53,cx,89,f.x+(i-1)*41,133)
        f.text(cx,81,'× '+str(n),15,BLUE,True,halo=True)
    f.box(f.x-82,133,164,42,'0 + 2 + 0 = 2')
    f.part(3)
    f.arrow(f.x,175,f.x,204,c=GREEN)
    f.box(f.x-112,204,224,43,'除以总权重 4，得到 0.5',tone='g')
    return 255,['中心为 1，相邻两侧都为 0。','给中心更高的权重，三个乘积之和为 2。','总权重为 4，归一化后得到 0.5。']


@plate('G04 G05','方向关系')
def lighting(f,key):
    mid=f.x
    optical=key=='G05'
    width=97 if f.narrow else 140
    h=156
    f.part(1)
    f.rect(8,h,f.w-16,112 if optical else 37,ICE,r=0)
    f.line(8,h,f.w-8,h,c=BLUE,sw=2)
    f.line(mid,32,mid,260 if optical else h,c=GRAY,dash='5 4')
    f.text(mid,22,'法线',14,SUB,True)
    f.dot(mid,h,4,INK)
    if optical:
        f.part(2)
        f.arrow(mid-width,60,mid,h,c=BLUE,sw=2)
        f.arrow(mid,h,mid+width,60,c=OCHRE,sw=2)
        f.text(mid-width,46,'入射',14,BLUE,True)
        f.text(mid+width,46,'反射',14,OCHRE,True)
        f.part(3)
        f.arrow(mid,h,mid+51,250,c=GREEN,sw=2)
        f.text(mid+85,233,'折射',14,GREEN,True)
        f.text(21,184,'较高折射率',14,BLUE,True,'start')
        return 276,['虚线是界面法线，角度由光线与法线之间的夹角表示。','镜面反射方向与入射方向在法线两侧对称。',
                    '入射到折射率较高的介质，折射路径向法线偏折。']
    f.part(2)
    f.arrow(mid,h,mid-width,61,c=BLUE,sw=2)
    f.text(mid-width,46,'光源方向 L',14,BLUE,True)
    f.part(3)
    f.arrow(mid,h,mid+width,61,c=GREEN,sw=2)
    f.text(mid+width,46,'视线方向 V',14,GREEN,True)
    f.text(mid,h+24,'本例的半程向量与法线重合',14,INK,True)
    return 201,['从表面取一点，竖向虚线代表表面的法线。','L 从表面指向光源，入射光沿相反方向传播。',
                'V 指向观察者。图中两个方向关于法线对称，形成典型的镜面反射关系。']


@plate('G06','距离截面')
def sdf(f,key):
    cx=f.x-32
    cy=107
    scale=2.6
    f.part(1)
    f.dot(cx,cy,30*scale,ICE,BLUE,1.6)
    f.dot(cx,cy,3,BLUE)
    f.line(cx,cy,cx+scale*44,cy,c=GRAY)
    f.text(cx,cy+22,'圆心',13,SUB)
    for i,(radius,num,clr) in enumerate([(20,'−10',GREEN),(30,'0',BLUE),(40,'+10',OCHRE)]):
        f.part(i+2)
        x=cx+radius*scale
        y=cy+[-48,44,-48][i]
        f.dot(x,cy,5,clr)
        f.line(x,cy,x,y,c=clr)
        f.text(x,y+(-8 if y<cy else 18),num,15,clr,True,halo=True)
    f.note(8,203,'d = 距圆心的距离 − 30','s')
    return 245,['圆周半径为 30，沿水平方向取三个测试位置。','半径 20 处在内部，d 是负 10。',
                '半径 30 的位置刚好在边界上。','半径 40 处在外部，d 为正 10。']


@plate('G07','采样窗口')
def noise(f,key):
    x,w=13,f.w-26
    for i in range(2):
        f.part(i+1)
        y=38+102*i
        f.text(x,y-11,['时刻 t','时刻 t + Δt'][i],14,INK,True,'start')
        for j in range(70):
            a=(sin(j*.26)+cos(j*.59)+cos(j*.11))/3
            rgb=[round(142-83*a),round(166-70*a),round(195-54*a)]
            f.rect(x+j*w/70,y,w/70+.3,47,'rgb('+','.join(map(str,rgb))+')',r=0)
        f.rect(x+w*(.14+.25*i),y-5,w*.42,57,'none',OCHRE,0,2.8)
    f.part(3)
    f.arrow(x+w*.35,97,x+w*.6,126,c=OCHRE,sw=2)
    f.note(8,211,'同一连续场 · 橙框标出两次读取的范围','s')
    return 252,['以一维纹理截面示意固定的连续场。','第二次读取的窗口发生移动，场本身没有重新生成。',
                '重叠区域仍有相同的纹理细节。采样窗口向右，屏幕上看到的图案反而向左。']


def spring(t,z):
    if z==1:
        return 1-exp(-t)*(1+t)
    freq=sqrt(1-z*z)
    return 1-exp(-z*t)*(cos(t*freq)+z*sin(t*freq)/freq)


@plate('G08 H14','位置与时间')
def motion(f,key):
    x,w=37,f.w-56
    y=190
    for i,label in enumerate(['目标','起点']):
        f.text(x,y-115*(1-i)-12,label,14,SUB,True,'start' if not i else 'end')
    f.line(x,y,x,27,c=GRAY)
    f.line(x,75,x+w,75,c=GRAY,dash='4 4')
    f.arrow(x,y,x+w,y,c=GRAY)
    f.text(f.w-24,y+20,'时间',14,SUB,False,'end')
    def at(t,z):
        return x+t*w/9,y-spring(t,z)*115
    def curve(z,c):
        xy=[]
        for j in range(151):
            xy.extend(at(9*j/150,z))
        f.line(*xy,c=c,sw=2.2)
    f.part(1)
    curve(.33,BLUE)
    if key=='G08':
        f.part(2)
        curve(1,GREEN)
        f.note(8,227,'蓝线 · 欠阻尼　　绿线 · 临界阻尼','s')
        return 269,['蓝线有过冲并逐步衰减，假设初速度为零。','绿线使用同样的固有频率，以临界阻尼单调接近固定目标。']
    f.part(2)
    for i in range(13):
        if i!=2:
            f.dot(*at(i*.75,.33),4.3,BLUE,WHITE,1)
    f.part(3)
    xm,ym=at(1.5,.33)
    f.dot(xm,ym,6,WHITE,OCHRE,2.3)
    f.line(xm+7,ym,xm+38,ym+33,c=OCHRE)
    f.text(xm+44,ym+39,'这次未显示',14,OCHRE,True,'start')
    f.note(8,227,'实心点为显示状态 · 空心点被跳过','o')
    return 269,['蓝线是连续的理论响应。','屏幕实际显示的是一组离散状态。','少了空心点所表示的状态，会让这一段的相邻显示位置相距更远。']


@plate('G09','灰度对照')
def gray(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,24,['直接平均编码值','先平均线性量'][i],15,INK,True)
        f.rect(cx-w/2,40,w,104,['#808080','#bcbcbc'][i],r=3)
        f.text(cx,171,['sRGB ≈ 0.500','sRGB ≈ 0.735'][i],15,INK,True)
        f.text(cx,196,['线性量 ≈ 0.214','线性量 = 0.500'][i],14,SUB)
    f.part(3)
    f.note(8,215,'黑白等权平均 · 编码曲线改变结果','s')
    return 256,['左图取黑白两端编码值的平均，得到 0.5。','右图先在线性域取平均，再按 sRGB 传递函数编码。',
                '图中色块已近似量化为 8 位，数值标签按未量化的理论结果给出。']


def canvas(f,i,label,detail,height=145):
    """Keep both source and output large enough for side-by-side phone reading."""
    if i:  # close the left column transform before opening the right step
        f.add('</g>')
    cx=technique(f,i,label)
    scale=1 if f.narrow else 1.42
    f.text(cx,60+height*scale,detail,13.5,SUB,True,fit=f.x-10)
    f.add(f'<g transform="translate({fmt(cx)} 36) scale({scale})">')
    f.rect(-69,0,138,height,ASH,RULE,5)
    return scale


def finish(f,scale,label,height=145):
    f.add('</g>')
    f.part(3)
    top=round(76+height*scale)
    f.note(8,top,label,'s')
    return top+42


def glass_scene(f,warp=False,shapes=True):
    for j in range(-3,4):
        xx=19*j
        if warp:
            xy=[]
            for y in range(6,140,2):
                r=sqrt(xx*xx+(y-72)**2)/57
                offset=.29*sin(pi*r) if r<1 else 0
                xy.extend((xx*(1+offset),y))
            f.line(*xy,c=BLUE,sw=2.1)
        else:
            f.line(xx,6,xx,139,c=BLUE,sw=2.1)
    if shapes:
        f.dot(-26,60,23,OCHRE)
        f.line(-64,119,63,47,c=GREEN,sw=12)


@plate('H01 H02','效果剖析')
def glass(f,key):
    refraction=key=='H02'
    for i in range(2):
        scale=canvas(f,i,['背景原图','偏移采样' if refraction else '局部模糊'][i],
                     (['原始直线','边缘位置弯折'] if refraction else ['前景还没加入','前景仍然锐利'])[i])
        if refraction:
            glass_scene(f,i,False)
            if i:
                f.dot(0,72,57,'none',GREEN,1.8)
                f.path('M-45 48Q-33 22 -6 22',WHITE,5)
        else:
            glass_scene(f)
            if i:
                ident='frost'+str(f.w)
                f.add(f'<defs><clipPath id="{ident}"><rect x="-50" y="27" width="100" height="91" rx="11"/></clipPath></defs>')
                f.add(f'<g clip-path="url(#{ident})">')
                f.rect(-52,25,104,95,ASH)
                f.add('<g style="filter:blur(5px)">')
                glass_scene(f)
                f.add('</g>')
                f.rect(-52,25,104,95,'rgba(255,255,255,.4)')
                f.add('</g>')
                f.rect(-50,27,100,91,'none',WHITE,11,2)
                f.line(-32,65,9,65,c=INK,sw=5)
                f.line(-32,79,30,79,c=INK,sw=3)
                f.line(-32,90,23,90,c=INK,sw=3)
    if refraction:
        return finish(f,scale,'图中只移取样位置，线条没有被整体模糊'),[
            '观察输入中的竖直线条，位置和间距原本固定。','圆内根据距中心的位置改变取样，圆外保持原状。',
            '改变坐标与混合周围颜色可以独立控制。这是屏幕空间近似。']
    return finish(f,scale,'先处理背景，再叠加卡片与文字'),[
        '左图是可访问的背景内容，条纹和斜线清晰。','右图卡片内混入经过局部模糊的背景，卡片之外仍然清晰。',
        '深色文字线条最后绘制。若先把文字并入输入，滤波也会影响文字。']


@plate('H03','叠色顺序')
def layers(f,key):
    for i in range(2):
        scale=canvas(f,i,['蓝在上','橙在上'][i],['蓝色贡献更高','橙色贡献更高'][i])
        for j in [1-i,i]:
            f.add('<g opacity=".5">')
            f.dot(-17+j*34,57+30*j,45,[BLUE,OCHRE][j])
            f.add('</g>')
    return finish(f,scale,'重叠区的组内 α 都是 0.75，颜色不同'),[
        '左侧先画橙、再画蓝。上层蓝色的贡献更高。','右侧交换顺序，蓝色在重叠区受橙色的透过率影响。',
        '组内先在透明底上计算，最终铺在同一纸面上显示。两组的 alpha 一样，颜色不同。']


@plate('H04','局部光照')
def glint(f,key):
    for i in range(2):
        scale=canvas(f,i,['光从左上来','光从右上来'][i],['高光靠左','高光靠右'][i])
        d=2*i-1
        f.arrow(50*d,10,33*d,32,c=OCHRE,sw=2.5)
        f.rect(-51,33,102,90,BLUE,INK,24)
        f.rect(-43,41,86,74,'#537a9f',r=18)
        f.add(f'<g transform="scale({-d} 1)">')
        f.path('M-48 69V57Q-48 36 -27 36H-3',ICE,4)
        f.path('M-45 53Q-42 39 -28 38',WHITE,7)
        f.add('</g>')
    return finish(f,scale,'材料轮廓固定，光照方向改变'),[
        '左侧将亮边画在左上方，示意迎向光源的一段圆角。','同样的轮廓，改变方向参数后，亮边移到右侧。',
        '这对示意图也可以由渐变或预制纹理画出。须用输入与实现证据判断真实路径。']


@plate('H05','阴影与裁剪')
def shade(f,key):
    for i in range(2):
        scale=canvas(f,i,['范围过紧','留出外扩'][i],['虚线外被裁掉','保留模糊尾部'][i])
        ident='shadow'+str(f.w)+'_'+str(i)
        xx,yy,ww,hh=[(-47,22,94,88),(-65,7,130,132)][i]
        f.add(f'<defs><clipPath id="{ident}"><rect x="{xx}" y="{yy}" width="{ww}" height="{hh}"/></clipPath></defs>')
        f.add(f'<g clip-path="url(#{ident})"><g style="filter:blur(8px)" opacity=".66">')
        f.rect(-35,46,83,74,INK,r=10)
        f.add('</g></g>')
        f.card(-42,28,84,74,WHITE,BLUE)
        f.rect(xx,yy,ww,hh,'none',OCHRE if not i else GREEN,1,1.5,'4 3')
    return finish(f,scale,'主体相同，改变的是目标或裁剪边界'),[
        '左侧边界接近主体大小，偏移后的阴影在右边和底部被切断。','右侧为柔化与偏移留出空间。',
        '绘制移动的阴影时，更新范围还要覆盖旧位置。']


def spark(f,x,y,r,color):
    coords=[]
    for j in range(8):
        a=j*pi/4
        extent=r if j%2==0 else r*.34
        coords.extend((x+extent*cos(a),y+extent*sin(a)))
    f.path('M'+' '.join(map(fmt,coords))+'Z',color,1,fill=color)


@plate('H06','光晕合成')
def bloom(f,key):
    for i in range(2):
        scale=canvas(f,i,['亮区输入','扩散后叠回'][i],['清晰图标','边缘仍清晰'][i])
        f.rect(-68,1,136,143,INK,r=5)
        if i:
            for radius,blur in [(58,15),(39,7)]:
                f.add(f'<g style="filter:blur({blur}px)" opacity=".72">')
                spark(f,0,72,radius,'#a9d5fa')
                f.add('</g>')
        spark(f,0,72,35,WHITE)
    return finish(f,scale,'扩散的是亮区副本，原图细节保留'),[
        '亮度较高的区域提供光晕来源。','右图叠加两种尺度的扩散，中心仍用清晰的原图。',
        '这是显示范围内的效果示意，没有测量真实亮度。']


@plate('H07','距离分带')
def outline(f,key):
    for i in range(2):
        scale=canvas(f,i,['内发光','外发光'][i],['负侧靠近零','正侧靠近零'][i])
        f.dot(0,72,42,ICE)
        for j in range(12,0,-1):
            f.add(f'<g opacity="{fmt((13-j)/12)}">')
            f.dot(0,72,42+(-1 if not i else 1)*j*1.6,'none',GREEN if not i else OCHRE,2)
            f.add('</g>')
        f.dot(0,72,42,'none',INK,1.5)
    return finish(f,scale,'深色细线是零距离轮廓，内外分别衰减'),[
        '内侧按到圆周的距离减弱绿色强度。','外侧在轮廓外产生另一条衰减带。','通过距离的正负选择内外，通过绝对值确定宽度。']


@plate('H08','几何与采样')
def distort(f,key):
    for i in range(2):
        scale=canvas(f,i,['移动网格','内部扭曲'][i],['连边界一起移动','外框固定'][i])
        for swap in [False,True]:
            for j in range(-3,4):
                xy=[]
                for v in range(-54,55,3):
                    x,y=(j*18,v) if not swap else (v,j*18)
                    d=sin(y*pi/54)*11
                    d*=1 if not i else cos(x*pi/108)
                    xy.extend((x+d,y+72))
                border=abs(j)==3
                f.line(*xy,c=GREEN if border else BLUE,sw=2.1 if border else 1.15)
    return finish(f,scale,'看绿色边界，再看内部格线'),[
        '左图网格各行水平移动，外框也跟着变化。','右图边缘位移归零，只保留内部扭曲。',
        '要写出原来区域之外的像素，需要足够的覆盖范围。']


@plate('H09','跨帧状态')
def flow(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,21,['状态图 A','状态图 B'][i],15,INK,True)
        f.rect(cx-65,54,130,111,ICE,RULE)
        for j in range(8):
            dx=7+i*3
            x=cx+42-(7-j)*dx
            f.add(f'<g opacity="{fmt((j+1)/8)}">')
            f.dot(x,110+sin(j*.5+i*.8)*17,5+j*.56,BLUE)
            f.add('</g>')
        f.text(cx,197,['本轮读取','本轮写入'][i],14,SUB,True)
    f.part(2)
    f.arrow(f.x/2,54,f.x/2,38,1.5*f.x,38,1.5*f.x,54)
    f.text(f.x,43,'推进',14,BLUE,True,halo=True)
    f.part(3)
    f.arrow(1.5*f.x,207,1.5*f.x,235,f.x/2,235,f.x/2,207,c=GREEN)
    f.text(f.x,240,'下一轮交换读写角色',14,GREEN,True,halo=True)
    return 258,['从状态图 A 读入上一轮保留的轨迹。','将衰减与推进后的结果写入 B。','下一轮可以读 B 再写 A。两次访问间仍要建立相应依赖。']


@plate('H10','粒子覆盖')
def particles(f,key):
    for i in range(2):
        scale=canvas(f,i,['小半径','半径加倍'][i],['中心数 12','中心数 12'][i])
        for x,y in [(-38,25),(19,21),(0,40),(-17,57),(30,65),(-40,78),(6,86),(38,99),
                    (-23,111),(39,41),(14,123),(-6,103)]:
            f.add('<g opacity=".52">')
            f.dot(x,y,10*(1+i),BLUE)
            f.add('</g>')
            f.dot(x,y,2,INK)
    return finish(f,scale,'半径 × 2，单个圆的面积 × 4'),[
        '左图 12 个粒子分布在同样大小的画面里。','右图只增大每个粒子的半径，中心数量不变，重叠明显增多。',
        '几何面积可以估算覆盖。着色器实际执行次数还与图元和裁剪有关。']


@plate('H11','前后景视差')
def parallax(f,key):
    for i in range(2):
        scale=canvas(f,i,['原视点','视点移动后'][i],['前后景重合','前景移动更多'][i])
        shift=7*i
        f.dot(-38+shift,32,14,SAND,OCHRE)
        f.path(f'M-64 103L{-31+shift} 60L{-10+shift} 84L{15+shift} 45L64 103Z',BLUE,1,fill=ICE)
        if i:
            f.rect(-18,47,26,56,SAND,OCHRE,r=1,dash='3 3')
        f.add(f'<g transform="translate({i*29} 0)">')
        f.line(-5,53,-5,137,c=GREEN,sw=6)
        for j in range(3):
            y=30+j*20
            w=14+j*8
            f.path(f'M-5 {y}L{-5-w} {y+46}H{-5+w}Z',GREEN,1,fill=GREEN)
        f.add('</g>')
    return finish(f,scale,'橙色虚框为原先被挡住、需要补全的区域'),[
        '树在山的前方，挡住了部分远景。','视点改变后，树和山的相对位置不同。',
        '只有原始一张图时，被前景遮住的区域不含可靠的背景颜色。']


@plate('H12','生成与查表')
def material(f,key):
    for i in range(2):
        scale=canvas(f,i,['从纹理读取','按坐标生成'][i],['已有小图平铺','用周期函数绘制'][i])
        for r in range(6):
            for c in range(6):
                f.dot(-50+20*c,21+20*r,5,BLUE if (c+r)%2 else GREEN)
        if not i:
            f.rect(-60,11,40,40,'none',OCHRE,1,2.3,'4 2')
        else:
            f.line(-60,132,60,132,c=GRAY)
            for j in range(7):
                f.line(-60+j*20,129,-60+j*20,135,c=GRAY)
    return finish(f,scale,'图案相同，左侧重复小图，右侧由位置求值'),[
        '橙色小框标出一个重复单元，同一份纹理可以多次采样。','右侧由坐标周期和到网点中心的距离产生相同图案。',
        '比较的是两种算法，实际取舍需要对照过滤效果、设备时间和功耗。']


@plate('H13','转场阶段')
def transition(f,key):
    step=f.w/3
    for i,(name,detail) in enumerate([('起点','图 A'),('缩放中','仍用 A'),('交接后','换图 B')]):
        f.part(i+1)
        cx=(i+.5)*step
        w=min(116,step-22)
        f.text(cx,22,name,15,INK,True)
        f.rect(cx-w/2,35,w,149,ASH,GRAY,6)
        size=w-12 if not i else w*.58
        y=49 if not i else 99
        x=cx-w/2+6 if not i else cx+w/2-6-size
        f.card(x,y,size,size*.88,FOAM if i==2 else ICE,GREEN if i==2 else BLUE)
        if i==2:
            f.dot(cx+size*.45,y+size*.71,3,GREEN)
        f.text(cx,209,detail,14,SUB,True)
        if i:
            f.arrow(cx-step+w/2+3,111,cx-w/2-4,111)
    f.note(8,230,'分别检查图层变换和内容替换的时刻','s')
    return 271,['原窗口显示图 A。','图层移动并缩小，示例一直重用 A。','目标内容准备好后换到 B。检查这次替换与动画收尾是否对齐。']


@plate('H15','亮度示意')
def brightness(f,key):
    f.part(1)
    f.line(9,112,f.w-9,112,c=OCHRE,dash='4 3')
    f.text(f.x,102,'SDR 参考白 = 1',14,OCHRE,True,halo=True)
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+2)
        top=112-80*i
        f.rect(cx-29,top,58,192-top,ICE if not i else FOAM,BLUE if not i else GREEN)
        f.text(cx,top+24,str(i+1),16,INK,True)
        f.text(cx,219,['相对对比度增强','目标高光超过白'][i],14,INK,True,fit=w)
    f.part(1,2,3)
    f.line(9,192,f.w-9,192,c=GRAY)
    f.note(8,236,'相对值示例 · 未在网页上输出真实 HDR','s')
    return 277,['先固定一份参考白，虚线表示这一相对亮度。','增强背景对比度可以产生更亮的感觉，图标本身仍在普通白的范围。','右边假设目标高光为参考白的两倍，还须检查输出端能否实际保留。']


@plate('H16','掩码对齐')
def mask(f,key):
    for i in range(2):
        scale=canvas(f,i,['图 42 + 掩码 40','图 42 + 掩码 42'][i],['旧轮廓落在左侧','轮廓重新对齐'][i])
        for j in range(5):
            f.line(-53+26*j,12,-53+26*j,134,c=RULE,sw=7)
        def silhouette(offset,color,fill,dash=''):
            f.add(f'<g transform="translate({offset} 0)">')
            f.path('M-39 133V114Q-39 95 -13 92V77C-38 55 -25 25 0 25C25 25 38 55 13 77V92Q39 95 39 114V133Z',
                   color,2.5,dash,fill)
            f.add('</g>')
        silhouette(15,BLUE,ICE)
        silhouette(-11 if not i else 15,OCHRE if not i else GREEN,'none','5 3')
    return finish(f,scale,'实色为当前前景，虚线表示掩码轮廓'),[
        '保持输入为 42，使用 40 的旧轮廓，前景移动后边缘发生错位。','右图换用同一内容时刻的掩码，几何也对齐。',
        '时间、裁剪和坐标变换全部对齐后，再判断是否存在模型误差。']


@plate('I01','等时段对照')
def intervals(f,key):
    x,w=14,f.w-28
    for i in range(2):
        f.part(i+1)
        y=38+98*i
        f.text(x,y-12,['60 Hz · 一个周期','120 Hz · 两个周期'][i],15,INK,True,'start')
        for j in range(i+1):
            f.box(x+w*j/(i+1),y,w/(i+1),52,['约 16.67 ms','约 8.33 ms'][i],tone=['b','g'][i])
    f.part(3)
    f.note(8,211,'固定刷新率示意 · 单个效果可用时间另算','s')
    return 253,['固定 60 Hz 时，相邻机会约隔 16.67 ms。','同一个区间，固定 120 Hz 时包含两个周期。',
        '帧周期约束节奏，具体一段工作还要从输入可用时刻算到它自己的截止时间。']


@plate('I02','存储比例')
def occupancy(f,key):
    unit=(f.w-36)/3
    for i,(name,n,info,tone) in enumerate([('全尺寸单张',1,'9.89 MiB','b'),('保留三张',3,'29.66 MiB','b'),
                                             ('两轴减半的单张',.25,'2.47 MiB','g')]):
        f.part(i+1)
        y=34+i*69
        f.text(14,y-11,name,14,INK,True,'start')
        f.text(f.w-14,y-11,info,14,SUB,True,'end')
        for j in range(max(1,int(n))):
            f.rect(14+j*unit,y,unit*min(1,n)-2,26,*PAINT[tone])
    f.note(8,215,'1080 × 2400 · 每像素 4 B · 原始占用','s')
    return 256,['先算单张的原始字节数。','三张独立分配都存在时，把各自的占用相加。',
        '以半宽半高创建一张图，其像素总数是原来的四分之一。']


@plate('I03','频率与速率')
def rate(f,key):
    f.part(1)
    f.box(8,7,f.w-16,53,'每次更新 20.736 MB','一读一写，各 10.368 MB','s')
    for i in range(2):
        f.part(i+2)
        y=108+i*78
        f.text(13,y-13,['每秒 60 次','每秒 120 次'][i],14,INK,True,'start')
        f.text(f.w-13,y-13,['1.244 GB/s','2.488 GB/s'][i],14,SUB,True,'end')
        f.rect(13,y,(f.w-26)*(i+1)/2,29,*PAINT[['b','g'][i]])
    return 230,['固定同一份 RGBA8 输入和输出，每次更新完整读写。','更新频率是每秒 60 次时，算得 1.24416 GB/s。','更新次数翻倍时，逻辑读写量也翻倍。']


@plate('I04','取样规模')
def taps(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,22,['400 × 300','200 × 150'][i],15,INK,True)
        rw=min(200,w-12)
        rw/=1+i
        h=rw*.75
        f.rect(cx-rw/2,116-h/2,rw,h,ICE,BLUE)
        for j in range(9):
            f.dot(cx+9*(j%3-1),116+9*(j//3-1),3,GREEN)
        f.text(cx,222,['108 万次','27 万次'][i],16,INK,True)
    f.part(3)
    f.note(8,243,'均按每个输出位置 9 次逻辑取样估算','s')
    return 284,['400 × 300 共有 120 000 个输出位置，分别执行 9 次采样。',
                '两轴减半后是 30 000 个位置，仍按每位置 9 次计算。','图中绿点只表示一次输出所需的取样数，实际核的空间排列还可以不同。']


@plate('I05','覆盖分区')
def overdraw(f,key):
    size=134 if f.narrow else 188
    x=f.w*.27-size/2
    y=24
    xx=f.w*.53
    for i,(label,n,detail) in enumerate([('底图','10 000','100 × 100'),('半屏','5 000','50 × 100'),('图标','400','20 × 20')]):
        f.part(i+1)
        a,b,w,h=[(0,0,1,1),(.5,0,.5,1),(.65,.4,.2,.2)][i]
        f.rect(x+size*a,y+size*b,size*w,size*h,*PAINT[['b','g','o'][i]],r=0)
        f.text(x+size*[.25,.75,.75][i],y+size*[.5,.23,.5][i]+5,str(i+1),15,INK,True)
        yy=y+16+i*size/3
        f.text(xx,yy,label+'　+'+n if i else label+'　'+n,14,INK,True,'start')
        f.text(xx,yy+19,detail,13,SUB,False,'start')
    f.part(1,2,3)
    f.note(8,y+size+21,'平均覆盖次数 = 15 400 ÷ 10 000 = 1.54','s')
    return y+size+63,['蓝色底图覆盖全部位置。左侧最终只画一层。','绿色面板覆盖右半边，区域内已有两层。','橙色图标占右侧的 400 个位置，此处合计三层。']


@plate('I06','中间目标')
def intermediate(f,key):
    f.part(1)
    f.box(f.x-114,6,228,44,'生成 T · 540 × 1200',tone='s')
    f.arrow(f.x,50,f.x,91,c=OCHRE)
    f.text(f.x+11,75,'写 2.592 MB',14,OCHRE,True,'start')
    f.box(f.x-79,91,158,38,'T · 单张 RGBA8',tone='o')
    f.part(2)
    f.arrow(f.x,129,f.x,170,c=GREEN)
    f.text(f.x+11,156,'读 2.592 MB',14,GREEN,True,'start')
    f.box(f.x-131,170,262,42,'用于窗口 W · 1080 × 2400',tone='b')
    f.part(3)
    f.note(8,228,'仅 T 的一写一读 · 合计 5.184 MB','s')
    return 269,['中间目标 T 两轴减半，一张图按 2.592 MB 估算。','在窗口中使用它，假设完整读一次。',
                '只数这两条边，不包含最初输入的读取或写入 W 的成本。']


@plate('I07','状态与耗时')
def blocked(f,key):
    x=10
    step=(f.w-20)/10
    for i,(start,n,label,sub,tone) in enumerate([(0,4,'等待输入','依赖未满足','o'),(4,2,'排队','已经就绪','s'),(6,4,'运行','执行工作','g')]):
        f.part(i+1)
        f.box(x+start*step,42,n*step,57,label,str(n)+' ms',tone,14)
        f.text(x+(start+n/2)*step,124,sub,13,SUB,True)
        f.text(x+start*step,26,str(start),13,SUB)
    f.text(f.w-x,26,'10',13,SUB)
    f.note(8,148,'总区间 10 ms，实际执行只有 4 ms','s')
    return 191,['假设前 4 ms 输入还未就绪，无法推进。','接着 2 ms 已就绪，却没有执行。','最后 4 ms 在运行，优化计算只能直接影响这部分。']


@plate('I08','功率与能量')
def watts(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.box(cx-w/2,7,w,53,['3 W × 10 s','2 W × 10 s'][i],['共 30 J','共 20 J'][i],['b','g'][i])
        f.arrow(cx,60,cx,132)
        f.text(cx,101,['÷ 600 张','÷ 300 张'][i],14,SUB,True,halo=True)
        f.box(cx-w/2,132,w,54,['50 mJ / 张','约 66.7 mJ / 张'][i],'每张新内容','s')
    f.part(3)
    f.note(8,205,'同一时长 · 总能量和单位内容能量排序不同','o')
    return 247,['左侧平均功率 3 W，十秒内 600 次内容更新。','右侧平均功率 2 W，内容更新次数降为一半。',
                '右侧总能量下降，但每张内容分摊的平均能量更大。还要比较体验差异。']


@plate('I09','设备对照')
def devices(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.text(cx,23,['设备甲','设备乙'][i],15,INK,True)
        f.box(cx-w/2,42,w,56,['全分辨率','两轴减半'][i],['逐帧更新','结果缓存'][i],['b','o'][i])
        f.arrow(cx,98,cx,139)
    f.part(3)
    f.box(10,139,f.w-20,55,'先对齐输入、画质和热状态','再比较实际执行时间与输出结果','s')
    return 209,['记录设备甲的实际工作规模，确认没有隐藏的降级。','再查设备乙是否使用相同质量与更新策略。',
                '先做同工作量比较，再看各设备默认配置的结果。']


@plate('I10','证据分工')
def evidence(f,key):
    for i,(cx,w) in enumerate(paired(f)):
        f.part(i+1)
        f.box(cx-w/2,8,w,51,['Perfetto','单帧抓取'][i],['帧与时间关系','命令与资源'][i],['b','g'][i])
        if i:
            f.rect(cx-56,81,55,45,ICE,BLUE)
            f.rect(cx+2,114,55,45,FOAM,GREEN)
            f.arrow(cx-21,103,cx+24,130,c=GREEN)
        else:
            for j in range(3):
                f.line(cx-61,91+j*26,cx+61,91+j*26,c=RULE)
                f.rect(cx-60+26*j,82+j*26,42,17,BLUE,r=2)
        f.arrow(cx,171,cx,191,f.x+(i*2-1)*47,191,f.x+(i*2-1)*47,214)
    f.part(3)
    f.box(f.x-141,214,282,54,'同一假设 · 受控复测','两次采集不一定属于同一帧','s')
    return 277,['系统跟踪说明哪一层内容何时未达目标。','单帧记录帮助核查实际工作结构。','保持操作与质量条件可比，对着同一个假设做验证。']

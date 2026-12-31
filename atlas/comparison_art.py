"""Two illustrations of one controlled change for each overview question.
Both fit the same column on phones, with the explanation in searchable prose.
"""
from html import escape
from xml.etree import ElementTree

from ink import Ink, BLUE, ICE, GREEN, FOAM, OCHRE, SAND, ASH, RULE, WHITE, SUB, INK

# A thin light bar and a dark edge identify the video in T01, T10 and the model.
SEA, SKY = '#3b837f', '#305a78'


def video(f, x, y, w, h, u, *, bend=None):
    f.rect(x,y,w,h,SKY,r=0)
    f.rect(x,y+.5*h,w,.5*h,SEA,r=0)
    for i in range(1,6):
        col=x+i*w/6
        f.line(col,y,col,y+h,c='#a8c6d8',sw=.85)
    for i in range(4,8):
        row=y+i*h/8
        f.line(x,row,x+w,row,c='#bdd5d7',sw=.85)
    for offset,color,sw in [(0,WHITE,4),(6,'#15324e',2)]:
        col=x+u+offset
        if bend:
            start,extent=bend
            f.path(f'M{col} {y} V{start} q-15 {extent/2} 0 {extent} V{y+h}',color,sw)
        else:
            f.line(col,y,col,y+h,c=color,sw=sw)


def pane(f,x,y,w,h,caption=True):
    f.rect(x,y,w,h,'#ffffff38','#d4e6f0',8,1.2)
    f.path(f'M{x} {y+12} V{y+8} q0 -8 8 -8 h{w*.55}',WHITE,2.4)
    if caption:
        f.rect(x+8,y+h-25,34,18,'#163552',r=4)
        f.text(x+25,y+h-11,'P',15,WHITE,True)


def access(f,b):
    video(f,10,5,160,86,88)
    if b:
        # Blur the background under a fixed mask, then draw P sharply on top.
        f.add('<defs><clipPath id="under-p"><rect x="31" y="23" width="118" height="50" rx="8"/></clipPath>'
              '<filter id="video-soft" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="3"/></filter></defs>')
        f.add('<g clip-path="url(#under-p)"><g filter="url(#video-soft)">')
        video(f,10,5,160,86,88)
        f.add('</g></g>')
    pane(f,31,23,118,50)
    f.text(24,20,'V',15,WHITE,True)
    return '卡片内的白线边沿变宽，文字仍然清晰。' if b else '白线透过卡片，边界处仍然清晰。'


def motion(f,b):
    # On the left a whole layer moves. On the right the title is stationary
    # inside the same buffer as the moving card, so pixels must change.
    f.rect(9,4,162,88,WHITE,RULE,3)
    if b:
        f.rect(15,9,150,78,FOAM,GREEN,3)
    f.line(24,18,65,18,c=SUB,sw=4)
    f.line(71,18,97,18,c=RULE,sw=4)
    f.rect(44,28,88,28,'none',SUB,6,1.2,'4 3')
    if not b:
        f.rect(44,56,88,28,ICE,BLUE,6,1.6)
    else:
        # Expose the old background and fill in the new position.
        f.rect(44,56,88,28,WHITE,GREEN,6)
    f.dot(58,70,5,BLUE)
    f.line(69,67,119,67,c=BLUE,sw=2.5)
    f.line(69,74,97,74,c=BLUE,sw=2)
    f.arrow(145,40,145,70,c=OCHRE,sw=2)
    f.text(26,80 if b else 51,'B',16,GREEN if b else BLUE,True)
    if not b:
        f.line(30,53,44,67,c=BLUE,sw=1.5)
    return '缓冲 B 包含固定标题和移动卡片，需要更新内部像素。' if b else '缓冲 B 只包含整张卡片，实线框是平移后的位置。'


def magnify(f,b):
    for x,y,d,n in [(9,30,36,4),(89,12,72,4 if b else 8)]:
        cell=d/n
        f.rect(x,y,d,d,FOAM if b else ICE,SUB,0)
        for k in range(n):
            f.rect(x+k*cell,y+k*cell,cell,cell,GREEN if b else BLUE,r=0)
        for k in range(1,n):
            f.line(x+k*cell,y,x+k*cell,y+d,c=WHITE)
            f.line(x,y+k*cell,x+d,y+k*cell,c=WHITE)
    f.arrow(51,48,82,48,c=OCHRE)
    return '放大同一张源图，仍只有四乘四个源样本。' if b else '按原有密度重画，四乘四像素变成八乘八。'


def record(f,b):
    if b:
        for j in range(6):
            for i in range(10):
                fill=GREEN if 1<=j<=4 and 2<=i<=7 else '#d8e3ea'
                f.rect(25+i*13,9+j*13,12,12,fill,r=.8)
        return '位图中的目标矩形已经有了像素颜色。'
    f.rect(18,10,135,74,WHITE,RULE,3)
    f.rect(24,16,135,74,ICE,BLUE,3)
    f.line(37,28,79,28,c=BLUE,sw=4)
    f.line(87,28,140,28,c='#93afca',sw=4)
    f.rect(33,39,116,27,WHITE,BLUE,2,1,'3 2')
    f.text(91,57,'drawRect(…)',16,BLUE,True)
    f.line(37,77,108,77,c='#93afca',sw=4)
    return '记录画布里留下矩形操作，像素要等回放。'


def filter_kernel(f,b):
    def taps(cx,cy,cols,rows,color):
        for i in range(cols):
            for j in range(rows):
                f.dot(cx+11*(i-(cols-1)/2),cy+11*(j-(rows-1)/2),4.3,color)
    if b:
        taps(25,48,3,1,BLUE)
        f.arrow(43,48,60,48,c=SUB)
        f.box(61,25,30,46,'T',tone='o',size=17)
        f.arrow(91,48,108,48,c=SUB)
        taps(115,48,1,3,GREEN)
        f.arrow(122,48,140,48,c=SUB)
    else:
        taps(25,48,3,3,BLUE)
        f.arrow(46,48,140,48,c=SUB)
    f.box(141,25,30,46,'W',tone='g',size=17)
    return '横向三点写临时图 T，纵向再从 T 取三点写入 W。' if b else '一次从三乘三邻域取九点，直接写入 W。'


def api(f,b):
    # Stack goes down toward the implementation. The last box is identical.
    if b:
        f.box(30,3,120,22,'GLES',tone='g',size=15)
        f.arrow(90,25,90,36,c=SUB)
        f.box(30,37,120,22,'ANGLE',tone='o',size=15)
    else:
        f.box(30,3,120,22,'直接调用',tone='b',size=15)
    f.arrow(90,59 if b else 25,90,70,c=SUB)
    f.box(30,71,120,22,'Vulkan',tone='s',size=15)
    return 'GLES 调用经 ANGLE 转译到 Vulkan。' if b else '直接调用 Vulkan，路径中没有 GLES 转译。'


def allocations(f,b):
    f.box(5,8,46,29,'甲',tone='b')
    f.box(5,59,46,29,'乙',tone='g')
    for j in range(2):
        y=22.5+51*j
        f.arrow(51,y,108,y if b else 48,c=(BLUE,GREEN)[j])
    for name,y in ([('B',8),('C',59)] if b else [('B',33.5)]):
        f.rect(110,y,62,29,SAND,OCHRE)
        for j in range(3):
            f.rect(114+j*7,y+4,6,21,[BLUE,ICE,GREEN][j],r=0)
        f.text(152,y+20,name,17,OCHRE,True)
    if b:
        f.arrow(141,37,141,59,c=OCHRE,dash='3 2')
        f.text(81,53,'复制',14,OCHRE,True)
    return '甲引用 B，乙引用复制到独立分配的 C。' if b else '两个进程各有引用，箭头指向同一份分配 B。'


def tone_map(f,b):
    # Conceptual positions only. Do not simulate absolute HDR luminance in SVG.
    for j,ys in enumerate([(64,51,32,10),(64,51,38,38) if b else (64,51,32,16)]):
        x=18 if j==0 else 162
        f.line(x,69,x,5,c=RULE,sw=2)
        for i,y in enumerate(ys):
            c=[INK,BLUE,GREEN,OCHRE][i]
            if j:
                f.line(18,[64,51,32,10][i],x,y,c=c,sw=2,dash='5 3' if i==3 else '')
            f.dot(x,y,4,c)
    f.text(90,90,'高光合并' if b else '保留层次',15,INK,True,halo=True)
    return '示例外屏将最高两档映射到同一点。' if b else '示例内屏仍能区分最高两档。'


def area(f,b):
    # Use a common rectangle across A and B, exactly 9:20 in both drawings.
    for col in (0,1):
        for row in (0,1):
            active=not b or (col,row)==(0,0)
            f.rect(33+col*18,8+row*40,18,40,(GREEN if b else BLUE) if active else WHITE,WHITE,0,1)
    f.rect(33,8,36,80,'none',SUB,0,1,'3 2' if b else '')
    f.line(33,48,69,48,c=RULE,sw=.7)
    f.line(51,8,51,88,c=RULE,sw=.7)
    f.line(77,8,82,8,82,48 if b else 88,77,48 if b else 88,c=SUB)
    f.text(122,46,'¼' if b else '1',26,GREEN if b else BLUE,True)
    f.text(122,67,'相对面积',14,SUB)
    return '半宽半高的临时图占原面积的四分之一。' if b else '原图覆盖四个等面积的小格。'


def moving_light(f,b):
    for i,x in enumerate((4,102)):
        if not b:
            video(f,x,7,74,82,28+i*18,bend=(25,46))
            pane(f,x+7,25,60,46,False)
        else:
            f.rect(x,7,74,82,ASH,RULE,0)
            # A dashed guide locates the changing video. Only the isolated
            # highlight is filled. It must be the same in the two snapshots.
            f.line(x+28+i*18,8,x+28+i*18,88,c=SUB,sw=1.4,dash='3 3')
            f.rect(x+7,25,60,46,'none',SUB,8)
            f.path(f'M{x+7} 37 v-4 q0 -8 8 -8 h33',OCHRE,5)
            f.path(f'M{x+7} 37 v-4 q0 -8 8 -8 h33',WHITE,2)
    f.arrow(80,48,99,48,c=SUB)
    return '虚线表示背景白线的位置，单看高光，两个时刻的亮带相同。' if b else '视频白线向右移动，卡片内弯折的线也换了位置。'


def pair(key):
    artists=(access,motion,magnify,record,filter_kernel,api,allocations,tone_map,area,moving_light)
    paint=artists[int(key[1:])-1]
    drawings=[]
    for b in (False,True):
        f=Ink(False,180)
        desc=paint(f,b)
        svg=(f'<svg class="case-art" viewBox="0 0 180 96" role="img" aria-label="{escape(desc)}">'
             +''.join(f.contents)+'</svg>')
        ElementTree.fromstring(svg)
        drawings.append(svg)
    assert drawings[0]!=drawings[1]
    return drawings

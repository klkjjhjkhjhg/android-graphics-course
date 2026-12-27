"""Shared analytical figures: timelines, sequence charts, forks, tracks, tables."""
import re
from html import escape as esc
from ink import (Ink, INK, SUB, RULE, BLUE, GREEN, OCHRE, GRAY, ICE, FOAM,
                 SAND, ASH, WHITE, PAINT, wrap, length)

# Aligned windows or instants, in the units of the axis. All invented examples.
WINDOWS = {
    '0201':(2,5,'持锁者停跑，主线程仍在等'),
    '0203':(4,8,'到期后又过了 4 ms'),
    '0205':(6,9,'两帧重叠 3 ms'),
    '0207':(3,9,'C 排队 6 ms'),
    '0208':(5,8,'客户端也在等'),
    '0209':(2,6,'A 等 B，B 等调度'),
    '0404':(4,7,'RT 等槽位'),
    '0806':(8,10,'三帧都在队中'),
    '1010':(3,12,'返回后还有 9 ms'),
    '1204':(16,24,'A 的显示时间相差 8 ms'),
    '1309':(13,22,'等待窗口消费 9 ms'),
    '1405':(4,12,'未运行共 8 ms'),
    '1407':(10,12,'晚 2 ms'),
}


def timeline(key, rows, narrow):
    f=Ink(narrow)
    end=float(rows[0])
    assert 0<end<=10000
    x0=12 if narrow else 128
    right=f.w-13
    width=right-x0
    origin=10 if key=='1309' else 0
    def pos(t): return x0+width*(t-origin)/(end-origin)
    start, stop, why=WINDOWS[key]
    x1,x2=pos(start),pos(stop)
    f.line(x1,26,x1,19,x2,19,x2,26,c=OCHRE,sw=1.6)
    center=max(length(why,14)/2+6,min(f.w-length(why,14)/2-6,(x1+x2)/2))
    f.text(center,14,why,14,OCHRE,True)
    y=56
    # Mark start and end of the interval explicitly. Omit neighbouring ticks if tight.
    ticks={origin,end,start,stop}
    if key=='1309':ticks.add(30)
    for fraction in (() if key=='1309' else (.5,.25,.75)):
        t=origin+(end-origin)*fraction
        if min(abs(pos(t)-pos(t2)) for t2 in ticks)>43:
            ticks.add(t)
    for tick in sorted(ticks):
        col=OCHRE if tick in (start,stop) else SUB
        f.text(pos(tick),44,f'{tick:g}',13,col,True)
        f.line(pos(tick),48,pos(tick),54,c=col)
    if not narrow: f.text(11,45,'时间 / ms',14,SUB,True,'start')
    f.line(x0,54,right,54,c=RULE)
    desc=[]
    for j,row in enumerate(rows[1:],1):
        title, spans=row.split('|')
        f.part(j)
        prev=origin
        notes=[]
        if narrow:
            f.text(x0,y+18,title+'   ·   ms',13.5,INK,True,'start')
            y+=25
        else:
            f.text(10,y+24,title,15,INK,True,'start',x0-21)
            y+=6
        f.rect(x0,y,width,26,'#f3f5f8',r=1)
        for t in ticks: f.line(pos(t),y,pos(t),y+26,c='#cdd6df',sw=1)
        for k,span in enumerate(spans.split(',')):
            match=re.fullmatch(r'([\d.]+)-([\d.]+)(.+)',span)
            assert match,span
            a,b,label=match.groups()
            low,high=float(a),float(b)
            assert prev<=low<high<=end,(key,span,prev)
            prev=high
            tone='b'
            if re.search('等|被抢占|阻塞|超期|信号',label): tone='o'
            elif re.search('空闲|未到期|可运行|预算|观察窗',label): tone='s'
            elif re.search('GPU|绘制|执行|读取|释放|深流水',title+label): tone='g'
            fill,ink=PAINT[tone]
            left=pos(low)
            size=pos(high)-left
            f.rect(left,y,size,26,fill,ink,1,1)
            if tone=='o':
                for n in range(int((size-6)//8)):
                    xx=left+4+8*n
                    f.line(xx,y+23,xx+5,y+16,c='#dfb48f',sw=1)
            short=label if length(label,13.5)+6<=size else ''
            if key=='1309' and j==4 and narrow:short='到呈现'
            if short and size>length(short,13)+5:
                f.text(left+size/2,y+17,short,13,ink,True)
            notes.append((f'{a}–{b} {label}',ink))
        for boundary in (x1,x2):
            f.line(boundary,y-3,boundary,y+29,c=OCHRE,sw=1.5,dash='3 2')
        if key=='1309' and j==3:
            f.dot(pos(23),y,3.4,OCHRE)
            f.line(pos(23),y-2,pos(23),y-11,c=OCHRE)
            f.tag(pos(23),y-16,'23 ms 回执',OCHRE,13)
        y+=44
        cursor=x0
        for s,col in notes:
            size=length(s,13.4)+25
            if cursor+size>f.w and cursor>x0:
                cursor=x0
                y+=20
            f.dot(cursor+3,y-4,3,col)
            f.text(cursor+12,y,s,13.4,SUB,anchor='start')
            cursor+=size
        desc.append(title+'　'+'，'.join(s.replace(' ',' ms ',1) for s,_ in notes))
        if key=='1309' and j==3:
            desc[-1]+='。应用在 23 ms 发出回执，这个时刻已包含在本段。'
        f.part()
        y+=12
    if key=='0205':
        f.note(5,y+1,'9–11 ms 等同步 ＝ 排队 1 ms ＋ 同步 1 ms','o')
        y+=42
    if key=='1407':
        f.note(5,y+1,'5 ms 已交付　→　10 ms 截止　→　12 ms 可读','o')
        y+=42
    return f,y,desc


def sequence(key,rows,narrow):
    f=Ink(narrow)
    actors=rows[0].split(',')
    count=len(actors)
    assert 2<=count<=5 and len(set(actors))==count
    # Portrait has a dedicated message column. The lifelines stay aligned
    # with the actor names, even for four participants.
    tracks=f.w-24
    step=tracks/count
    cols=[12+step*(i+.5) for i in range(count)]
    top=8
    scopes={'0401':[(0,1,'同一 UI 线程'),(2,2,'渲染线程')],
                '0805':[(0,1,'应用进程'),(2,2,'独立进程')],
                '0309':[(0,2,'录制与树同步'),(3,3,'回放')],
                '0619':[(0,2,'HWUI · Vulkan 后端'),(3,3,'窗口接口')],
                '0303':[(0,3,'以同一 UI 线程为例')],
                '0104':[(0,0,'应用'),(1,2,'system_server')],
                'guide03':[(1,2,'SystemUI 进程'),(3,3,'独立进程')],
                'guide08':[(0,2,'应用进程'),(3,3,'远端')],
                'guide10':[(0,1,'同一 UI 线程'),(2,2,'渲染线程')],
                'guide18':[(1,2,'窗口 UI 线程')],
                'guide19':[(0,1,'输入系统'),(2,3,'目标窗口所在进程')]}
    if key in scopes:
        for a,b,label in scopes[key]:
            xa=cols[a]-step/2+4
            xb=cols[b]+step/2-4
            f.line(xa,27,xa,22,xb,22,xb,27,c=BLUE)
            f.text((xa+xb)/2,16,label,13.5,BLUE,True,fit=xb-xa)
        top=32
    head=44 if narrow else 38
    for i,name in enumerate(actors):
        xx=cols[i]
        if narrow and length(name,13)>step-12:
            titles={'RenderThread':['Render','Thread'],'VulkanManager':['Vulkan','Manager'],
                    'VulkanSurface':['Vulkan','Surface'],'应用侧 BLAST':['应用侧','BLAST'],
                    'HWUI 记录器':['HWUI','记录器'],'Binder 驱动':['Binder','驱动'],
                    'ViewRootImpl':['ViewRoot','Impl'],'HWUI 管线':['HWUI','管线'],
                    'SystemUI 主线程':['SystemUI','主线程'],'RenderEngine':['Render','Engine'],
                    'SF 接收线程':['SF 接收','线程'],'SF 主线程':['SF 主','线程']}
            headtxt=titles.get(name) or wrap(name,step-9,13)
        else:
            headtxt=[name]
        f.rect(xx-step/2+2,top,step-4,head,ICE,'#98adc6')
        for k,line in enumerate(headtxt):
            f.text(xx,top+head/2+5+(k-(len(headtxt)-1)/2)*17,line,
                   13 if narrow else 15,INK,True,fit=step-10)
    y=top+head
    desc=[]
    for i,row in enumerate(rows[1:],1):
        a,b,msg=int(row[0]),int(row[1]),row[2:]
        assert max(a,b)<count and msg
        left,right=cols[a],cols[b]
        tone='o' if re.search('依赖|信号|释放|等待|CANCEL|回执|屏障',msg) else ('g' if a==b else 'b')
        col=PAINT[tone][1]
        h=(55 if a==b else 45) if not narrow else (54 if a==b else 46)
        if key in ('0105','guide02') and i in (1,3):
            f.note(6,y+5,'① 查找 · 省略中间驱动交互' if i==1 else '② 使用引用 · 一次同步请求','s')
            y+=40
        for x in cols: f.line(x,y,x,y+h,c=RULE,sw=1,dash='4 3')
        f.part(i)
        f.dial(12,y+19,i,tone)
        fs=13.4 if narrow else 14.5
        width=length(msg,fs)+10
        tx=max(27+width/2,min(f.w-width/2-6,(left+right)/2))
        f.text(min(tx,(f.w+22)/2 if width>f.w-33 else tx),y+22,msg,fs,INK,fit=f.w-38,halo=True)
        ly=y+31
        if a==b:
            d=1 if a<count-1 else -1
            f.arrow(left,ly,left+d*step*.32,ly,left+d*step*.32,ly+12,left,ly+12,c=col)
        else:
            # In short guides, requests and posted work may also travel left.
            returns={'guide02':(2,6,7),'guide08':(2,6),'guide10':(4,5),
                     'guide15':(3,6),'guide19':(6,7)}
            reply=i in returns.get(key,()) if key.startswith('guide') else b<a
            f.arrow(left,ly,right,ly,c=col,dash='5 3' if reply else '')
        f.dot(left,ly,2.7,col)
        f.part()
        desc.append(actors[a]+(' → '+actors[b] if b!=a else ' 内部')+'　'+msg)
        y+=h
    return f,y+4,desc


def flow(key,rows,narrow):
    nodes=rows[0].split('|')
    assert len(nodes)%2 and len(nodes)>3
    f=Ink(narrow)
    n=len(nodes)//2
    desc=[]
    if not narrow and n<=3 and all(length(s,14.5)<134 for s in nodes[::2]):
        # The link text sits in the gap above a single arrow between nodes.
        # Stagger intermediate and terminal annotations to leave room for verbs.
        step=(f.w-8)/(n+1)
        for i,name in enumerate(nodes[::2]):
            xx=4+(i+.5)*step
            if i:
                f.part(i)
                side=1 if i%2==1 else -1
                f.arrow(xx-step+68,80,xx-68,80)
                f.line(xx-step/2,80+5*side,xx-step/2,80+37*side,c=RULE,sw=1)
                f.text(xx-step/2,85+51*side,nodes[2*i-1],14,BLUE,True,fit=233)
                desc.append(nodes[2*i-2]+'　→　'+nodes[2*i-1]+'　→　'+name)
            f.box(xx-67,57,134,46,name,tone='g' if i==n else ('s' if not i else 'b'))
            f.part()
        return f,158,desc
    y=6
    offset=f.w*.62
    size=f.w*.69
    for i,name in enumerate(nodes[::2]):
        if i:
            f.part(i)
            verb=nodes[2*i-1]
            f.arrow(offset,y,offset,y+37)
            f.text(offset-13,y+23,verb,14,BLUE,True,'end',offset-17)
            y+=37
            desc.append(nodes[2*i-2]+'　→　'+verb+'　→　'+name)
        f.box(offset-size/2,y,size,37,name,tone='g' if i==n else ('s' if not i else 'b'))
        y+=37
        f.part()
    return f,y+8,desc


def relations(key,rows,narrow,kind):
    f=Ink(narrow)
    desc=[]
    y=5
    parent=kind in ('fork','tree')
    if parent:
        f.box(5,y,f.w-10,41,rows[0],tone='s',size=14 if narrow else 16)
        rows=rows[1:]
        y+=54
    for j,row in enumerate(rows,1):
        name,rel,result=row.split('|')
        x0=25 if parent else 5
        half=(f.w-x0-5)*.5
        gap=25 if narrow else 16
        mid=x0+half
        if narrow:
            # Two equally prominent endpoints and a full-width verb line.
            h=79
            if parent:
                f.line(12,y-13,12,y+(h if j<len(rows) else 24),c=RULE)
                f.line(12,y+24,x0,y+24,c=RULE)
            f.part(j)
            for a,text in enumerate([name,result]):
                w=half-gap/2
                x=x0+a*(half+gap/2)
                fill,col=PAINT['b' if a==0 else 'g']
                f.rect(x,y,w,48,fill,col)
                lines=wrap(text,w-8,13.5)
                if len(lines)>2:lines=[lines[0],''.join(lines[1:])]
                for k,s in enumerate(lines):
                    f.text(x+w/2,y+29+(k-(len(lines)-1)/2)*17,s,13.5,INK,True,fit=w-7)
            f.arrow(mid-gap/2,y+24,mid+gap/2,y+24)
            f.text(mid,y+67,rel,13.5,BLUE,fit=f.w-x0-8)
        else:
            h=64
            if parent:
                f.line(12,y-13,12,y+(h if j<len(rows) else 26),c=RULE)
                f.line(12,y+26,x0,y+26,c=RULE)
            f.part(j)
            aw=(f.w-x0-5)*.282
            bw=(f.w-x0-5)*.339
            xl=x0+aw
            xr=f.w-bw-5
            f.box(x0,y,aw,52,name,tone='b')
            f.box(xr,y,bw,52,result,tone='g')
            f.arrow(xl,y+32,xr,y+32)
            f.text((xl+xr)/2,y+22,rel,14,BLUE,fit=xr-xl-10)
        f.part()
        y+=h
        desc.append(f'{name}　·　{rel}　→　{result}')
    return f,y,desc


def matrix(rows,heads):
    assert len(heads)==3,heads
    desc=[]
    out='<table class="comparison"><thead><tr>'+''.join(f'<th scope="col">{esc(v)}</th>' for v in heads)+'</tr></thead><tbody>'
    for j,r in enumerate(rows[1:],1):
        a,b,c=r.split('|')
        desc.append(f'{a}　·　{b}　·　{c}')
        out+=f'<tr data-part="{j}"><th scope="row">{esc(a)}</th><td>{esc(b)}</td><td>{esc(c)}</td></tr>'
    return out+'</tbody></table>',desc

"""Plot actual scheduler intervals from the public sample using a common origin."""
from ink import Ink, INK, SUB, RULE, BLUE, GREEN, OCHRE, WHITE
from trace_data import snapshot


def tracks(narrow):
    data=snapshot()['threads']
    f=Ink(narrow)
    colors={'Running':BLUE,'S':'#dbe2e9','R':GREEN,'R+':GREEN,'D':OCHRE}
    left,right=9,f.w-9
    end=data['15865'][-1][-1]
    def x(t):
        return left + (right-left)*t/end

    f.rect(0,0,f.w,469,WHITE,r=0)
    f.text(left,18,'通知面板 212512  ·  相对起点 / ms',15,INK,True,'start')
    # Use the actual scale, including intervals narrower than one display pixel.
    for t in [0,2,4,6,8,end/1e6]:
        col=x(t*1e6)
        f.line(col,54,col,369,c=RULE,sw=.8,dash='3 3')
        edge='start' if t==0 else 'end' if t>10 else 'middle'
        f.text(col,45,f'{t:.3f}' if t>10 else t,13.5,SUB,True,edge)
    for j,(label,state) in enumerate([('运行','Running'),('睡眠','S'),('就绪','R'),('D 等待','D')]):
        s=left+j*(f.w-18)/4
        f.rect(s,391,14,14,colors[state],r=1)
        f.text(s+19,403,label,13.5,SUB,anchor='start')
    running={}
    for j,(tid,intervals) in enumerate(data.items()):
        spans=[]
        t=0
        y=89+78*j
        for state,stop in intervals:
            if state=='Running':
                spans.append((t,stop))
            f.rect(x(t),y,x(stop)-x(t),29,colors[state],r=0)
            t=stop
        assert t==end
        running[tid]=spans
        f.rect(left,y,right-left,29,'none',SUB,0,.7)
        f.text(left,y-11,('主线程' if j==0 else 'RenderThread')+'  '+tid,14,INK,True,'start',halo=True)
        cpu=sum(b-a for a,b in spans)/1e6
        f.text(right,y-11,f'运行 {cpu:.3f} ms',14,BLUE,True,'end',halo=True)
    together=[(max(a,c),min(b,d)) for a,b in running['15865'] for c,d in running['15911']
              if min(b,d)>max(a,c)]
    duration=sum(b-a for a,b in together)/1e6
    assert sum(b-a for a,b in together)==661419
    f.text(left,313,'主线程与 15911 并行',14,INK,True,'start',halo=True)
    f.text(right,313,f'重叠 {duration:.3f} ms',14,INK,True,'end',halo=True)
    f.line(left,343,right,343,c=RULE,sw=1.5)
    for a,b in together:
        f.rect(x(a),329,x(b)-x(a),28,INK,r=0)
    f.note(5,427,'末行空白表示至多一条在运行','s')
    title='同一段 10.518 ms 内的三条线程轨迹'
    svg=f.draw(469,title)
    return svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei, PingFang SC, Noto Sans SC, sans-serif" ')+'\n'

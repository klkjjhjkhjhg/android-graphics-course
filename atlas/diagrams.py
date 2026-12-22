"""Static diagrams. Every row is readable without JS, also at narrow widths."""
from html import escape as esc
import re

KINDS = {
    'seq': '交互时序', 'flow': '处理流程', 'net': '数据与控制', 'fork': '条件分支',
    'time': '时间线 · ms', 'state': '状态迁移', 'tree': '结构与职责',
    'compare': '路径对照', 'loop': '生命周期', 'track': '刷新节奏', 'layers': '图层剖面',
}


def step(index, content, cls='', attr=''):
    return (f'<div class="step {cls}" data-step="{index}" {attr}>'
            f'<span class="ordinal">{index:02}</span>{content}</div>')


def row(cells):
    assert len(cells) == 3 and all(cells), cells
    a,b,c = map(esc,cells)
    return (f'<span class="origin">{a}</span><span class="edge">{b}</span>'
            f'<span class="target">{c}</span>')


def draw(raw, caption, key):
    kind, data = raw.split(' ',1)
    rows = data.split(';')
    assert all(rows),key
    out = []
    if kind == 'seq':
        actors = rows.pop(0).split(',')
        lanes = len(actors)
        assert 2 <= lanes <= 5 and len(set(actors)) == lanes
        out.append(f'<div class="lanes" style="--n:{lanes}"><div class="heads">'
                   + ''.join(f'<b>{esc(name)}</b>' for name in actors) + '</div>')
        for n,r in enumerate(rows,1):
            a,b,label = int(r[0]), int(r[1]), esc(r[2:])
            assert a < lanes and b < lanes and label, r
            direction = 'local' if a==b else 'left' if a>b else 'right'
            status = (f'{esc(actors[a])} <span>→</span> {esc(actors[b])}'
                      if a != b else f'{esc(actors[a])} <span>↻</span>')
            track = ''.join('<i></i>' for actor in actors)
            out.append(step(n, f'<div class="rails">{track}</div><b class="actor">{status}</b>'
                            f'<span class="signal {direction}">{label}</span>',
                            attr=f'style="--a:{min(a,b)};--b:{max(a,b)}"'))
        out.append('</div>')
    elif kind in ('flow','loop'):
        nodes = data.split('|')
        assert len(nodes) >= 5 and len(nodes)%2 and all(nodes), key
        out.append(f'<div class="source">{esc(nodes[0])}</div>')
        for i in range(1,len(nodes),2):
            out.append(step(i//2+1,f'<span class="edge">{esc(nodes[i])}</span>'
                            f'<b class="target">{esc(nodes[i+1])}</b>'))
        if kind == 'loop':
            out.append(f'<div class="return">↺　回到 {esc(nodes[0])}</div>')
    elif kind in ('net','fork','state','tree','compare','layers'):
        if kind in ('fork','tree','compare','layers'):
            out.append(f'<div class="source">{esc(rows.pop(0))}</div>')
        if kind=='layers':
            # Front-to-back schematic of horizontal coverage of one scanline.
            for n,r in enumerate(rows,1):
                name,amount,hint=r.split('|')
                low,high=map(int,amount.split('-'))
                assert 0<=low<high<=100
                out.append(step(n,f'<b>{esc(name)}</b><div class="plane"><i style="left:{low}%;width:{high-low}%"></i></div><span>{esc(hint)}</span>'))
        else:
            for n,r in enumerate(rows,1):
                out.append(step(n,row(r.split('|'))))
    elif kind == 'time':
        end=float(rows.pop(0))
        assert 0 < end <= 10000
        out.append('<div class="ruler"><b>0</b><b>'+str(f'{end/2:g}')+'</b><b>'+str(f'{end:g}')+' ms</b></div>')
        for n,r in enumerate(rows,1):
            name,spans = r.split('|')
            prev=0
            bands,labels = [],[]
            for i,s in enumerate(spans.split(',')):
                match=re.fullmatch(r'([\d.]+)-([\d.]+)(.+)',s)
                assert match,s
                a,b,msg=match.groups()
                low,high=float(a),float(b)
                assert prev<=low<high<=end,(s,prev,end)
                prev=high
                tone='tone'+str(i%4)
                bands.append(f'<i class="{tone}" style="left:{low/end*100:.5f}%;width:{(high-low)/end*100:.5f}%"></i>')
                labels.append(f'<span><i class="{tone}"></i>{a}–{b} {esc(msg)}</span>')
            out.append(step(n,'<b>'+esc(name)+'</b><div class="bands">'+''.join(bands)+'</div><div class="spans">'+''.join(labels)+'</div>'))
    elif kind == 'track':
        out.append(f'<div class="source">{esc(rows.pop(0))}</div>')
        for n,r in enumerate(rows,1):
            name,frames,label=r.split('|')
            assert len(frames)<=16
            bars=''.join(f'<i class="tone{ord(ch)%4}">{esc(ch)}</i>' for ch in frames)
            out.append(step(n, f'<b>{esc(name)}</b><div class="ticks">{bars}</div><span>{esc(label)}</span>'))
    else:
        raise ValueError(raw)
    assert sum('data-step="' in line for line in out)>=2, key
    return (f'<figure class="diagram {kind}" aria-label="{("帧槽与图像" if key=="1602" else KINDS[kind])}">'
            f'<div class="figtop"><b>图 {key[:2]}.{key[2:]}　{("帧槽与图像" if key=="1602" else KINDS[kind])}</b>'
            '<div class="focus-controls" hidden><button data-move="-1" aria-label="上一步">←</button>'
            '<button data-focus>分步看</button><button data-move="1" aria-label="下一步">→</button></div></div>'
            '<div class="canvas">'+''.join(out)+'</div>'
            f'<figcaption>{esc(caption)}</figcaption></figure>')

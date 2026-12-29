"""Build static, legible figures with optional progressive disclosure."""
from html import escape as esc
from pathlib import Path
import json
from xml.etree import ElementTree
from ink import Ink
from charts import timeline, sequence, relations, matrix, flow
from plates import PLATES

TITLES = {}
for line in Path(__file__).with_name('figure_titles.txt').read_text('utf8').splitlines():
    if line:
        key, metadata=line.split(' ',1)
        assert key not in TITLES
        TITLES[key]=metadata.split('|')
assert len(TITLES)==173

KINDS = {
    'seq':'交互时序', 'flow':'处理流程', 'net':'接口与交接', 'fork':'条件分支',
    'time':'时间线 · ms', 'state':'状态迁移', 'tree':'结构与职责',
    'compare':'对照表', 'track':'刷新节奏', 'layers':'图层剖面',
}


def render(raw,key,title):
    kind,data=raw.split(' ',1)
    rows=data.split(';')
    assert all(rows),key
    name=PLATES[key][0] if key in PLATES else KINDS[kind]
    if key not in PLATES and kind=='compare':
        heads=rows[0].split('|') if key.startswith('guide') else TITLES[key][1:]
        html,guide=matrix(rows,heads)
        return name,html,guide
    art=[]
    guide=None
    for narrow in (False,True):
        if key in PLATES:
            name,func=PLATES[key]
            f=Ink(narrow)
            height,steps=func(f,key)
        elif kind=='time':
            f,height,steps=timeline(key,rows,narrow)
        elif kind=='seq':
            f,height,steps=sequence(key,rows,narrow)
        elif kind=='flow':
            f,height,steps=flow(key,rows,narrow)
        else:
            assert kind in ('net','fork','state','tree'),key
            f,height,steps=relations(key,rows,narrow,kind)
        assert f.parts==set(range(1,len(steps)+1)),(key,f.parts,steps)
        assert guide is None or steps==guide,key
        guide=steps
        svg=f.draw(height,title)
        # Browsers silently repair unclosed groups, which can make clicks bubble
        # through two unrelated steps and dim the selected illustration.
        tree=ElementTree.fromstring(svg)
        for group in tree.iterfind('.//*[@data-part]'):
            assert group.find('.//*[@data-part]') is None,(key,'nested diagram step')
        art.append(svg)
    return name,''.join(art),guide


def draw(raw,caption,key,title=None):
    short=key.startswith('guide')
    title=title or TITLES[key][0]
    number='导读 '+key[5:] if short else f'图 {key[:2]}.{key[2:]}'
    if len(key)==3 and key[0].isalpha():
        number='专题 '+key
    kind,art,guide=render(raw,key,title)
    source=('公开样本 A' if key in ('1408','1507') else
            '公式计算' if key in {'0701','B03','B09','E03','F07','F08','F10','C06','C09','C13','G01','G03','G06','G08','G09','I01','I02','I03','I04','I05','I06'} else
            '示例数据' if raw.startswith(('time ','track ','case ')) or key in {
                'G02','H14','H15','H16','I07','I08','A09','A10','E01','E05','E13','E14','F06','F11','F12','F13','C02','C03','C11','D01','D07','D08','D10','0111','0304','0305','0308','0312','0403','0506','0608','0615','0620','0621',
                '0806','0811','0902','1104','1203','1206','1303','1305','1307','1308',
                '1401','1402','1506','1605','1701','1702'} else '机制示意')
    assert len(guide)>=2
    alt=''.join(f'<li class="step" data-step="{i}">{esc(s)}</li>' for i,s in enumerate(guide,1))
    more='' if '<table' in art else f'<details class="transcript"><summary>逐项说明</summary><ol>{alt}</ol></details>'
    data=esc(json.dumps(guide,ensure_ascii=False,separators=(',',':')))
    return (f'<figure class="diagram" data-id="{key}" aria-label="{esc(title)}" data-guide="{data}">'
            f'<div class="figtop"><span><b>{number}</b>　{kind}　·　{source}</span>'
            '<div class="focus-controls" hidden><button data-move="-1" aria-label="图中上一步">←</button>'
            '<button data-focus>分步看</button><button data-move="1" aria-label="图中下一步">→</button>'
            '<button data-expand>放大</button></div></div>'
            f'<div class="canvas"><div class="fig-title">{esc(title)}</div>{art}</div>'
            '<div class="walk" hidden aria-live="polite" aria-atomic="true"></div>'
            f'<figcaption>{esc(caption)}</figcaption>{more}</figure>')

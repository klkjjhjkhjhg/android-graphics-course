"""Build the static reading edition with Python 3.10+, no downloads required."""
from pathlib import Path
from html import escape as e
from urllib.parse import quote
from argparse import ArgumentParser
from functools import lru_cache
import json, re
from diagrams import draw, render
from trace_plot import tracks
from reading import build_reading

here=Path(__file__).resolve().parent
root=here.parent
tag='android-16.0.0_r1'
cli=ArgumentParser(description=__doc__)
cli.add_argument('--check', action='store_true',help='compare generated pages with the checkout')
cli.add_argument('--aosp', type=Path, help='verify cited lines against a local Android 16 source tree')
cli.add_argument('--preview',action='store_true',help='build only complete modules during authoring')
args=cli.parse_args()
meta=json.loads((here/'modules.json').read_text('utf8'))
proof=json.loads((here/'source-map.json').read_text('utf8'))
records={}
paths={}
subjects={row['id']:row['title'] for file in sorted(here.glob('fields/*.json'))
          for row in json.loads(file.read_text('utf8'))}
titles={}
seen=set()
artwork={}
count=0


def output(path,text):
    path=root/path
    if args.check:
        assert path.read_text('utf8')==text, f'out of date: {path.name}'
    else:
        path.write_text(text,'utf8',newline='\n')


def ident(key):
    return 'm'+key[:2]+'-c'+key[2:]


def chapterlink(key):
    return '../'+meta[int(key[:2])-1]['folder']+'/index.html#'+ident(key)


def load():
    for m,module in enumerate(meta,1):
        ids=module['order']
        assert sorted(ids)==list(range(1,len(ids)+1))
        p=here/'chapters'/f'm{m:02}.txt'
        if args.preview and not p.exists():
            # Keep unchanged page links working while authoring a subset.
            old=(root/'courses'/module['folder']/'index.html').read_text('utf8')
            heads=re.findall('<h2>(.*?)</h2>',old)
            for i in ids: titles[f'{m:02}{i:02}']=heads[i-1] if i<=len(heads) else module['title']
            continue
        blocks=re.split(r'\n\n+',p.read_text('utf8').strip())
        assert len(blocks)==len(ids),p
        for block in blocks:
            rows=block.splitlines()
            assert len(rows)==10 and all(rows),rows[0]
            no,title=rows[0].split(' ',1)
            key=f'{m:02}'+no
            assert len(key)==4 and int(no) in ids and key not in titles,key
            assert len(rows[1])<=60 and rows[1].endswith('。'),key
            assert rows[2] not in seen, 'duplicate figure '+key
            seen.add(rows[2])
            # Track actual figure markup without the chapter-specific heading.
            # Different source descriptions can still share one plate renderer.
            graphic=render(rows[2],key,'')[1]
            assert graphic not in artwork, f'duplicate artwork: {key} and {artwork.get(graphic)}'
            artwork[graphic]=key
            titles[key]=title
            records[key]=rows
    assert len(titles)==173 and len(meta)==17
    assert len(records)==len(seen)
    for line in (here/'chapter_paths.txt').read_text('utf8').splitlines():
        route,guide,question=line.split('|')
        key,topic,target=route.split()
        assert key in titles and key not in paths and topic in subjects,key
        assert target in titles and key!=target and guide and question.endswith('？'),key
        paths[key]=(topic,target,guide,question)
    assert paths.keys()==titles.keys()
    assert len({v[2] for v in paths.values()})==len(paths)


@lru_cache(None)
def read_source(path):
    return (args.aosp/path).read_text('utf8').splitlines()


def evidence(raw):
    global count
    groups=[]
    for token in raw.split(';'):
        desc,label=token.split('=',1)
        name,numbers=desc.split(':')
        item=proof[name]
        path=item['file']
        repo,_,relative=path.partition('/')
        if repo not in ('bionic','libcore'):
            sub,_,relative=relative.partition('/')
            repo+='/'+sub
        url='https://android.googlesource.com/platform/'+repo+'/+/refs/tags/'+tag+'/'+quote(relative)
        links=[]
        for n in numbers.split(','):
            line=item['lines'][n]
            assert len(line)>=3,(path,n)
            if args.aosp: assert read_source(path)[int(n)-1].strip().startswith(line.removesuffix('…')),(path,n)
            links.append(f'<a target="_blank" rel="noopener" href="{url}#{n}" title="{e(path)}:{n}"><b>{n} ↗</b><code>{e(line)}</code></a>')
            count+=1
        groups.append(f'<section><h4>{e(label)}</h4><small>{e(path)}</small>'+''.join(links)+'</section>')
    return ''.join(groups)


def cross(key):
    return f'<a href="{chapterlink(key)}"><small>{ident(key).upper()}</small>{e(titles[key])} ↗</a>'


def chapter(key,order,j):
    _,answer,diagram,caption,deep,more,quiz,lab,src,links=records[key]
    q,a=quiz.split('|')
    activity,observation=lab.split('|')
    assert observation.strip()!=a.strip(), f'{key} 练习需要独立反馈'
    work=(f'<details class="quiz"><summary><b>自测</b>{e(q)}</summary><p>{e(a)}</p></details>'
          f'<details class="lab"><summary><b>练习</b>{e(activity)}</summary><p>{e(observation)}</p></details>')
    topic,target,guide,question=paths[key]
    extras=''
    for s in links.split():
        if s.startswith('lab-'):
            extras+=f'<a class="to-lab" href="../../labs/index.html#{s}">打开配套实验与数据 ↗</a>'
        else:
            assert s!=key
            if s!=target: extras+=cross(s)
    if j+1<len(order):
        following=order[j+1]
        dest=chapterlink(following)
        action='下一章'
        label=titles[following]
    else:
        dest='../index.html#paths'
        action='完成模块'
        label='选择接下来的专题'
    previous=f'<a href="#{ident(order[j-1])}">← 上一章</a>' if j else ''
    return f'''<section class="chapter" id="{ident(key)}" aria-labelledby="title-{key}">
<div class="eyebrow"><span>{ident(key).upper()}　/　图解与练习</span></div>
<h2 id="title-{key}" tabindex="-1">{e(titles[key])}</h2>
<p class="answer">{e(answer)}</p>
<div class="read-cue"><b>沿图看</b> {e(guide)}
<a class="read-source" target="_blank" rel="noopener" href="../index.html#read/{topic}/chapter-{ident(key)}">回查 {topic} · {e(subjects[topic])} ↗</a></div>
{draw(diagram,caption,key)}
<div class="study">
<h3>原理与边界</h3><p>{e(deep)}</p><p>{e(more)}</p>
{work}
<details class="proof"><summary><b>选读</b>源码依据与行号</summary>
<p>基线 {tag}。按问题列出定位点，行号链接到对应文件。相邻位置不一定互相调用。</p>
{evidence(src)}</details>
<div class="follow-chain"><b>换一个条件</b> {e(question)}
<a href="{chapterlink(target)}">沿这个问题看 {ident(target).upper()} · {e(titles[target])} →</a></div>
<div class="related"><a href="../index.html#map/{key[:2]}">架构地图 · 定位本章</a>{extras}</div>
</div>
<div class="turn">{previous}<a class="next" data-next href="{dest}"><small>{action} →</small>{e(label)}</a></div>
</section>'''


def build_module(m,module):
    order=[f'{m:02}{n:02}' for n in module['order']]
    title=f'M{m:02} · '+module['title']
    course=[0,3,3,1,1,1,2,2,2,2,2,3,1,1,1,1,2,2][m]
    guide=f'../index.html#lesson/{m+5}/{course}'
    toc=''.join(f'<a href="#{ident(key)}"><b>{key[2:]}</b><span>{e(titles[key])}</span></a>' for key in order)
    chapters='\n'.join(chapter(key,order,i) for i,key in enumerate(order))
    output('courses/'+module['folder']+'/index.html',f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · Android 通信与图形架构</title>
<link rel="stylesheet" href="../../atlas/reader.css?v=deep5">
<script defer src="../../atlas/index.js"></script>
<script defer src="../../atlas/routes.js"></script>
<link rel="stylesheet" href="../../atlas/records.css">
<script defer src="../../atlas/records.js"></script>
<script defer src="../../atlas/figure.js"></script>
<script defer src="../../atlas/reader.js"></script>
</head>
<body>
<header><nav><a class="home" href="../index.html">图形架构</a><a href="../index.html#records">我的记录</a><a href="{guide}">模块导读</a><a href="../index.html#library">检索</a><a href="../index.html#sequence">路径</a><button id="menu" type="button" aria-controls="side" aria-expanded="false" hidden>目录</button></nav></header>
<main>
<aside id="side">
<small>模块 {m:02}　·　{len(order)} 章</small>
<h1>{e(module['title'])}</h1>
<p>{e(module['goal'])}</p>
<div class="progress" hidden><progress max="{len(order)}" value="0"></progress><span></span></div>
<nav aria-label="推荐学习顺序">{toc}</nav>
<a class="back" href="{guide}">← 查看本模块全景</a>
</aside>
<article>{chapters}</article>
</main>
<footer><a href="../catalog.html#glossary">术语表</a><a href="../../labs/index.html">Perfetto 实验室</a><a href="../index.html#sequence">学习路径</a><button type="button" id="print" hidden>打印本模块</button></footer>
</body></html>
''')


def build_lessons():
    # Keep zero-based guide IDs stable for links and existing manual bookmarks.
    lessons=[]
    for i,block in enumerate((here/'lessons.txt').read_text('utf8').strip().split('\n\n')):
        heading,raw,label,caption,body,quiz,related=block.splitlines()
        number,title=heading.split(' ',1)
        assert int(number)==i and all(k in records for k in related.split()),title
        question,answer=quiz.split('|')
        if raw=='routes':
            assert i in (0,3)
            art=[label,caption]
        elif raw.startswith('ref '):
            key=raw.split()[1]
            assert key in related.split()
            art=draw(records[key][2],caption,key,label)
        else:
            art=draw(raw,caption,f'guide{i+1:02}',label)
        lessons.append([title,art,body,question,answer,related])
    assert len(lessons)==23
    output('atlas/lessons.js','// Generated from lessons.txt by build.py\nconst lessons = '+
           json.dumps(lessons,ensure_ascii=False,indent=1)+'\n')


def build_theory():
    units=[]
    diagrams={}
    for block in (here/'theory.txt').read_text('utf8').strip().split('\n\n'):
        head,*parts=block.splitlines()
        name,title,intro,summary=head.split('|')
        topics=[]
        for line in parts:
            refs,concept,body,bridge=line.split('|')
            pair=refs.split()
            assert len(pair)==2
            for key in pair:
                _,answer,raw,caption,deep,more,*_=records[key]
                diagrams[key]=[ident(key),answer,draw(raw,caption,key),deep,more,*records[key][6].split("|")]
            topics.append([concept,body,bridge,*pair])
        assert len(topics)==3
        units.append([name,title,intro,summary,topics])
    assert len(units)==8 and len(diagrams)==48
    assert {int(key[:2]) for key in diagrams}==set(range(1,18))
    build_reading(records,diagrams,output)
    styles=(here/'reader.css').read_text('utf8').replace(':root{',':host{')
    output('atlas/theory-data.js','const [units,concepts,figureCSS] = '+
           json.dumps([units,diagrams,styles],ensure_ascii=False,indent=1)+'\n')


load()
if not args.preview:
    build_theory()
    build_lessons()
    output('labs/threads.svg',tracks(False))
    output('labs/threads-compact.svg',tracks(True))
index=[]
for m,module in enumerate(meta,1):
    keys=[f'{m:02}{n:02}' for n in module['order']]
    if keys[0] in records:
        build_module(m,module)
    index.append([module['folder'],module['title'],{ident(k):titles[k] for k in keys}])
output('atlas/index.js','const modules = '+json.dumps(index,ensure_ascii=False,indent=2)+'\n')
print(f'{len(records)} chapters, {len(seen)} diagrams, {count} source references.')

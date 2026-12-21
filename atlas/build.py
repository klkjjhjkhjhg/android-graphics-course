"""Rebuild the static atlas after refreshing the exported chapters."""
from pathlib import Path
from html.parser import HTMLParser
import json, os, re
os.chdir(Path(__file__).resolve().parent.parent)
class Index(HTMLParser):
    key = None
    capture = False
    def handle_starttag(self,tag,attrs):
        a = dict(attrs)
        if tag=='section' and a.get('class')=='chapter':
            self.key=a['id']
        if tag=='h2' and self.key:
            self.capture=True
            chapters[self.key]=''
    def handle_data(self,data):
        if self.capture: chapters[self.key]+=data
    def handle_endtag(self,tag):
        if tag=='h2': self.capture=False
modules=[]
for p in sorted(Path('courses').glob('m*/index.html')):
    html=p.read_text('utf8')
    chapters={}
    Index().feed(html)
    title=re.search('<h1>(.*?)</h1>',html)[1].split('·')[-1].strip().split('（')[0]
    modules.append([p.parent.name,title,chapters])
    if 'atlas/reader.js' not in html:
        p.write_text(html.replace('</body>','<script src="../../atlas/reader.js"></script>\n</body>'),'utf8',newline='\n')
assert len(modules)==17 and sum(len(m[2]) for m in modules)==173
Path('atlas/index.js').write_text('const modules = '+json.dumps(modules,ensure_ascii=False,indent=2),'utf8')
for name,old,base in [('index.html','legacy.html',''),('courses/index.html','catalog.html','../')]:
    p=Path(name)
    if 'atlas/app.js' not in p.read_text('utf8'):
        raw=p.read_text('utf8').replace('15 模块 · 165 章','17 模块 · 173 章').replace('href="../index.html">m00','href="../legacy.html">m00')
        if not base:
            raw=re.sub(r'(<a href="courses/m15[^\n]+)',r'\1\n      <a href="courses/m16-vulkan-app-path/index.html">M16 Vulkan</a>\n      <a href="courses/m17-display-pipeline/index.html">M17 Display</a>',raw)
        p.with_name(old).write_text(raw,'utf8',newline='\n')
    p.write_text(f'''<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Android 通信与图形架构 · 图解课程</title>
<link rel="stylesheet" href="{base}atlas/style.css">
<body><div id="app"></div>
<noscript><a href="{base}courses/catalog.html">查看 173 章目录</a></noscript>
<script>const base="{base}", archived="{old}"</script>
<script src="{base}atlas/index.js"></script>
<script src="{base}atlas/lessons.js"></script>
<script src="{base}atlas/app.js"></script></body></html>''','utf8',newline='\n')

"""Small, dependency-free vocabulary for the lecture figures. Coordinates are
in typographic units, with separate geometry for narrow and broad columns."""
from html import escape as esc
from math import atan2, degrees
from unicodedata import east_asian_width

# Dark text, light fills. Roles are also labelled or distinguished by line style.
INK, SUB, RULE = '#1c2d40', '#43566a', '#b3c0cd'
BLUE, GREEN, OCHRE, GRAY = '#355f8c', '#276754', '#904916', '#566574'
ICE, FOAM, SAND, ASH = '#e6eff9', '#e0f1e9', '#fbecd9', '#f0f3f6'
WHITE = '#fff'
PAINT = {'b':(ICE,BLUE),'g':(FOAM,GREEN),'o':(SAND,OCHRE),'s':(ASH,GRAY),
         'w':(WHITE,SUB),'n':(INK,WHITE)}


def length(value, size=1):
    return sum(1 if east_asian_width(ch) in 'WFA' else
               .33 if ch in ' .liI/()[]|' else .87 if ch in 'wmMW@' else
               .65 if ch.isupper() else .56 for ch in str(value))*size


def wrap(s, width, size):
    import re
    tokens = re.findall(r'[a-zA-Z0-9_./-]+|.', s)
    rows, line = [], ''
    for token in tokens:
        if line and length(line+token,size)>width and token not in '，：。、）':
            rows.append(line.rstrip())
            line = ''
        line += token.lstrip() if not line else token
    return rows+[line.rstrip()]


def fmt(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


class Ink:
    def __init__(self, narrow, width=None):
        self.narrow=narrow
        self.w=width or (320 if narrow else 640)
        self.x=self.w/2
        self.contents=[]
        self.open=False
        self.parts=set()

    def add(self, item):
        self.contents.append(item)

    def part(self, *ns):
        if self.open:
            self.add('</g>')
        self.open=bool(ns)
        if ns:
            self.parts.update(ns)
            self.add('<g data-part="'+ ' '.join(map(str,ns))+'">')

    def draw(self, h, title):
        self.part()
        mode='compact' if self.narrow else 'broad'
        return (f'<svg class="art {mode}" viewBox="0 0 {self.w} {h}" role="img" aria-label="{esc(title)}">'
                +''.join(self.contents)+'</svg>')

    def rect(self,x,y,w,h,fill=ASH,stroke='none',r=3,sw=1,dash=''):
        dashed=f' stroke-dasharray="{dash}"' if dash else ''
        self.add(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" rx="{r}" '
                 f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{dashed}/>')

    def dot(self,x,y,r=3,c=BLUE,stroke='none',sw=1):
        self.add(f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>')

    def path(self,d,c=SUB,w=1.35,dash='',fill='none'):
        dashed=f' stroke-dasharray="{dash}"' if dash else ''
        self.add(f'<path d="{d}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" '
                 f'fill="{fill}"{dashed}/>')

    def line(self,*xy,c=SUB,sw=1.3,dash='',tip=False):
        assert len(xy)>=4 and len(xy)%2==0
        self.path('M'+' '.join(map(fmt,xy)),c,sw,dash)
        if tip:
            a,b,x,y=xy[-4:]
            rot=degrees(atan2(y-b,x-a))
            self.add(f'<path d="M0 0L-7 -3.6V3.6Z" transform="translate({fmt(x)} {fmt(y)}) rotate({rot:g})" fill="{c}"/>')

    def arrow(self,*xy,c=BLUE,dash='',sw=1.5):
        self.line(*xy,c=c,dash=dash,sw=sw,tip=True)

    def text(self,x,y,text,size=15,c=INK,bold=False,anchor='middle',fit=0,halo=False):
        # y is the baseline. Preserve SVG text for selection, search and print.
        attrs=' font-weight="600"' if bold else ''
        if halo:
            attrs+=' stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"'
        if fit and length(text,size)*1.03>fit:
            attrs+=f' textLength="{fmt(fit)}" lengthAdjust="spacingAndGlyphs"'
        self.add(f'<text x="{fmt(x)}" y="{fmt(y)}" fill="{c}" text-anchor="{anchor}" '
                 f'font-size="{size}"{attrs}>{esc(str(text))}</text>')

    def box(self,x,y,w,h,head,sub='',tone='b',size=15,small=13.5,dash='',border=1):
        fill,stroke=PAINT[tone]
        self.rect(x,y,w,h,fill,stroke,4,border,dash)
        mid=x+w/2
        self.text(mid,y+h/2+size*.34-(10 if sub else 0),head,size,
                  WHITE if tone=='n' else INK,True,fit=w-11)
        if sub:
            self.text(mid,y+h/2+15,sub,small,stroke,fit=w-9)

    def tag(self,x,y,label,c=SUB,size=13):
        self.text(x,y,label,size,c,True,halo=True)

    def note(self,x,y,msg,tone='s',w=None):
        w=w or self.w-2*x
        fill,stroke=PAINT[tone]
        self.rect(x,y,w,33,fill,r=2)
        self.text(x+w/2,y+21,msg,14,stroke,True,fit=w-10)

    def rule(self,y,margin=8):
        self.line(margin,y,self.w-margin,y,c=RULE,sw=1)

    def panel(self,x,y,title,w):
        self.text(x,y,title,14,SUB,True,'start',w)

    def dial(self,x,y,num,tone='b'):
        self.dot(x,y,10,PAINT[tone][1])
        self.text(x,y+4,num,12,WHITE,True)

    def phone(self,x,y,w=76,h=114,shade=.5,card=True,accent=BLUE):
        self.rect(x,y,w,h,WHITE,SUB,8,1.4)
        self.rect(x+4,y+4,w-8,h-8,'#d5e6ef',r=5)
        for i in range(3):
            self.rect(x+9+i*(w-18)/3,y+h-21,(w-23)/3,10,'#94b5c6',r=3)
        hh=round((h-8)*shade)
        self.rect(x+4,y+4,w-8,hh,ICE,r=4)
        self.rect(x+8,y+9,w*.22,3,SUB,r=1)
        self.dot(x+w-11,y+10,2,SUB)
        if card and hh>=29:
            self.card(x+8,y+18,w-16,20,WHITE,accent)
        self.line(x+5,y+4+hh,x+w-5,y+4+hh,c=accent,sw=2)
        self.line(x+w*.38,y+h-8,x+w*.62,y+h-8,c=SUB,sw=2)

    def card(self,x,y,w,h,fill=ICE,c=BLUE):
        self.rect(x,y,w,h,fill,c,r=3)
        self.dot(x+w*.16,y+h*.5,min(w*.065,h*.2),c)
        self.line(x+w*.31,y+h*.36,x+w*.81,y+h*.36,c=c,sw=2)
        self.line(x+w*.31,y+h*.64,x+w*.63,y+h*.64,c=c,sw=1.5)

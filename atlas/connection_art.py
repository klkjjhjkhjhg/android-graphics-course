"""Small linked diagrams in the end-of-lecture summaries. All geometry is local."""
from xml.etree import ElementTree
from comparison_art import video, pane
from ink import Ink, BLUE, ICE, GREEN, FOAM, OCHRE, SAND, ASH, RULE, WHITE, SUB, INK


def scene(f,k):
    # Use the same moving white stripe as the opening and the final exercise.
    if k!='A06':
        video(f,14,6,116,64,66)
    else:
        f.rect(14,6,116,64,ASH,SUB,3,1.2,'4 3')
    if k=='A06':
        f.rect(29,20,86,36,ICE,BLUE,8,1.3)
        f.rect(37,31,34,18,'#163552',r=4)
        f.text(54,45,'P',15,WHITE,True)
    elif k=='F03':
        pane(f,29,20,86,36)


def handoff(f,k):
    if k=='E06':
        f.box(3,23,34,32,'B',tone='g')
        f.arrow(38,39,65,39)
        for i in range(3):
            f.rect(67+24*i,18,21,42,FOAM if i==0 else WHITE,GREEN if i==0 else RULE)
        f.text(78,45,'B',15,GREEN,True)
    elif k=='E07':
        f.rect(9,8,68,61,ASH,SUB,5)
        f.box(16,14,54,22,'B',tone='g')
        f.text(43,56,'fence',14,BLUE,True)
        f.arrow(78,39,101,39)
        f.box(102,19,39,40,'SF')
    elif k=='E10':
        f.box(5,9,38,26,'B',tone='g')
        f.arrow(44,22,82,22)
        f.box(83,9,54,26,'读取')
        f.arrow(109,35,109,55,75,55,c=OCHRE)
        f.text(39,60,'release',15,OCHRE,True)
    elif k=='E08':
        f.rect(6,25,64,24,SAND,OCHRE)
        f.line(70,7,70,60,c=OCHRE,sw=1.5,dash='3 2')
        f.rect(75,25,63,24,FOAM,GREEN)
        f.text(38,42,'等信号',14,INK,True)
        f.text(107,42,'写 B',14,INK,True)
        f.arrow(6,60,139,60,c=SUB)


def scale(f,k):
    if k=='C04':
        for x,y,w in ((4,24,28),(77,10,56)):
            f.rect(x,y,w,w,ICE,BLUE,0)
            f.line(x,y,x+w,y+w,c=BLUE)
            for dx,dy in [(0,0),(0,w),(w,0),(w,w)]:
                f.dot(x+dx,y+dy,2.4,BLUE)
        f.arrow(39,38,69,38)
    elif k=='C08':
        for side,x,w in ((4,3,44),(8,77,64)):
            for j in range(side):
                for i in range(side):
                    d=w/side
                    active=side==4 and i==j==1 or side==8 and i//2==j//2==1
                    f.rect(x+d*i,(76-w)/2+d*j,d,d,'#639f8b' if active else FOAM,WHITE,0,.9)
        f.arrow(50,38,72,38,c=GREEN)
    elif k=='F07':
        f.card(4,27,38,22)
        f.arrow(46,38,61,38,c=OCHRE)
        f.card(64,16,76,44,SAND,OCHRE)


def record(f,k):
    if k=='A03':
        f.rect(10,6,124,64,ASH,SUB,4)
        f.rect(18,12,108,22,ICE,BLUE)
        f.text(72,28,'DrawRect',14,INK,True)
        f.text(72,56,'x  +  24',16,OCHRE,True)
    elif k=='A04':
        for y,x1,x2,name in [(19,39,78,'UI'),(56,77,134,'RT')]:
            f.text(17,y+5,name,14,SUB,True)
            f.line(34,y,139,y,c=RULE)
            f.rect(x1,y-8,x2-x1,16,ICE if y==19 else FOAM,BLUE if y==19 else GREEN)
        f.arrow(78,27,78,47,c=OCHRE)
    elif k=='A05':
        f.rect(17,6,110,64,WHITE,SUB)
        f.rect(26,17,54,32,ASH,RULE,3,1,'4 3')
        f.card(64,30,54,32,FOAM,GREEN)
        f.arrow(46,23,87,23,c=OCHRE)
    elif k=='D13':
        f.rect(6,7,69,62,ICE,BLUE)
        f.card(22,31,46,29,FOAM,GREEN)
        f.arrow(76,38,98,38)
        f.box(99,18,42,40,'队列',tone='s')


def blur(f,k):
    # The small grids show taps, not texture transactions or dispatch sizes.
    if k=='B08':
        for x in (25,40,55):
            for y in (23,38,53):
                f.dot(x,y,5,GREEN if x==y==40 else BLUE)
        f.arrow(68,38,100,38)
    elif k=='B10':
        for i in range(3):
            f.dot(8+10*i,38,3.7,BLUE)
            f.dot(88,26+i*12,3.7,GREEN)
        f.arrow(33,38,47,38)
        f.box(48,21,26,34,'T',tone='o',size=14)
        f.arrow(75,38,83,38,c=GREEN)
        f.arrow(93,38,103,38,c=GREEN)
    elif k=='B03':
        for i in range(3):
            for j in range(3):
                f.rect(3+i*12,21+j*12,10,10,FOAM,GREEN,1)
        f.arrow(40,38,58,38,c=GREEN)
        f.box(59,21,26,34,'T',tone='o',size=14)
        f.arrow(86,38,103,38)
    f.box(104,16,36,44,'W')


def capture(f,k):
    if k=='D01':
        for i in range(3):
            f.rect(18+16*i,5+9*i,76,45,ASH if i<2 else FOAM,SUB if i<2 else GREEN)
        f.card(58,34,59,24,WHITE,GREEN)
    elif k=='D09':
        f.box(4,15,44,46,'写',tone='b')
        f.arrow(48,38,67,38)
        f.rect(68,7,8,62,SAND,OCHRE)
        f.arrow(77,38,96,38,c=GREEN)
        f.box(97,15,43,46,'读',tone='g')
    elif k=='D07':
        f.box(4,7,43,24,'V')
        f.arrow(26,31,26,39,117,39,117,48,c=GREEN)
        for i in range(3):
            f.box(4+i*45,49,41,24,str(i),tone='g' if i==2 else 's')
    elif k=='D10':
        f.box(4,15,47,46,'W')
        f.arrow(52,38,101,38,c=OCHRE)
        f.text(76,29,'S1',15,OCHRE,True)
        f.box(102,12,39,52,'呈现','请求','g',14,14)


def memory(f,k):
    if k=='E05':
        for y in [8,45]:
            f.box(6,y,47,24,'fd',tone='s')
            f.arrow(54,y+12,91,38)
        f.rect(92,12,45,52,FOAM,GREEN)
        f.text(114,44,'B',16,GREEN,True)
    elif k=='I02':
        for j in range(2):
            f.box(14+66*j,7,49,62,'B'+str(j),tone='g')
    elif k=='E12':
        f.box(6,12,48,52,'B',tone='g')
        f.arrow(55,35,92,20)
        f.arrow(55,41,92,56)
        f.box(93,7,47,25,'GPU',size=14)
        f.box(93,44,47,25,'显示',size=14)


def display(f,k):
    if k=='F09':
        f.text(33,43,'码值',16,INK,True)
        f.arrow(54,38,75,38)
        for j,c in enumerate(['#af5341',GREEN,BLUE]):
            f.rect(78+18*j,16,16,44,c)
    elif k=='F14':
        f.card(4,25,42,26,ICE,BLUE)
        f.arrow(46,38,68,24)
        f.arrow(46,38,86,51)
        f.rect(69,4,23,37,FOAM,GREEN,4)
        f.rect(87,43,52,29,FOAM,GREEN)
    elif k=='F10':
        # Same SDR white marker, different available highlight ranges.
        for j,top in enumerate((27,5)):
            x=5+j*38
            f.rect(x,42,32,25,ICE,BLUE,1)
            f.rect(x,top,32,42-top,SAND,OCHRE,1)
        f.line(3,42,87,42,c=INK,sw=1.5,dash='3 2')
        f.text(113,47,'SDR 白',14,INK,True)


def cost(f,k):
    if k=='I06':
        f.rect(12,8,60,60,ICE,BLUE,1)
        f.line(42,8,42,68,c=BLUE,dash='3 2')
        f.line(12,38,72,38,c=BLUE,dash='3 2')
        f.rect(12,8,30,30,FOAM,GREEN,1)
        f.arrow(75,38,99,38,c=GREEN)
        f.rect(102,23,30,30,FOAM,GREEN,1)
    elif k=='C13':
        for j,h in enumerate([16,32,43,27,34,54,43,26,31]):
            f.rect(10+14*j,66-h,10,h,FOAM,GREEN,1)
        f.line(5,66,138,66,c=SUB)
    elif k=='I10':
        for j,(x,w) in enumerate([(6,39),(32,54),(95,24)]):
            y=12+j*19
            f.line(5,y+7,138,y+7,c=RULE)
            f.rect(x,y,w,14,[ICE,FOAM,SAND][j],[BLUE,GREEN,OCHRE][j])
        f.line(126,3,126,72,c=OCHRE,dash='3 2')


def glass(f,k):
    # Read the same white stripe in T01, T10 and the glass model.
    video(f,14,6,116,64,66,bend=(18,40) if k=='H02' else None)
    if k=='H01':
        f.add('<defs><clipPath id="mask-h01"><rect x="24" y="18" width="96" height="40" rx="8"/></clipPath>'
              '<filter id="blur-h01" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="3"/></filter></defs>')
        f.add('<g clip-path="url(#mask-h01)"><g filter="url(#blur-h01)">')
        video(f,14,6,116,64,66)
        f.add('</g></g>')
    pane(f,24,18,96,40,True)
    if k=='H04':
        f.path('M24 30 v-4 q0 -8 8 -8 h49',OCHRE,5.5)
        f.path('M24 30 v-4 q0 -8 8 -8 h49',WHITE,3)


def thumbnail(lecture,topic):
    artists=[scene,handoff,scale,record,blur,capture,memory,display,cost,glass]
    f=Ink(False,144)
    artists[int(lecture[1:])-1](f,topic)
    assert f.contents,(lecture,topic)
    markup='<svg aria-hidden="true" focusable="false" viewBox="0 0 144 76">'+''.join(f.contents)+'</svg>'
    ElementTree.fromstring(markup)
    return markup

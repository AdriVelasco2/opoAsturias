"""Muestras A4 de I-1. Ejecutar con Python y ReportLab en Windows."""
import json
import math
import random
import re
from html import escape
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfWriter, PdfReader

root = Path(__file__).resolve().parent
out = root.parent / 'output' / 'pdf' / 'muestras-I-1'
out.mkdir(parents=True, exist_ok=True)
theme = json.loads((root / 'I-1.json').read_text(encoding='utf-8-sig'))
src = (root / 'arquitectura.txt').read_text(encoding='utf-8-sig').splitlines()
assert src[0] == '@I-1/1' and src[23].startswith('+Memorias')
intro = theme['intro'][0]
W, H = A4
for name in ['calibri','calibrib','constan','constanb','constani','segoeprb','segoepr',
             'consolab','consola','segoeui','segoeuib','segoeuisl','georgia','georgiai',
             'georgiab','corbel','corbelb','trebuc','trebucbd','cambriab']:
    fm.registerFont(TTFont(name, 'C:/Windows/Fonts/'+name+'.ttf'))
for regular,bold in [('calibri','calibrib'),('segoeui','segoeuib'),('corbel','corbelb'),
                     ('constan','constanb'),('trebuc','trebucbd')]:
    fm.registerFontFamily(regular, normal=regular, bold=bold)

styles = [
    ('rpg','RPG de estudio','302449','27625B','EDAC37','F2EEF9','FFF4D9','consolab','trebuc','trebucbd',10.7),
    ('japones','Cuaderno japonés','203746','A7382D','D74D3D','EEF3F4','FBF2ED','constan','segoeui','segoeuib',10.9),
    ('bullet','Bullet journal','403957','5D467F','E8B4BA','F2EFF8','FAEDCE','segoeprb','calibri','calibrib',11.7),
    ('atlas','Atlas de exploración','113E55','A03F22','E5773C','EAF1F3','FCF1E1','segoeuib','corbel','corbelb',11.9),
    ('asturiano','Cuaderno asturiano','164D43','97421F','D78448','EAF2ED','FBF1E2','constanb','constan','constanb',10.9)
]
def fill(color):
    c.setFillColor(HexColor('#'+color))

def stroke(color, width):
    c.setStrokeColor(HexColor('#'+color))
    c.setLineWidth(width)

def rect(x,y,w,h,color,r=0):
    fill(color)
    c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)

def dot(x,y,r,color):
    fill(color)
    c.circle(x,H-y,r,fill=1,stroke=0)

def path(points,color,width=1,closed=False):
    p=c.beginPath()
    p.moveTo(points[0][0], H-points[0][1])
    for u,v in points[1:]:
        p.lineTo(u,H-v)
    if closed:
        p.close()
        fill(color)
    else:
        stroke(color,width)
    c.drawPath(p,fill=int(closed),stroke=int(not closed))

def poly(points,color):
    path(points,color,closed=True)

def line(x,y,x2,y2,color,width=1):
    path([(x,y),(x2,y2)],color,width)

def label(x,y,t,size=10,font='calibrib',color=None,align='left',space=0):
    w=fm.stringWidth(t,font,size)+space*(len(t)-1)
    if align=='center': x-=w/2
    if align=='right': x-=w
    assert x>0 and x+w<W,(slug,t,x,w)
    fill(color or ink)
    obj=c.beginText(x,H-y)
    obj.setFont(font,size)
    obj.setCharSpace(space)
    obj.textOut(t)
    obj.setCharSpace(0)
    c.drawText(obj)
    return w

def para(text,x,y,w,font=None,size=None,lead=None,color='253039',draw=True):
    size=size or fs
    content=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',escape(text))
    p=Paragraph(content,ParagraphStyle('text',fontName=font or bodyfont,fontSize=size,
                leading=lead or leading, textColor=HexColor('#'+color)))
    height=p.wrap(w,1000)[1]
    if draw:p.drawOn(c,x,H-y-height)
    return height

def pine(x,y,h,col):
    rect(x-h*.022,y-h*.68,h*.045,h*.68,col)
    for i in range(5):
        d=h*(.09+.032*i)
        t=y-h+i*h*.143
        poly([(x,t),(x-d,t+h*.35),(x,t+h*.295),(x+d,t+h*.35)],col)

def birds(x,y,size,col):
    for dx,dy,k in [(0,0,1),(14,-7,.6),(22,3,.8)]:
        path([(x+dx+u*k*size,y+dy+v*k*size) for u,v in
              [(-1,-.28),(-.32,-.22),(0,.1),(.34,-.24),(1,-.42)]],col,.92)

def asturias():
    # Lago, sierra y hórreo sobre pegollos.
    dot(446,71,25,'F6B96E')
    birds(398,61,5,ink)
    poly([(285,136),(360,95),(378,98),(405,79),(431,96),(456,81),(485,93),
          (516,70),(552,89),(552,142)],'C6DCD3')
    poly([(308,143),(399,106),(439,105),(481,66),(488,69),(498,56),(523,88),
          (532,84),(552,102),(552,143)],'7CA99C')
    poly([(433,113),(481,66),(488,69),(498,56),(495,75),(482,83),(485,75),(469,97)],'FEFCF3')
    poly([(498,56),(523,88),(533,84),(552,102),(552,114),(517,99)],'517D78')
    poly([(327,142),(414,116),(445,111),(473,99),(524,124),(552,129),(552,146)],'4C8575')
    poly([(299,146),(345,127),(380,121),(430,131),(465,122),(552,108),(552,147)],'32675A')
    rect(325,142,225,19,'A9D0C6')
    for i in range(24):
        x=rng.randint(354,501)
        y=rng.randint(144,160)
        line(x,y,x+rng.randint(4,23),y,'EEF7EC',.7)
    poly([(249,162),(338,136),(365,136),(424,149),(379,154),(433,162)],'558769')
    poly([(405,162),(461,143),(511,130),(552,127),(552,162)],'B7BD71')
    for x in range(521,555,6):
        pine(x,143,rng.randint(30,58),ink)
    for x in range(337,393,5):
        pine(x,135+(x-337)*.16,rng.randint(11,28),ink)
    for x in [474,488,508]:
        poly([(x-2,145),(x-1,132),(x+1,132),(x+3,145)],'63534C')
        rect(x-4,133,8,2,'453E39')
    rect(468,117,43,16,'855234')
    for x in range(471,511,4): line(x,118,x,132,'AD7650',.7)
    rect(469,124,43,1,'4A3732')
    rect(484,123,7,10,'403730')
    rect(495,122,6,5,'FBD386')
    poly([(460,119),(490,101),(520,119)],'A7482A')
    poly([(460,119),(490,101),(480,119)],'DD8351')
    line(460,119,520,119,'623C32',2)
    rect(466,132,48,2,'433832')
    for x in [327,342,520,538,550]:
        pine(x,163,rng.randint(29,55), '17483E')
    poly([(232,163),(314,143),(366,158),(401,163)],'244D40')
    poly([(424,163),(488,153),(552,142),(552,163)],'2F5C47')

def japan():
    # Paisaje a tinta y ramo de ciruelo.
    dot(455,79,31,'D95345')
    for base,col in [(125,'E0E7E5'),(144,'B9CCCF'),(160,'799599')]:
        xs=range(301,553,2)
        pts=[(x,base-10*math.sin(x/22+base)-4*math.cos(x/10+base)-rng.random()*2) for x in xs]
        poly(pts+[(552,163),(301,163)],col)
    poly([(320,144),(373,120),(402,93),(417,74),(430,73),(452,102),(488,128),
          (527,145),(438,141),(384,154)],'526E7C')
    poly([(381,116),(417,74),(430,73),(463,110),(439,94),(440,103),(427,87),
          (419,99),(421,84),(409,96),(408,90)],'FFFEFA')
    for j in range(30):
        x=rng.uniform(403,437)
        y=rng.randint(103,125)
        line(x,95+rng.random()*8,x+(x-418)*.78-8,y,'6B848C',.36)
    for j in range(10):
        y=rng.uniform(120,153)
        x=rng.randrange(330,479)
        line(x,y,x+rng.uniform(20,65),y,'FFFFFF',rng.uniform(.4,2))
    birds(360,79,6,ink)
    for j in range(30):
        x=rng.uniform(480,551)
        pine(x,162,rng.uniform(11,23)+(x-480)*.27,ink)
    poly([(555,46),(534,62),(496,67),(473,82),(493,69),(531,59),(555,40)],ink)
    for x,y,a,b in [(526,62,503,46),(532,60,512,81),(497,67,485,53),(522,63,495,82)]:
        line(x,y,a,b,ink,1)
        for t in [.5,.8,1.05]:
            xx=x+(a-x)*t
            yy=y+(b-y)*t
            for k in range(5):
                dot(xx+math.cos(k*1.257)*2.1,yy+math.sin(k*1.257)*2.1,1.8,'EBABA3')
            dot(xx,yy,.8,accent)
    for j in range(30):
        x=rng.randint(301,552)
        line(x,rng.uniform(160,166),x+2,166,'FFFFFF',3)
    rect(300,164,258,5,'FFFFFF')

def atlas():
    # Curvas de nivel anidadas y una ruta con marcas de paso.
    for x in range(311,553,24):line(x,40,x,164,'DFEBEB',.55)
    for y in range(48,164,24):line(294,y,550,y,'DFEBEB',.55)
    for x,y in [(438,101),(551,155),(348,49)]:
        for i in range(1,18):
            r=5*i
            points=[]
            for j in range(151):
                a=j*math.tau/150
                d=r*(1+.14*math.cos(a*3+i/16)+.09*math.sin(a*5)+.055*math.cos(a*7))
                points.append((x+1.24*d*math.cos(a),y+.69*d*math.sin(a)))
            path(points,'77A099' if i%4==0 else 'B4CFC9',.9 if i%4==0 else .5)
    pts=[(322,154),(351,143),(372,147),(395,132),(389,120),(417,132),(441,121),
         (460,126),(479,110),(467,90),(455,85),(438,101)]
    path(pts,'FFFFFF',3.3)
    c.setDash(4,2)
    path(pts,accent,1.65)
    c.setDash()
    for x,y in pts[1:-1:3]:
        dot(x,y,3.8,accent)
        dot(x,y,2,'FFFFFF')
    poly([(430,107),(438,94),(446,107)],ink)
    poly([(435,102),(438,97),(441,102)],'FFFFFF')
    dot(521,75,25,'FFFFFF')
    stroke(ink,.55)
    c.circle(521,H-75,19,stroke=1,fill=0)
    for i in range(8):
        a=i*math.pi/4
        reach=25 if i%2==0 else 13
        x,y=math.cos(a),math.sin(a)
        poly([(521+reach*x,75+reach*y),(521-3*y,75+3*x),(521+3*y,75-3*x)],accent if i==6 else ink)
    dot(521,75,2,'FFFFFF')
    label(521,48,'N',8,'consolab',ink,'center')
    label(451,76,'1 280',8,'consola',ink)
    label(351,117,'920',8,'consola',ink)

def bullet():
    # Papelería, cuaderno cosido y taza vistos desde arriba.
    def oval(x,y,rx,ry,col):
        fill(col)
        c.ellipse(x-rx,H-y-ry,x+rx,H-y+ry,fill=1,stroke=0)
    for j in range(5):
        c.saveState()
        c.translate(504,H-143)
        c.rotate(22+j*11)
        line(0,H,0,H-52,'547567',.8)
        for k in range(4):
            oval((-1)**k*3,H-18-k*9,3.6,6.6,'6F9D89' if j%2 else '9CBEA0')
        c.restoreState()
    c.saveState()
    c.translate(418,H-104)
    c.rotate(-11)
    rect(-47,H-48,94,105,'D9D3D0',3)
    rect(-51,H-52,94,105,ink,3)
    rect(-49,H-50,90,101,'FFFEF8',3)
    rect(-42,H-38,77,12,'F3D0D9')
    for i in range(6):
        y=H-15+i*10
        rect(-36,y,4.5,4.5,'927D9B')
        rect(-35.3,y+.7,3.1,3.1,'FFFFFF')
        if i<3:path([(-36,y),(-33,y+4),(-29,y-2)],'467561',1)
        line(-25,y+3,rng.randint(8,29),y+3,'BBB1BC',1)
    rect(-21,H-56,40,13,'B9D7CC')
    for i in range(-19,15,5):line(i,H-55,i+5,H-45,'F2FFF8',1)
    for i in range(-40,48,8):rect(-54,H+i,9,2.4,'75677F',1)
    rect(-70,H-40,7,74,'E7AD52',1)
    rect(-70,H-42,7,7,'DE9096',1)
    rect(-70,H-36,7,4,'887782')
    poly([(-70,H+34),(-63,H+34),(-66.5,H+44)],'F7D5A9')
    dot(-66.5,H+43,1.2,ink)
    c.restoreState()
    dot(503,85,31,'EAE5E7')
    dot(503,82,30,'BBA8BB')
    dot(503,82,28.8,'FFFCFC')
    rect(520,78,16,10,'C1A1AF',5)
    rect(522,80,12,6,'FFFFFF',3)
    dot(503,82,23,'E8CFBF')
    dot(503,82,20,'754736')
    dot(503,82,17,'B87952')
    for dx in [-1,1]:
        oval(503+dx*4.6,77.2,6,5,'FFF3D7')
    poly([(493,78),(513,78),(503,90)],'FFF3D7')
    for x,y in [(467,60),(525,127),(346,72),(327,134)]:
        path([(x,y-6),(x+1,y-1),(x+5,y),(x+1,y+1),(x,y+6),(x-1,y+1),(x-5,y),(x-1,y-1),(x,y-6)],accent,.9)

def rpg():
    # Paisaje en píxeles y personaje original.
    u=2.3
    x0=283
    def tile(x,y,w,h,col):
        rect(x0+x*u,43+y*u,w*u+.08,h*u+.08,col)
    def sprite(x,y,rows,pal):
        for j,row in enumerate(rows):
            for i,k in enumerate(row):
                if k!='.':tile(x+i,y+j,1,1,pal[k])
    for x in range(121):
        for b,offset,col in [(30,0,'D9D3F3'),(38,7,'A39BCE'),(45,30,'57858C')]:
            y=round(b+6*math.cos((x+offset)*.14)+4*math.cos((x+offset)*.27))
            tile(x,y,1,52-y,col)
    for y in range(-7,8):
        half=round((56-y*y)**.5)
        tile(57-half,12+y,2*half,1,'FFD185')
    for x,y in [(25,13),(72,9),(45,18)]:
        tile(x,y,13,1,'B8D7E3')
        tile(x+4,y-2,6,2,'D4E9ED')
    for x,y,h in [(88,14,18),(97,9,24),(106,13,20)]:
        tile(x,y,7,h,'62578C')
        tile(x,y,2,h,'9082AD')
        for k in range(6):tile(x+3-k,y-5+k,1+k*2,1,'3F325A')
        tile(x+3,y+3,1,3,'FFE392')
    tile(100,0,1,6,ink)
    tile(101,0,6,3,'D9604C')
    tile(101,3,4,1,'D9604C')
    for x in range(121):
        start=int(41+3*math.sin(x*.13))
        tile(x,start,1,53-start,'2B505A')
        tile(x,start,1,2,'76AE6D')
        if rng.random()<.35:tile(x,start-1,1,1,'94C980')
    for x,y in [(19,28),(29,32),(77,24),(83,27),(113,23),(104,31)]:
        for i in range(4):
            tile(x+3-i,y+i*3,2*i+1,4,ink)
            tile(x+3-i,y+i*3,1+i,2,'39796D')
        tile(x+3,y+12,1,3,ink)
    sprite(51,23,[
        '.....kkkkkk.....','...kkggggggkk...','..kgaagggggggk..','..kaggggggggggk.',
        '.kggkkkkkkkkggk.','.kgkffffffffkgk.','.kgkfkkffkkfkgk.','.kgkfkkffkkfkgk.',
        '..kkffffffffkk..','...krrrrrrrrk...','..kggggrrggggk..','.kfgaggyygggfk..',
        '.kfkggrrrrggkk..','..kkggggggggk...','...kkkkkkkkkk...','...kbbk..kbbk...',
        '..kkkkk..kkkkk..'],dict(k=ink,g='327A61',a='82BF7B',r='E76A4F',f='FFDFC1',y='FFD185',b='8C5754'))
    for x,y in [(41,30),(72,22),(49,4),(113,8)]:
        tile(x,y,1,5,accent)
        tile(x-1,y+2,3,1,accent)
    for j in range(46):
        tile(rng.randrange(12,120),rng.randint(46,51),rng.randint(1,3),1,'547B74')

def paper(n):
    if slug=='bullet':
        if n==1:
            c.beginForm('puntos',0,0,W,H)
            for y in range(15,836,9):
                for x in range(13,590,9):dot(x,y,.4,'DEDCE5')
            c.endForm()
        c.doForm('puntos')
        for y in range(54,800,41):
            dot(18,y,4.4,'D3D0D9')
            dot(18.6,y+.7,3.8,'F3F1F4')
    if slug=='atlas':
        for x in [30,565]:
            line(x,38,x,801,'AEC5C7',.5)
            for y in range(40,802,10):
                length=6 if y%50==0 else 3
                line(x,y,x+length*(1 if x==30 else -1),y,'659199',.5)
    if slug=='rpg':
        for x in [32,556]:
            rect(x,29,7,7,ink)
            rect(x+2,31,3,3,accent)
        for i in range(3):
            rect(477+i*24,25,20,7,ink)
            rect(478+i*24,26,18,5,accent if i<n else light)
        label(457,31,f'FASE  {n:02}',9,'consolab',ink,'right',.6)
    elif slug=='japones':
        dot(47,27,4.5,accent)
        label(550,31,'T E C N O L O G Í A    B Á S I C A',8,'segoeui',ink,'right')
    elif slug=='bullet':
        label(550,32,'Fecha     /     /      ',10,'segoepr',ink,'right')
    else:
        label(550,31,'TECNOLOGÍA BÁSICA',9,'calibrib',ink,'right',1.45)
    label(59 if slug=='japones' else 46,31,'I-1    /    '+name.upper(),9.2,
          'consolab' if slug in ['rpg','atlas'] else 'calibrib',ink,'left',1.25)
    line(46,39,549,39,'CEDAD7' if slug!='rpg' else ink,.75)
    if n==1:
        c.saveState()
        p=c.beginPath()
        p.rect(299,H-164,253,123)
        c.clipPath(p,stroke=0)
        [rpg,japan,bullet,atlas,asturias][idx]()
        c.restoreState()
        size=[23.5,25,22,23,24][idx]
        for j,t in enumerate(['Informática básica','y puesto digital']):
            label(46,91+31*j,t,size,headfont)
        label(47,149,'ASTURIAS    /    GRUPO B    /    TURNO LIBRE',8.4,'calibrib',second,space=1)
    else:
        label(46,76,theme['title'],[21,21,18,20,21][idx],headfont)
        if slug=='japones':
            dot(524,64,12,accent)
            birds(497,69,6,ink)
        if slug=='asturiano':
            dot(510,59,8,'EBA56E')
            poly([(469,79),(502,61),(536,79)],'92B8A7')
            poly([(493,79),(526,56),(549,79)],ink)
            pine(488,79,20,ink)
        if slug=='atlas':
            for j in range(8):
                rect(466+10*j,67,10,5,ink if j%2==0 else 'CDDFDE')
            label(546,62,'BLOQUE  I',8,'consolab',second,'right',1)
        if slug=='bullet':
            for i,col in enumerate([accent,'BEDFCC','F9D990']):
                x=463+i*30
                poly([(x,46),(x+18,46),(x+18,78),(x+9,72),(x,78)],col)
        if slug=='rpg':
            for i in range(3):
                x=482+i*23
                col='D65258' if i<n else 'D8D5E4'
                for j,row in enumerate(['0110110','1111111','1111111','0111110','0011100','0001000']):
                    for k,v in enumerate(row):
                        if v=='1':rect(x+2.6*k,59+2.6*j,2.7,2.7,col)
    line(46,798,549,798,'C7D3D3',.75)
    label(46,817,'OpoAsturias',11,headfont)
    label(W/2,817,'ARQUITECTURA DE ORDENADORES',8,'calibrib',ink,'center',1.2)
    if slug=='japones':
        rect(524,802,22,24,accent,1)
        rect(525,803,20,22,'FFFFFF')
        rect(526,804,18,20,accent)
        label(535,818,f'{n:02}',10,'constanb','FFFFFF','center')
    else:
        label(549,817,f'{n:02}   /   03',10,'consolab',ink,'right')

def heading(text,y,major=False):
    size=([15,17,14.4,15,16.3] if major else [13,13.8,12.4,13.2,13.8])[idx]
    f=headfont if major or slug in ['bullet','rpg'] else boldfont
    x=46
    if slug=='rpg':
        for i in range(4):rect(x+2*i,y+4+i*1.7,2.1,13-i*3.4,second)
        x+=16
    if slug=='bullet':
        w=fm.stringWidth(text,f,size)
        poly([(x-2,y+10),(x+w+5,y+7),(x+w+1,y+18),(x+1,y+19)],'FCE4A7' if major else 'D3EBDD')
    if slug=='japones':
        rect(46,y+1,2,17,accent)
        x+=10
    if slug=='atlas':
        dot(52,y+10,5.2,second)
        dot(52,y+10,2.5,'FFFFFF')
        x+=15
    label(x,y+15,text,size,f,ink if major or slug=='bullet' else second)
    return y+24

def icon(x,y,i):
    # Almacenamiento, módulo de memoria, procesador y pantalla.
    col=ink
    if i==0:
        rect(x-12,y-10,24,20,col,2)
        rect(x-10.4,y-8.5,20.8,17,'FFFFFF',1)
        dot(x-2,y,7,col)
        dot(x-2,y,5.7,light)
        dot(x-2,y,1.8,col)
        line(x+8,y+6,x+1,y+1,second,2)
    if i==1:
        rect(x-15,y-7,30,14,col,1)
        for j in range(4):rect(x-13+7*j,y-5,5,8,light)
        for j in range(9):rect(x-13+j*3,y+5,2,3,'D9983A')
    if i==2:
        rect(x-9,y-9,18,18,col,2)
        rect(x-6,y-6,12,12,light,1.5)
        for j in range(-6,7,4):
            for k in [-1,1]:
                line(x+j,y+9*k,x+j,y+12*k,col,1.5)
                line(x+9*k,y+j,x+12*k,y+j,col,1.5)
    if i==3:
        rect(x-14,y-10,28,18,col,1)
        rect(x-12,y-8,24,13,'FFFFFF')
        rect(x-4,y+7,8,3,col)
        line(x-8,y+11,x+8,y+11,col,1.6)
        for j in range(3):line(x-8,y-5+3*j,x+6-3*j,y-5+3*j,second,.9)

def diagram(y,caption,cells,icons=False):
    label(46,y+11,caption,11.8,'segoeprb' if slug=='bullet' else boldfont,ink)
    width=116
    y+=21
    heights=[para(b,0,0,width-12,'calibri',10.7,12.5,draw=False) for a,b in cells]
    height=max(heights)+(65 if icons else 34)
    for i,(a,b) in enumerate(cells):
        x=46+i*129
        mid=x+width/2
        if slug=='rpg':
            rect(x+2,y+3,width,height,ink)
            rect(x,y,width,height,ink)
            rect(x+1.3,y+1.3,width-2.6,height-2.6,light if i%2==0 else sand)
            rect(x+6,y+6,5,5,accent)
        elif slug=='japones':
            line(x,y,x+width,y,'B0BFC3',.9)
            line(x,y+height,x+width,y+height,'B0BFC3',.6)
        elif slug=='bullet':
            rect(x,y,width,height,[light,sand,'E1F1E8','F9E7E8'][i],3)
            poly([(mid-16,y-1),(mid+12,y-4),(mid+14,y+3),(mid-14,y+6)],'BDCFC7')
        elif slug=='atlas':
            rect(x,y,width,height,light)
            line(x,y,x+width,y,ink,.8)
            dot(x+6,y,3,accent)
        else:
            rect(x,y,width,height,light if not i%2 else sand,6)
        if icons:icon(mid,y+21,i)
        dy=31 if icons else 0
        label(mid,y+18+dy,a,11.6,boldfont,ink,'center')
        para(b,x+6,y+24+dy,width-12,'calibri',10.7,12.5)
        if i<3:
            center=y+height*.5
            path([(x+width+4,center-4),(x+width+8,center),(x+width+4,center+4)],second,1.5)
    return y+height+14

def example(y,text):
    if slug=='bullet':
        col='FBF2D8'
    else:
        col=sand
    h=para(text,0,0,473,size=fs-.1,lead=leading,draw=False)
    if slug=='japones':
        dot(51,y+14,4,accent)
    elif slug=='rpg':
        rect(46,y,503,h+16,ink)
        rect(47.5,y+1.5,500,h+13,col)
    else:
        rect(46,y,503,h+16,col,3)
        rect(46,y,3,h+16,accent)
    para(text,61,y+8,473,size=fs-.1,lead=leading)
    return y+h+16

def table(y):
    widths=[103,178,222]
    for i,row in enumerate(src[15:19]):
        cols=row[1:].split('|')
        fonts=[boldfont if j==0 or i==0 else 'calibri' for j in range(3)]
        sizes=[10.4,10.8,10.8]
        h=max(para(t,0,0,w-16,f,s,13,draw=False) for t,w,f,s in zip(cols,widths,fonts,sizes))+14
        if i==0:
            rect(46,y,503,h,light if slug in ['bullet','japones'] else ink,2 if slug=='bullet' else 0)
        elif slug!='japones' and i%2==1:rect(46,y,503,h,light)
        if i:line(46,y,549,y,'CBD6D7',.55)
        x=46
        for j,(t,w,f,s) in enumerate(zip(cols,widths,fonts,sizes)):
            col='FFFFFF' if i==0 and slug not in ['bullet','japones'] else ink if i==0 or j else second
            para(t,x+8,y+7,w-16,f,s,13,col)
            x+=w
        y+=h
    line(46,y,549,y,ink,.8)
    return y+17

def paragraph(y,txt):
    return y+para(txt,46,y,503)+gap

def contents(n):
    if n==1:
        y=heading(intro[0],176,True)
        y=paragraph(y,intro[1])
        y=paragraph(y,intro[2])
        y=heading(src[1][1:],y+3)
        y=paragraph(y,src[2])
        y=paragraph(y,src[3])
        caption,*nodes=src[4][1:].split('|')
        y=diagram(y+2,caption,[v.split('~') for v in nodes],True)
        return example(y,src[5])
    if n==2:
        y=heading(src[6][1:],98,True)
        for t in src[7:10]:y=paragraph(y,t)
        y=heading(src[10][1:],y+4)
        y=paragraph(y,src[11])
        y=diagram(y+4,'Localizar un dato cuando falla cada nivel anterior',[
            ('Caché L1','El núcleo consulta primero la caché más cercana.'),
            ('Caché L2','Si el dato falta en L1, se busca en el siguiente nivel.'),
            ('Caché L3','Puede compartirse entre varios núcleos del procesador.'),
            ('RAM','Si el dato está en la memoria principal, se trae un bloque.')])
        y=paragraph(y+2,src[12])
        return example(y,'**Un ejemplo de frecuencia.** En un procesador a 3 GHz transcurren 3.000 millones de ciclos por segundo. Si termina de media dos instrucciones por ciclo durante una tarea, ejecuta 6.000 millones de instrucciones por segundo. Si el promedio baja a una por ciclo al esperar datos, el trabajo realizado se reduce a la mitad con la misma frecuencia.')
    y=heading(src[13][1:],98,True)
    y=paragraph(y,src[14])
    y=paragraph(y,'Un **bus** es un camino de comunicación entre componentes. Para leer una posición de memoria, el procesador indica qué dirección necesita y solicita la lectura. La memoria devuelve el contenido de esa posición. En el modelo clásico, esas tres funciones permiten distinguir los buses que aparecen en la tabla.')
    y=table(y+4)
    y=heading(src[19][1:],y)
    y=diagram(y,'Ciclo simplificado de una instrucción',list(zip(src[20][1:].split('|'),[
        'Se obtiene la instrucción indicada por el contador de programa.',
        'La unidad de control interpreta qué operación se solicita.',
        'Se realiza la operación sobre los datos seleccionados.',
        'Se guarda el resultado donde indica la instrucción.'])))
    y=paragraph(y+2,src[21])
    return example(y,src[22])

def render(i):
    global c, idx, slug, name, ink, second, accent, light, sand, headfont, bodyfont, boldfont, fs, leading, gap, rng
    idx=i
    slug,name,ink,second,accent,light,sand,headfont,bodyfont,boldfont,fs=styles[i]
    file=out/('I-1-'+slug+'.pdf')
    c=Canvas(str(file),pagesize=A4,invariant=1)
    c.setTitle('Informática básica y puesto digital · '+name)
    c.setAuthor('OpoAsturias')
    for n in range(1,4):
        rng=random.Random(500+n)
        paper(n)
        c.bookmarkPage(str(n))
        c.addOutlineEntry([intro[0],src[6][1:],src[13][1:]][n-1],str(n))
        leading=14.85 if n==3 else 15.4
        gap=7.5 if n==3 else 9
        end=contents(n)
        assert end<=785, (slug,n,end)
        print(slug,n,round(end))
        c.showPage()
    c.save()
    return file

if __name__=='__main__':
    docs=[PdfReader(render(i)) for i in range(len(styles))]
    combined=PdfWriter()
    for n,section in enumerate(['El recorrido de un documento','Procesador y caché','Buses y ciclo de instrucción']):
        for i,doc in enumerate(docs):
            combined.add_page(doc.pages[n])
            page=len(combined.pages)-1
            if i==0:parent=combined.add_outline_item(section,page)
            combined.add_outline_item(styles[i][1],page,parent=parent)
    combined.add_metadata({'/Title':'I-1 · Cinco diseños para estudiar','/Author':'OpoAsturias'})
    combined.write(out/'I-1-comparativa.pdf')

"""Motivos en píxeles compartidos por el cuaderno y la interfaz."""
from pathlib import Path
from math import sin
from reportlab.lib.colors import HexColor

INK='322747'
GOLD='FCE4A7'
MINT='C5EDDF'

def avatar(tile,x=0,y=0):
    palette=dict(k=INK,g='327A61',a='82BF7B',r='E76A4F',f='FFDFC1',y='FFD185',b='8C5754')
    rows=[
        '.....kkkkkk.....','...kkggggggkk...','..kgaagggggggk..','..kaggggggggggk.',
        '.kggkkkkkkkkggk.','.kgkffffffffkgk.','.kgkfkkffkkfkgk.','.kgkfkkffkkfkgk.',
        '..kkffffffffkk..','...krrrrrrrrk...','..kggggrrggggk..','.kfgaggyygggfk..',
        '.kfkggrrrrggkk..','..kkggggggggk...','...kkkkkkkkkk...','...kbbk..kbbk...',
        '..kkkkk..kkkkk..']
    for j,row in enumerate(rows):
        for i,k in enumerate(row):
            if k!='.':tile(x+i,y+j,1,1,palette[k])

def landscape(tile):
    for y in range(-9,10):
        half=round((94-y*y)**.5)
        tile(57-half,16+y,2*half,1,'FFC77B')
    for x,y in [(12,19),(66,10),(40,23),(120,16)]:
        tile(x,y,17,1,'ABCDD4')
        tile(x+4,y-2,9,2,'D2E7E4')
    for base,col in [(27,'CDC6EB'),(35,'998EBF'),(42,'547F89')]:
        for x in range(144):
            y=round(base+4*sin(x*.13+base)+3*sin(x*.24+base)+max(0,30-x)*.66)
            tile(x,y,1,52-y,col)
    tile(86,24,28,12,'655784')
    for x,y in [(87,18),(97,12),(107,17)]:
        tile(x,y,7,34-y,'645681')
        tile(x,y,2,34-y,'998ABA')
        for k in range(6):tile(x+3-k,y-5+k,1+k*2,1,'413459')
        for j in range(y+3,32,7):tile(x+3,j,1,3,'FFE392')
    tile(100,1,1,7,INK)
    tile(101,1,7,3,'D9604C')
    tile(101,4,4,1,'D9604C')
    for x in range(144):
        y=round(43+3*sin(x*.105)+2*sin(x*.047))
        tile(x,y,1,54-y,'284755')
        tile(x,y,1,3,'509279')
        tile(x,y,1,1,'A5D376')
        if x%7 in (2,3,6):tile(x,y-1,1,1,'89BB69')
        if x%11 in (2,5):tile(x,y+3,1,2,'509279')
    for x,y in [(14,31),(23,29),(30,31),(78,27),(85,26),(116,24),(124,20),(133,26),(138,22)]:
        for i in range(5):
            tile(x+3-i,y+i*3,2*i+1,4,INK)
            tile(x+3-i,y+i*3,1+i,2,'39796D')
        tile(x+3,y+16,1,3,INK)
    avatar(tile,41,23)
    for x,y in [(36,25),(72,20),(39,7),(117,7),(61,31)]:
        tile(x,y,1,5,'EBA333')
        tile(x-1,y+2,3,1,'EBA333')

def picture(c,x,y,width):
    c.saveState()
    c.translate(x,y)
    c.scale(width/144,width/144)
    def tile(a,b,w,h,col):
        c.setFillColor(HexColor('#'+col))
        c.rect(a,-b-h,w+.04,h+.04,stroke=0,fill=1)
    landscape(tile)
    c.restoreState()

def stroke(c,x,y,width,h,col=GOLD):
    c.setFillColor(HexColor('#'+col))
    p=c.beginPath()
    p.moveTo(x-2,y-h*.28)
    for a,b in [(1,.78),(width*.6,.95),(width+3,1.1),(width+1,.04),(width*.4,-.08)]:
        p.lineTo(x+a,y+b*h)
    p.close()
    c.drawPath(p,fill=1,stroke=0)

if __name__=='__main__':
    for name,w,h,draw in [('aventura',144,54,landscape),('explorador',16,17,avatar)]:
        # Mantener el orden de las capas superpuestas.
        layers=[]
        def collect(x,y,a,b,col):
            if not layers or layers[-1][0]!=col:layers.append((col,[]))
            layers[-1][1].append(f'M{x} {y}h{a}v{b}h-{a}z')
        draw(collect)
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges">\n'
        for col,parts in layers:
            svg+=f'<path fill="#{col}" d="{"".join(parts)}"/>\n'
        (Path(__file__).resolve().parents[1]/(name+'.svg')).write_text(svg+'</svg>\n',encoding='utf8')

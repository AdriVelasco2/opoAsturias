"""Edición impresa. Ejecutar desde el directorio raíz con Python y ReportLab."""
from cuaderno import picture, stroke, MINT, INK
import sys, json, re, math
from pathlib import Path
from html import escape
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
D=Path(__file__).resolve().parent
ROOT=D.parent
def read(p):return p.read_text(encoding="utf-8-sig")
def data(p):return json.loads(read(p))
for key,name in [('R','calibri'),('B','calibrib'),('S','segoeprb'),('M','consola')]:
    fm.registerFont(TTFont(key,'C:/Windows/Fonts/'+name+'.ttf'))
fm.registerFontFamily('R',normal='R',bold='B',italic='R',boldItalic='B')
W,H=A4
X=45
L=W-2*X
ink='#2A293A'
pine='#184F48'
russet='#624478'
light='#ECF7F2'
sand='#FFF5DA'
grey='#51645E'
def color(s):return HexColor(s)
def box(x,y,w,h,fill,r=0):
    c.setFillColor(color(fill))
    c.roundRect(x,y-h,w,h,r,fill=1,stroke=0)
def txt(x,y,s,font='B',size=10,col=ink):
    assert x+fm.stringWidth(s,font,size)<=W-27,(key,s)
    c.setFillColor(color(col));c.setFont(font,size);c.drawString(x,y,s)
def lettering(s,size,width,highlight):
    lines=[]
    for word in s.split():
        if lines and fm.stringWidth(lines[-1]+' '+word,'S',size)<=width:
            lines[-1]+=' '+word
        else:lines.append(word)
    if size>18 and len(lines)>1:
        for i in range(len(lines)-1,0,-1):
            while ' ' in lines[i-1]:
                a,b=lines[i-1].rsplit(' ',1)
                candidate=b+' '+lines[i]
                if fm.stringWidth(candidate,'S',size)>=fm.stringWidth(lines[i-1],'S',size):break
                lines[i-1],lines[i]=a,candidate
    def draw(x,y):
        for line in lines:
            fs=min(size,width/fm.stringWidth(line,'S',1))
            stroke(c,x,y-size-1,fm.stringWidth(line,'S',fs),fs*.46,highlight)
            txt(x,y-size,line,'S',fs,'#'+INK)
            y-=size*1.43
    return len(lines)*size*1.43,draw
def para(s,f='R',size=11.45,co=ink,w=L,leading=1.23):
    html=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',escape(s,quote=False)).replace('\n','<br/>')
    p=Paragraph(html,ParagraphStyle('p',fontName=f,fontSize=size,leading=size*leading,textColor=color(co),splitLongWords=True))
    p.wrap(w,9999)
    return p
def paint(p,x,y):p.drawOn(c,x,y-p.height)
def block(h,fun,keep=0,anchor='',heading='',level=0):
    items.append((h,fun,keep,anchor,heading,level,phase))
def body(s,kind=':',anchor=''):
    if not s.strip():return
    if kind=='%':
        caption,*nodes=s.split('|')
        w=(L-12*(len(nodes)-1))/len(nodes)
        pairs=[v.split('~') for v in nodes]
        cells=[(para(a,'B',11.1,pine,w-15),para(b,'R',10.7,ink,w-15)) for a,b in pairs]
        cap=para(caption,'B',11.3,russet)
        h=max(a.height+b.height for a,b in cells)+20
        def draw(y):
            paint(cap,X,y-2)
            y-=cap.height+8
            for i,(a,b) in enumerate(cells):
                x=X+(w+12)*i
                box(x,y,w,h,light if i%2==0 else sand,5)
                paint(a,x+8,y-7);paint(b,x+8,y-a.height-10)
                if i:txt(x-10,y-h/2-4,'›','B',15,russet)
        block(h+cap.height+17,draw,0,anchor);return
    if kind=='!' and '~' in s:
        lines=s.rstrip('~').split('~')
        fs=min(10.3,(L-22)/max(fm.stringWidth(l,'M',1) for l in lines))
        if fs<8.5:
            import textwrap
            lines=[v for l in lines for v in (textwrap.wrap(l,88,subsequent_indent='    ',replace_whitespace=False) or [''])]
            fs=9.35
        ht=len(lines)*fs*1.27+14
        def draw(y):
            box(X,y,L,ht,light,4)
            for i,l in enumerate(lines):txt(X+10,y-6-fs-i*fs*1.27,l,'M',fs,pine)
        block(ht+6,draw,0,anchor);return
    if kind=='>':
        parts=s.split('|');w=(L-12*(len(parts)-1))/len(parts)
        ps=[para(p,'B',10.7,pine,w-12) for p in parts]
        ht=max(p.height for p in ps)+12
        def draw(y):
            for i,p in enumerate(ps):
                x=X+(w+12)*i;box(x,y,w,ht,light,5)
                paint(p,x+6,y-6)
                if i:txt(x-11,y-ht/2-3,'›','B',14,russet)
        block(ht+8,draw,1,anchor);return
    if kind=='^':
        k,v=s.split('|',1);s='**'+k+'**  ·  '+v
    if kind=='+':
        h,write=lettering(s,12.4,L,MINT)
        block(h+10,lambda y:write(X,y-4),1,anchor,s if s.startswith('Artículo ') else '',1)
    elif kind=='=':
        p=para(s,'R',11,ink,L-21)
        def draw(y):
            box(X,y-1,2.4,p.height+6,'#CD865E')
            paint(p,X+10,y-4)
        block(p.height+14,draw,0,anchor)
    else:
        p=para(s,'B' if kind=='!' else 'R',10.45 if kind=='-' else 10.9 if kind in '^!' else 11.45,russet if kind=='!' else pine if kind=='^' else ink)
        block(p.height+(4 if kind=='-' else 6),lambda y:paint(p,X,y),int(kind=='!' and len(s)<185),anchor)
def table(rows,anchors=None):
    cols=len(rows[0]);ws=[.285,.715] if cols==2 else [.225,.345,.43]
    for i,row in enumerate(rows):
        assert len(row)==cols,(key,row)
        ps=[para(v.strip(),'B' if i==0 or j==0 else 'R',10.6,'#'+INK if not i else pine if not j else ink,L*ws[j]-14,1.17) for j,v in enumerate(row)]
        h=max(p.height for p in ps)+9
        def draw(y,ps=ps,h=h,i=i):
            box(X,y,L,h,'#E7E1F7' if not i else light if i%2 else '#F9F8F3')
            x=X
            for p,w in zip(ps,ws):
                paint(p,x+7,y-4);x+=w*L
        block(h+(7 if i==len(rows)-1 else 0),draw,int(i<len(rows)-1),anchors[i-1] if i and anchors else '')
def chapter(s,anchor):
    global number
    number+=1
    n=f'{number:02d}'
    h,write=lettering(s,14.4,L-37,'FCE4A7')
    def draw(y):
        box(X,y-6,26,19,'#'+INK)
        box(X+3,y-25,20,2,'#E8AC44')
        txt(X+6,y-19.5,n,'M',11,'#FFFFFF')
        write(X+35,y-5)
    block(h+14,draw,1,anchor,n+'   '+s)
def title(t):
    h,write=lettering(t['title'],21.5,L-186,'FCE4A7')
    h=max(h,66)
    q=para(t['programa'],'R',10.95,ink,L-20)
    def draw(y):
        picture(c,W-X-178,y-(h-66)/2,178)
        write(X,y-4)
        box(X,y-h-8,L,q.height+16,light,4)
        box(X,y-h-8,3,q.height+16,pine)
        paint(q,X+10,y-h-15)
    block(h+q.height+28,draw,1)
def expand(s):
    seq=bonus.get(key+'/'+str(s),[])
    j=0
    while j<len(seq):
        line=seq[j]
        if line.startswith('|'):
            b=[]
            while j<len(seq) and seq[j].startswith('|'):
                b.append(seq[j][1:].split('|'));j+=1
            table(b)
        else:
            if line[0] in '+!>=%':body(line[1:],line[0])
            else:body(line)
            j+=1
def refuerzo():
    """Publica teoría por materia y enlaza cada pregunta al párrafo que la explica."""
    for subsection in refuerzo_tai.get(key, []):
        chapter(subsection['titulo'], '')
        previous = None
        for nota in subsection['notas']:
            concept = nota['concepto']
            if concept != previous:
                body(concept, '+')
                previous = concept
            first, *others = nota['ids']
            body(nota['texto'], anchor=first)
            for other in others:
                alias[other] = first
    own = refuerzo_propio.get(key, [])
    for line in own:
        if line.startswith('+'):
            chapter(line[1:], '')
        elif line.startswith('='):
            body(line[1:], '=')
        else:
            body(line)
def compose(t):
    global phase,number
    number=0;phase='Teoría'
    title(t)
    order={'I-2':[3,1,4,2,5],'I-1':[1,3,2,5,4],'III-3':[1,2,4,3,5],'III-4':[1,5,2,4,3],'II-5':[3,1,2,4,5]}.get(key,[1,2,3,4,5])
    if key!='III-5':
        for n in order:
            row=t['intro'][n-1]
            hd,a,b=row[:3];pre='s'+str(n)
            chapter(hd,pre)
            body(a);body(b)
            if len(row)==6:body(row[3]+'|'+row[4],'^')
            expand(n)
            tab=t['tables'][n-1]
            rows=[[tab['concept'],'Rasgo distintivo','Aplicación o matiz']]+tab['pairs']
            table(rows,[pre+'p'+str(j) for j in range(len(rows)-1)])
            label,text=t['extras'][n-1]
            body(label,'+');body(text);body(row[-1],'=')
    sections=[]
    for ix,(s,ps) in enumerate(t['body']):
        mode='Articulado' if ps[0].startswith('!Lectura') or s.startswith('Aplicación al sector público') else 'Teoría'
        if key=='III-5' and ix==13:mode='Aplicación'
        sections.append((mode,ix,s,ps))
    for mode in ('Teoría','Aplicación','Articulado'):
        phase=mode
        if mode=='Aplicación' and key!='III-5':
            row=t['intro'][5]
            chapter('Ejemplo resuelto · '+row[0],'caso')
            body(row[1]);body(row[2],'!' if '~' in row[2] else ':');body(row[3],'+');body(row[4])
            table([['Elemento','Interpretación']]+list(zip(t['case'][::2],t['case'][1::2])))
            body(row[5],'=')
        for m,ix,s,ps in sections:
            if m!=mode:continue
            chapter(s,'b'+str(ix))
            if key=='III-5':expand(ix+1)
            for j,p in enumerate(ps):body(p[1:],p[0],f'b{ix}p{j}')
        if mode=='Teoría':
            refuerzo()
def paginate():
    # Minimiza los huecos sin separar títulos ni filas de una tabla.
    N=len(items);cost=[1e20]*N+[0];end=[None]*N
    for i in range(N-1,-1,-1):
        left=735
        for j in range(i,N):
            h,fn,keep,anchor,heading,level,ph=items[j]
            if j>i and ph=='Articulado' and items[j-1][6]!='Articulado':break
            left-=h
            if left<0:break
            if keep:continue
            val=cost[j+1]+36000+left**2*(.22 if j==N-1 else 1)
            if j+1<N and items[j+1][4]:val-=1500
            if j+1<N and items[j+1][6]=='Articulado' and ph!='Articulado':val-=left**2*.72
            if val<cost[i]:cost[i]=val;end[i]=j+1
    pages=[];i=0
    while i<N:
        assert end[i],(key,i,items[i][3:]);pages.append(items[i:end[i]]);i=end[i]
    return pages
def render(t):
    global c
    pages=paginate()
    pdf=ROOT/('III-5-identidades.pdf' if key=='III-5' else 'temas/'+key+'.pdf')
    c=Canvas(str(pdf),pagesize=A4,invariant=1)
    c.setTitle(key+' · '+t['title']);c.setAuthor('OpoAsturias')
    if key in refuerzo_tai:
        c.setSubject('Apuntes de estudio. Ampliación con anotaciones adaptadas de OpoTAI © 2026 Eric Valls Gramunt, GPL-3.0, y desarrollo propio.')
    c.beginForm('Dots')
    c.setFillColor(color('#DFDAE8'))
    for x in (20,30,W-30,W-20):
        for y in range(52,785,10):c.circle(x,y,.73,stroke=0,fill=1)
    c.endForm()
    anchors={}
    for n,page in enumerate(pages,1):
        c.doForm('Dots')
        box(X,811,42,18,'#'+INK);txt(X+6,798,key,'B',11,'#ffffff')
        tag=' Y '.join(dict.fromkeys(z[-1].upper() for z in page))
        txt(X+51,799,t['label'].upper()+'    /    '+tag,'B',9.4,russet)
        for j in range(14):
            box(W-X-111+j*8,805,6,6,pine if j<math.ceil(n*14/len(pages)) else '#E4DEEF')
        box(X,785,L,.7,'#B7C7B9')
        y=776
        for i,(h,fn,keep,a,head,lvl,ph) in enumerate(page):
            if a:anchors[a]=n
            if head:
                if lvl==0:contents[key].append([head.split('   ',1)[-1],n])
                tag=f'{n}.{i}'
                c.bookmarkHorizontalAbsolute(tag,y+8);c.addOutlineEntry(head,tag,level=lvl,closed=True)
            fn(y);y-=h
        box(X,37,L,.7,'#B7C7B9')
        txt(X,21,t['title'],'B',9.5,grey)
        txt(W-X-98,21,'Turno libre','R',9,grey)
        txt(W-X-44,21,f'{n:02d}   /   {len(pages):02d}','B',10,pine)
        c.showPage()
    c.save()
    for a,b in alias.items():anchors[a]=anchors[b]
    return anchors,n
bonus={}
refuerzo_tai=data(D/'refuerzo-tai.json')['temas']
refuerzo_propio=data(D/'refuerzo-propio.json')
for f in D.glob('*.txt'):
    for part in re.split(r'(?m)^@',read(f))[1:]:
        name,*rows=part.strip().splitlines();assert name not in bonus,name
        bonus[name]=[x.strip() for x in rows if x.strip()]
maps={}
contents={}
for file in sorted(D.glob('[GI]*-*.json')):
    key=file.stem
    if sys.argv[1:] and key not in sys.argv[1:]:continue
    items=[];alias={};contents[key]=[]
    t=data(file)
    compose(t)
    maps[key],n=render(t)
    print(key,n,flush=True)
if not sys.argv[1:]:
    links=data(D/'enlaces.json')
    pages={}
    for qid,location in links.items():
        topic,anchor=location.split('/')
        pages[qid]=maps[topic][anchor]
    for topic,anchors in maps.items():
        for qid, page in anchors.items():
            if qid.startswith('tai-'):
                assert qid not in pages,qid
                pages[qid]=page
        if topic=='III-5':continue
        for g in range(5):
            for i in range(5):
                ix=6 if (topic,g,i)==('III-3',0,4) else i
                qid=f'repaso1-{topic}-{g}-{i}'
                pages.setdefault(qid,anchors[f's{g+1}p{ix}'])
    js=ROOT/'revision.js'
    prefix=re.split(r'  (?:contents|pages): ',read(js))[0]
    prefix+='  contents: '+json.dumps(contents,ensure_ascii=False,indent=2)+',\n'
    js.write_text(prefix+'  pages: '+json.dumps(pages,indent=2,ensure_ascii=False)+'\n};\n\nfunction studyPage(q) {\n  return window.studyReview.pages[q.pair || q.id];\n}\n',encoding='utf8')

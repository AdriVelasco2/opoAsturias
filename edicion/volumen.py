"""Agrupa los temas y el articulado con numeración continua e índice enlazado."""
from cuaderno import stroke, picture
from pathlib import Path
from io import BytesIO
from json import loads
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from zipfile import ZipFile, ZIP_DEFLATED

D=Path(__file__).resolve().parent
root=D.parent
target=root/'output/pdf'
target.mkdir(exist_ok=True,parents=True)
def _font_path(win_name, linux_candidates):
    win = Path('C:/Windows/Fonts') / (win_name + '.ttf')
    if win.exists():
        return str(win)
    for cand in linux_candidates:
        if Path(cand).exists():
            return cand
    raise FileNotFoundError(f'No se encontró fuente para {win_name}')

for font, win_name, linux_cands in [
    ('B', 'calibrib', ['/usr/share/fonts/truetype/ibm-plex/IBMPlexSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']),
    ('S', 'segoeprb', ['/usr/share/fonts/truetype/ibm-plex/IBMPlexSans-SemiBold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']),
    ('R', 'calibri', ['/usr/share/fonts/truetype/ibm-plex/IBMPlexSans-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']),
]:
    fm.registerFont(TTFont(font, _font_path(win_name, linux_cands)))
nav=loads((root/'revision.js').read_text('utf8').split('  contents: ')[1].split(',\n  pages: ')[0])
topics=sorted(nav,key=lambda k: (['G','I','II','III'].index(k.split('-')[0]),int(k.split('-')[1])))
docs={};ranges={};lookup={};names={}
for k in topics:
    docs[k]=PdfReader(root/('III-5-identidades.pdf' if k=='III-5' else 'temas/'+k+'.pdf'))
    t=loads((D/(k+'.json')).read_text('utf8'))
    names[k]=t['title']
    laws=[s for s,p in t['body'] if p[0].startswith('!Lectura') or s.startswith('Aplicación al sector público')]
    ranges[k]=min([n-1 for s,n in nav[k] if s in laws] or [len(docs[k].pages)])
plan=[]
for appendix in (False,True):
    for k in topics:
        cut=ranges[k];stop=len(docs[k].pages)
        for i in (range(cut,stop) if appendix else range(cut)):
            lookup[k,i]=len(plan)+1
            plan.append((k,i))
W,H=A4
pine='#322747';clay='#27625B'
def text(x,y,s,font='R',size=11,co=pine):
    c.setFillColor(HexColor(co));c.setFont(font,size);c.drawString(x,y,s)
def band(x,y,w,h,co):
    c.setFillColor(HexColor(co));c.rect(x,y,w,h,fill=1,stroke=0)
buf=BytesIO();c=Canvas(buf,pagesize=A4,invariant=1)
text(44,799,'OPOASTURIAS     /     TURNO LIBRE      •      GRUPO B','B',10,clay)
picture(c,410,806,141)
stroke(c,44,761,338,10)
text(44,763,'Cuerpo Técnico de Informática','S',19)
text(44,740,'Principado de Asturias     /     Temario de estudio     /     Diciembre de 2026','R',12)
text(44,713,'Elige una página para abrir el tema o su selección de artículos. El número central del pie vuelve al índice.','R',10.7)
text(44,690,'PROGRAMA','B',9,clay);text(420,690,'ESTUDIO','B',9,clay);text(491,690,'ARTICULADO','B',9,clay)
links=[]
y=682
for j,k in enumerate(topics):
    if k.endswith('-1'):
        label={'G':'Parte general','I':'I    Tecnología básica','II':'II    Desarrollo de sistemas','III':'III    Sistemas y comunicaciones'}[k.split('-')[0]]
        band(43,y-18,509,18,pine);text(51,y-12.5,label,'B',10.5,'#FFFFFF');y-=19
    if j%2==0:band(43,y-18.7,509,18.7,'#F1F5EF')
    text(51,y-13,k,'B',10.3,clay)
    text(94,y-13,names[k],'R',11.1,'#243733')
    start=lookup[k,0];ref=lookup.get((k,ranges[k]))
    text(432,y-13,str(start+1),'B',10.8)
    text(511,y-13,str(ref+1) if ref else '—','B',10.8)
    links.append(((44,y-18,478,y),start))
    if ref:links.append(((481,y-18,550,y),ref))
    y-=18.7
assert y>64
text(44,51,f'Desarrollo y ejemplos    2 – {sum(ranges.values())+1}            Articulado de consulta    {sum(ranges.values())+2} – {len(plan)+1}','B',10,clay)
text(44,32,'Los ejemplos resueltos se incluyen con la teoría. Las fuentes y los tests están disponibles en la web.','R',10)
c.showPage();c.save()
w=PdfWriter()
w.add_metadata({'/Title':'Informática · Asturias · Grupo B · Temario de turno libre','/Author':'OpoAsturias'})
w.add_page(PdfReader(buf).pages[0])
top=w.add_outline_item(title='Índice general',page_number=0)
for num,(k,i) in enumerate(plan,1):
    page=w.add_page(docs[k].pages[i])
    # La numeración exterior conserva la referencia al cuaderno de cada tema.
    stamp=BytesIO();c=Canvas(stamp,pagesize=A4,invariant=1)
    text(322,21,'Índice    /    '+str(num+1),'B',9,clay);c.showPage();c.save()
    page.merge_page(PdfReader(stamp).pages[0])
    page.compress_content_streams()
    w.add_annotation(num,Link(rect=(305,13,408,35),target_page_index=0))
    if num in [1,sum(ranges.values())+1]:
        group=w.add_outline_item(title='Desarrollo y ejemplos' if num==1 else 'Articulado de consulta',page_number=num)
    if i==0 or i==ranges[k]:
        topic=w.add_outline_item(title=k+'   '+names[k],page_number=num,parent=group,is_open=False)
    for section,p in nav[k]:
        if i+1==p:w.add_outline_item(title=section,page_number=num,parent=topic)
for rect,index in links:w.add_annotation(0,Link(rect=rect,target_page_index=index))
try:
    w.compress_identical_objects(remove_duplicates=True,remove_unreferenced=True)
except TypeError:
    w.compress_identical_objects(remove_identicals=True,remove_orphans=True)
w.write(target/'Temario-Grupo-B.pdf')
with ZipFile(target/'Temas-por-separado.zip','w',compression=ZIP_DEFLATED) as z:
    for k in topics:
        f=root/('III-5-identidades.pdf' if k=='III-5' else 'temas/'+k+'.pdf')
        z.write(f,k+' - '+names[k]+'.pdf')
if not (D/'temas/I-1.html').exists():
    sample=PdfWriter()
    sample.append(docs['I-1'],pages=(0,3),import_outline=False)
    sample.add_metadata({'/Title':'I-1 · Bullet RPG'})
    sample.write(target/'muestras-I-1/I-1-bullet-rpg.pdf')
print('Desarrollo',sum(ranges.values()),'Total',len(plan)+1)

# láminas: una imagen por tema y una por sección, recortadas de las fuentes de la propia web
import json,os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
D=json.load(open('data.json',encoding='utf-8')); DM={d['id']:d for d in D['docs']}
def src(i): return DM[i]['imgs'][0]['f'] if i in DM else i
def crop(f,W,H,cx=.5,cy=.5,z=1,box=None):
    im=Image.open(f).convert('RGB')
    if box: w,h=im.size; im=im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
    w,h=im.size; r=min(w/W,h/H)/z; cw,ch=W*r,H*r; x=max(0,min(w-cw,cx*w-cw/2)); y=max(0,min(h-ch,cy*h-ch/2))
    return im.crop((int(x),int(y),int(x+cw),int(y+ch))).resize((W,H),Image.LANCZOS)
def tira(fs,W,H,cs):
    o=Image.new('RGB',(W,H)); n=len(fs); w=W//n
    for j,f in enumerate(fs): c=cs[j]; o.paste(crop(f,w,H,c[0],c[1],c[2] if len(c)>2 else 1),(j*w,0))
    return o
T={1:('A01',.45,.35),2:('A94',.5,.5),3:('A68',.5,.6),4:('B26',.5,.6),5:('B61',.5,.45),6:('B41',.5,.45),7:('B69',.5,.62),8:('C67',.55,.5),9:('C71',.5,.36),10:('img/f-h108-bombardeo-de-guernica.webp',.5,.5),11:('C88',.5,.33)}
W,H=1200,750
for n,(i,x,y) in T.items(): crop(src(i),W,H,x,y).save(f'img/lam/t{n}.webp',quality=76,method=6)
P=lambda s:next(p['img'] for p in D['people'] if p['nombre'].startswith(s) and os.path.exists(p.get('img') or ''))
tira([P(x) for x in('Adolfo Suárez','Santiago Carrillo','Josep Tarradellas','Leopoldo Calvo')],W,H,[(.45,.4),(.55,.45),(.5,.4),(.48,.4)]).save('img/lam/t12.webp',quality=76)
tira([P(x) for x in('Felipe González','José María Aznar','José Luis Rodríguez Zapatero','Mariano Rajoy')],W,H,[(.45,.4),(.45,.4),(.5,.4),(.5,.4)]).save('img/lam/t13.webp',quality=76)
crop('img/f-h130-ingreso-en-la-cee.webp',960,600,.5,.5).save('img/lam/t14.webp',quality=78)
tira([P(x) for x in('Javier Solana','Francisco Fernández Ordóñez','Josep Borrell')],W,H,[(.48,.4),(.48,.4),(.5,.3)]).save('img/lam/t15.webp',quality=76)
S={'textos':('B27',.5,.5),'fuentes':('B60',.5,.45),'radar':('C68',.5,.5),'simulacro':('A97',.5,.45),'examenes':('B63',.5,.5),'taller':('A80',.45,.5),'juegos':('B83',.5,.45),'clasif':('A26',.55,.4),'estudio':('A83',.5,.3),'anyo':('A45',.5,.5)}
for n,(i,x,y) in S.items(): crop(src(i),1100,460,x,y).save(f'img/lam/s-{n}.webp',quality=76,method=6)
tira([P(x) for x in('Isabel I de Castilla','Carlos I','Teresa de Jesús','Diego Velázquez','Mariana Pineda','Isabel II','Concepción Arenal')],1106,460,[(.5,.4)]*7).save('img/lam/s-personajes.webp',quality=78)
print(sum(os.path.getsize('img/lam/'+f) for f in os.listdir('img/lam'))//1024,'KB')

import sys, re, json
sys.path.insert(0,'tmp')
from smokemock import lay
from PIL import Image, ImageDraw
txt=open('/tmp/wreck-smoke.txt').read().strip()
S=json.loads(re.sub(r'(\w+):',r'"\1":',txt))
over=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
for k,v in over.items(): S[k]=v
tiles=[]
box=(520,150,900,430)
for f in (10238,10310,10370):
    j=Image.open(f's47/b14/f{f}.png')
    m,al=lay(S,j,f)
    c=m.crop(box).resize((760,560),Image.LANCZOS); ImageDraw.Draw(c).text((4,4),f'MOCK {f}',fill=(255,255,0)); tiles.append(c)
r=Image.open('s47/k8/f10310.png').convert('RGB').crop(box).resize((760,560),Image.LANCZOS); ImageDraw.Draw(r).text((4,4),'RENDER k8 10310 (old numbers)',fill=(255,255,0)); tiles.append(r)
s=Image.new('RGB',(1520,1120))
for i,t in enumerate(tiles): s.paste(t,((i%2)*760,(i//2)*560))
s.save(sys.argv[2] if len(sys.argv)>2 else 'tmp/smoketry.png')

import sys, re, json
sys.path.insert(0,'tmp')
from smokemock import lay
from PIL import Image, ImageDraw
S0=json.loads(re.sub(r'(\w+):',r'"\1":',open('/tmp/wreck-smoke.txt').read().strip()))
vars_=json.loads(sys.argv[1]); f=int(sys.argv[2]) if len(sys.argv)>2 else 10310
box=(540,150,860,410)
tiles=[]
for i,o in enumerate(vars_):
    S=dict(S0); S.update(o)
    for ff in (10238,10370):
        m,al=lay(S,Image.open(f's47/b14/f{ff}.png'),ff)
        c=m.crop(box).resize((640,520),Image.LANCZOS); ImageDraw.Draw(c).text((4,4),f'MOCK v{i} {ff}',fill=(255,255,0)); tiles.append(c)
s=Image.new('RGB',(1280,520*len(vars_)))
for i,t in enumerate(tiles): s.paste(t,((i%2)*640,(i//2)*520))
s.save('tmp/smokevar.png')

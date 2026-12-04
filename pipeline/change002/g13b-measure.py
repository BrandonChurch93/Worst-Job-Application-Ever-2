import json, re, sys, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 10)
def words(im):
    a=np.asarray(im.convert('RGB')).astype(float)
    return (0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2])<150
def gaps(clean, l, t, r, b):
    k=words(clean); H,W=k.shape; l=int(round(l)); r=int(round(r)); T=int(round(t)); B=int(round(b))
    above=[y for y in range(T-1,-1,-1) if k[y,l:r].any()]
    below=[y for y in range(B,H) if k[y,l:r].any()]
    inside=[y for y in range(T,B) if k[y,l:r].any()]
    return dict(above=(T-above[0]-1) if above else None, below=(below[0]-B) if below else None, inside=(inside[0],inside[-1]) if inside else None)
R='/tmp/g11wt/'; OUT='/tmp/sess/G13b/'
kept=json.load(open(R+'pipeline/change002/shell-film-captions.json'))
car=[c for c in kept['captions'] if c['page']=='marketing']
tiles=[]
print('what | panel x | panel y | words above px | words below px | words under the panel (rows)')
for c in car:
    bare=Image.open(R+f"out/work/stills/g13b-f{c['first']:04d}-hd-draft.png").convert('RGB')
    if bare.size!=(1920,1080): bare=bare.resize((1920,1080), Image.LANCZOS)
    ov=Image.open(R+c['file']).convert('RGBA')
    x,y,w,h=c['panel']['box']
    g=gaps(bare,x,y,x+w,y+h)
    full=bare.convert('RGBA'); full.alpha_composite(ov); full=full.convert('RGB')
    line='1' if c['key'].startswith('marketing') else '9'
    name=f"FILM line {line} phrase {c['phrase']}, frame {c['first']}, {('scroll %.0f' % c['scroll']) if 'scroll' in c else 'said through the page turn'}"
    print(name, '|', x, x+w, '|', y, y+h, '|', g['above'], '|', g['below'], '|', g['inside'], '|', c['words'])
    tiles.append((name, f"lower edge {c['lowerEdgeY']}: above {g['above']}, below {g['below']}, under {g['inside'] or 'none'}", full, 1, (x,y,x+w,y+h)))
    full.save(OUT+f"film-f{c['first']}.png")
log=open('/tmp/job.log').read()
for s in ('1920x1080','960x540'):
    f=1 if s=='1920x1080' else 0.5
    for wh in ('top','half','foot','rej'):
        name=f'{s}-{wh}'
        capf=OUT+name+'-cap0.png'; cleanf=OUT+name+'-clean.png'
        if not os.path.exists(cleanf): print(name,'NO PICTURE'); continue
        clean=Image.open(cleanf).convert('RGB'); cap=Image.open(capf).convert('RGB')
        m=re.search(re.escape(name)+r' picture 0 .*?"box":\[([\d.]+),([\d.]+),([\d.]+),([\d.]+)\].*?"words":"([^"]*)"', log)
        label=f"LIVE {s} {'foot, rejected' if wh=='rej' else wh}"
        if m and wh!='rej':
            l,t,r,b=[float(v) for v in m.groups()[:4]]
            A=np.asarray(cap).astype(int); C=np.asarray(clean).astype(int)
            df=(np.abs(A-C).sum(axis=2)>25)[int(t)+3:int(b)-3,:]; cols=np.nonzero(df.mean(axis=0)>0.5)[0]
            ok=df.mean(axis=0)>0.5; c0=int(960*f)
            if ok[c0]:
                a=c0
                while a>0 and ok[a-1]: a-=1
                z=c0
                while z<len(ok)-1 and ok[z+1]: z+=1
                l,r=a,z+1
            g=gaps(clean,l,t,r,b)
            print(label,'|',l,r,'|',t,b,'|',g['above'],'|',g['below'],'|',g['inside'],'|',m.group(5))
            tiles.append((label, f"panel y {t:.0f} to {b:.0f}: above {g['above']}, below {g['below']}, under {g['inside'] or 'none'}", cap, f, (l,t,r,b)))
        else:
            k=words(clean); H,W=k.shape
            # the widest kept careers panel, at the low place, drawn as a box: no caption is said here
            l,r=766.5*f,1153.4*f; t,b=982*f,1044*f
            g=gaps(clean,l,t,r,b)
            rows=[y for y in range(int(990*f)+2,H) if k[y,int(289*f):int(1030*f)].any()]
            print(label,'| box drawn',l,r,'|',t,b,'|',g['above'],'|',g['below'],'|',g['inside'],'| left words rows under the hairline', rows[0] if rows else None, rows[-1] if rows else None)
            xs=[x for x in range(int(289*f),int(1100*f)) if k[int(1040*f):H,x].any()]
            print('   closing line words: x', xs[0] if xs else None, 'to', xs[-1] if xs else None, 'first row', next((y for y in range(int(1040*f),H) if k[y,int(289*f):int(1100*f)].any()), None))
            tiles.append((label, f"box of the widest panel drawn at {t:.0f} to {b:.0f}: below {g['below']}, above {g['above']}", clean, f, (l,t,r,b)))
TW=453; TH=100; LH=28; COLS=6
rows=(len(tiles)+COLS-1)//COLS
S=Image.new('RGB',(COLS*(TW+4),rows*(TH+LH+2)),(250,250,250)); d=ImageDraw.Draw(S)
for i,(n1,n2,im,f,box) in enumerate(tiles):
    cx=(i%COLS)*(TW+4); cy=(i//COLS)*(TH+LH+2)
    crop=im.crop((int(280*f),int(780*f),int(1640*f),int(1080*f))).resize((TW,TH), Image.LANCZOS)
    d.rectangle([cx,cy,cx+TW-1,cy+LH-1], fill=(40,40,40))
    d.text((cx+3,cy+2), n1, font=FB, fill=(255,255,255)); d.text((cx+3,cy+14), n2, font=F, fill=(255,255,255))
    S.paste(crop,(cx,cy+LH))
    k=TW/(1360*f); l,t,r,b=box
    d.rectangle([cx+(l-280*f)*k, cy+LH+(t-780*f)*k, cx+(r-280*f)*k, cy+LH+(b-780*f)*k], outline=(220,0,0))
S.save(OUT+'order-g13b.png'); print(S.size, S.size[0]*S.size[1])

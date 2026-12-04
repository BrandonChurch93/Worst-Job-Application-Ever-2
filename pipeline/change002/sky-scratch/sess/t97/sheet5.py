from PIL import Image, ImageDraw, ImageFont
import json, glob, sys
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
before=json.load(open(J+'out/work/captions-before/before.json'))['captions']
after=json.load(open(sys.argv[1]))['captions']
def lay(fr,caps):
    g=glob.glob(K+f'z[jkd]*-f{fr}.png'); assert len(g)==1
    im=Image.open(g[0]).convert('RGBA'); c=[x for x in caps if x['first']<=fr<=x['last']]; assert len(c)<=1
    if not c: return im.convert('RGB'),'no panel',''
    im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA')); return im.convert('RGB'),'shown %d to %d'%(c[0]['first'],c[0]['last']),'"%s"'%c[0]['words']
rows=[(13500,35),(13540,35),(13567,35)]
CW,CH,LH,X=720,150,30,120
s=Image.new('RGB',(2*CW,18+len(rows)*(CH+LH)),(18,18,18)); d=ImageDraw.Draw(s)
hd=sys.argv[2]
assert d.textlength(hd,font=f)<2*CW-8,d.textlength(hd,font=f); d.text((4,2),hd,font=f,fill=(235,235,235))
for r,(fr,y) in enumerate(rows):
    y0=18+r*(CH+LH)
    for k,(name,caps) in enumerate([('BEFORE (tonight)',before),('AFTER (tonight\'s cuts, heard starts)',after)]):
        im,l,w=lay(fr,caps)
        s.paste(im.crop((X,y,X+CW,y+CH)),(k*CW,y0+LH)); t=f'{name}, frame {fr}: {l}'
        assert d.textlength(t,font=fb)<CW-8,(t,d.textlength(t,font=fb))
        d.text((k*CW+4,y0+1),t,font=fb if k else f,fill=(255,255,255))
        assert d.textlength(w,font=f)<CW-6,(w,d.textlength(w,font=f)); d.text((k*CW+4,y0+15),w,font=f,fill=(200,220,255))
        if k: d.line([(k*CW,y0),(k*CW,y0+CH+LH)],fill=(90,90,90))
s.save(sys.argv[3]); print(s.size,s.size[0]*s.size[1]/1e6)

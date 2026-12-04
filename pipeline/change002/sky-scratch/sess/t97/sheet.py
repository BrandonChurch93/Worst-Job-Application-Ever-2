from PIL import Image, ImageDraw, ImageFont
import json, glob, sys
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
f10=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
before=json.load(open(J+'out/work/captions-before/before.json'))['captions']
after=json.load(open('/tmp/sess/t97/kept960-tonight-holes.json'))['captions']
def still(fr):
    g=glob.glob(K+f'zj*-f{fr}.png'); assert len(g)==1,(fr,g); return Image.open(g[0]).convert('RGBA')
def lay(fr,caps):
    im=still(fr); c=[x for x in caps if x['first']<=fr<=x['last']]
    if c:
        im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA')); return im.convert('RGB'), 'panel shown %d to %d'%(c[0]['first'],c[0]['last']), '"%s"'%c[0]['words']
    return im.convert('RGB'),'no panel on this frame',''
rows=[(120,(185,380)),(3300,(185,380)),(7000,(185,295)),(12140,(185,0)),(13500,(185,25))]
CW,CH,LH=590,160,30
s=Image.new('RGB',(2*CW,18+len(rows)*(CH+LH)),(18,18,18)); d=ImageDraw.Draw(s)
hd='CAPTIONS DRAFT. Stills: tip a4eee659 + overlay seven-and-wait, 960x540, draft tier, full assets, one fresh session, ascending. Crops 590x160 px at real size. Frames of 13,924 (tonight).'
assert d.textlength(hd,font=f)<2*CW-8, d.textlength(hd,font=f)
d.text((5,2),hd,font=f,fill=(235,235,235))
for r,(fr,(x,y)) in enumerate(rows):
    for c,(caps,name) in enumerate([(before,'BEFORE (tonight, tool of the tip)'),(after,'AFTER (the one piece, draft)')]):
        im,l,wd=lay(fr,caps); y0=18+r*(CH+LH)
        s.paste(im.crop((x,y,x+CW,y+CH)),(c*CW,y0+LH))
        d.text((c*CW+5,y0+1),f'{name}, frame {fr}: {l}',font=fb if c else f,fill=(255,255,255))
        fw=f if d.textlength(wd,font=f)<CW-10 else f10
        assert d.textlength(wd,font=fw)<CW-8 and d.textlength(f'{name}, frame {fr}: {l}',font=fb)<CW-8
        d.text((c*CW+5,y0+15),wd,font=fw,fill=(200,220,255))
    d.line([(CW,18+r*(CH+LH)),(CW,18+(r+1)*(CH+LH))],fill=(90,90,90))
out='/tmp/sess/z46-captions-one-piece.png'; s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3))

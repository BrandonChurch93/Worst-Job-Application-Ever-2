from PIL import Image, ImageDraw, ImageFont
import json, glob
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
after=json.load(open('/tmp/sess/t97/kept960-tonight-holes.json'))['captions']
rows=[8105,8106,8170]; H=170; LH=18
s=Image.new('RGB',(960,18+len(rows)*(H+LH)),(18,18,18)); d=ImageDraw.Draw(s)
hd='THE FOOT OF THE FRAME, y 370 to 540 of 960x540, real size. Tip a4eee659 + overlay + the piece (draft); draft tier, full assets, fresh session, ascending.'
assert d.textlength(hd,font=f)<952; d.text((4,2),hd,font=f,fill=(235,235,235))
for r,fr in enumerate(rows):
    g=glob.glob(K+f'zj*-f{fr}.png'); assert len(g)==1
    im=Image.open(g[0]).convert('RGBA'); c=[x for x in after if x['first']<=fr<=x['last']]
    l='no panel on this frame'
    if c: im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA')); l='panel "%s", shown %d to %d'%(c[0]['words'],c[0]['first'],c[0]['last'])
    y0=18+r*(H+LH); d.text((4,y0+2),f'played frame {fr} of 13,924 (tonight): {l}',font=f,fill=(255,255,255)); s.paste(im.convert('RGB').crop((0,370,960,540)),(0,y0+LH))
s.save('/tmp/sess/z48-three-feet.png'); print(s.size,s.size[0]*s.size[1]/1e6)

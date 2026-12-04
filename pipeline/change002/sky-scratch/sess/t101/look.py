from PIL import Image, ImageDraw, ImageFont
import json, glob, sys
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
after=json.load(open(J+'pipeline/change002/shell-film-captions-960x540.json'))['captions']
frames=[int(x) for x in sys.argv[2:]]
s=Image.new('RGB',(960*len(frames)//1,540+16),(18,18,18)); d=ImageDraw.Draw(s)
for i,fr in enumerate(frames):
    g=glob.glob(K+f'zm*-f{fr}.png'); assert len(g)==1
    im=Image.open(g[0]).convert('RGBA'); c=[x for x in after if x['first']<=fr<=x['last']]; assert len(c)==1,(fr,len(c))
    im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA'))
    s.paste(im.convert('RGB'),(960*i,16)); d.text((960*i+4,1),f"frame {fr}: {c[0]['words']} ({c[0]['first']} to {c[0]['last']})",font=f,fill=(255,255,255))
s=s.resize((s.size[0]*2//3,s.size[1]*2//3)) if len(frames)>2 else s
s.save(sys.argv[1]); print(s.size)

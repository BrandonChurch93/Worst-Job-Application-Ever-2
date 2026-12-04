from PIL import Image, ImageDraw, ImageFont
import json, glob, sys
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
after=json.load(open(sys.argv[2]))['captions']
tag=sys.argv[3]; frames=[int(x) for x in sys.argv[4:]]
for fr in frames:
    g=glob.glob(K+f'{tag}*-f{fr}.png'); assert len(g)==1,(fr,g)
    im=Image.open(g[0]).convert('RGBA'); c=[x for x in after if x['first']<=fr<=x['last']]
    lab=f"frame {fr}: no panel"
    if c:
        assert len(c)==1,(fr,len(c))
        im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA')); lab=f"frame {fr}: {c[0]['words']} ({c[0]['first']} to {c[0]['last']})"
    s=Image.new('RGB',(960,556),(18,18,18)); s.paste(im.convert('RGB'),(0,16)); ImageDraw.Draw(s).text((4,1),lab,font=f,fill=(255,255,255))
    s.save(f'{sys.argv[1]}-f{fr}.png')
print('done',len(frames))

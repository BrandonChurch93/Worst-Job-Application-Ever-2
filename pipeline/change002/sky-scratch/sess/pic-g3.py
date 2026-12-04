from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
R='/home/user/workspace/wjae/out/work/'
box=(160,170,800,540); w,h=box[2]-box[0],box[3]-box[1]; L=18
im=Image.new('RGB',(2*w,2*(h+L)),(20,20,20)); d=ImageDraw.Draw(im)
caps={1380:'008-step1.firstName.0-0.png',1500:'011-step1.firstName.0-3.png'}
for j,(name,dirn) in enumerate([('BEFORE (edge 1044)','captions-960x540'),('AFTER (edge 644)','captions-g3new')]):
    for i,fr in enumerate([1380,1500]):
        a=Image.open(f'/tmp/sess/H/g3-film/s1380n4-f{fr}.png').convert('RGBA'); c=Image.open(R+dirn+'/'+caps[fr]).convert('RGBA')
        a.alpha_composite(c); x=i*w; y=j*(h+L)
        d.text((x+4,y+3),f'{name}, frame {fr} ({fr/60:.1f} s), 960x540 crop x 160-800, y 170-540, real size',fill=(235,235,235),font=f)
        im.paste(a.convert('RGB').crop(box),(x,y+L))
im.save('/tmp/sess/H/order-g3.png'); print(im.size, im.size[0]*im.size[1])

import sys
from PIL import Image, ImageDraw, ImageFont
above, low, out = sys.argv[1], sys.argv[2], sys.argv[3]
# crop boxes in page px (1920 wide): approved picture and my tile
ap = tuple(int(v) for v in sys.argv[4].split(',')); mp = tuple(int(v) for v in sys.argv[5].split(',')); mf = int(sys.argv[6])
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
W=Image.new('RGB',(1280,860),(0,0,0)); d=ImageDraw.Draw(W)
def tag(x,y,t):
    w=d.textlength(t,font=font); d.rectangle((x,y,x+w+8,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font,fill=(255,255,255))
rows={8184:'hit1',9063:'among-hits',8260:'slam (wide)',9400:'beams-wide',9530:'volley-hits',9160:'change',8030:'strafe-pane'}
top=[('a',8184),('a',8260),('a',9160),('a',9400),('a',9530),('l',9530)]
for i,(k,f) in enumerate(top):
    x,y=(i%3)*427,(i//3)*240
    W.paste(Image.open(f'{above if k=="a" else low}/f{f}.png').resize((426,240),Image.LANCZOS),(x,y))
    tag(x+2,y+220,f'from above  film frame {f}' if k=='a' else f'film frame {f}  camera row "{rows[f]}"')
for i,f in enumerate([8260,9063,9160,9400]):
    x,y=i*320,480
    W.paste(Image.open(f'{low}/f{f}.png').resize((320,180),Image.LANCZOS),(x,y)); tag(x+2,y+160,f'{f} camera row "{rows[f]}"')
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB')
s=A.size[0]/1920
W.paste(A.crop(tuple(int(v*s) for v in ap)).resize((640,200),Image.LANCZOS),(0,660)); tag(2,840,'APPROVED picture (after the cannon), same scale')
M=Image.open(f'{above}/f{mf}.png'); s=M.size[0]/1920
W.paste(M.crop(tuple(int(v*s) for v in mp)).resize((640,200),Image.LANCZOS),(640,660)); tag(642,840,f'MINE from above, film frame {mf}, same scale')
W.save(out); print(W.size, W.size[0]*W.size[1]/1e6)

import sys
from PIL import Image
src=sys.argv[1]; out=sys.argv[2]
a=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB')
m=Image.open(src).convert('RGB')
ca=a.crop((1090,430,1570,670)).resize((720,360),Image.LANCZOS)
sm=m.size[0]/1920
box=(380,560,620,1040)
cm=m.crop(tuple(int(v*sm) for v in box)).rotate(90,expand=True).resize((720,360),Image.LANCZOS)
o=Image.new('RGB',(720,724),'black'); o.paste(ca,(0,0)); o.paste(cm,(0,364)); o.save(out)

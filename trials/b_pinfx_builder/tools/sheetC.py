from PIL import Image
import json,sys
b='/home/user/workspace/pin741/out/work/pinfx/'
A,B=sys.argv[1],sys.argv[2]
fs=[int(x) for x in sys.argv[3:]]
for f in fs:
    j=json.load(open(b+B+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-370),1920-740); y0=min(max(0,y-200),1080-560)
    W=Image.new('RGB',(1480,560))
    try: W.paste(Image.open(b+A+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+740,y0+560)),(0,0))
    except Exception as e: pass
    W.paste(Image.open(b+B+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+740,y0+560)),(740,0))
    W.save('/home/user/workspace/tmp/c_%d.png'%f)

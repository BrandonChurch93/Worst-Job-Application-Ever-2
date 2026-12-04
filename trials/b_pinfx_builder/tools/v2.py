import sys, json
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
n=sys.argv[1]; fs=[int(x) for x in sys.argv[2:]]
S=Image.new('RGB',(750*len(fs),720))
for i,f in enumerate(fs):
    j=json.load(open(P+n+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-400),1920-750); y0=min(max(0,y-500),1080-720)
    S.paste(Image.open(P+n+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+750,y0+720)),(i*750,0))
S.save('/home/user/workspace/tmp/v_%s.png'%n)

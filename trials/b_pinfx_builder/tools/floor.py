import sys, json, numpy as np
from PIL import Image
P='/home/user/workspace/pin741/out/work/pinfx/'
for n in sys.argv[1:]:
    for f in (6912,6914):
        try:
            j=json.load(open(P+n+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
            a=np.asarray(Image.open(P+n+'/%d.png'%f).convert('RGB')).astype(float)
            b=a[y-60:y+60, x-430:x-270].reshape(-1,3).mean(0)
            print(n,f,'floor left',tuple(int(v) for v in b))
        except Exception as e: pass

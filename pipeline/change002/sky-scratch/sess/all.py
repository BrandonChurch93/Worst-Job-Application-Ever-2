import sys,json,os,warnings
warnings.simplefilter('ignore')
from PIL import Image, ImageChops
d=sys.argv[1]; fr=json.load(open('/tmp/sess/frames.json'))[0]
for f in fr:
    a=f'{d}/s{fr[0]}n{len(fr)}-f{f}.png'; b=f'{d}/s{f}n1-f{f}.png'
    if not (os.path.exists(a) and os.path.exists(b)): print(f,'missing'); continue
    A=Image.open(a).convert('RGB'); B=Image.open(b).convert('RGB')
    df=ImageChops.difference(A,B).convert('L')
    h=df.histogram(); n=sum(h[1:]); mx=max((i for i,v in enumerate(h) if v),default=0)
    print(f, n, df.getbbox(), 'max', mx)

import numpy as np
from PIL import Image
d='pin741/out/work/pinfx/'
L=lambda n: np.asarray(Image.open(d+'al_%s/6914.png'%n).convert('RGB'),int)
off=L('off')
for n in ['on','fire','air','floor']:
    a=L(n); drop=(off-a).max(2)
    for (x0,x1,y0,y1) in [(254,306,147,206),(246,290,121,156)]:
        c=drop[y0:y1,x0:x1]
        print(n,'box',x0,y0,'px darker>8:',(c>8).sum(),'of',c.size,'mean drop %.1f'%c.mean(),'on',a[y0:y1,x0:x1].reshape(-1,3).mean(0).round(),'off',off[y0:y1,x0:x1].reshape(-1,3).mean(0).round())
    print(n,'whole: px darker>8',(drop>8).sum(),' >15',(drop>15).sum())

from PIL import Image
import numpy as np, os
from scipy import ndimage
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
def figure(a):
    # his figure: the white body and the black limbs joined to it, left of picture x 230
    white=(a.min(axis=2)>185)&((a.max(axis=2)-a.min(axis=2))<45)
    black=(a.max(axis=2)<42)
    white[:, 230:]=False; black[:, 230:]=False; white[:230]=False
    lab,n=ndimage.label(white)
    if n==0: return white, white
    big=np.argmax(ndimage.sum(white,lab,range(1,n+1)))+1
    body=lab==big
    lab2,_=ndimage.label(body|black)
    ids=np.unique(lab2[body]); fig=np.isin(lab2,ids[ids>0])
    return body, fig&~body
SKY=(slice(0,60),slice(0,300))
for f in (11668,11670,11672,11674,11676,11680,11687,11690,11704):
    w,n=L(f,'W6'),L(f,'N6'); d=np.abs(w-n).max(axis=2)
    bw,kw=figure(w); bn,kn=figure(n)
    s=f'{f}: whole picture differing {(d>0).sum()} (over 8 levels: {(d>8).sum()}) | sky box {(d[SKY]>0).sum()} | his white body with {bw.sum()} without {bn.sum()}, in one only {(bw^bn).sum()}, differing inside it {(d[bw&bn]>0).sum()} most {d[bw&bn].max() if (bw&bn).any() else 0} | black limbs with {kw.sum()} without {kn.sum()} in one only {(kw^kn).sum()}'
    if os.path.exists(f'/tmp/p197-{f}-V6.png'):
        v=L(f,'V6'); dv=np.abs(v-n).max(axis=2); s+=f' | drawn twice without: differing {(dv>0).sum()} most {dv.max()}'
    print(s)

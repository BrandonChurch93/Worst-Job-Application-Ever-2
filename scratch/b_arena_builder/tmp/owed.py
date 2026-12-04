# The owed line (critic 07:23Z, Builder 08:37Z): old wisps faded, new smoke OFF (tag Of, tree /tmp/smk) against the join cb4be3a6 (tag Jn, tree /tmp/pv15).
import sys, numpy as np
sys.path.insert(0,'/tmp')
from PIL import Image
from wzones import wzones
ld=lambda f,t: np.asarray(Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')).astype(int)
A,B=sys.argv[1],sys.argv[2]
tot={}
print('frame | face >0,>8,max | word >0 | housing >0,max | arrow >0 | letters >0,>8,max,of | words box >8,max | where housing')
for f in sys.argv[3:]:
    a,j=ld(f,A),ld(f,B); d=np.abs(a-j).max(axis=2); z=wzones(j,a)
    def c(k,over=0):
        return int((d[z[k]]>over).sum()) if k in z else -1
    def m(k): return int(d[z[k]].max()) if k in z and z[k].any() else 0
    x0,y0,x1,y1=z['box']; s=z['scale']; cx=(x0+x1)/2
    box=d[max(0,int(y0-300*s)):max(0,int(y0-250*s)), max(0,int(cx-110*s)):int(cx+110*s)]
    wh=''
    if c('housing')>0:
        ys,xs=np.nonzero((d>0)&z['housing']); wh=' '.join(f'({x},{y})' for x,y in list(zip(xs,ys))[:4])
    print(f"{f} | {c('face')},{c('face',8)},{m('face')} | {c('word')} | {c('housing')},{m('housing')} | {c('arrow')} | {c('letters')},{c('letters',8)},{m('letters')},{int(z['letters'].sum()) if 'letters' in z else -1} | {int((box>8).sum())},{int(box.max()) if box.size else 0} | {wh}")
    for k,v in (('face',c('face')),('face8',c('face',8)),('word',c('word')),('housing',c('housing')),('arrow',c('arrow')),('letters8',c('letters',8)),('box8',int((box>8).sum())),('boxmax',int(box.max()) if box.size else 0),('lettersmax',m('letters'))): tot[k]=max(tot.get(k,0),v)
print('LARGEST over these frames:',tot)

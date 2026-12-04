from PIL import Image, ImageDraw
import numpy as np, sys
from scipy import ndimage as nd
def run(dirn,tag,own,poly):
    A={o:np.asarray(Image.open(f'{dirn}/{tag}-f{o+566:06d}.png').convert('RGB')).astype(int) for o in own}
    med=np.median(np.stack(list(A.values())),axis=0)
    pm=Image.new('L',(960,540),0); ImageDraw.Draw(pm).polygon(poly,fill=255); stump=np.asarray(pm)>0
    dist=nd.distance_transform_edt(~stump); res=[]
    for o in own:
        a=A[o]; mv=np.abs(a-med).max(2)>40
        white=(a.min(2)>185)&(a.max(2)-a.min(2)<30); black=(a.max(2)<45)
        him=(white|black)&mv&~stump; him[:,620:]=False; him[470:,:]&=white[470:,:]
        lab,k=nd.label(him); sz=nd.sum(him,lab,range(1,k+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>400])
        d=np.where(keep,dist,1e9); j=np.unravel_index(np.argmin(d),d.shape)
        res.append((o,round(float(d[j])),(int(j[1]),int(j[0])),'white' if white[j] else 'black'))
    return res
if __name__=='__main__':
    own=[9054,9055,9056,9058,9061,9064,9067,9070,9073,9076,9079,9082,9086,9090]
    for r in run('sd971','W5',own,[(0,400),(40,383),(113,343),(118,400),(128,480),(132,520),(0,540)]): print('az -143',r)
    own2=list(range(9054,9091))
    for r in run('sd791','W4',own2,[(0,400),(43,383),(140,330),(153,335),(160,400),(166,480),(166,520),(0,540)]): print('az -135',r)

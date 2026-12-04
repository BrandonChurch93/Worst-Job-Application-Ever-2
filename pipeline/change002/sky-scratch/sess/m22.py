import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
def A(t,f): return np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
def broad(m,k=9): return nd.binary_opening(m, structure=np.ones((k,k),bool))
for f in (9562,9563):
    d=A('zhA',f)-A('zgN',f); add=d.max(2)
    over=add>8; br=broad(over)
    print(f,'whole picture: px over 8:',int(over.sum()),'in patches 9 px broad both ways:',int(br.sum()),'peak add',int(add.max()))
    lab,n=nd.label(br)
    for i,sl in enumerate(nd.find_objects(lab)):
        c=int((lab[sl]==i+1).sum())
        if c>=150: print('   patch x',sl[1].start,sl[1].stop,'y',sl[0].start,sl[0].stop,'px',c,'median add',int(np.median(add[sl][lab[sl]==i+1])),'peak',int(add[sl][lab[sl]==i+1].max()))
f=9562; d=A('zhA',f)-A('zgN',f); add=d.max(2); box=add[250:330,520:640]; over=box>8
br=broad(add>8)[250:330,520:640]
print('plates box 9562: px',box.size,'over 8:',round(100*over.mean(),1),'in 100; broad:',round(100*br.mean(),1),'in 100; peak add',int(box.max()),'per channel peak',d[250:330,520:640].reshape(-1,3).max(0),'median of px over 8',int(np.median(box[over])),'99th',int(np.percentile(box[over],99)))

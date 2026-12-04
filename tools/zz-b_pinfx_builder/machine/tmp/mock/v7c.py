import numpy as np
C=dict(deep=0.8,gaps=[],torn=[1.6,1.2,2.4],edge=0.35,white=0.0,rim=[0.05,0.16,1.3,1.75],smoke=[0.09,1.4,0.0,0.25,2.4],new=2,move=[0.15,0.45,0.3],leanShare=[0.8,1.0])
S1=[[-1.25,-0.25,0.35,0.13,0.25,0,1],[-0.98,-0.1,0.6,0.17,0.2,0,0.93],[-0.66,0.15,0.22,0.14,-0.15,0,1],[-0.38,-0.15,1.1,0.25,0.22,0,1],[-0.05,0.1,0.45,0.17,-0.2,0,0.93],[0.25,-0.1,0.2,0.14,0.1,0,1],[0.58,0.2,0.95,0.23,-0.2,0,0.94],[0.9,-0.05,0.5,0.17,0.15,0,1],[1.22,0.2,0.3,0.13,-0.2,0,1]]
K0=dict(lick=0.0,lickAcross=2.2,lickAlong=1.5,lickFrom=[0.5,0.85],thin=0.8,thinFrom=0.5,coreW=[0.25,0.7],coreH=[0.3,0.6],coreIn=[0.4,1.2],h0=0.12,h1=0.5,h2=0.42,fall=[0.25,0.9],h3=0.45)
def lum(a):
    l=a/255.0; l=np.where(l<=0.04045,l/12.92,((l+0.055)/1.055)**2.4); return l@np.array([0.2126,0.7152,0.0722])
box=(620,0,1300,520); out=[]
bgp='/home/user/workspace/fin/off_6912.png'
B=np.asarray(Image.open(bgp).convert('RGB').crop(box),float)
V=[('D grad core, licks 1.6',dict(K0,lick=1.6,lickFrom=[0.35,0.8],h3=0.45,coreW=[0.1,0.7],coreH=[0.1,0.8],thin=0.85,thinFrom=0.5)),('E as D, narrower, h1 .45, white root',dict(K0,lick=1.6,lickFrom=[0.35,0.8],h3=0.5,h1=0.45,coreW=[0.05,0.6],coreH=[0.05,0.7],thin=0.85,thinFrom=0.5,white=0.5))]
for label,k in V:
    Q=dict(P); Q.update(base); Q.update(C); Q['crown']=S1; Q['k2']=k; Q['white']=k.get('white',0.0)
    im=draw(Q,6912,bgp,959,538,222,box,6,0.5,0.3,0.0,0.0)
    A=im.astype(float); fire=(np.abs(A-B).max(2)>40)&(A[...,0]>150)&(A[...,0]-A[...,2]>60)
    r,g,b=A[...,0],A[...,1],A[...,2]; fl=lum(A)[fire]
    yel=fire&(r>230)&(g>170)&(b<140); red=fire&(r>150)&(g<95)&(b<50); pale=fire&(r>240)&(g>215)&(b>120); ora=fire&~yel&~red&~pale
    txt='%s fire %d yel %.2f ora %.2f red %.2f pale/100ora %.1f lum90 %.2f top10 %.2f'%(label,fire.sum(),yel.sum()/fire.sum(),ora.sum()/fire.sum(),red.sum()/fire.sum(),100*pale.sum()/max(ora.sum(),1),np.percentile(fl,90),fl[fl>=np.percentile(fl,90)].mean())
    print(txt); pil=Image.fromarray(im); ImageDraw.Draw(pil).text((4,4),txt,fill=(255,255,255)); out.append(pil)
sh=Image.new('RGB',(680*len(out),520))
for i,im in enumerate(out): sh.paste(im,(i*680,0))
sh.save('v7c.png'); print(sh.size)

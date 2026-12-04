import numpy as np
C=dict(deep=0.8,gaps=[],torn=[1.6,1.2,2.4],edge=0.35,white=0.5,rim=[0.05,0.16,1.45,1.9],smoke=[0.09,1.4,0.0,0.25,2.4],move=[0.15,0.45,0.3],leanShare=[0.8,1.0])
S1=[[-1.38,-0.25,0.35,0.13,0.25,0,1],[-0.98,-0.1,0.6,0.17,0.2,0,0.93],[-0.66,0.15,0.22,0.14,-0.15,0,1],[-0.38,-0.15,1.1,0.25,0.22,0,1],[-0.05,0.1,0.45,0.17,-0.2,0,0.93],[0.25,-0.1,0.2,0.14,0.1,0,1],[0.58,0.2,0.95,0.23,-0.2,0,0.94],[0.9,-0.05,0.5,0.17,0.15,0,1],[1.45,0.2,0.3,0.13,-0.2,0,1]]
S2=[[-1.22,-0.25,0.35,0.15,0.25,0,1],[-0.95,-0.1,0.6,0.19,0.2,0,0.93],[-0.66,0.15,0.3,0.16,-0.15,0,1],[-0.38,-0.15,0.85,0.3,0.22,0,1],[-0.05,0.1,0.45,0.19,-0.2,0,0.93],[0.25,-0.1,0.28,0.16,0.1,0,1],[0.58,0.2,0.75,0.28,-0.2,0,0.94],[0.9,-0.05,0.5,0.19,0.15,0,1],[1.25,0.2,0.32,0.15,-0.2,0,1]]
K0=dict(lick=1.6,lickAcross=3.2,lickAlong=1.8,lickFrom=[0.25,0.7],thin=0.85,thinFrom=0.5,coreW=[0.05,0.6],coreH=[0.05,0.7],coreIn=[0.4,1.2],h0=0.12,h1=0.45,h2=0.42,fall=[0.25,0.9],h3=0.5)
K3a=dict(fine=22.0,fineAmp=1.2,mid=13.0,midAmp=1.0,gap=3.0,gapAt=[0.5,0.6,0.68,0.8],fork=3.0,forkFrom=0.4,forkW=0.3,edge=0.7,soft=1.6,rim=[0.5,1.2],h0n=0.25)
F=int(globals().get('FRAME',6914)); cen={6912:(959,538,222),6914:(958,547,222)}[F]
box=(620,40,1300,560); out=[]
bgp='/home/user/workspace/fin/off_%d.png'%F
V=globals().get('V') or [('172 as drawn',2,S1,K0,None,{}),('A torn, soft edge, gaps, forks',3,S2,dict(K0,thin=1.0,thinFrom=0.55),K3a,dict(rim=[0.05,0.16,1.3,1.75]))]
for label,new,S,k,k3,over in V:
    Q=dict(P); Q.update(base); Q.update(C); Q.update(over); Q['crown']=S; Q['k2']=k; Q['k3']=k3; Q['new']=new
    im=draw(Q,F,bgp,*cen,box,int(globals().get('N',6)),0.5,0.3,0.0,0.0)
    pil=Image.fromarray(im); ImageDraw.Draw(pil).text((4,4),label,fill=(255,255,255)); out.append(pil)
sh=Image.new('RGB',(680*len(out),520))
for i,im in enumerate(out): sh.paste(im,(i*680,0))
sh.save(globals().get('OUT','v8.png')); print(sh.size)

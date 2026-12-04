exec(open('v8.py').read().split("F=int(")[0])
S5=[[-1.22,-0.25,0.35,0.15,0.25,0,1],[-0.95,-0.1,0.6,0.19,0.2,0,0.93],[-0.66,0.15,0.3,0.16,-0.15,0,1],[-0.38,-0.15,1.25,0.38,0.22,0,1],[-0.02,0.1,0.62,0.26,-0.2,0,0.93],[0.3,-0.1,0.3,0.16,0.1,0,1],[0.58,0.2,0.8,0.34,-0.2,0,0.94],[0.9,-0.05,0.45,0.19,0.15,0,1],[1.25,0.2,0.32,0.15,-0.2,0,1]]
KB=dict(fine=22.0,fineAmp=1.0,mid=13.0,midAmp=0.6,gap=2.5,gapAt=[0.5,0.6,0.68,0.8],fork=2.5,forkFrom=0.4,forkW=0.3,edge=0.3,soft=1.0,rim=[0.6,0.8],h0n=0.15,fineV=2.0,midV=3.0,tipCut=0.4)
R=dict(rim=[0.05,0.16,1.3,1.75])
K1=dict(K0,thin=1.0,thinFrom=0.6,lick=0)
RR=dict(R,quick=[12,10],point=0.7,stTip=1.0,breath=[0.8,0.35])
K4=dict(redScale=1.6,redV=0.3,red=[0.05,0.6],redAt=[0.44,0.58],redTip=[0.4,1.4],veinAcross=3.0,veinAlong=1.0,veinV=0.6,veinAt=[0.5,0.6],veinIn=[0.3,0.9],vein=0.28)
KC=dict(K1,coreW=[0.05,0.45],coreH=[0.05,0.42],h1=0.38)
K5=dict(K4,red=[0.1,1.2],redAt=[0.38,0.5],redTip=[0.5,1.0],veinAt=[0.42,0.68],veinAcross=2.2,veinAlong=2.2,vein=0.4)
KD=dict(KC,h1=0.36)
K6=dict(K5,veinGlobal=1,veinAcross=4.0,veinAlong=1.6,veinWarp=2.5,vein=0.5)
V=[('X veins in the picture plane, 4 by 1.6, .5',3,S5,KD,KB,dict(RR,k4=K6)),
   ('Y as X, vein .4 at .45 .65, core .6',3,S5,dict(KD,h3=0.6),KB,dict(RR,k4=dict(K6,vein=0.4,veinAt=[0.45,0.65])))]
N=12; OUT='v17.png'
exec("F=int("+open('v8.py').read().split("F=int(")[1].replace("V=globals().get('V') or","V=V or"))

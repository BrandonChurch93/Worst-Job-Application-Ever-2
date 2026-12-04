exec(open('v8.py').read().split("F=int(")[0])
S3=[[-1.22,-0.25,0.35,0.15,0.25,0,1],[-0.95,-0.1,0.6,0.19,0.2,0,0.93],[-0.66,0.15,0.3,0.16,-0.15,0,1],[-0.38,-0.15,1.1,0.33,0.22,0,1],[-0.05,0.1,0.45,0.19,-0.2,0,0.93],[0.25,-0.1,0.28,0.16,0.1,0,1],[0.58,0.2,0.95,0.3,-0.2,0,0.94],[0.9,-0.05,0.5,0.19,0.15,0,1],[1.25,0.2,0.32,0.15,-0.2,0,1]]
KB=dict(fine=22.0,fineAmp=1.0,mid=13.0,midAmp=0.6,gap=2.5,gapAt=[0.5,0.6,0.68,0.8],fork=2.5,forkFrom=0.4,forkW=0.3,edge=0.3,soft=1.0,rim=[0.6,0.8],h0n=0.15,fineV=2.0,midV=3.0)
R=dict(rim=[0.05,0.16,1.3,1.75])
K1=dict(K0,thin=1.0,thinFrom=0.6)
S4=[list(x) for x in S3]; S4[3][2]=1.25; S4[3][3]=0.38; S4[6][2]=1.05; S4[6][3]=0.34
RR=dict(R,quick=[12,10],point=0.7,stTip=1.0)
KK=dict(KB,tipCut=0.4)
V=[('base K',3,S4,K1,KK,RR),
   ('thin to .8',3,S4,dict(K1,thinTo=0.8),KK,RR),
   ('torn0 = 0',3,S4,K1,KK,dict(RR,torn=[0,1.2,2.4])),
   ('wob 0',3,S4,K1,KK,dict(RR,wob=0)),
   ('lick 0',3,S4,dict(K1,lick=0),KK,RR),
   ('fork gap 0',3,S4,K1,dict(KK,fork=0,gap=0),RR),
   ('mid fine 0',3,S4,K1,dict(KK,midAmp=0,fineAmp=0),RR)]
N=1; OUT='v13.png'
exec("F=int("+open('v8.py').read().split("F=int(")[1].replace("V=globals().get('V') or","V=V or"))

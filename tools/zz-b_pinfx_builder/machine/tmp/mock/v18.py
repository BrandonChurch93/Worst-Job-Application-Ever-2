exec(open('v17.py').read().split("V=[(")[0])
S6=[list(x) for x in S5]; S6[3][2]=1.1; S6[4]=[-0.02,0.1,0.78,0.3,-0.2,0,0.93]; S6[6][2]=0.72; S6[6][6]=0.88
KB2=dict(KB,h0n=0.05)
K7=dict(K6,veinAcross=7.0,veinAlong=1.4,veinWarp=0.9,vein=0.5,veinAt=[0.45,0.62],stream=0.3,streamAcross=8.0,streamAlong=1.5,streamWarp=0.9,streamV=0.9,streamAt=[0.5,0.66],streamTo=[0.35,0.8])
V=[('X2 veins 7 by 1.4 warp .9, streams .3',3,S6,dict(KD,h3=0.3),KB2,dict(RR,k4=K7)),
   ('Y2 veins 6 by 1.2 warp .5, streams .4, core .2',3,S6,dict(KD,h3=0.2),KB2,dict(RR,k4=dict(K7,veinAcross=6.0,veinAlong=1.2,veinWarp=0.5,streamWarp=0.5,stream=0.4,streamAcross=7.0,streamAlong=1.3)))]
N=12; OUT='v18.png'
exec("F=int("+open('v8.py').read().split("F=int(")[1].replace("V=globals().get('V') or","V=V or"))

import numpy as np, soundfile as sf, scipy.signal as ss, json
m=json.load(open('../map/map.json'))
x,sr=sf.read('../map/decoded.wav'); x=x.mean(1) if x.ndim>1 else x
bar1=m['grid']['bar1_s']; bar=m['meter']['bar_s']
sos=ss.butter(4,[300,3400],btype='band',fs=sr,output='sos'); v=ss.sosfilt(sos,x)
def db(sig,a,b):
    s=sig[int(a*sr):int(b*sr)]; return 10*np.log10((s**2).mean()+1e-12)
# reference: loudest 8-bar section 72-78
refA=db(x,bar1+71*bar,bar1+78*bar); refV=db(v,bar1+71*bar,bar1+78*bar)
print('reference bars 72 to 78: full band %.1f dBFS, voice band 300-3400 Hz %.1f dBFS'%(refA,refV))
out={}
for b in list(range(1,9))+[16,24,40,41,45,53,54,55,56,57,58,59,60,61,70,71,79,80,81,82]:
    t0=bar1+(b-1)*bar
    fa=[db(x,t0+k*bar/4,t0+(k+1)*bar/4)-refA for k in range(4)]
    fv=[db(v,t0+k*bar/4,t0+(k+1)*bar/4)-refV for k in range(4)]
    print(f"bar {b:2d} {t0:8.3f} s  full by beat {' '.join('%6.1f'%q for q in fa)} | voice band by beat {' '.join('%6.1f'%q for q in fv)}")
allb=[]
for b in range(1,92):
    t0=bar1+(b-1)*bar; allb.append((b,round(db(x,t0,t0+bar)-refA,1),round(db(v,t0,t0+bar)-refV,1)))
json.dump(dict(refA=refA,refV=refV,bars=allb),open('room.json','w'))

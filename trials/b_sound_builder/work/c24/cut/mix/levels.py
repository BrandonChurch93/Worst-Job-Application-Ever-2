import json, sys, numpy as np, soundfile as sf
B='/home/user/workspace/wjae/out/work/bs/'
pre, shout, f1, fire, l7, lst = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
def db(x): return round(float(10*np.log10(max(np.mean(np.square(x)),1e-18))),1)
def pk(x): return round(float(20*np.log10(max(np.abs(x).max(),1e-9))),1)
WM=json.load(open(B+'c23/working-mix.json')); assert WM['checks']['peak before the bound, bound, gain applied to all (dB)'][2]==0.0
film,sr=sf.read(pre); wm,_=sf.read(B+'c23/'+WM['file']); fx,_=sf.read(B+'c23/STEM_fight-sounds-only.wav'); vo,_=sf.read(B+'c23/STEM_voice-only.wav'); tk,_=sf.read(B+'c23/STEM_track-only.wav'); s,_=sf.read(shout)
if s.ndim==1: s=np.stack([s,s],axis=1)
print('the working mix is the sum of its three stems: largest difference',float(np.abs(wm-fx-vo-tk).max()))
F0=WM['firstFilmFrame']; N=len(film)
def lay(x,frame):
    y=np.zeros((N,2)); a=frame*800; n=min(len(x),N-a); y[a:a+n]=x[:n]; return y
trk=lay(tk,F0); fxl=lay(fx,F0); vol=lay(vo,F0); sl=lay(s,f1)
w=slice(f1*800,fire*800); rest=film+trk+fxl+vol
print('THE SHOUT S, window film frames',f1,'to',fire,'(',round((fire-f1)/60,3),'s ), all levels dBFS before the master, mean square of both channels')
print(' S',db(sl[w]),'| the track',db(trk[w]),'largest sample',float(np.abs(trk[w]).max()),'| the film layer (cues and room tone)',db(film[w]),'| the fight sounds',db(fxl[w]),'| the rest of the mix (everything but S)',db(rest[w]))
print(' S over the rest of the mix, dB',round(db(sl[w])-db(rest[w]),1))
print(' the track by 30 frames from',f1-60,':',[db(trk[f*800:(f+30)*800]) for f in range(f1-60,fire+60,30)])
print(' the film layer by 30 frames from',f1,':',[db(film[f*800:(f+30)*800]) for f in range(f1,fire,30)])
print(' S by 30 frames:',[db(sl[f*800:(f+30)*800]) for f in range(f1,fire,30)])
nz=np.nonzero(np.abs(vol).sum(axis=1))[0]; a7=int(nz[0]); n7=int(nz[-1]+1)
print('LINE 7, the four heard words: first and last sample with sound = film frames',round(a7/800,2),round(n7/800,2),'(ordered first frame',l7,')')
w7=slice(a7,n7); bed=(film+trk+fxl)[w7]
print(' the words',db(vol[w7]),'| the track',db(trk[w7]),'| the film layer',db(film[w7]),'| the bed (everything but the words)',db(bed),'| the words over the bed, dB',round(db(vol[w7])-db(bed),1))
L=json.load(open(lst)); ev={}
for e in L['events']: ev.setdefault(e['name'],[]).append(e['frame'])
pts=[('finish-fire',ev['finish-fire'][0])]+[('finish-break-%d'%k,ev['finish-break-%d'%k][0]) for k in range(1,6)]+[('boss-gone',ev['boss-gone'][0])]
print('AFTER THE RETURN, the film layer (the cue named and all else of the film sounding with it) against the returned track, each from its own frame to the next one, dBFS before the master:')
for (nm,a),(_,b) in zip(pts[:-1],pts[1:]):
    ww=slice(a*800,b*800); print(' ',nm,a,'to',b,'| film layer',db(film[ww]),'peak',pk(film[ww]),'| track',db(trk[ww]),'peak',pk(trk[ww]),'| film layer over the track, dB',round(db(film[ww])-db(trk[ww]),1))
ww=slice(fire*800,(fire+6)*800); print('  the first 100 ms of the fire | film layer',db(film[ww]),'| track',db(trk[ww]),'| over, dB',round(db(film[ww])-db(trk[ww]),1))

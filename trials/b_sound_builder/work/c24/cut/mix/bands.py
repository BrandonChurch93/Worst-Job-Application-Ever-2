import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
name, lst = sys.argv[1], sys.argv[2]
B='/home/user/workspace/wjae/out/work/bs/'; SR=48000; SPF=800
L=json.load(open(lst)); ev={}
for e in L['events']: ev.setdefault(e['name'],[]).append(e['frame'])
F0=json.load(open(B+'c23/working-mix.json'))['firstFilmFrame']
wins=[('finish-fire',ev['finish-fire'][0],100)]+[('finish-break-%d'%i,ev['finish-break-%d'%i][0],150) for i in range(1,6)]
fcs=[1000*2**(k/3) for k in range(-6,10)]; names=['250','315','400','500','630','800','1k','1.25k','1.6k','2k','2.5k','3.15k','4k','5k','6.3k','8k']
a=(min(w[1] for w in wins)-60)*SPF; b=(max(w[1] for w in wins)+60)*SPF
fl,sr=sf.read('pre-film-layer-%s.wav'%name,start=a,stop=b,dtype='float64'); assert sr==SR
tk,_=sf.read(B+'c23/STEM_track-only.wav',start=a-F0*SPF,stop=b-F0*SPF,dtype='float64'); tk=np.vstack([tk,np.zeros((len(fl)-len(tk),2))]); assert len(tk)==len(fl)
db=lambda x: 10*np.log10(max(float(np.mean(x**2)),1e-18))
bf=[]; bt=[]
for fc in fcs:
    sos=butter(4,[fc*2**(-1/6),fc*2**(1/6)],btype='bandpass',fs=SR,output='sos'); bf.append(sosfiltfilt(sos,fl,axis=0)); bt.append(sosfiltfilt(sos,tk,axis=0))
o=['# The fire and the five breaks against the returned track, by third-octave band (a measure only)\n',
 'MEASURED, before the master, on the lay %s (list %s). No listening model; a model cannot hear, and nothing here says what is heard. "Cue" is the film layer in that window: the cue named and all else of the film sounding with it (the other cues, the room tone); the track and the shout are not in it. "Track" is the returned track as laid. Windows: the first 100 ms of the fire, the first 150 ms of each break, from the list frame of the event. Bands: 16 third-octave bands, 250 Hz to 8 kHz (fourth-order band filters run forward and back). Each cell: cue level less track level in dB; a figure above 0 means the cue lies over the track in that band.\n'%(name,lst.split('/')[-1]),
 '| window | frame | '+' | '.join(names)+' | bands where the cue lies over the track | whole window, cue / track dBFS |','|---|---|'+'---|'*len(names)+'---|---|']
for nm,f,ms in wins:
    i=f*SPF-a; n=int(ms*SR/1000); d=[db(bf[k][i:i+n])-db(bt[k][i:i+n]) for k in range(len(fcs))]
    o.append('| %s, first %d ms | %d | '%(nm,ms,f)+' | '.join('%+.1f'%x for x in d)+' | %d of %d | %.1f / %.1f |'%(sum(1 for x in d if x>0),len(d),db(fl[i:i+n]),db(tk[i:i+n])))
    print(nm,f,ms,[round(x,1) for x in d],sum(1 for x in d if x>0))
    print('   cue by band dBFS',[round(db(bf[k][i:i+n]),1) for k in range(len(fcs))]); print('   track by band dBFS',[round(db(bt[k][i:i+n]),1) for k in range(len(fcs))])
o.append('\nNo duck and no lift is laid (the Builder, 4:38 PM MT): the track comes back hard on the blast (row 144). A dip of the track under the breaks can be made at no cost, on his word only.')
t='\n'.join(o)+'\n'; assert '\u2014' not in t and '!' not in t; open('BANDS_%s.md'%name,'w').write(t)

import sys, json, hashlib, os, subprocess
import numpy as np, soundfile as sf
SPF=800; SR=48000; F0=11906; F1=12660; M='../mix/'
ways=[a.split('=') for a in sys.argv[1:]]
db=lambda x: round(float(10*np.log10(max(np.mean(x**2),1e-18))),1)
got={}
for tag,name,first,label in [w+[None]*(4-len(w)) for w in ways]:
    first=int(first); y,sr=sf.read(M+'one-%s.wav'%name,start=F0*SPF,stop=F1*SPF,dtype='float64'); assert sr==SR and len(y)==(F1-F0)*SPF
    e=int(0.005*SR); y[:e]*=np.linspace(0,1,e)[:,None]; y[-e:]*=np.linspace(1,0,e)[:,None]
    base='%s_shout-stand-in_OLD-WORDS-five-years-not-ten_sound-only_film-frames-%d-to-%d_%s_DRAFT'%(tag,F0,F1,label)
    sf.write(base+'.wav',y,SR,subtype='PCM_24')
    subprocess.run(['ffmpeg','-v','error','-y','-i',base+'.wav','-codec:a','libmp3lame','-b:a','320k',base+'.mp3'],check=True)
    for x in ('.wav','.mp3'): print(base+x,os.path.getsize(base+x),'bytes sha256',hashlib.sha256(open(base+x,'rb').read()).hexdigest())
    c=lambda f: round((f-F0)/60,3)
    print(' way',tag,'seconds',round(len(y)/SR,3),'| music-cut 12106.02 = clip second',c(12106.02),'| the shout first frame',first,'= clip second',c(first),'| the shout ends at film frame',round(first+192717/800,1),'= clip second',c(first+192717/800),'| the fire and the music-return, film frame 12362 = clip second',c(12362),'| the walk 12594 = clip second',c(12594),'| button-down 12654 = clip second',c(12654))
    got[tag]=sf.read(M+'one-%s.wav'%name,dtype='float64')[0]; g=json.load(open(M+'one-%s.json'%name)); print(' master of that mix:',{k:g[k] for k in g if k in ('lufs','truePeak','gainDb','gain')})
tags=list(got)
for a in tags[1:]:
    d=np.nonzero(np.abs(got[tags[0]]-got[a]).max(axis=1)>1e-7)[0]
    print('ways',tags[0],'and',a,'differ only between film frames',round(d[0]/SPF,2),'and',round((d[-1]+1)/SPF,2), '| largest difference outside the clip span',float(max(np.abs(got[tags[0]][:F0*SPF]-got[a][:F0*SPF]).max(),np.abs(got[tags[0]][F1*SPF:]-got[a][F1*SPF:]).max())))

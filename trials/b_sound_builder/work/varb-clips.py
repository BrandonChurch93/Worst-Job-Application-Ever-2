import soundfile as sf, numpy as np, glob, sys, subprocess, hashlib, os, json
N=sys.argv[1]; a,b=11950*800,12480*800; R={}
src={'A_music-cut-on-12106_as-Thursdays-video':glob.glob('ONE-SOUND-FILE_'+N+'_*.flac')[0],'B_music-cut-in-the-tracks-own-gap-12098_variant-not-ruled':glob.glob('ONE-SOUND-FILE_VARIANT-B_*.flac')[0]}
X={}
for k,p in src.items():
    with sf.SoundFile(p) as f: f.seek(a); x=f.read(b-a,always_2d=True,dtype='float64')
    n=240; x[:n]*=np.linspace(0,1,n)[:,None]; x[-n:]*=np.linspace(1,0,n)[:,None]; X[k]=x
    w='../clips/varB/SOUND-ONLY_played-11950-to-12480_%s_unheard.wav'%k; sf.write(w,x,48000,subtype='PCM_24')
    m=w[:-4]+'.mp3'; r=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',w,'-c:a','libmp3lame','-b:a','320k',m]); 
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',m],capture_output=True,text=True).stdout.strip())
    R[k]={'mp3':os.path.basename(m),'ffmpeg':r.returncode,'bytes':os.path.getsize(m),'md5':hashlib.md5(open(m,'rb').read()).hexdigest(),'sha256':hashlib.sha256(open(m,'rb').read()).hexdigest(),'seconds of the wav':round(len(x)/48000,3),'seconds of the mp3':round(d,3),'peak dBFS of the wav':round(float(20*np.log10(np.abs(x).max())),2)}
ks=list(X); d=np.abs(X[ks[0]]-X[ks[1]]).max(axis=1); nz=np.flatnonzero(d>0)
R['the two clips differ from played frame to played frame']=[round((a+nz[0])/800,3),round((a+nz[-1])/800,3)]
json.dump(R,open('../clips/varB/CLIPS.json','w'),indent=1)
for k,v in R.items(): print(k,v)

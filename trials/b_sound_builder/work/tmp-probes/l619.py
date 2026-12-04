import soundfile as sf, numpy as np, glob, sys, json
N=sys.argv[1]
def seg(path,f0,f1,off=0):
    with sf.SoundFile(path) as f:
        f.seek((f0-off)*800); x=f.read((f1-f0)*800, always_2d=True)
    return x
def lv(x):
    m=x.mean(axis=1) if x.shape[1]>1 else x[:,0]
    r=m.reshape(-1,800); return 10*np.log10((r**2).mean(axis=1)+1e-12)
files={'one':(glob.glob('ONE-SOUND-FILE_'+N+'_*.flac')[0],0),
 'music':(glob.glob('MUSIC-ONLY_track-as-laid_'+N+'*.flac')[0],0),
 'voice':(glob.glob('VOICE-ONLY_*'+N+'*.flac')[0],0),
 'prefilm':('pre-film-layer-'+N+'.wav',0),
 'fightsnd':('../../../c23/STEM_fight-sounds-only.wav',7008),
 'fighttrk':('../../../c23/STEM_track-only.wav',7008),
 'fightvox':('../../../c23/STEM_voice-only.wav',7008)}
for a,b in [(12084,12128),(12350,12366)]:
    L={}
    for k,(p,off) in files.items():
        try: L[k]=lv(seg(p,a,b,off))
        except Exception as e: L[k]=None; print(k,'ERR',e)
    print('frame '+' '.join('%8s'%k for k in files))
    for i in range(b-a):
        print(a+i,' '.join('%8.1f'%L[k][i] if L[k] is not None else '       -' for k in files))
for k,(p,off) in files.items():
    i=sf.info(p); print(k,p.split('/')[-1][:70],i.frames,i.channels,i.samplerate)

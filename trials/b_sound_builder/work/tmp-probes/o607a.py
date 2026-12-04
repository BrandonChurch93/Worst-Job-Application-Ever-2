import soundfile as sf, numpy as np, glob, sys
N=sys.argv[1]
def runs(path, gap=4800, thr=0.0):
    x,sr=sf.read(path, always_2d=True); a=np.abs(x).max(axis=1); nz=np.flatnonzero(a>thr)
    if len(nz)==0: return []
    br=np.flatnonzero(np.diff(nz)>gap); st=np.r_[nz[0],nz[br+1]]; en=np.r_[nz[br],nz[-1]]
    return [(s/800.0,e/800.0) for s,e in zip(st,en)]
nar=glob.glob('NARRATOR-ONLY_all-voice-as-laid*LAST-MIX-line5-on-3194*.flac')
print('NARR',nar)
for s,e in runs(nar[0], gap=24000): print('voice run %.2f %.2f'%(s,e))
mus=glob.glob('MUSIC-ONLY_track-as-laid_'+N+'*.flac')
print('MUS',mus)
for s,e in runs(mus[0], gap=800): print('music run %.3f %.3f'%(s,e))

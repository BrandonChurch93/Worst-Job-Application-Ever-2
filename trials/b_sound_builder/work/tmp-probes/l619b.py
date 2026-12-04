import soundfile as sf, numpy as np, glob, sys, json
N=sys.argv[1]; SR=48000; BAR1=0.255024; BAR=1.904995; BEAT=BAR/4; g=10**(-5/20)
def s(b,bt=1.0): return int(round((BAR1+(b-1)*BAR+(bt-1)*BEAT)*SR))
src='/home/user/workspace/wja-scratch/music/work/track48.wav'
B=BEAT*60; f79=11905.99; 
def srcat(f): return s(79)+int(round((f-f79)*800))
mus=glob.glob('MUSIC-ONLY_track-as-laid_'+N+'*.flac')[0]
a,b=12060,12140
with sf.SoundFile(src) as f:
    f.seek(srcat(a)-8); y=f.read((b-a)*800+16, always_2d=True)*g
with sf.SoundFile(mus) as f:
    f.seek(a*800); m=f.read((b-a)*800, always_2d=True)
best=None
n=(12105-a)*800
for lag in range(-8,9):
    d=float(np.abs(m[:n]-y[8+lag:8+lag+n]).max())
    if best is None or d<best[1]: best=(lag,d)
print('layer against the recording at -5 dB, frames %d to 12105: lag, largest difference'%a, best, 'largest sample there', float(np.abs(m[:n]).max()))
yy=y[8+best[0]:8+best[0]+(b-a)*800]
def lv(x): r=x.mean(axis=1).reshape(-1,800); return 10*np.log10((r**2).mean(axis=1)+1e-12)
L=lv(yy); M=lv(m)
print('beat lines 80.3 %.2f, 80.3and %.2f, last sixteenth %.2f, 80.4 %.2f, 81.1 %.2f'%(f79+6*B,f79+6.5*B,f79+6.75*B,f79+7*B,f79+8*B))
for i in range(12084-a,12128-a): print(a+i,'recording at -5 dB %.1f  layer %.1f'%(L[i],M[i]))
# same place in bars 79 and 78 of the recording
for bar in (77,78,79,80):
    with sf.SoundFile(src) as f:
        f.seek(s(bar,3)); x=f.read(int(BEAT*SR*2), always_2d=True)*g
    k=int(BEAT*SR/8); r=x.mean(axis=1)[:k*16].reshape(16,k); print('bar',bar,'beats 3 and 4 by eighths of a beat', np.round(10*np.log10((r**2).mean(axis=1)+1e-12),1).tolist())
o=json.load(open('one-%s.json'%N))
for a,b in [(12106,12125),(12354,12362)]:
    print('placed sounds overlapping',a,b,[(p['id'],p['frame'],p['seconds']) for p in o['placed'] if p['frame']<b and p['frame']+p['seconds']*60>a])

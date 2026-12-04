import subprocess, numpy as np
# motion energy per frame 50-108 s at 30 fps, small gray frames
W,H=160,90
p=subprocess.run(['ffmpeg','-loglevel','error','-ss','50','-t','58','-i','p55.mp4','-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
fr=np.frombuffer(p,np.uint8).reshape(-1,H,W).astype(np.float32)
d=np.abs(np.diff(fr,axis=0)).mean(axis=(1,2))
np.save('motion.npy',d)
# audio RMS per 0.1 s
a=subprocess.run(['ffmpeg','-loglevel','error','-ss','50','-t','58','-i','p55.mp4','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
x=np.frombuffer(a,np.int16).astype(np.float32)/32768
n=len(x)//1600
r=np.sqrt((x[:n*1600].reshape(n,1600)**2).mean(1))
db=20*np.log10(r+1e-6)
print("t  motion(mean abs diff, per 0.5s avg)  audio dBFS (0.5s avg)")
for i in range(0,116):
    t=50+i*0.5
    m=d[i*15:(i+1)*15].mean(); mn=d[i*15:(i+1)*15].min()
    print(f"{t:6.1f} pf{int(t*60):5d}  mot {m:6.2f} min {mn:5.2f}  aud {db[i*5:(i+1)*5].mean():6.1f} max {db[i*5:(i+1)*5].max():6.1f}")
# near-still runs: frames with diff < 0.6
still=d<0.5
runs=[];s=None
for i,v in enumerate(still):
    if v and s is None: s=i
    if not v and s is not None:
        if i-s>=6: runs.append((50+s/30,50+i/30))
        s=None
print("near-still runs (>=0.2s):",[(round(a,2),round(b,2)) for a,b in runs])

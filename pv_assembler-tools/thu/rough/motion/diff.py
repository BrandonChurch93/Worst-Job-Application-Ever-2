import subprocess, numpy as np, sys
J='/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'; W,H=160,90
p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',J,'-vf',f'scale={W}:{H}','-vsync','0','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
prev=None; d=[]
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    a=np.frombuffer(b,np.uint8).astype(np.int16)
    if prev is not None: d.append(float(np.abs(a-prev).mean()))
    prev=a
np.save('diff.npy',np.array(d)); print(len(d)+1,'pictures')

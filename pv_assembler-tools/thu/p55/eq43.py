import subprocess, hashlib, json
def hs(v):
    p = subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',v,'-f','rawvideo','-pix_fmt','yuv420p','-'], stdout=subprocess.PIPE); o=[]
    n = 960*540*3//2
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        o.append(hashlib.md5(b).digest())
    return o
a = hs('/dev/shm/thu4/thursday4-silent-words-crf28.mp4'); b = hs('/dev/shm/p55/join/preview55-silent-words-crf28.mp4')
R = [(508,2009),(3150,3508),(6474,6885)]
eq = [i for i in range(len(a)) if a[i]==b[i] and any(x<=i<y for x,y in R)]
runs=[]
for i in eq:
    if runs and i==runs[-1][1]+1: runs[-1][1]=i
    else: runs.append([i,i])
print(len(a), len(b), 'equal inside made-again ranges:', len(eq), 'as played runs:', [(2*x,2*y) for x,y in runs])

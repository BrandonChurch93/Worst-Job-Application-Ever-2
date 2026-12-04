import json, hashlib, subprocess, copy
tree='/home/user/workspace/wjae-lv'; kept='/home/user/workspace/wjae/out/work/sound-trials/round3/src/audio/kept'; pub=tree+'/out/work/audio/real-run/public/audio'
idx=json.load(open(tree+'/public/audio/index.json'))
sha=lambda b: hashlib.sha256(b).hexdigest()
def enc(src,args,pre=[]): return subprocess.run(['ffmpeg','-v','error']+pre+['-i',src]+args+['pipe:1'],capture_output=True,check=True).stdout
chunks=[]; off=0
for s in idx['sfx']:
    b=enc(f"{kept}/{s['id']}.wav",['-ac','1','-c:a','flac','-sample_fmt','s16','-compression_level','8','-f','flac'])
    s['at']=off; s['bytes']=len(b); off+=len(b); chunks.append(b)
allb=b''.join(chunks); open(pub+'/sfx.bin','wb').write(allb); idx['pack']={'file':'sfx.bin','bytes':off,'sha256':sha(allb)}
for l in idx['loops']:
    b=enc(f"{kept}/{l['id']}.wav",['-c:a','flac','-sample_fmt','s16','-compression_level','8','-f','flac'])
    open(f"{pub}/{l['file']}",'wb').write(b); l['bytes']=len(b); l['sha256']=sha(b)
real=[]
for l in idx['lines']:
    t=open('/tmp/ktl/'+l['file'],'rb').read()
    if sha(t)==l['sha256']: b=t; real.append(l['id'])
    else:
        b=enc(f"anoisesrc=color=pink:sample_rate=48000:seed=7:amplitude=0.25:duration={l['seconds']}",['-af','highpass=f=150,lowpass=f=4000,loudnorm=I=-18:TP=-3:LRA=7','-ar','48000','-ac','1','-c:a','libmp3lame','-b:a','128k','-id3v2_version','0','-f','mp3'],pre=['-f','lavfi'])
        l['bytes']=len(b); l['sha256']=sha(b)
    open(f"{pub}/{l['file']}",'wb').write(b)
idx['totalBytes']=off+sum(x['bytes'] for x in idx['loops']+idx['lines'])
json.dump(idx,open(pub+'/index.json','w'),indent=2)
print('sfx',len(idx['sfx']),'loops',len(idx['loops']),'lines',len(idx['lines']),'real lines',real)

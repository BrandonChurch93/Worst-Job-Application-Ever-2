import subprocess,sys
F='/tmp/k1/fs/src/scenes/fight/s8-bars-046-055/lens.ts'
src=sys.argv[1]; keys=sys.argv[2:]
old=subprocess.run(['git','-C','/tmp/k1/fs','show',src+':src/scenes/fight/s8-bars-046-055/lens.ts'],capture_output=True,text=True,check=True).stdout.split('\n')
cur=open(F).read().split('\n'); n=0
for k in keys:
    o=[l for l in old if k in l]; assert len(o)==1,(k,len(o))
    hit=[i for i,l in enumerate(cur) if k in l]; assert len(hit)==1,(k,len(hit))
    cur[hit[0]]=o[0]; n+=1
open(F,'w').write('\n'.join(cur)); print('rows set',n)

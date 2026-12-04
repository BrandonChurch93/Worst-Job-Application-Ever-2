import os,hashlib,subprocess,shutil
W='/home/user/workspace'; PB=W+'/pb'; Z=PB+'/tools/zz-b_pinfx_builder'
def md5(b): return hashlib.md5(b).hexdigest()
def at_head(path):
    r=subprocess.run(['git','-C',PB,'show','7c484154:'+path],capture_output=True)
    return md5(r.stdout) if r.returncode==0 else None
index=[]
def lay(data,dest,target,origin):
    """dest relative to Z; .ts gets .scratch.ts and a top line."""
    body=data
    if dest.endswith('.ts'):
        dest=dest[:-3]+'.scratch.ts'
        if target:
            m=at_head(target); t=f"would replace {target} ({'md5 '+m+' at 7c484154' if m else 'no such file at 7c484154'})"
        else: t="would replace: UNKNOWN (an older trial form, not sorted)"
        top=f"// scratch, unread (order 715), imported by nothing: {t}; from {origin} on the effects helper's machine; md5 of this file without this line {md5(body)}.\n".encode()
        data=top+body
    p=os.path.join(Z,dest); os.makedirs(os.path.dirname(p),exist_ok=True)
    assert not os.path.exists(p),p
    open(p,'wb').write(data)
    index.append(f"{len(body)} {md5(body)} {dest} <- {origin}; replaces {target or 'UNKNOWN or nothing'}")
rd=lambda p: open(p,'rb').read()
K='src/scenes/pinball/'
# A: solid
lay(rd(W+'/t2/'+K+'kit/fx.ts'),'solid/kit-fx.ts',K+'kit/fx.ts','t2/'+K+'kit/fx.ts')
lay(rd(W+'/t2/'+K+'kit/fire.ts'),'solid/kit-fire.ts',K+'kit/fire.ts','t2/'+K+'kit/fire.ts')
lay(rd(W+'/t2/'+K+'s04/effects.ts'),'solid/s04-effects.ts',K+'s04/effects.ts','t2/'+K+'s04/effects.ts')
lay(rd(W+'/keep-pb-scratch/solid_patch.py'),'solid/solid_patch.py',None,'keep-pb-scratch/solid_patch.py')
# B: tail-end
lay(rd(W+'/t1/'+K+'kit/fire.ts'),'tail-end/kit-fire.ts',K+'kit/fire.ts','t1/'+K+'kit/fire.ts')
for n in ['fire.held2-end.ts','fire.held2-end2.ts','fire.held2-end3.ts']:
    lay(rd(W+'/keep-pb-scratch/mend11/'+n),'tail-end/kit-'+n,K+'kit/fire.ts','keep-pb-scratch/mend11/'+n)
for s in ['s03','s04','s05']:
    lay(rd(W+f'/t1/{K}{s}/effects.ts'),f'tail-end/{s}-effects.ts',f'{K}{s}/effects.ts',f't1/{K}{s}/effects.ts')
lay(rd(W+'/t1/tests/zz-w.test.ts'),'tail-end/zz-w.test.ts','tests/zz-w.test.ts','t1/tests/zz-w.test.ts')
done={'keep-pb-scratch/solid_patch.py','keep-pb-scratch/mend11/fire.held2-end.ts','keep-pb-scratch/mend11/fire.held2-end2.ts','keep-pb-scratch/mend11/fire.held2-end3.ts'}
# C: machine
for l in open('/tmp/inv-local.txt'):
    b,m,p=l.split(' ',2); p=p.strip()
    if p in done: continue
    base=os.path.basename(p); tgt=None
    if p.startswith('keep-pb-scratch/'):
        if base.startswith('fx'): tgt=K+'kit/fx.ts'
        elif base.startswith('fire'): tgt=K+'kit/fire.ts'
        elif base=='effects.ts': tgt=K+'s04/effects.ts'
    dest='machine/'+(p if '/' in p else 'root/'+p)
    if dest.endswith('.orig'): pass
    lay(rd(W+'/'+p),dest,tgt,p)
for t,fs in {'t3':[K+'s02/effects.ts',K+'s03/effects.ts'],'fly':['src/pages/step3/index.ts','src/pages/step3/fly-standin.ts','pipeline/change002/fly-test.mjs'],'pb':['pipeline/change002/fx-hash.mjs','pipeline/change002/fx-plan.mjs']}.items():
    for f in fs: lay(rd(f'{W}/{t}/{f}'),f'machine/trees/{t}/{f}',f,f'{t}/{f}')
for s in (0,1):
    for f in [K+'kit/fx.ts',K+'s01/effects.ts']:
        d=subprocess.run(['git','-C',PB,'show',f'stash@{{{s}}}:{f}'],capture_output=True,check=True).stdout
        lay(d,f'machine/stash{s}/{f}',f,f'git stash@{{{s}}} of my repo: {f}')
for f in ['strip.py','meas.py','inv.py','arch.py']:
    lay(rd('/tmp/'+f),'machine/slash-tmp/'+f,None,'/tmp/'+f)
open(Z+'/INDEX.txt','w').write("scratch, unread (order 715 of the lead, December 4 2026): files of the effects helper (b_pinfx_builder) that lay in no pushed line.\nNothing here is imported by anything; nothing under src or tests is changed by these commits. Each line: bytes and md5 of the body as it lay on my machine, where it lies here, where it lay, what it would replace.\n"+'\n'.join(index)+'\n')
print(len(index),sum(int(i.split()[0]) for i in index))

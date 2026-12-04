import sys,re,subprocess
P='/tmp/k1/fs/src/scenes/fight/'
def glass(folder, rid, frm, which, **kw):
    p=P+folder+'/lens.ts'; L=open(p).read().split('\n')
    idx=[i for i,l in enumerate(L) if f"id: '{rid}'" in l and f"from: '{frm}'" in l]; assert len(idx)==1,(rid,frm,len(idx))
    l=L[idx[0]]; k=l.index(f" {which}: {{"); e=l.index('}',k); g=l[k:e]
    for key,v in kw.items():
        if key=='at': g2=re.sub(r"at: \[[^\]]*\]", f"at: [{v[0]}, {v[1]}]", g)
        else: g2=re.sub(rf"\b{key}: -?[0-9.]+", f"{key}: {v}", g)
        assert g2!=g or str(v) in g,(key,g); g=g2
    L[idx[0]]=l[:k]+g+l[e:]; open(p,'w').write('\n'.join(L))
def row(folder, rid, frm, **kw):
    p=P+folder+'/lens.ts'; L=open(p).read().split('\n')
    idx=[i for i,l in enumerate(L) if f"id: '{rid}'" in l and f"from: '{frm}'" in l]; assert len(idx)==1,(rid,frm,len(idx))
    l=L[idx[0]]
    for key,v in kw.items():
        if re.search(rf"\b{key}: -?[0-9.]+, a:", l): l=re.sub(rf"\b{key}: -?[0-9.]+, a:", f"{key}: {v}, a:", l)
        else: l=l.replace(" a: {", f" {key}: {v}, a: {{",1)
    L[idx[0]]=l; open(p,'w').write('\n'.join(L))
def dump(frames, folders=('s8-bars-046-055',)):
    for f in ['s1-bars-005-008','s2-bars-009-016','s3-bars-017-024','s4-bars-025-032','s5-bars-033-034','s6-bars-035-041','s7-bars-042-045','s8-bars-046-055']:
        subprocess.run(['cp',P+f+'/lens.ts','/tmp/k1/join5/src/scenes/fight/'+f+'/lens.ts'])
    subprocess.run(['cp',P+'kit/lens.ts','/tmp/k1/join5/src/scenes/fight/kit/lens.ts'])
    r=subprocess.run(['bash','/tmp/k1/dump.sh',frames],capture_output=True,text=True)
    for l in r.stdout.split('\n'):
        l=re.sub(r"he\[[^\]]*\] ","he ",l); l=re.sub(r"mach\[[^\]]*\] ","mach ",l); l=re.sub(r"cap\[[^\]]*\] ","cap ",l); print(l[:170])

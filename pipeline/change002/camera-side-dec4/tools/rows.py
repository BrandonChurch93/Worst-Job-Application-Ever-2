import sys,re,subprocess
ref,probe=sys.argv[1],sys.argv[2]
FOLD=['s1-bars-005-008','s2-bars-009-016','s3-bars-017-024','s4-bars-025-032','s5-bars-033-034','s6-bars-035-041','s7-bars-042-045','s8-bars-046-055']
FALL={'pillar.1':'13.3','pillar.2':'17.1','pillar.6':'36.4','pillar.0':'37.1','pillar.3':'37.2','pillar.4':'46.1','pillar.5':'52.4','pillar.7':'54.1','pane.0':None,'pane.1':None}
def key(b):
    m=re.match(r'(\d+)\.(\d)(\+?)(.*)',b); return (int(m.group(1)),int(m.group(2)),1 if m.group(3) else 0,m.group(4))
rows=[]
for f in FOLD:
    if ref=='WORK': t=open(f'/tmp/k1/fs/src/scenes/fight/{f}/lens.ts').read()
    elif ref.startswith('FILE:') and f=='s8-bars-046-055': t=open(ref[5:]).read()
    else: t=subprocess.run(['git','-C','/tmp/k1/fs','show',(ref if not ref.startswith('FILE:') else 'e8128c76')+f':src/scenes/fight/{f}/lens.ts'],capture_output=True,text=True,check=True).stdout
    for l in t.split('\n'):
        m=re.search(r"id: '([^']+)'.*from: '([^']+)', until: '([^']+)'",l)
        if not m: continue
        a=re.search(r" a: (\{[^}]*\})",l); b=re.search(r" b: (\{[^}]*\})",l)
        typed=re.search(r"out: \[([^\]]*)\]",l); pose='pose:' in l
        rows.append(dict(id=m.group(1),frm=m.group(2),unt=m.group(3),a=re.sub(r", ease: \[[^\]]*\]",'',a.group(1)) if a else '',b=b.group(1) if b else None,typed=typed.group(1).replace("'",'') if typed else '',pose=pose,side=re.search(r"side: (-?[0-9.]+)",l).group(1) if 'side:' in l else ''))
P=[]
for l in open(probe):
    m=re.match(r'(\S+) (\d+) (\S+) .*fades (.*)$',l)
    if m: P.append((m.group(1),int(m.group(2)),m.group(3),m.group(4).strip()))
out=[]
for i,r in enumerate(rows):
    ls=[p for p in P if p[0]==r['id'] and key(r['frm'])<=key(p[2])<=key(r['unt'])]
    ls=[p for p in ls if key(p[2])<key(r['unt']) or p[2]==r['frm']] or ls
    lists=sorted(set(p[3] for p in ls))
    n0=min(p[1] for p in ls)+7004 if ls else None
    prev=rows[i-1] if i else None
    cut='first row' if not prev else ('HELD (same glass as the row before)' if (prev['b'] or prev['a'])==r['a'] and prev['side']==r['side'] else 'cut')
    out.append((r,n0,lists,cut))
prevlist=None
for r,n0,lists,cut in out:
    lst=lists[0] if len(lists)==1 else ' / '.join(lists)
    names=[]
    for x in lst.replace('none','').split():
        fb=FALL.get(x)
        names.append(x+('(STUMP)' if fb and key(r['frm'])>=key(fb) else ('(falls in row)' if fb and key(r['frm'])<key(fb)<key(r['unt']) else '')))
    ch='' if prevlist is None or prevlist==lst else 'LIST CHANGES'
    flag=' <<< INSIDE A VIEW' if ch and cut.startswith('HELD') else ''
    print(f"{r['id']} {r['frm']} to {r['unt']} film {n0} | start: {cut} | typed out: {r['typed'] or '-'} | asked out: {' '.join(names) or 'none'}{' | VARIES IN ROW '+str(lists) if len(lists)>1 else ''} {('| '+ch) if ch else ''}{flag}")
    prevlist=lst

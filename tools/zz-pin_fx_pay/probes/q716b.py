import re,subprocess,hashlib,collections
files=subprocess.check_output(['git','diff','--name-only','260daa51','HEAD']).decode().split()
ph=collections.Counter(); per={}
for f in files:
    L=open(f,errors='replace').read().split('\n'); hits=[]
    for i,l in enumerate(L,1):
        if '//' not in l and not l.strip().startswith('*') and not l.strip().startswith('/*'): continue
        com = l[l.find('//'):] if '//' in l else l
        qs=re.findall(r'\\?"([A-Za-z][^"\\]{7,}?)\\?"', com)
        qs=[q for q in qs if ' ' in q]
        if qs or re.search(r'(critic|director)[^"]*\\?"[A-Za-z][^"]{7,}$', com):
            hits.append(i)
            for q in qs: ph[q]+=1
    per[f]=hits
for f,h in per.items():
    if h: print(f.split('/')[-1], len(h), h if len(h)<=20 else h[:20])
print('files with none:', sum(1 for h in per.values() if not h), 'of', len(per))
print('---phrases')
for q,c in sorted(ph.items()): print(c, q[:110])

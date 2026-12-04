import re,subprocess,collections
files=subprocess.check_output(['git','diff','--name-only','260daa51','HEAD']).decode().split()
ph=collections.defaultdict(set); per=collections.Counter()
for f in files:
    t=open(f,errors='replace').read()
    # comment text only, joined
    parts=[]
    for l in t.split('\n'):
        st=l.strip()
        if '//' in l: parts.append(l[l.find('//')+2:].lstrip('/ '))
        elif st.startswith('*') or st.startswith('/*'): parts.append(st.lstrip('/* '))
        else: parts.append('\x00')
    c=' '.join(parts).replace('\\"','"')
    for seg in c.split('\x00'):
        for q in re.findall(r'"([A-Za-z][^"]{2,300}?)"', seg):
            if ' ' in q.strip() or len(q)>12:
                ph[q.strip()].add(f.split('/')[-1]); per[f.split('/')[-1]]+=1
for f in files:
    n=f.split('/')[-1]
    print(n, per[n])
print('---')
for q,fs in sorted(ph.items()): print(len(fs), '|', q[:150])

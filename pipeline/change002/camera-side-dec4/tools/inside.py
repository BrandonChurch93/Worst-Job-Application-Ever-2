import sys,re
for f in sys.argv[1:]:
    prev=None; n=0; out=[]
    for l in open(f):
        if l.startswith('INSIDE'):
            out.append('  FALL-IN-ROW '+l.strip()); n+=1; continue
        m=re.match(r'ROW (\S+) (\S+) to (\S+) film (\d+) \| typed (.*?) \| keep (.*?) \| list (.*?) \| eyejump (\d+) turn ([\d.]+)',l)
        id,fr,un,film,typed,keep,lst,j,t=m.groups(); j=int(j); t=float(t)
        if prev is not None and prev!=lst and j<200 and t<6:
            a=set(prev.split())-{'none'}; b=set(lst.split())-{'none'}
            out.append(f'  {film} {id} {fr} jump {j} turn {t}: goes {sorted(b-a)} comes {sorted(a-b)}'); n+=1
        prev=lst
    print(f, 'COUNT', n); print('\n'.join(out))

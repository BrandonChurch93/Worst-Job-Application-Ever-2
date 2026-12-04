import re,subprocess,sys,hashlib
files=subprocess.check_output(['git','diff','--name-only','260daa51','HEAD']).decode().split()
tot=0
for f in files:
    L=open(f,errors='replace').read().split('\n')
    hits=[]
    for i,l in enumerate(L,1):
        st=l.strip()
        iscom = st.startswith('//') or st.startswith('*') or st.startswith('/*') or st.startswith('#') or ' // ' in l
        if not iscom: continue
        com = l[l.find('//'):] if '//' in l else l
        if re.search(r'"[^"]{6,}"|\\"[^"]{6,}\\"|"[^"]{6,}$', com) : hits.append(i)
    b=open(f,'rb').read()
    print(f, len(b), hashlib.md5(b).hexdigest()[:8], 'quote lines:', len(hits), (str(hits[:6])+('...' if len(hits)>6 else '')) if hits else '')
    tot+=len(hits)
print('total',tot)

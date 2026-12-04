import sys,re,collections
FALL={'pillar.1':'13.3','pillar.2':'17.1','pillar.6':'36.4','pillar.0':'37.1','pillar.3':'37.2','pillar.4':'46.1','pillar.5':'52.4','pillar.7':'54.1'}
def key(b):
    m=re.match(r'(\d+)\.(\d)(.*)',b); return (int(m.group(1)),int(m.group(2)),m.group(3))
rows=collections.OrderedDict()
for l in open(sys.argv[1]):
    m=re.match(r'(\S+) (\d+) (\S+) .*fades (.*)$',l)
    if not m: continue
    rid,n,beat,f=m.groups()
    if f.strip()=='none': continue
    for b in f.replace(',',' ').split():
        fallen = b in FALL and key(beat)>=key(FALL[b])
        rows.setdefault((rid,b,'STUMP' if fallen else 'standing'),[]).append((int(n)+7004,beat))
for (rid,b,k),v in rows.items(): print(rid,b,k,'film',v[0][0],'to',v[-1][0],'(',v[0][1],'to',v[-1][1],')',len(v),'samples')

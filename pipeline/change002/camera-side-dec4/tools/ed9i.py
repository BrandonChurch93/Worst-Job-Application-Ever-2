exec(open('/tmp/k1/tr.py').read())
S3='s3-bars-017-024'
p=P+S3+'/lens.ts'; L=open(p).read().split('\n')
i=[k for k,l in enumerate(L) if "id: 'WU-01'" in l and "from: '17.1'" in l]; assert len(i)==1; i=i[0]
old=L[i]
assert "until: '18.3'" in old and "b: { on: 'arrow', az: -150, el: 24, lift: 55, tall: 230" in old
r1=old.replace("until: '18.3'","until: '18.1'").replace("b: { on: 'arrow', az: -150, el: 24, lift: 55, tall: 230","b: { on: 'arrow', az: -138, el: 26, lift: 55, tall: 265")
r2="  { id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '18.1', until: '18.3', he: [[390, 520, 0], [330, 518, 0]], side: -0.36, a: { on: 'arrow', az: -118, el: 10, lift: 60, tall: 265, fov: 50, open: 0 }, b: { on: 'arrow', az: -118, el: 10, lift: 60, tall: 240, fov: 50, open: 0 } },"
L[i:i+1]=[r1,r2]; open(p,'w').write('\n'.join(L))
dump("8376,8480,8489,8490,8520,8546,8547")

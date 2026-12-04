exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'
W="{ on: 'arena', at: [730, 655], az: -105, el: 18, lift: 120, tall: 430, fov: 36, open: 0 }"
sub(S8,"a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0 } },","a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0, over: [0.4, 0.95], ease: [0, 1] }, b: "+W+" },")
sub(S8,"a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0, over: [0, 0.5], ease: [0, 1] }, b: "+W+" },","a: "+W+" },")
dump("12262,12290,12300,12310,12316,12318,12322,12350,12375")

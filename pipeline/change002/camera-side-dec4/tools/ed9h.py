exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
sub('s8-bars-046-055',"at: [1209, 454], az: -38, el: 28, lift: 120, tall: 890, fov: 28","at: [1246, 407], az: -38, el: 28, lift: 70, tall: 890, fov: 28")
dump("12519,12523,12547")

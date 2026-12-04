exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'
sub(S8,"at: [1750, 490], az: -45, el: 32, lift: 157, tall: 420, fov: 45","at: [1755, 490], az: -90, el: 82, lift: 157, tall: 340, fov: 45")
sub(S8,"at: [1785, 485], az: -90, el: 82, lift: 157, tall: 340, fov: 45","at: [1209, 454], az: -38, el: 28, lift: 120, tall: 890, fov: 28")
dump("12490,12518,12519,12523,12547")

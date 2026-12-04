exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'
sub(S8,"at: [1740, 470], az: -35, el: 20, lift: 100, tall: 380, fov: 55","at: [1740, 440], az: -35, el: 20, lift: 130, tall: 380, fov: 55")
sub(S8,"at: [1755, 490], az: -90, el: 82, lift: 157, tall: 340, fov: 45","at: [1750, 490], az: -45, el: 32, lift: 157, tall: 420, fov: 45")
sub(S8,"at: [1780, 485], az: -45, el: 32, lift: 157, tall: 420, fov: 45","at: [1785, 485], az: -90, el: 82, lift: 157, tall: 340, fov: 45")
dump("12490,12518,12519,12547,12548,12552,12604,12612,12632")

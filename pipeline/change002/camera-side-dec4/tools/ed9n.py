exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
sub('s8-bars-046-055',"at: [888, 600], az: -133, el: 15, lift: 120, tall: 600, fov: 20","at: [868, 600], az: -133, el: 15, lift: 120, tall: 600, fov: 20")
dump("12548,12552,12604,12632")

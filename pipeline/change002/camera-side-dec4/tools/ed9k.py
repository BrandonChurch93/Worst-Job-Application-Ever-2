exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
sub('s8-bars-046-055',"at: [1000, 600], az: -138, el: 12, lift: 120, tall: 600, fov: 20","at: [915, 600], az: -138, el: 12, lift: 120, tall: 600, fov: 20")
sub('s8-bars-046-055',"at: [900, 600], az: -145, el: 30, lift: 120, tall: 720, fov: 22","at: [900, 600], az: -145, el: 30, lift: 135, tall: 720, fov: 22")
dump("12490,12494,12548,12552,12604,12632")

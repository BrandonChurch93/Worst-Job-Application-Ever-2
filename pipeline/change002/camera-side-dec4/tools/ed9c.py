exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
sub('s2-bars-009-016',"az: -90, el: 45, lift: 496, tall: 520, fov: 36","az: -90, el: 45, lift: 496, tall: 440, fov: 36")
sub('s4-bars-025-032',"az: -100, el: 45, lift: 504, tall: 600, fov: 55","az: -100, el: 45, lift: 504, tall: 400, fov: 55")
sub('s3-bars-017-024',"at: [490, 572], az: -70, el: 62, lift: 70, tall: 350","at: [530, 572], az: -70, el: 62, lift: 70, tall: 350",2)
dump("8204,8233,8577,8604,9804,9830,9860")

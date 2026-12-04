exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
sub('s8-bars-046-055',"at: [733, 610], az: -138, el: 16, lift: 70, tall: 560, fov: 50","at: [733, 610], az: -150, el: 30, lift: 40, tall: 560, fov: 50",2)
dump("12640,12691,12719,12748,12805,12819")

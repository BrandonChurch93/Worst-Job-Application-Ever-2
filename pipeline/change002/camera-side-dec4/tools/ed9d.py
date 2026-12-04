exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'; S3='s3-bars-017-024'
sub(S8,"at: [1420, 580], az: -60, el: 35, lift: 110, tall: 600, fov: 45","at: [930, 600], az: -140, el: 15, lift: 120, tall: 670, fov: 20")
sub(S8,"at: [1000, 590], az: -110, el: 25, lift: 80, tall: 900, fov: 30","at: [930, 590], az: -110, el: 25, lift: 80, tall: 900, fov: 30")
sub(S8,"at: [1500, 520], az: -35, el: 20, lift: 110, tall: 700, fov: 40","at: [1740, 470], az: -35, el: 20, lift: 100, tall: 380, fov: 55")
sub(S8,"at: [760, 640], az: -138, el: 16, lift: 95, tall: 560, fov: 50","at: [733, 610], az: -138, el: 16, lift: 70, tall: 560, fov: 50",2)
sub(S8,"az: -62, el: 8, lift: -12, tall: 225","az: -62, el: 8, lift: -18, tall: 225",2)
sub(S8,"az: -78, el: 20, lift: -10, tall: 230","az: -78, el: 20, lift: -16, tall: 230")
sub(S3,"az: -138, el: 26, lift: 40, tall: 320, fov: 50, open: 0 }, b: { on: 'arrow', az: -150, el: 24, lift: 40, tall: 230","az: -138, el: 26, lift: 55, tall: 320, fov: 50, open: 0 }, b: { on: 'arrow', az: -150, el: 24, lift: 55, tall: 230")
sub(S3,"side: -0.36, a: { on: 'arrow', az: -150, el: 24, lift: 40, tall: 230, fov: 50, open: 0 } }","side: -0.36, a: { on: 'arrow', az: -150, el: 24, lift: 55, tall: 230, fov: 50, open: 0 } }")
dump("12376,12380,12420,12461,12462,12466,12489,12548,12552,12580,12604,12612,12632,12634,12662,12691,12719,12748,12805,12818,8376,8546,8560")

exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'; S3='s3-bars-017-024'
sub('s2-bars-009-016',"az: -90, el: 45, lift: 380, tall: 400, fov: 36","az: -90, el: 45, lift: 496, tall: 520, fov: 36")
sub('s4-bars-025-032',"az: -100, el: 45, lift: 300, tall: 420, fov: 55","az: -100, el: 45, lift: 504, tall: 600, fov: 55")
sub(S3,"side: -0.25, a: { on: 'arrow', az: -138, el: 26, lift: 20, tall: 320, fov: 50, open: 0 }, b: { on: 'arrow', az: -150, el: 24, lift: 20, tall: 230","side: -0.36, a: { on: 'arrow', az: -138, el: 26, lift: 40, tall: 320, fov: 50, open: 0 }, b: { on: 'arrow', az: -150, el: 24, lift: 40, tall: 230")
sub(S3,"side: -0.25, a: { on: 'arrow', az: -150, el: 24, lift: 20, tall: 230, fov: 50, open: 0 } }","side: -0.36, a: { on: 'arrow', az: -150, el: 24, lift: 40, tall: 230, fov: 50, open: 0 } }")
sub(S3,"at: [490, 592], az: -70, el: 62, lift: 70, tall: 350","at: [490, 572], az: -70, el: 62, lift: 70, tall: 350",2)
sub(S3,"b: { on: 'arena', at: [430, 562], az: -105, el: 71, lift: 70, tall: 370","b: { on: 'arena', at: [440, 572], az: -70, el: 62, lift: 70, tall: 370")
sub(S8,"b: { on: 'arrow', az: -75, el: 12, lift: -6, tall: 260","b: { on: 'arrow', az: -75, el: 12, lift: -14, tall: 260")
sub(S8,"at: [800, 632], az: -90, el: 4, lift: 44, tall: 300","at: [800, 632], az: -90, el: 4, lift: 38, tall: 300",2)
sub(S8,"at: [760, 636], az: -90, el: 2, lift: 40, tall: 275","at: [760, 636], az: -90, el: 2, lift: 36, tall: 275",2)
dump("8204,8220,8233,8250,8376,8546,8547,8577,8604,8640,8700,9790,9804,9830,9860,9917,9918,9919,9920,9921,11730,11762,11790")

def sw(folder,o,n,c=1):
    p='/tmp/k1/fs/src/scenes/fight/'+folder+'/lens.ts'; s=open(p).read(); assert s.count(o)==c,(o,s.count(o)); open(p,'w').write(s.replace(o,n))
S='s3-bars-017-024'
sw(S,"at: [400, 522], az: -112, el: 32, lift: 40, tall: 270","at: [400, 522], az: -112, el: 32, lift: 20, tall: 270")
sw(S,"az: -150, el: 24, lift: 60, tall: 300","az: -150, el: 24, lift: 48, tall: 300")
sw(S,"az: -138, el: 62, lift: 12, tall: 300","az: -138, el: 62, lift: -70, tall: 330")
sw(S,"at: [315, 520], az: -115, el: 35, lift: 45, tall: 240","at: [315, 520], az: -115, el: 35, lift: 12, tall: 240")
sw(S,"at: [315, 520], az: -115, el: 35, lift: 45, tall: 210","at: [315, 520], az: -115, el: 35, lift: 12, tall: 210")
sw(S,"az: -80, el: 28, lift: 18, tall: 150","az: -80, el: 28, lift: 8, tall: 150")
sw('s8-bars-046-055',"hold: '52.1', side: -0.15, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 260","hold: '52.1', side: 0.05, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 340")

exec(open('/tmp/k1/p19.py').read().split("H5=")[0])
W="he: [[390, 520, 0], [330, 518, 0]], "
rep('s3-bars-017-024', lambda l: "id: 'WU-01'" in l and "from: '18.3'" in l, [
"{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '18.3', until: '18.4', follow: true, "+W+"side: -0.25, a: { on: 'arrow', az: -150, el: 24, lift: 60, tall: 300, fov: 50, open: 0 } }",
"{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '18.4', until: '19.1', "+W+"a: { on: 'arena', at: [475, 525], az: -105, el: 71, lift: 70, tall: 430, fov: 40, open: 0 } }"])
def sw(folder,o,n):
    p='/tmp/k1/fs/src/scenes/fight/'+folder+'/lens.ts'; s=open(p).read(); assert s.count(o)==1,(o,s.count(o)); open(p,'w').write(s.replace(o,n))
sw('s3-bars-017-024',"az: -138, el: 62, lift: 40, tall: 300","az: -138, el: 62, lift: 12, tall: 300")
sw('s3-bars-017-024',"at: [315, 520], az: -115, el: 35, lift: 70, tall: 240, fov: 40, open: 0 }, b: { on: 'arena', at: [315, 520], az: -115, el: 35, lift: 70, tall: 210","at: [315, 520], az: -115, el: 35, lift: 45, tall: 240, fov: 40, open: 0 }, b: { on: 'arena', at: [315, 520], az: -115, el: 35, lift: 45, tall: 210")
sw('s3-bars-017-024',"az: -80, el: 28, lift: 50, tall: 150","az: -80, el: 28, lift: 18, tall: 150")
p='/tmp/k1/fs/src/scenes/fight/s8-bars-046-055/lens.ts'; s=open(p).read(); o="at: [700, 690], az: -130, el: 38, lift: 150, tall: 420"; assert s.count(o)==2; open(p,'w').write(s.replace(o,"at: [700, 690], az: -130, el: 38, lift: 118, tall: 420"))
rep('s6-bars-035-041', lambda l: "id: 'FR-04'" in l, [
"{ id: 'FR-04', from: '38.1', until: '39.1', he: [[700, 585, 150], [1215, 585, 250]], follow: true, a: { on: 'arrow', az: -138, el: 22, lift: 60, tall: 300, fov: 50, open: 0 } }"])

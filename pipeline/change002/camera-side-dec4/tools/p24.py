exec(open('/tmp/k1/p19.py').read().split("H5=")[0])
H5="he: [[515, 650, 150], [515, 650, 150]], "
rep('s8-bars-046-055', lambda l: "id: 'FI-07'" in l, [
"{ id: 'FI-07', "+K+"from: '52.1', until: '52.4', follow: true, "+H5+"side: 0.25, a: { on: 'boss', az: -100, el: 45, lift: 80, tall: 600, fov: 45, open: 0 } }",
"{ id: 'FI-07', "+K+"from: '52.4', until: '53.1', follow: true, "+H5+"a: { on: 'boss', az: -128, el: 50, lift: 110, tall: 320, fov: 45, open: 0 } }"])
E2="{ on: 'arena', at: [840, 645], az: -75, el: 30, lift: 90, tall: 500, fov: 50, open: 0 }"
rep('s8-bars-046-055', lambda l: "id: 'FI-09'" in l, [
"{ id: 'FI-09', "+K+"from: '54.1', until: '54.4+', he: [[515, 650, 150], [534, 679, 178]], a: { on: 'arena', at: [1780, 485], az: -140, el: 48, lift: 100, tall: 440, fov: 45, open: 0, over: [0.05, 0.6], ease: [0, 1] }, b: "+E2+" }",
"{ id: 'FI-09', "+K+"from: '54.4+', until: '55.3', he: [[534, 679, 178], [541, 704, 174]], a: "+E2+" }"])
def sw(folder,o,n,c=1):
    p='/tmp/k1/fs/src/scenes/fight/'+folder+'/lens.ts'; s=open(p).read(); assert s.count(o)==c,(o,s.count(o)); open(p,'w').write(s.replace(o,n))
S='s3-bars-017-024'
sw(S,"az: -150, el: 24, lift: 48, tall: 300","az: -150, el: 24, lift: 40, tall: 230")
sw(S,"until: '19.1', he: [[390, 520, 0], [330, 518, 0]], a: { on: 'arena', at: [475, 525], az: -105, el: 71, lift: 70, tall: 430","until: '19.1', he: [[390, 520, 0], [330, 518, 0]], a: { on: 'arena', at: [490, 525], az: -105, el: 71, lift: 70, tall: 350")

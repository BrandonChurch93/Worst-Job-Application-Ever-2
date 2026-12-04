exec(open('/tmp/k1/p19.py').read().split("H5=")[0])
H5="he: [[515, 650, 150], [515, 650, 150]], "
rep('s8-bars-046-055', lambda l: "id: 'FI-08'" in l and "from: '53.1'" in l, [
"{ id: 'FI-08', "+K+"from: '53.1', until: '53.2', follow: true, "+H5+"a: { on: 'boss', az: -90, el: 82, lift: 100, tall: 340, fov: 45, open: 0 } }"])
rep('s8-bars-046-055', lambda l: "id: 'FI-08'" in l and "from: '53.2'" in l, [
"{ id: 'FI-08', "+K+"from: '53.2', until: '53.3', follow: true, "+H5+"a: { on: 'boss', az: -45, el: 32, lift: 100, tall: 420, fov: 45, open: 0 } }"])
E2="{ on: 'arena', at: [700, 690], az: -130, el: 38, lift: 150, tall: 420, fov: 50, open: 0 }"
rep('s8-bars-046-055', lambda l: "id: 'FI-09'" in l, [
"{ id: 'FI-09', "+K+"from: '54.1', until: '54.4+', he: [[515, 650, 150], [534, 679, 178]], a: { on: 'arena', at: [1780, 485], az: -140, el: 48, lift: 100, tall: 440, fov: 45, open: 0, over: [0.05, 0.6], ease: [0, 1] }, b: "+E2+" }",
"{ id: 'FI-09', "+K+"from: '54.4+', until: '55.3', he: [[534, 679, 178], [541, 704, 174]], a: "+E2+" }"])
W="he: [[390, 520, 0], [330, 518, 0]], "
rep('s3-bars-017-024', lambda l: "id: 'WU-01'" in l, [
"{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '18.3', "+W+"a: { on: 'arena', at: [400, 522], az: -112, el: 32, lift: 40, tall: 270, fov: 45, open: 0 } }",
"{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '18.3', until: '19.1', follow: true, "+W+"side: -0.25, a: { on: 'arrow', az: -150, el: 24, lift: 60, tall: 300, fov: 50, open: 0 } }"])
p='/tmp/k1/fs/src/scenes/fight/s3-bars-017-024/lens.ts'; s=open(p).read()
o="a: { on: 'arrow', az: -138, el: 30, lift: 65, tall: 250, fov: 50, open: 0 }, b: { on: 'arrow', az: -138, el: 30, lift: 88, tall: 250, fov: 50, open: 0 }"; assert s.count(o)==1
s=s.replace(o,"a: { on: 'arrow', az: -138, el: 62, lift: 40, tall: 300, fov: 50, open: 0 }")
o="a: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 340, fov: 40, open: 0 }, b: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 290, fov: 40, open: 0 }"; assert s.count(o)==1
s=s.replace(o,"a: { on: 'arena', at: [315, 520], az: -115, el: 35, lift: 70, tall: 240, fov: 40, open: 0 }, b: { on: 'arena', at: [315, 520], az: -115, el: 35, lift: 70, tall: 210, fov: 40, open: 0 }")
open(p,'w').write(s)
rep('s3-bars-017-024', lambda l: "id: 'WU-05'" in l, [
"{ id: 'WU-05', keep: ['pane.0'], from: '22.1', until: '22.3', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 230, fov: 40, open: 0 }, b: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 210, fov: 40, open: 0 } }",
"{ id: 'WU-05', keep: ['pane.0'], from: '22.3', until: '23.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arrow', az: -80, el: 28, lift: 50, tall: 150, fov: 40, open: 0 } }"])

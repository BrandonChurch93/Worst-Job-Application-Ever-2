import re
exec(open('/tmp/k1/p4.py').read().split("sub('s3-bars")[0])
K="keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], "
sub('s8-bars-046-055','FI-09',"{ id: 'FI-09', "+K+"from: '54.1', until: '54.4+', he: [[1000, 620, 200], [1000, 620, 200]], a: { on: 'arena', at: [1780, 485], az: -140, el: 48, lift: 100, tall: 440, fov: 45, open: 0, over: [0.05, 0.5], ease: [0, 1] }, b: { on: 'arena', at: [1100, 560], az: -125, el: 35, tall: 1050, fov: 45, open: 0 } }",0)
sub('s8-bars-046-055','FI-09',"{ id: 'FI-09', "+K+"from: '55.2', until: '55.3', he: [[497, 712, 82], [497, 712, 82]], a: { on: 'arena', at: [790, 665], az: -72, el: 20, lift: 115, tall: 385, fov: 50, open: 0 } }",2)
p='/tmp/k1/fs/src/scenes/fight/s8-bars-046-055/lens.ts'
s=open(p).read()
H46="he: [[620, 640, 0], [620, 640, 0]], "
old=[l for l in s.split('\n') if "id: 'FI-01'" in l]; assert len(old)==1
new46=[
"  { id: 'FI-01', from: '46.1', until: '46.1+', "+H46+"side: -0.22, a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0 } },",
"  { id: 'FI-01', from: '46.1+', until: '46.3+', "+H46+"side: -0.22, a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0, over: [0, 0.12], ease: [0, 1] }, b: { on: 'arrow', az: -75, el: 12, lift: 45, tall: 250, fov: 45, open: 0 } },",
"  { id: 'FI-01', from: '46.3+', until: '46.4', "+H46+"a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 95, tall: 300, fov: 40, open: 0 } },",
"  { id: 'FI-01', from: '46.4', until: '46.4+', "+H46+"a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 95, tall: 300, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 100, tall: 275, fov: 40, open: 0 } },",
"  { id: 'FI-01', from: '46.4+', until: '47.1', "+H46+"a: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 100, tall: 275, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [709, 640], az: -90, el: 0, lift: 105, tall: 250, fov: 40, open: 0 } },"]
s=s.replace(old[0],'\n'.join(new46))
H5="he: [[515, 650, 150], [515, 650, 150]], "
o7=[l for l in s.split('\n') if "id: 'FI-07'" in l]; o8=[l for l in s.split('\n') if "id: 'FI-08'" in l]; assert len(o7)==1 and len(o8)==1
n7=[
"  { id: 'FI-07', "+K+"from: '52.1', until: '52.4', follow: true, "+H5+"a: { on: 'boss', az: -115, el: 38, lift: 110, tall: 420, fov: 45, open: 0 } },",
"  { id: 'FI-07', "+K+"from: '52.4', until: '53.1', follow: true, "+H5+"a: { on: 'boss', az: -70, el: 30, lift: 120, tall: 480, fov: 45, open: 0 } },"]
n8=[
"  { id: 'FI-08', "+K+"from: '53.1', until: '53.2', follow: true, "+H5+"a: { on: 'boss', az: -100, el: 62, lift: 100, tall: 380, fov: 45, open: 0 } },",
"  { id: 'FI-08', "+K+"from: '53.2', until: '53.3', follow: true, "+H5+"a: { on: 'boss', az: -140, el: 12, lift: 110, tall: 400, fov: 45, open: 0 } },",
"  { id: 'FI-08', from: '53.3', until: '54.1', hold: '52.1', "+H5+"side: -0.15, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 260, fov: 50, open: 0 } },"]
s=s.replace(o7[0],'\n'.join(n7)).replace(o8[0],'\n'.join(n8))
open(p,'w').write(s)

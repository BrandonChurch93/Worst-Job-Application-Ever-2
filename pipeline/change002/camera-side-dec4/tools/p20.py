exec(open('/tmp/k1/p19.py').read().split("H5=")[0])
rep('s2-bars-009-016', lambda l: "id: 'R1-03'" in l, [
"{ id: 'R1-03', from: '11.1', until: '11.4', he: [[700, 700, 0], [760, 680, 0]], a: { on: 'arrow', az: -90, el: 40, lift: 10, tall: 330, fov: 40, open: 0 } }",
"{ id: 'R1-03', from: '11.4', until: '12.1', follow: true, he: [[700, 700, 0], [760, 680, 0]], a: { on: 'arrow', az: -90, el: 40, lift: 10, tall: 330, fov: 40, open: 0 } }"])
p='/tmp/k1/fs/src/scenes/fight/s2-bars-009-016/lens.ts'; s=open(p).read()
o="a: { on: 'arena', at: [640, 650], az: -90, el: 2, lift: 300, tall: 700, fov: 36, open: 0, over: [0.25, 0.5]"; assert s.count(o)==1
s=s.replace(o,"a: { on: 'arena', at: [1000, 600], az: -90, el: 2, lift: 380, tall: 640, fov: 36, open: 0, over: [0.25, 0.5]"); open(p,'w').write(s)
p='/tmp/k1/fs/src/scenes/fight/s5-bars-033-034/lens.ts'; s=open(p).read()
o="a: { on: 'arena', at: [800, 560], az: -130, el: 14, lift: 100, tall: 900, fov: 40, open: 0 }"; assert s.count(o)==1
s=s.replace(o,"a: { on: 'arena', at: [920, 560], az: -130, el: 14, lift: 150, tall: 620, fov: 40, open: 0 }"); open(p,'w').write(s)
p='/tmp/k1/fs/src/scenes/fight/s4-bars-025-032/lens.ts'; s=open(p).read()
o="a: { on: 'boss', az: -50, el: 55, lift: 150, tall: 300, fov: 40, open: 0 } }"; assert s.count(o)==1
s=s.replace(o,"a: { on: 'boss', az: -95, el: 40, lift: 170, tall: 340, fov: 40, open: 0 } }"); open(p,'w').write(s)

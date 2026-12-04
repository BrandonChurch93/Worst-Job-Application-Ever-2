import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="    cone.visible = shaft > 0.004\n"
assert s.count(a)==1
s=s.replace(a,a+"""    {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      const paint = (g: THREE.Object3D | undefined, colour: number): number => { let n = 0; g?.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && !m.userData.painted && !(m.material as THREE.Material).transparent) { m.userData.painted = true; m.material = new THREE.MeshBasicMaterial({ color: colour, toneMapped: false, fog: false, side: THREE.DoubleSide }); n++ } }); return n }
      const boss = root.getObjectByName('boss-look1')
      const n1 = paint(root.getObjectByName('stand')?.children[0], 0xb000b0), n2 = paint(boss?.getObjectByName('boss-button') ?? boss?.children[0]?.children[0]?.children[3], 0x00b000)
      if (n1 + n2 > 0) console.log('DBG paint', n1, n2)
    }
""")
open(p,'w').write(s); print('paint applied')

import sys
p=sys.argv[1]+'/src/cursor/model/effects.ts'
s=open(p).read()
a="    this.sweat(look, surface)\n    this.cloud(look, surface)\n"
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __efSaid?: string }; const b = this.puffs.boundingSphere
      const sig = 't ' + look.time.toFixed(4) + ' steam ' + look.steam.toFixed(3) + ' sweat ' + look.sweat.toFixed(3) + ' dust ' + look.dust.toFixed(3) + ' smoke ' + look.smoke.map((q) => q.amount.toFixed(3) + '@' + q.x.toFixed(2) + ',' + q.y.toFixed(2)).join(';') + ' turn ' + turn.toFixed(3) + ' puffs ' + this.puffs.count + ' vis ' + this.puffs.visible + ' drops ' + this.drops.count + ' ro ' + this.puffs.renderOrder + ' id ' + this.puffs.id + ' mat ' + (this.puffs.material as THREE.Material).id + ' sph ' + (b ? [b.center.x, b.center.y, b.center.z, b.radius].map((v) => v.toFixed(1)).join(',') : 'none') + ' m0 ' + Array.from(this.puffs.instanceMatrix.array.slice(12, 15)).map((v) => v.toFixed(2)).join(',') + ' tint0 ' + Array.from(this.tint.array.slice(0, 4)).map((v) => v.toFixed(3)).join(',')
      if (sig !== g.__efSaid) { g.__efSaid = sig; console.log('DBG EF ' + sig) } }
""")
open(p,'w').write(s)

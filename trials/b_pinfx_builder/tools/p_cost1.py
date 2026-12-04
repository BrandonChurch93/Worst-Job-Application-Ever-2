# cost cure 1: each mesh of the fire is drawn with a fragment shader that holds only the branches of the kinds it holds at that moment. usage: p_cost1.py TREE
import sys
p=sys.argv[1]+'/src/table/real/lights/pinfx.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:60])
    s=s.replace(a,b)
rep("""interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
""","""interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial; cut?: Map<number, THREE.ShaderMaterial> }

// The cost of a picture, and nothing of its look: the fragment shader above holds a branch for every kind of piece, and the software renderer the film is drawn with pays for all of them on every pixel of every piece. So each mesh is drawn with a copy of the shader that holds only the branches of the kinds the mesh holds at that moment; the branches kept are word for word the same, in the same order, so every pixel is worked out as before. The copies share the mesh's uniforms and are made once for each set of kinds.
interface Branch { head: number; test: ((k: number) => boolean) | null }
const CHAIN = ((): { lines: string[]; branches: Branch[]; end: number } | null => {
  const lines = FRAG.split('\\n')
  const main = lines.findIndex((l) => l.startsWith('void main()'))
  const branches: Branch[] = []
  let end = -1
  for (let i = main; i >= 0 && i < lines.length; i++) {
    const l = lines[i]!
    const first = branches.length === 0 ? /^  if \\((.*)\\) \\{$/.exec(l) : null
    const next = branches.length > 0 ? /^  \\} else if \\((.*)\\) \\{$/.exec(l) : null
    const word = first ?? next
    if (word) {
      const parts = word[1]!.split(' && ').map((c) => /^kind ([<>]) (\\d+(?:\\.\\d+)?)$/.exec(c))
      if (parts.some((c) => !c)) return null
      branches.push({ head: i, test: (k) => parts.every((c) => (c![1] === '<' ? k < Number(c![2]) : k > Number(c![2]))) })
    } else if (branches.length > 0 && l === '  } else {') branches.push({ head: i, test: null })
    else if (branches.length > 0 && l === '  }') {
      end = i
      break
    }
  }
  return branches.length > 0 && end > 0 ? { lines, branches, end } : null
})()

// The shader for a set of kinds (bit k set: the mesh holds a piece of kind k).
function fragOf(mask: number): string {
  if (!CHAIN) return FRAG
  const { lines, branches, end } = CHAIN
  const kept = new Set<number>()
  for (let k = 0; k < 31; k++) {
    if (!(mask & (1 << k))) continue
    const j = branches.findIndex((b) => !b.test || b.test(k))
    if (j >= 0) kept.add(j)
  }
  const out = lines.slice(0, branches[0]!.head)
  let open = false
  branches.forEach((b, j) => {
    if (!kept.has(j)) return
    const to = j + 1 < branches.length ? branches[j + 1]!.head : end
    const head = lines[b.head]!
    // The first branch kept opens the chain; a branch that takes whatever is left stays the last.
    out.push(open ? head : b.test ? head.replace('  } else if (', '  if (') : '  {')
    for (let i = b.head + 1; i < to; i++) out.push(lines[i]!)
    open = true
  })
  if (open) out.push('  }')
  return [...out, ...lines.slice(end + 1)].join('\\n')
}

// Puts on a mesh the shader for the kinds it holds now.
function tailor(b: Built): void {
  let mask = 0
  for (let i = 0; i < b.geo.instanceCount; i++) {
    const k = b.p[i * 4 + 3]!
    if (k !== Math.round(k) || k < 0 || k > 30) {
      mask = -1
      break
    }
    mask |= 1 << k
  }
  if (mask < 0 || !CHAIN) {
    b.mesh.material = b.mat
    return
  }
  if (!b.cut) b.cut = new Map()
  let m = b.cut.get(mask)
  if (!m) {
    m = b.mat.clone()
    m.uniforms = b.mat.uniforms
    m.fragmentShader = fragOf(mask)
    b.cut.set(mask, m)
  }
  b.mesh.material = m
}
""")
rep("""    m.mesh.visible = list.length > 0
  }
  return pools
""","""    m.mesh.visible = list.length > 0
    tailor(m)
  }
  return pools
""")
rep("""  b.mat.uniforms.uDark!.value = dark
  b.mesh.visible = n > 0
}
""","""  b.mat.uniforms.uDark!.value = dark
  b.mesh.visible = n > 0
  tailor(b)
}
""")
rep("""  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)
  b.mesh.visible = n > 0
""","""  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)
  b.mesh.visible = n > 0
  tailor(b)
""")
open(p,'w').write(s)
print('ok')

def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; I='src/arena/wounds/index.ts'; S='src/arena/wounds/stuff.ts'; P='src/arena/wounds/plan.ts'
# 1. plates of the floor in the air
rep(P,"; streak?: number }\nexport function rubbleOf","; streak?: number; plate?: boolean }\nexport function rubbleOf")
rep(F,"    if (l) out.push({ ...l, streak: B.streak })\n","    if (l) out.push({ ...l, streak: B.streak, plate: true })\n",2)
rep(F,"        if (l) out.push({ ...l, streak: 1.6 })\n      }\n    }\n  })\n  return out\n}","        if (l) out.push({ ...l, streak: 1.6, plate: true })\n      }\n    }\n  })\n  return out\n}")
rep(F,"      if (l) out.push({ ...l, streak: 1.6 })\n    }\n    f += Math.round(span(C.every","      if (l) out.push({ ...l, streak: 1.6, plate: h(j * 7 + g, 60) < 0.6 })\n    }\n    f += Math.round(span(C.every")
rep(I,"stones?: THREE.InstancedMesh; glass: Lump[];","stones?: THREE.InstancedMesh; slabs?: THREE.InstancedMesh; glass: Lump[];")
rep(I,"""      raft.stones = m
      raft.group.add(m)
    }
""","""      raft.stones = m
      raft.group.add(m)
      // (The Builder, 3:46 PM MT: plates of the floor, pale on top, dark underneath, the floor's own material.) What the finishing beam throws up along its lips is drawn as
      // broken plates of the floor (the same piece and stuff as the rim's plates), not as stones. One place in each of the two meshes for every piece; the other stays empty.
      if (raft.lumps.some((l) => l.plate)) {
        const g = keep(box.clone())
        const life = new Float32Array(raft.lumps.length * 4), shape = new Float32Array(raft.lumps.length * 3)
        raft.lumps.forEach((l, i) => { life.set([l.born, 1, 0, 0], i * 4); shape.set([h(l.hole + 3, i, 336) - 0.5, 1.4 * (h(l.hole + 3, i, 337) - 0.5), 0.9 * h(l.hole + 3, i, 338)], i * 3) })
        g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
        g.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3))
        const s = new THREE.InstancedMesh(g, piece, raft.lumps.length)
        raft.lumps.forEach((l, i) => { const k = 0.8 + 0.2 * l.pale; s.setColorAt(i, col.setRGB(CERAMIC[0] * k, CERAMIC[1] * k, CERAMIC[2] * k)); s.setMatrixAt(i, none) })
        s.castShadow = true
        s.receiveShadow = true
        s.frustumCulled = false
        raft.slabs = s
        raft.group.add(s)
      }
    }
""")
rep(I,"          if (!at.shown || f >= raft.sweptL![n]!) { raft.stones!.setMatrixAt(n, none); return }","          const into = l.plate && raft.slabs ? raft.slabs : raft.stones!\n          if (l.plate && raft.slabs) raft.stones!.setMatrixAt(n, none)\n          if (!at.shown || f >= raft.sweptL![n]!) { into.setMatrixAt(n, none); return }")
rep(I,"""          raft.stones!.setMatrixAt(n, m4)
        })
        raft.stones.instanceMatrix.needsUpdate = true""","""          // A plate: as wide as long, thin; in the air it tumbles about its way, so its pale top and its dark underside show by turns; at rest it lies nearly flat.
          if (l.plate && raft.slabs) {
            const fade = (l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1) * keeps
            const thin = l.size * Math.max(0.12, Math.min(0.3, l.flat))
            const then = lumpAt(l, (f - 1 - l.born) / fps)
            way.set(at.x - then.x, at.y - then.y, at.z - then.z)
            const go = way.length()
            if (then.shown && go > 0.5) m4.compose(v.set(at.x, at.y, at.z), q.setFromUnitVectors(ALONG, way.divideScalar(go)).multiply(roll.setFromAxisAngle(ALONG, at.turn * 1.7)), sc.set(l.size * 1.1 + go * 0.35, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
            else m4.compose(v.set(at.x, at.y, thin * 0.5 * keeps + 0.5), q.setFromEuler(e.set(0.08 * Math.sin(l.turn * 3), 0.08 * Math.cos(l.turn * 5), l.turn)), sc.set(l.size * 1.1, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(fade))
          }
          into.setMatrixAt(n, m4)
        })
        raft.stones.instanceMatrix.needsUpdate = true
        if (raft.slabs) raft.slabs.instanceMatrix.needsUpdate = true""")
# more sizes
rep(F,"wake: { each: 2, size: [9, 66],","wake: { each: 2, size: [8, 92],")
rep(F,"size: [10, 54], out: [120, 340], high: [70, 220],","size: [10, 84], out: [120, 340], high: [70, 220],")
# 2. craters the blast laid flat give way to the floor as the day comes back
rep(S,"  col = mix( col, mend, vFlat * uDay.x * 0.9 );\n","""  col = mix( col, mend, vFlat * uDay.x * 0.9 );
  // And the mend gives way to the floor itself, in patches, so that by full day the floor there (and any word on it) is the room's own: a pale floor with one dark channel.
  if ( vFlat > 0.5 && wNoise( vP * 0.09 + 19.0 ) * 0.8 + wNoise( vP * 0.6 + 3.0 ) * 0.2 < uDay.x * 1.25 - 0.2 ) discard;
""")

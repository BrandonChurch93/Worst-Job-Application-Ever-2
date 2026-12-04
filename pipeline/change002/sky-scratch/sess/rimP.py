import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("  object.add(rim, rim.target)\n","  object.add(rim, rim.target)\n  const strikeLamp = new THREE.PointLight(new THREE.Color(0.7, 0.82, 1), 0, 0, 2)\n  strikeLamp.visible = false\n  strikeLamp.castShadow = false\n  object.add(strikeLamp)\n")
a="      object.worldToLocal(rim.position.set(Math.cos(way) * Math.cos(ROOM.rim.high), Math.sin(way) * Math.cos(ROOM.rim.high), Math.sin(ROOM.rim.high)).multiplyScalar(1000))\n    }\n"
rep(a,a+"""    { const sK = called.n === 10 ? wayPart('K') : []
      strikeLamp.visible = sK.length > 1 && lands && bolt.visible && glows > 0
      if (strikeLamp.visible) { strikeLamp.position.set(fx, fy, sK[1]!); const dm = Math.hypot(fx, fy, sK[1]!); strikeLamp.intensity = sK[0]! * glows * dm * dm } }
""")
rep("(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1))","(beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1) * (called.n === 10 ? (wayPart('E')[0] ?? 1) : 1))")
a="      answerMat.uniforms.uK!.value = back[1]!\n    }\n"
rep(a,a+"""    { const sA = called.n === 10 ? wayPart('A') : []
      if (sA.length > 2) { answer.visible = bolt.visible && down && glows > 0; answer.renderOrder = answer.userData.order = bo.behind[1]
        if (answer.visible) { answer.position.set(fx, fy, called.z + sA[2]!); answerMat.uniforms.uWide!.value = sA[0]!; answerMat.uniforms.uK!.value = sA[1]! * glows } } }
""")
open(p,'w').write(s)

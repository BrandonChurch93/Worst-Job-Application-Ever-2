import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("""  let peeking = false
  edge.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking) return
    const was = renderer.getRenderTarget(), u = edgeMat.uniforms
""","""  let peeking = false
  const dbg = { nth: 0 }
  edge.onBeforeRender = (renderer, scene, camera): void => {
    if (peeking) return
    const was = renderer.getRenderTarget(), u = edgeMat.uniforms
    dbg.nth++
    const way = String((globalThis as { __cone?: unknown }).__cone ?? 'A')
    if ((way === 'K0' && dbg.nth > 1) || (way === 'K1' && dbg.nth === 1)) { u.uEdge!.value.x = 0; u.uLift!.value.x = 0 }
    console.log('DBG peek', way, dbg.nth)
""")
rep("""      edge.visible = age < e.on.length
      if (edge.visible) {
""","""      edge.visible = age < e.on.length
      if (Number.isInteger(frame)) dbg.nth = 0
      if (edge.visible) {
""")
open(p,'w').write(s)

p='/tmp/p18join/src/arena/beyond.ts'; s=open(p).read()
a="  bolt.onBeforeRender = (renderer, _scene, camera): void => {\n    boltMat.uniforms.uPx!.value = px(renderer)\n    boltMat.uniforms.uView!.value.copy(size)\n    boltMat.uniforms.uLean!.value = leanOf(camera)\n"
assert s.count(a)==1
s=s.replace(a,a+"    { const f0 = seenAt(0, camera).clone(), t1 = seenAt(1, camera).clone(); console.log('DBG ' + filmFrameNow() + ' foot ' + Math.round((f0.x + 1) * 960) + ',' + Math.round((1 - f0.y) * 540) + ' top ' + Math.round((t1.x + 1) * 960) + ',' + Math.round((1 - t1.y) * 540) + ' z ' + t1.z.toFixed(2) + ' lean px ' + Math.round(leanOf(camera) * 960) + ' on ' + chan.on) }\n")
a="    const called = boltOf(frame, view), hit = flashOf(view)\n"
assert s.count(a)==1
s=s.replace(a,a+"    if (called.live) console.log('DBGS ' + frame + ' strike ' + called.n + ' page ' + called.x + ',' + called.y + ' z ' + called.z)\n")
a="    object.visible = true\n"
assert s.count(a)==1
s=s.replace(a,a+"    plates.visible = !(globalThis as { __noPlates?: boolean }).__noPlates\n")
a="    const called = boltOf(frame, view), hit = flashOf(view)\n"
assert s.count(a)==1
s=s.replace(a,a+"    if (called.live && frame !== null) { const l = lensOf(frame - called.since * SCENE.fps, view), q = l ? l(called.x, called.y, called.z) : null; console.log('DBGL ' + frame + ' lens ' + (l ? 'row' : 'none') + ' says ' + (q ? Math.round(q[0] * 1920) + ',' + Math.round(q[1] * 1080) : 'behind') + ' framed ' + (l ? framed(l, called, view, view.boss.form > 0.5) : '-')) }\n")
a="    const called = boltOf(frame, view), hit = flashOf(view)\n"
assert s.count(a)==1
s=s.replace(a,a+"""    if (called.n >= 0 && frame !== null && frame % 1 === 0) { const l = lensOf(frame - called.since * SCENE.fps, view); if (l) { const P = (q: [number, number] | null): string => (q ? Math.round(q[0] * 1920) + ',' + Math.round(q[1] * 1080) : 'behind'); const sb = BEYOND.bolt.seen; const c = l(view.boss.x, view.boss.y, sb.lift), fr = l(view.boss.x, view.boss.y, sb.lift + sb.boss); console.log('DBGC ' + frame + ' boss ' + P(c) + ' far ' + P(fr) + ' arrow ' + P(l(view.arrow.x, view.arrow.y, 0)) + ' :: ' + [...BEYOND.bolt.at[called.n]!.to, ...BEYOND.bolt.pool].map((to) => { const at = thingAt(to, view); if (!at) return to + ' gone'; return to + ' ' + P(l(at.x, at.y, at.z)) + ' top ' + P(l(at.x, at.y, at.z + BEYOND.bolt.high)) + ' ' + (framed(l, at, view, view.boss.form > 0.5) ? 'OK' : 'no') }).join(' | ')) } }
""")
open(p,'w').write(s)

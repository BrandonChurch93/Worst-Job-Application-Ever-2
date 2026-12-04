cp /tmp/p18/src/arena/beyond.ts /tmp/p18join/src/arena/beyond.ts && cd /tmp/sess && python3 - <<'P'
p='/tmp/p18join/src/arena/beyond.ts'; s=open(p).read()
open(p,'w').write(s)
P
python3 joindbg.py; sed -i "s/if (called.live \&\& frame !== null) { const l = lensOf/if (called.n >= 0 \&\& frame !== null) { const l = lensOf/; s/sb.lift + sb.boss)/sb.lift + sb.boss[1])/" /tmp/p18join/src/arena/beyond.ts
python3 - <<'P'
p='/tmp/p18join/src/arena/beyond.ts'; s=open(p).read()
a="    boltMat.uniforms.uLean!.value = leanOf(camera)\n"; assert s.count(a)==1
s=s.replace(a,a+"    if (chan.on && (globalThis as any).__path) { const L = boltMat.uniforms.uLean!.value as number, P = (globalThis as any).__path as { main: number[][]; forks: number[][][] }; const span = (pts: number[][]): string => { let lo = 9999, hi = -9999; for (const q3 of pts) { const q = bolt.localToWorld(spot.set(q3[0]!, q3[1]!, q3[2]!)).project(camera); if (q.z > 1 || q.z < -1 || q.y > 1 || q.y < -1) continue; const x = (q.x + L * Math.min(1, Math.max(0, (q3[2]! - chan.foot.z) / (chan.top.z - chan.foot.z))) + 1) * 960; lo = Math.min(lo, x); hi = Math.max(hi, x) } return Math.round(lo) + '..' + Math.round(hi) }; const f = seenAt(0, camera); console.log('DBGO foot ' + Math.round((f.x + 1) * 960) + ',' + Math.round((1 - f.y) * 540) + ' main x ' + span(P.main) + ' forks x ' + P.forks.map(span).join(' ') + ' lean ' + L.toFixed(3) + ' seen ' + bolt.visible) }\n")
b2="    const b = BEYOND.bolt, path = channelOf(key, ex, ey, ez, turn)\n"; assert s.count(b2)==1
s=s.replace(b2,b2+"    ;(globalThis as any).__path = path\n")
s=s.replace("framed(l, called, view, view.boss.form > 0.5)","framed(l, called, view, view.boss.form > 0.5, called.n)").replace("framed(l, at, view, view.boss.form > 0.5)","framed(l, at, view, view.boss.form > 0.5, called.n)")
c="    const called = boltOf(frame, view), hit = flashOf(view)\n"; assert s.count(c)==1
s=s.replace(c,c+"    if (frame !== null && frame % 1 === 0 && called.n >= 0 && called.since === 0) console.log('DBGV ' + frame + ' ' + JSON.stringify(view))\n")
open(p,'w').write(s)
P
cd /tmp/p18join && npx tsc --noEmit -p . | head -3

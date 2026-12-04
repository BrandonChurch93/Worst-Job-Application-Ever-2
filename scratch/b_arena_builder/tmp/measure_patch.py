import re
R='/tmp/join2/'
def sub(path, old, new, count=1):
    s=open(R+path).read(); assert s.count(old)==count, (path, s.count(old)); open(R+path,'w').write(s.replace(old,new))
def app(path, text):
    open(R+path,'a').write(text)
app('src/arena/lava/under.ts', "\n;(globalThis as any).__lava = { lavaUnder, lavaDull, lavaFill, lavaWall, lavaSoot, lavaDay, lavaBounceK, lavaNear }\n")
app('src/arena/wounds/stuff.ts', "\n;(globalThis as any).__now = now\n")
sub('src/scenes/fight/kit/room.ts', "    roomLightSet(s.v?.[0] ?? 0)\n", "    roomLightSet(s.v?.[0] ?? 0)\n    if ((s.v?.[0] ?? 0) >= 5827) (globalThis as any).__arenaGo = true\n")
sub('src/arena/finish.ts', "    after?.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)\n", "    after?.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)\n    if (filmFrameNow() === 10070) (globalThis as any).__arenaGo = true\n")
m = """    { const G = globalThis as any; if (G.__arenaGo && view === 'beauty') {
      const seenAll = (o: THREE.Object3D): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true }
      const names: Record<string, number> = {}; const lights: unknown[] = []
      shot.scene.traverse((o) => {
        if (!seenAll(o)) return
        const L = o as THREE.Light; if (L.isLight) { lights.push([o.type, o.name, +L.intensity.toFixed(3), L.color.toArray().map((c) => +c.toFixed(3)), o.position.toArray().map((c) => Math.round(c))]); return }
        const me = o as THREE.Mesh; const st = me.material as THREE.Material | undefined; if (!st || Array.isArray(st)) return
        let path = ''; for (let q: THREE.Object3D | null = o, i = 0; q && i < 5; q = q.parent, i++) if (q.name) path = q.name + '/' + path
        const key = path + '|' + o.type + '|' + st.type + (st.transparent ? '|see-through' : '') + '|ro' + o.renderOrder; names[key] = (names[key] ?? 0) + 1
      })
      const val = (x: any): unknown => (x && x.value !== undefined ? (typeof x.value === 'number' ? +x.value.toFixed(4) : x.value.toArray ? x.value.toArray().map((c: number) => +c.toFixed(4)) : null) : null)
      const dump = (o: any): Record<string, unknown> => Object.fromEntries(Object.keys(o ?? {}).map((k) => [k, val(o[k])]))
      throw new Error('ARENA-MEASURE ' + JSON.stringify({ room, key: look.key, dome: look.dome, exposure: look.exposure, glow: look.glow, lava: dump(G.__lava), now: dump(G.__now), fog: (shot.scene as any).fog ?? null, bg: (shot.scene.background as any)?.isColor ? (shot.scene.background as THREE.Color).toArray() : typeof shot.scene.background, lights, names }) + ' ARENA-END')
    } }
"""
sub('src/core/renderer.ts', "    r.render(shot.scene, shot.camera)\n", m + "    r.render(shot.scene, shot.camera)\n")

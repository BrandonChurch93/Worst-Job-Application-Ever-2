import sys
root=sys.argv[1]; which=sys.argv[2:]
p=root+'/tests/c8s-sky.test.ts'; s=open(p).read()
if 'legs' in which:
    a="    expect(src.match(/renderer\\.render\\(scene, camera\\)/g)).toHaveLength(1)\n"; assert s.count(a)==1
    s=s.replace(a,"    expect(src.match(/renderer\\.render\\(scene, camera\\)/g)).toHaveLength(2)\n")
if 'lean' in which:
    a="      expect(framed(lens, hit, v, true, hit.n)).toEqual({ turn: hit.turn, high: hit.high })\n      const lone = 'far' in strike ? strike.far : null\n"; assert s.count(a)==1
    s=s.replace(a,"      const lone = 'far' in strike ? strike.far : null\n      expect(framed(lens, hit, v, true, hit.n, false, [], lone ? lone.lean : 0)).toEqual({ turn: hit.turn, high: hit.high })\n")
    a="    expect(src).not.toMatch(/globalThis/)\n  })\n\n  it('the strike of FALL falls four frames after the cut and dies while it burns:"; assert s.count(a)==1
    new = r"""    expect(src).not.toMatch(/globalThis/)
  })

  it('the strike of FALL is kept off the health bar, the boss, the arrow and the fighting figure the way it is drawn, leaning the other way: at the film\'s own view of its first frame the guard passes its leaned way, and on every frame it is drawn in its place is the same', () => {
    const b = BEYOND.bolt, own = b.at.find((s) => s.cue === 'FALL')!, n = b.at.indexOf(own)
    if (!('far' in own)) throw new Error('the strike of FALL has no place of its own')
    const first = CUE.FALL + own.after
    const drawn = Array.from({ length: b.lives }, (_, i) => i).filter((i) => i < b.full || i >= b.again[0])
    expect(drawn.map((i) => first + i)).toEqual([9562, 9563, 9564, 9569, 9570])
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    let v: BossView | null = null
    while (stage.page.id === 'step4' && !v) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr !== first) continue
      stage.frameAt(stage.time)
      v = viewNow()
    }
    expect(v).not.toBeNull()
    const hit = boltOf(first, v!), lens = lensOf(first, v!)!
    expect(hit.n).toBe(n)
    const body = v!.boss.form > 0.5 && !((v!.boss.gone ?? 0) >= 1)
    const lived: Seen[] = drawn.map((i) => ({ lens: i === 0 ? lens : lensOf(first + i, v!), parts: figureAt(first + i) })).filter((f): f is Seen => f.lens !== null && f.parts.length > 0)
    expect(lived).toHaveLength(drawn.length)
    expect(framed(lens, hit, v!, body, n, false, lived, own.far.lean)).toEqual({ turn: hit.turn, high: hit.high })
    for (const i of drawn) {
      const later = boltOf(first + i, v!)
      expect([later.n, later.x, later.y, later.z, later.turn, later.high]).toEqual([n, hit.x, hit.y, hit.z, hit.turn, hit.high])
    }
    setFilmFrame(null)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const path = channelOf\(n, fx, fy, at\.z, turn \+ lean, lo\)/)
    expect(src).toMatch(/const run = framed\(lens, at, view, body, n, false, lived, lone \? lone\.lean : 0\)/)
  })

  it('the strike of FALL falls four frames after the cut and dies while it burns:"""
    s=s.replace(a,new)
open(p,'w').write(s)
if 'order' in which:
    p=root+'/tests/c8s-roomlight.test.ts'; s=open(p).read()
    a="\"import { shadowTall } from '../post/studio'\"])"; assert s.count(a)==1
    s=s.replace(a,"\"import { shadowTall } from '../post/studio'\", \"import { lavaBounceK, lavaDull, lavaSoot, lavaUnder, lavaWall } from './lava/under'\"])")
    open(p,'w').write(s)

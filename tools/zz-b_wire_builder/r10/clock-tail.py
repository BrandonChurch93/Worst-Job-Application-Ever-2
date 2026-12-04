import json,sys
root=sys.argv[1]
p=root+'/src/film-order.json'; o=json.load(open(p))
s=o['fightLong']['score']
if 'tailBar' not in s:
    new={}
    for k,v in s.items():
        new[k]=v
        if k=='lastBar': new['tailBar']=79; new['tailBeats']=10
    o['fightLong']['score']=new
    open(p,'w').write(json.dumps(o,indent=2)+'\n')
f=root+'/src/film-clock.ts'; t=open(f).read()
def rep(a,b):
    global t
    assert a in t, a
    t=t.replace(a,b,1)
if 'tailBeats' not in t:
    rep("""  if (!m) throw new Error(`no such beat: ${at}`)
  return framesOf((Number(m[1]) - SCORE.firstBar) * 4 + Number(m[2]) - 1 + (Number(m[1]) >= SCORE.breathBar ? SILENT : 0))""",
"""  if (!m) throw new Error(`no such beat: ${at}`)
  const bar = Number(m[1]), part = Number(m[2]) - 1
  if (bar < SCORE.firstBar || (bar > SCORE.lastBar && bar < SCORE.tailBar) || (bar >= SCORE.tailBar && (bar - SCORE.tailBar) * 4 + part > SCORE.tailBeats)) throw new Error(`not a beat of the film: ${at}`)
  const bars = bar <= SCORE.lastBar ? bar - SCORE.firstBar : SCORE.lastBar - SCORE.firstBar + 1 + bar - SCORE.tailBar
  return framesOf(bars * 4 + part + (bar >= SCORE.breathBar ? SILENT : 0))""")
    rep("export const scoreFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SILENT)",
        "export const scoreFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + SILENT)")
    rep("export const fightPlayedFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SILENT + LAST)",
        "export const fightPlayedFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + SILENT + LAST)")
    rep("// The fight as the film plays it: the score and, after its last bar, `lastSpan` beats before the arms go up.",
        "// The fight as the film plays it: the score, which after its last bar joins the track again at `tailBar` for `tailBeats` beats (the fight helper's numbers), and `lastSpan` beats more before the arms go up.")
    open(f,'w').write(t)
f=root+'/tests/wire-film-clock.test.ts'; t=open(f).read()
a="expect({ base: s.base, beatSeconds: s.beatSeconds, fps: s.fps, firstBar: s.firstBar, lastBar: s.lastBar }).toEqual({ base: SCORE.base, beatSeconds: SCORE.beatSeconds, fps: SCORE.fps, firstBar: SCORE.firstBar, lastBar: SCORE.lastBar })"
if a in t:
    t=t.replace(a,"expect({ base: s.base, beatSeconds: s.beatSeconds, fps: s.fps, firstBar: s.firstBar, lastBar: s.lastBar, tailBar: s.tailBar, tailBeats: s.tailBeats }).toEqual({ base: SCORE.base, beatSeconds: SCORE.beatSeconds, fps: SCORE.fps, firstBar: SCORE.firstBar, lastBar: SCORE.lastBar, tailBar: SCORE.tailBar, tailBeats: SCORE.tailBeats })")
    a2="      for (let bar = s.firstBar; bar <= s.lastBar; bar++) for (let beat = 1; beat <= 4; beat++) expect(scoreBeatAt(`${bar}.${beat}`), `${bar}.${beat}`).toBe(beatAt(`${bar}.${beat}`))\n"
    assert a2 in t
    t=t.replace(a2,a2+"      for (const at of ['79.1', '79.3', '80.1', '80.3', '81.2', '81.3']) expect(scoreBeatAt(at), at).toBe(beatAt(at))\n      for (const at of ['72.1', '78.4', '81.4']) expect(() => scoreBeatAt(at), at).toThrow(/not a beat of the film/)\n      expect(order.fightLong.lastSpan).toBe(0)\n")
    open(f,'w').write(t)

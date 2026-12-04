import sys
p='/home/user/workspace/wja/src/boss/finish/camera.ts'; s=open(p).read()
i=s.index("const FILM_ROWS: Row[] = ["); j=s.index("\n]\n",i)+3
near,rise=open(sys.argv[1]).read().strip(),sys.argv[2]
new="""const NEAR: Record<string, Partial<Row>> = {
%s
}
const FILM_ROWS: Row[] = [
  ...ROWS.filter((r) => r.after === 'arms' || ['behind', 'room'].includes(r.name)).map((r): Row => ({ ...r, ...(NEAR[r.name] ?? {}) })),
  { name: 'rise', after: 'fire', from: EARLY.rise, view: 'end', %s, b: OVER, ease: 'lift', glass: 0.25, fade: ['pane.1'], lit: EARLY.lit },
  { name: 'over', after: 'fire', from: EARLY.top, view: 'end', a: OVER, b: { ...OVER, az: UPRIGHT }, ease: 'smooth', glass: 0.25, lit: EARLY.lit },
  { name: 'close', after: 'fire', from: EARLY.close, view: 'end', a: { ...OVER, az: UPRIGHT }, b: { at: CAMERA.top.at, az: UPRIGHT, el: 90, tall: CAMERA.top.tall, fov: ABOVE.fov }, ease: 'smooth', glass: 0.25, lit: EARLY.lit },
  { name: 'top', after: 'fire', from: CAMERA.climb[1], view: 'above' }
]
""" % (near,rise)
open(p,'w').write(s[:i]+new+s[j:])

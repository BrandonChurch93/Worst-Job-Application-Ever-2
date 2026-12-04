p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
a=s.index("// Whether a thing stands in the picture for a strike: see `bolt.seen`.")
b=s.index("// The strike of lightning at a film frame:")
new='''// Whether a thing stands in the picture for a strike: see `bolt.seen`.
export function framed(lens: (x: number, y: number, z: number) => [number, number] | null, at: { x: number; y: number; z: number }, view: BossView, body: boolean): boolean {
  const s = BEYOND.bolt.seen, bar = BEYOND.bolt.bar
  const p = lens(at.x, at.y, at.z), q = lens(at.x, at.y, at.z + s.up)
  if (!p || !q || q[1] >= p[1]) return false
  if (p[0] < s.x[0] || p[0] > s.x[1] || p[1] < s.y[0] || p[1] > s.y[1]) return false
  const under = bar.y / bar.high, x0 = (bar.x[0] - bar.clear) / bar.wide, x1 = (bar.x[1] + bar.clear) / bar.wide
  let by = p[0] + ((q[0] - p[0]) * (p[1] - under)) / (p[1] - q[1])
  if (by > x0 && by < x1) by = by - x0 < x1 - by ? x0 : x1
  const edge = p[0] + ((by - p[0]) * p[1]) / (p[1] - under)
  if (edge < s.out[0] || edge > s.out[1]) return false
  if (body) {
    const c = lens(view.boss.x, view.boss.y, s.lift), e = lens(view.boss.x, view.boss.y, s.lift + s.boss[1])
    if (c && e) {
      const k = Math.hypot((e[0] - c[0]) * s.wide, e[1] - c[1]) / s.boss[1]
      if (Math.abs(p[0] - c[0]) * s.wide < k * s.boss[0] && p[1] > c[1] - k * s.boss[2]) return false
    }
  }
  const a = lens(view.arrow.x, view.arrow.y, 0)
  if (a && Math.abs(p[0] - a[0]) < s.arrow && p[1] > a[1] - s.arrow * s.wide) return false
  return true
}

'''
s=s[:a]+new+s[b:]
x="    seen: { x: [0.2, 0.8], y: [0.2, 0.92], out: [0.1, 0.9], boss: 260, lift: 90, arrow: 0.045, wide: 16 / 9 },\n"
assert s.count(x)==1
s=s.replace(x,"    seen: { x: [0.2, 0.8], y: [0.2, 0.92], out: [0.2, 0.8], up: 200, boss: [200, 260, 150], lift: 90, arrow: 0.045, wide: 16 / 9 },\n")
x="the channel above it leaving by the top edge and not a side (out), not on or behind the boss (its half width in page px, the height of its middle) nor over the arrow (a share of the width), in a picture `wide` to 1 high."
assert s.count(x)==1
s=s.replace(x,"the channel above it (its way in the picture read `up` px above the thing), once it has leant clear of the health bar, leaving by the top edge inside `out` and not by a side or a corner, not on, before or behind the boss (boss: its half width, the height that measures it in the picture and how far its top stands over its middle, page px; lift: the height of its middle) nor over the arrow (a share of the width), in a picture `wide` to 1 high.")
open(p,'w').write(s)

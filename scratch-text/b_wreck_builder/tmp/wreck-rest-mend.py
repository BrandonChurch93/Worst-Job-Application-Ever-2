import sys
p=sys.argv[1]; s=open(p).read()
a="""  for (let k = 0; k < 3 && nearArrow(at.x, at.y, born, 0); k++) at = inside(offArrow(at.x, at.y, born, 14 + 10 * k))
  return at
}"""
b="""  for (let k = 0; k < 3 && nearArrow(at.x, at.y, born, 0); k++) at = inside(offArrow(at.x, at.y, born, 14 + 10 * k))
  // (The wiring helper's draft base de41714c, December 1, 11:15 PM MT, the fight helper's new path with the film-only lengths on: the push off the arrow's rests above came last and put
  // five thrown pieces back onto the ground kept for his last walk, as near as 102 px to its line where 140 is kept; with the lengths off, fourteen.) Both hold at once: a piece the
  // push off his rests has left on the kept ground is set at the kept ground's edge again and slid along that edge, 12 px at a time to either side, to the nearest place where he
  // does not rest. Where the first push already left it clear of both, as on every piece of join cb4be3a6, nothing is changed.
  if (nearKeep(at.x, at.y).d >= KEEP.clear) return at
  const edge = inside(pushClear(at.x, at.y, 14, salt % 2 === 0))
  for (let k = 0; k <= 40; k++) for (const s of salt % 2 === 0 ? [1, -1] : [-1, 1]) {
    const q = inside(pushClear(edge.x + s * k * 12, edge.y, 14, salt % 2 === 0))
    if (nearKeep(q.x, q.y).d >= KEEP.clear && !nearArrow(q.x, q.y, born, 0) && !overBar(q.x, q.y)) return q
  }
  return edge
}"""
assert s.count(a)==1; open(p,'w').write(s.replace(a,b)); print('mended',p)

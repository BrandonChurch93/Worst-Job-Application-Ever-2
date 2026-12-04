import sys
p=sys.argv[1]+'/src/arena/lava/index.ts'; s=open(p).read()
a="    for (const s of SEAMS) for (const p of s.points) if (Math.hypot(p.x - at.x, p.y - at.y) <= GEYSERS.slide) spots.push(p)\n"
assert s.count(a)==1
s=s.replace(a,'''    // Where the point lies on the kept floor under the Submit button and its words, the jet may slide farther along the seams to stand clear of it.
    const slide = floorKept(at.x, at.y, o.width * LAVA.geyser.hole) ? GEYSERS.keptSlide : GEYSERS.slide
    for (const s of SEAMS) for (const p of s.points) if (Math.hypot(p.x - at.x, p.y - at.y) <= slide) spots.push(p)
''')
a="  slide: 130, cut: [1, 0.8, 0.64, 0.5], dies: 1"
assert s.count(a)==1
s=s.replace(a,"  slide: 130, keptSlide: 340, cut: [1, 0.8, 0.64, 0.5], dies: 1")
open(p,'w').write(s); print('ok')

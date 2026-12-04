import sys
root=sys.argv[1]
def edit(path,pairs):
    s=open(root+path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a[:60])
        s=s.replace(a,b)
    open(root+path,'w').write(s)
edit('/src/arena/roomlight.ts',[
 ("Day until DARK; the daylight drains to a quarter of the page's light 24 frames before ARRIVAL and is held there until 56 frames after it (frame 7700); from there the room comes up","Day until ARRIVAL, the frame at which the Submit button comes out of the page and the boss begins to form: nothing darkens at the tick of the box; from there the daylight drains to a quarter of the page's light in 56 frames (frame 7700), as the hull rises; from there the room comes up"),
 ("    [CUE.DARK, 0],\n    [CUE.ARRIVAL - 24, 0.81],\n    [CUE.ARRIVAL, 0.81],\n    [CUE.ARRIVAL + 56, 0.81],\n","    [CUE.ARRIVAL, 0],\n    [CUE.ARRIVAL + 56, 0.81],\n"),
 ("tallIn: the frames after DARK at which it starts to grow from nothing and the frames it takes: the site hands the live page over to the film one frame after DARK, and that frame and the one before it are drawn with the page's own shadows. From there it is one value to the scene's last frame.","tallIn: the frames after ARRIVAL at which it starts to grow from nothing and the frames it takes: up to there the film is drawn with the page's own shadows, the frame one after DARK at which the site hands the live page over to the film among them. From there it is one value to the scene's last frame."),
 ("// How much more of its height a thing keeps for its shadow at a film frame: nothing until `tallIn[0]` frames after DARK,","// How much more of its height a thing keeps for its shadow at a film frame: nothing until `tallIn[0]` frames after ARRIVAL,"),
 ("ease((frame - CUE.DARK - ROOM.tallIn[0]) / ROOM.tallIn[1])","ease((frame - CUE.ARRIVAL - ROOM.tallIn[0]) / ROOM.tallIn[1])"),
])
edit('/tests/c8s-roomlight.test.ts',[
 ("  it('is day until DARK and starts to fall there', () => {\n    for (const f of [0, C.TICK, C.TICK + 100, C.DARK]) expect(roomLight(f)).toBe(0)\n    expect(roomLight(C.DARK + 30)).toBeGreaterThan(0)\n",
  "  it('is day until ARRIVAL, through the tick of the box and every frame after it, and starts to fall there', () => {\n    for (const f of [0, C.TICK, C.TICK + 100, C.DARK, C.DARK + 30, C.ARRIVAL - 24, C.ARRIVAL]) expect(roomLight(f)).toBe(0)\n    for (let f = C.DARK; f <= C.ARRIVAL; f += 0.125) expect(roomLight(f)).toBe(0)\n    expect(roomLight(C.ARRIVAL + 30)).toBeGreaterThan(0)\n"),
 ("  it('never brightens from DARK to ARRIVAL, from FORMED to ROUND2 nor from 30 frames after ROUND2 to a second after STAGE2, is dark through the power-up, is a quarter of the light from 24 frames before ARRIVAL, and stays between 0 and 1'",
  "  it('never brightens from DARK to 56 frames after ARRIVAL, from FORMED to ROUND2 nor from 30 frames after ROUND2 to a second after STAGE2, is dark through the power-up, is a quarter of the light 56 frames after ARRIVAL with no step of more than a twentieth on the way, and stays between 0 and 1'"),
 ("    for (const [from, to] of [[C.DARK, C.ARRIVAL], [C.FORMED, C.ROUND2]","    for (const [from, to] of [[C.DARK, C.ARRIVAL + 56], [C.FORMED, C.ROUND2]"),
 ("    for (const f of [C.ARRIVAL - 24, C.ARRIVAL]) expect(1 - ROOM.dark * roomLight(f)).toBeCloseTo(0.25, 1)\n    expect(roomLight(C.FORMED)).toBeLessThan(roomLight(C.ARRIVAL))\n",
  "    expect(1 - ROOM.dark * roomLight(C.ARRIVAL + 56)).toBeCloseTo(0.25, 1)\n    for (let f = C.ARRIVAL; f < C.ARRIVAL + 56; f++) expect(roomLight(f + 1) - roomLight(f)).toBeLessThan(0.05)\n    expect(roomLight(C.FORMED)).toBeLessThan(roomLight(C.ARRIVAL + 56))\n"),
 ("no longer shadows, the room\\'s light within a thousandth; the long shadows grow in after it over about 30 frames and stay'","no longer shadows, the room\\'s light within a thousandth; the long shadows wait for ARRIVAL, grow in after it over about 30 frames and stay'"),
 ("    for (let f = C.DARK - 2; f <= C.DARK + ROOM.tallIn[0]; f += 0.125) expect(roomTall(f)).toBe(0)\n","    for (let f = C.DARK - 2; f <= C.ARRIVAL + ROOM.tallIn[0]; f += 0.125) expect(roomTall(f)).toBe(0)\n"),
 ("    for (let f = C.DARK; f <= C.DARK + ROOM.tallIn[0] + ROOM.tallIn[1] + 5; f += 0.5) {","    for (let f = C.DARK; f <= C.ARRIVAL + ROOM.tallIn[0] + ROOM.tallIn[1] + 5; f += 0.5) {"),
 ("    for (const f of [C.DARK + ROOM.tallIn[0] + ROOM.tallIn[1], C.ARRIVAL, C.FIRE, C.END]) expect(roomTall(f)).toBe(ROOM.tall)","    for (const f of [C.ARRIVAL + ROOM.tallIn[0] + ROOM.tallIn[1], C.FORMED, C.FIRE, C.END]) expect(roomTall(f)).toBe(ROOM.tall)"),
])

import sys
r=sys.argv[1]
p=r+'/src/arena/roomlight.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
i=s.index("  // tall: how much more of its height"); j=s.index("\n",i)
s=s[:i]+"  // tall: how much more of its height a thing keeps for its shadow through the boss scene of the film, so the shadows are long. tallFrom: the frames after ARRIVAL at which it starts, whole at once: the frame of the first cut of the lens (7700), so while the Submit button rises out of the page and flies, its shadow is the page's own short one and lies under it, and the long shadows begin with the new picture"+s[j:]
rep("  tallIn: [1, 54],","  tallFrom: 56,")
rep("// How much more of its height a thing keeps for its shadow at a film frame: nothing until `tallIn[0]` frames after ARRIVAL, then eased up to `tall`, nothing after the scene.","// How much more of its height a thing keeps for its shadow at a film frame: nothing before `tallFrom` frames after ARRIVAL, `tall` from that frame on, nothing after the scene.")
rep("  return frame > SCENE.last ? 0 : ROOM.tall * ease((frame - CUE.ARRIVAL - ROOM.tallIn[0]) / ROOM.tallIn[1])","  return frame > SCENE.last || frame < CUE.ARRIVAL + ROOM.tallFrom ? 0 : ROOM.tall")
open(p,'w').write(s)
p=r+'/tests/c8s-roomlight.test.ts'; s=open(p).read()
rep("import { BREAKS, CUE, SCENE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'\n","import { BREAKS, CUE, SCENE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'\nimport { sceneRow } from '../src/boss/film/shots'\n")
rep("the long shadows wait for ARRIVAL, grow from nothing at the frame after it to the whole by the last frame of that row, 7699, and stay'","the long shadows wait through the row in which the button comes out and flies, to its last frame 7699, are whole at the first frame after the cut of the lens, and stay'")
a=s.index("    for (let f = C.DARK - 2; f <= C.ARRIVAL + ROOM.tallIn[0]; f += 0.125)"); b=s.index("    expect(roomTall(C.END + 1)).toBe(0)")
s=s[:a]+"""    const cut = C.ARRIVAL + ROOM.tallFrom
    for (let f = C.DARK - 2; f < cut; f += 0.125) expect(roomTall(f)).toBe(0)
    expect(sceneRow(cut - 1)).toBe(sceneRow(C.ARRIVAL + 1))
    expect(sceneRow(cut)).not.toBe(sceneRow(cut - 1))
    for (const f of [cut, cut + 0.5, C.FORMED, C.FIRE, C.END]) expect(roomTall(f)).toBe(ROOM.tall)
"""+s[b:]
open(p,'w').write(s)

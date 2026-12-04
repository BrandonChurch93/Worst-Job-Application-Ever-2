import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; back=sys.argv[2]; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b)
rep("so nothing in front of the cap goes bright in a shaded scene; the shaft of light on the Submit button,","so nothing in front of the cap goes bright in a shaded scene; back: after GONE, while the storm breaks, the veil's shade comes back over the cap as [this share of it, from this share of the day being back, in full by this share], eased; before that the cap keeps all of its own colour, and by the time the day is whole the veil itself is gone; the cap's own light outruns what is left of the storm in those frames; the shaft of light on the Submit button,")
rep("face: [0, 2, 1, 12], shaft:","face: [0, 2, 1, 12], back: [%s], shaft:"%back)
rep("import { ROOM, roomDimNow, roomLightNow, roomRimNow, roomShaftNow, setRoomStroke } from './roomlight'","import { ROOM, roomDayNow, roomDimNow, roomLightNow, roomRimNow, roomShaftNow, setRoomStroke } from './roomlight'")
rep("    veilMat.uniforms.uSeen!.value = seen\n","    veilMat.uniforms.uSeen!.value = seen\n    veilMat.uniforms.uFace!.value.x = BEYOND.veil.face[0] + (BEYOND.veil.back[0] - BEYOND.veil.face[0]) * smooth((roomDayNow() - BEYOND.veil.back[1]) / (BEYOND.veil.back[2] - BEYOND.veil.back[1]))\n")
open(p,'w').write(s); print('face1 applied')

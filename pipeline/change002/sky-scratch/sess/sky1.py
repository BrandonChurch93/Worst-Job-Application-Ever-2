import sys
t=sys.argv[1]
p=t+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b)
rep("roomShaftNow, setRoomStroke } from './roomlight'","roomShaftNow, setRoomStroke, skyStrike } from './roomlight'")
rep("    const sharpAt = bolt.visible && down && glows > 0 && frame !== null","    skyStrike.value.set(called.x, called.y, called.z, bolt.visible && frame !== null ? glows : 0)\n    const sharpAt = bolt.visible && down && glows > 0 && frame !== null")
rep("    dispose(): void {\n","    dispose(): void {\n      skyStrike.value.set(0, 0, 0, 0)\n")
open(p,'w').write(s)
p=t+'/src/arena/roomlight.ts'; s=open(p).read()
rep("import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'\n","import * as THREE from 'three'\nimport { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'\n")
rep("// What is left of the room's own light for the picture now being drawn,","// The lightning's stroke for the picture now being drawn, as the sky said it at its last posing, for the other parts' own materials, which take this object as a uniform: x, y the foot of the stroke on the page (page px), z its height over the floor (px; under 0 where a far bolt's foot is hidden behind the ground), w its strength, 0 to 1, with its die-away in it and not times the room's light; w is 0 on every frame without a stroke and on the live site.\nexport const skyStrike = { value: new THREE.Vector4(0, 0, 0, 0) }\n\n// What is left of the room's own light for the picture now being drawn,")
open(p,'w').write(s); print('sky1 applied')

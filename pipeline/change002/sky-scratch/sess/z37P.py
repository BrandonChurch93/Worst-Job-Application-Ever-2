import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'; s=open(p).read()
a="import { shadowTall } from '../post/studio'\n"; assert s.count(a)==1
s=s.replace(a,a+"import { lavaBounceK, lavaDull, lavaSoot, lavaUnder, lavaWall } from './lava/under'\n")
a="    look.dome.colour[i] = DAY.dome[i]! + (ROOM.tint.dome[i]! - DAY.dome[i]!) * k\n  }\n}\n"; assert s.count(a)==1
s=s.replace(a,"    look.dome.colour[i] = DAY.dome[i]! + (ROOM.tint.dome[i]! - DAY.dome[i]!) * k\n  }\n  lavaUnder.value = 0\n  lavaDull.value = 0\n  lavaWall.value.set(0, 0)\n  lavaBounceK.value.set(0, 0)\n  lavaSoot.value.z = 0\n}\n")
open(p,'w').write(s)

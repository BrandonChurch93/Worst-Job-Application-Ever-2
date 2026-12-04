#!/bin/sh
P="export const holdPress = false\nexport const kickCutAfterStand = true\nexport const farBall = 'D9'\nexport const kickCutClear = true\nexport const view07Sill = true\nexport const houseCutEarly = true"
sh /home/user/workspace/probe/drawf.sh e_k358 354 360 1 "$P\nexport const zzKickCutLater = true"
sh /home/user/workspace/probe/drawf.sh e_shigh 412 450 2 "$P\nexport const signWay = 'high'"
sh /home/user/workspace/probe/drawf.sh e_slow 412 450 2 "$P\nexport const signWay = 'low'"
sh /home/user/workspace/probe/drawf.sh e_d9 384 390 1 "$P"
cp /tmp/switches.green.ts /home/user/workspace/green/src/scenes/pinball/switches.ts
echo CHAIN DONE $(TZ=America/Denver date +%H:%M:%S)

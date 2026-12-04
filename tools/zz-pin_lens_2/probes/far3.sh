#!/bin/sh
/home/user/workspace/probe/drawf.sh far_side 428 456 1 "export const farBall = 'side'" && /home/user/workspace/probe/drawf.sh far_B 428 456 1 "export const farBall = 'B'" && /home/user/workspace/probe/drawf.sh far_today 428 456 1 none
cp /tmp/switches.green.ts /home/user/workspace/green/src/scenes/pinball/switches.ts
echo ALL DONE

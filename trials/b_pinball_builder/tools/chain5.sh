#!/bin/bash
cd /home/user/workspace/wjae
cp /tmp/v/fx.norim.ts src/table/real/lights/fx.ts
node pipeline/change002/pinball-frames.mjs --at 20.90,21.6167 --name ring --format hd --tiles /tmp/hd-norim
echo "norim done $?"
cp /tmp/v/fx.final.ts src/table/real/lights/fx.ts
echo "restored"

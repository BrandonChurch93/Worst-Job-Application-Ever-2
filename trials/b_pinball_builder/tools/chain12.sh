#!/bin/bash
cd /home/user/workspace/wjae
node pipeline/change002/pinball-frames.mjs --at 20.9833,21.0,21.0167 --name fine --format preview --tier final --tiles /tmp/pv-fine4 || exit 1
node pipeline/change002/pinball-frames.mjs --at 20.85,20.90,22.4833 --name heat --format hd --tier review --tiles /tmp/hd-heat5 || exit 2
node pipeline/change002/pinball-frames.mjs --at 0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --format preview --name px --tiles /tmp/px-h || exit 3

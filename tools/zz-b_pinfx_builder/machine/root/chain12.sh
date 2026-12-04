#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event drain --frames 6804,6822,6846,6990,7010,7020,7024 --format preview --crop 960,540 --shrink 0.4 --columns 4 --keep --name final5 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
echo DONE

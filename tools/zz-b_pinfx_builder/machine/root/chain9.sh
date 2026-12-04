#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
echo M; node $F --event riot-blackout --frames 6798,6804,6822,6846,6990,7010,7020,7030 --format preview --crop 960,540 --shrink 0.49 --columns 2 --keep --name mend4 2>&1 | tail -1 | cut -c1-140; echo "EXIT ${PIPESTATUS[0]}"
echo DONE

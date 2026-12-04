#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6904,6908,6912,6916,6920,6924,6928,6932 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name save9 2>&1 | tail -1 | cut -c1-160; echo "EXIT ${PIPESTATUS[0]}"
node $F --event flipper-save --frames 6804,6846,6860,7004,7010,7016 --format preview --crop 960,540 --shrink 0.49 --columns 3 --keep --name comet9 2>&1 | tail -1 | cut -c1-160; echo "EXIT ${PIPESTATUS[0]}"
echo DONE

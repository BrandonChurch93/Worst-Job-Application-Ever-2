#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6804,6822,6846,6912,6918,6924,6672,6678,6684,6928,6931,7010 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name look7 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
grep -c "ERROR\|INVALID" /home/user/workspace/chain15.log
echo DONE

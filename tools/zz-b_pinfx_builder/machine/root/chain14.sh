#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
node $F --event flipper-save --frames 6906,6912,6918,6924,6928,6931,6666,6672,6678,6684,6689,6531,6540,6549 --format preview --crop 960,540 --shrink 0.3 --columns 5 --keep --name look6 2>&1 | tail -1 | cut -c1-120; echo "EXIT ${PIPESTATUS[0]}"
echo DONE

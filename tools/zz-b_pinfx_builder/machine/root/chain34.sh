#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
r() { node $F "$@" 2>&1 | tail -1 | cut -c1-110; echo "EXIT ${PIPESTATUS[0]}"; }
r --event flipper-save --frames 6908,6910,6912,6914,6915,6916,6917,6918,6919,6920,6921,6922 --format preview --crop 960,540 --shrink 0.37 --columns 4 --keep --name stand21
echo STEP1
r --event flipper-save --frames 6912,6915,6916,6917,6918,6919 --format hd --crop 470,350 --shrink 1 --columns 3 --keep --name leave21
echo DONE

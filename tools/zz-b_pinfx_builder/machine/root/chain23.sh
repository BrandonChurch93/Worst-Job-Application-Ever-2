#!/bin/bash
cd /home/user/workspace/repo
F=pipeline/change002/pinfx-frames.mjs
sed -i 's/^  arrowLamp: \[1.6, 0.9, 1.8\],/  arrowLamp: [0, 0.9, 1.8],/' src/table/pinfx.ts
node $F --event flipper-save --frames 6912 --format preview --crop 300,220 --shrink 2 --columns 1 --keep --name lamp0 2>&1 | tail -1 | cut -c1-90
sed -i 's/^  arrowLamp: \[0, 0.9, 1.8\],/  arrowLamp: [8, 0.9, 1.8],/' src/table/pinfx.ts
node $F --event flipper-save --frames 6912 --format preview --crop 300,220 --shrink 2 --columns 1 --keep --name lamp8 2>&1 | tail -1 | cut -c1-90
sed -i 's/^  arrowLamp: \[8, 0.9, 1.8\],/  arrowLamp: [1.6, 0.9, 1.8],/' src/table/pinfx.ts
grep -n "arrowLamp:" src/table/pinfx.ts
echo DONE

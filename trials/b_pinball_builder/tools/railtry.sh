#!/bin/bash
# railtry.sh BOW SAG NAME
cd /tmp/s-rail && sed -i -E "s/(shot: 'street-coil'.*bow: )[-0-9.]+(, sag: )[-0-9.]+/\1$1\2$2/" src/pages/step3/moves.ts && rg -n "street-coil" src/pages/step3/moves.ts | cut -c60-140 && node /tmp/lensball.mjs /tmp/s-rail 6556 6642 > /tmp/rail-$3.json 2>/tmp/rail-$3.err

#!/bin/bash
# grid.sh <outfile> <kickBackAt list> <steelAim list> <steelSpeed list> <steelAfter list> <kickBackSpeed list>
out=$1; : > $out
for ka in $2; do for am in $3; do for sp in $4; do for af in $5; do for ks in $6; do
node out/t6/mk.mjs out/t6/gl out/t6/pinball-take-glance.mjs "{\"glance\":20,\"kickBackAt\":$ka,\"steelAim\":$am,\"steelSpeed\":$sp,\"steelAfter\":$af,\"kickBackSpeed\":$ks}" >/dev/null
STEP=${STEP:-25} GLANCE_SCAN=1 node out/t6/gl/gen.mjs 2>&1 | grep -e SCAN -e '^Error' | sed "s/^/$ka $am $sp $af $ks /" >> $out
done; done; done; done; done

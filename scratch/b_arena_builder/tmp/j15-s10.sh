#!/bin/sh
cd /tmp/c8s-j15 && sed -i -E 's/(strike: \{ cold: [^}]*power: )[0-9.]+(, across: )[0-9.]+/\10.243\20.40/' src/arena/lava/fire.ts && grep -c "power: 0.243, across: 0.40" src/arena/lava/fire.ts && echo "S10 laid $(date -u +%H:%M:%SZ)" >> /tmp/tree.state

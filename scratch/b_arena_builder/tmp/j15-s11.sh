#!/bin/sh
cd /tmp/c8s-j15 && sed -i -E 's/(strike: \{ cold: [^}]*power: )[0-9.]+(, across: )[0-9.]+/\10.304\20.50/' src/arena/lava/fire.ts && grep -c "power: 0.304, across: 0.50" src/arena/lava/fire.ts && echo "S11 laid $(date -u +%H:%M:%SZ)" >> /tmp/tree.state

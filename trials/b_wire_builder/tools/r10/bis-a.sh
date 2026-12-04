#!/bin/bash
cd /tmp/sjt
rm -rf /tmp/r10/bis-keep && mkdir -p /tmp/r10/bis-keep
cp -a src/arena/wounds /tmp/r10/bis-keep/wounds
rsync -a --delete /tmp/int/src/arena/wounds/ src/arena/wounds/
set -o pipefail
npx vitest run tests/b-boss-parts.test.ts tests/b-boss-session.test.ts tests/b-boss-warm.test.ts tests/b-camera.test.ts tests/c8-wounds.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/r10/bis-a.txt
echo "EXIT bis-a-no-wreck-h2 $? $(date -u)" > /tmp/r10/bis-a.exit
rsync -a --delete /tmp/r10/bis-keep/wounds/ src/arena/wounds/
echo restored >> /tmp/r10/bis-a.exit

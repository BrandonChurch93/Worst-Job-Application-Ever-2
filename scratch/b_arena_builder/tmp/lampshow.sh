cd /tmp/lamp || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) lamp HIDE off: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/lamp.state

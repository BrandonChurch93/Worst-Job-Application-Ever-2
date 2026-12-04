cd "$1" || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) $1 HIDE off: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/tree.state

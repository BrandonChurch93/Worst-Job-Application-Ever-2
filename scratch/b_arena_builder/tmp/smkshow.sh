cd /tmp/smk || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) smk HIDE off: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/smk.state

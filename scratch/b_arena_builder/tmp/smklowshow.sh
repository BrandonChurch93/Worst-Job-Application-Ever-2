cd /tmp/smk || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
sed -i "399s/arena-after-low/arena-after-smoke/" src/arena/afterblast.ts
echo "$(date -u +%H:%M:%SZ) smk LOW HIDE off: TESTLINE $(grep -c TESTLINE src/arena/index.ts) low $(sed -n 399p src/arena/afterblast.ts)" >> /tmp/smk.state

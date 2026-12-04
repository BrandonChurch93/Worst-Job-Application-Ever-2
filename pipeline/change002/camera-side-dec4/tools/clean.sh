cd /tmp/k1/clean
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) status lines: $(git status --short | grep -v node_modules | wc -l)"
rm -rf $2; mkdir -p $2
node pipeline/change002/camera-frames.mjs --frames $1 --out $2 --tier final 2>&1 | tail -3; echo "SCR EXIT ${PIPESTATUS[0]}"
echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE

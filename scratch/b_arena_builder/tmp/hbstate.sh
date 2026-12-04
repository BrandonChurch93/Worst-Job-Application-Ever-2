cd /tmp/c8s-hb || exit 1
git checkout -q de41714c -- . || exit 1
rm -f tests/c8s-arena-cracks.test.ts
if [ "$1" != "base" ]; then git checkout -q $1 -- src/arena/finish.ts src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/props.ts || exit 1; fi
echo "$(date -u +%H:%M:%SZ) state $1: $(git status --short | tr '\n' ' ')" >> /tmp/hb.state

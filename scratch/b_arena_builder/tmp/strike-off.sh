cd /tmp/c8s-j15 && git apply -R /tmp/strike-fire.diff && echo "$(date -u +%H:%M:%SZ) strike OFF $(git diff --stat src/arena/lava/fire.ts | tail -1)" >> /tmp/tree.state

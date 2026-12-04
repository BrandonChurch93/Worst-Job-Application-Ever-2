#!/bin/sh
cd /tmp/fgt && git apply -R /tmp/patches/arena-floor-kept-on-7b4c3150.patch && git apply /tmp/patches/fgt-all-on-7b4c3150.diff && echo "fgt: both patches IN again" && git status --short && echo "$(date -u +%H:%M:%SZ) fgt back at 7b4c3150 + seen pools + wreck boxes" >> /tmp/tree.state

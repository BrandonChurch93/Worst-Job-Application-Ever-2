#!/bin/sh
cd /tmp/fgt && git apply -R /tmp/patches/fgt-all-on-7b4c3150.diff && git apply /tmp/patches/arena-floor-kept-on-7b4c3150.patch && echo "fgt: first form A alone IN" && git status --short && echo "$(date -u +%H:%M:%SZ) fgt at 7b4c3150 + floor-kept first form" >> /tmp/tree.state

#!/bin/sh
cd /tmp/fgt && git apply /tmp/patches/arena-seen-pools-on-7b4c3150.patch && echo "fgt: the arena's patch alone IN" && git status --short
